import { Router } from "express";
import multer from "multer";
import { admin } from "../supabase.js";
import { audit as auditLog, audit} from "../audit.js";
const r = Router(),
  upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
  });
const BUCKET = "trustvault-private";
async function access(docId, userId) {
  const { data: doc, error } = await admin
    .from("documents")
    .select("*")
    .eq("id", docId)
    .maybeSingle();
  if (error) throw error;
  if (!doc) return { status: 404 };
  if (doc.owner_id === userId) return { doc, permission: "OWNER" };
  const { data: share, error: e } = await admin
    .from("document_shares")
    .select("permission")
    .eq("document_id", docId)
    .eq("user_id", userId)
    .maybeSingle();
  if (e) throw e;
  return share ? { doc, permission: share.permission } : { status: 403 };
}
r.get("/", async (req, res) => {
  const uid = req.user.id;
  const [{ data: owned, error: e1 }, { data: shared, error: e2 }] =
    await Promise.all([
      admin
        .from("documents")
        .select("*")
        .eq("owner_id", uid)
        .order("created_at", { ascending: false }),
      admin
        .from("document_shares")
        .select("permission,documents(*)")
        .eq("user_id", uid),
    ]);
  if (e1 || e2)
    return res.status(500).json({ error: "Could not load documents" });
  res.json({ owned, shared });
});
r.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Choose a file" });
    const f = req.file;
    if (
      !["application/pdf", "image/png", "image/jpeg", "text/plain"].includes(
        f.mimetype,
      )
    )
      return res
        .status(400)
        .json({ error: "Only PDF, PNG, JPG and TXT files are allowed" });
    const path = `${req.user.id}/${crypto.randomUUID()}`;
    const { error: upErr } = await admin.storage
      .from(BUCKET)
      .upload(path, f.buffer, { contentType: f.mimetype, upsert: false });
    if (upErr) throw upErr;
    const { data: doc, error } = await admin
      .from("documents")
      .insert({
        owner_id: req.user.id,
        file_name: f.originalname,
        storage_path: path,
        mime_type: f.mimetype,
        size_bytes: f.size,
      })
      .select()
      .single();
    if (error) {
      await admin.storage.from(BUCKET).remove([path]);
      throw error;
    }
    await audit(req.user.id, "UPLOAD", doc.id, null, {
      file_name: doc.file_name,
    });
    res.status(201).json(doc);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Upload failed" });
  }
});
r.post("/:id/share", async (req, res) => {
  try {
    const { doc, permission, status } = await access(
      req.params.id,
      req.user.id,
    );
    if (status)
      return res.status(status).json({ error: "Document unavailable" });
    if (permission !== "OWNER")
      return res.status(403).json({ error: "Only the owner can share" });
    const { email, level } = req.body || {};
    if (!email || !["VIEW", "DOWNLOAD"].includes(level))
      return res
        .status(400)
        .json({ error: "Email and VIEW or DOWNLOAD permission required" });
    const { data: user, error: uerr } = await admin.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });
    if (uerr) throw uerr;
    const target = user.users.find(
      (x) => x.email?.toLowerCase() === email.toLowerCase(),
    );
    if (!target)
      return res.status(404).json({ error: "Register that email first" });
    if (target.id === req.user.id)
      return res.status(400).json({ error: "You already own this document" });
    const { error } = await admin
      .from("document_shares")
      .upsert({
        document_id: doc.id,
        user_id: target.id,
        permission: level,
        granted_by: req.user.id,
      });
    if (error) throw error;
    await audit(req.user.id, "SHARE", doc.id, target.id, { permission: level });
    res.json({ message: "Access shared", permission: level });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Share failed" });
  }
});
r.delete("/:id/share/:userId", async (req, res) => {
  try {
    const { doc, permission, status } = await access(
      req.params.id,
      req.user.id,
    );
    if (status)
      return res.status(status).json({ error: "Document unavailable" });
    if (permission !== "OWNER")
      return res
        .status(403)
        .json({ error: "Only the owner can revoke access" });
    const { error } = await admin
      .from("document_shares")
      .delete()
      .eq("document_id", doc.id)
      .eq("user_id", req.params.userId);
    if (error) throw error;
    await audit(req.user.id, "REVOKE", doc.id, req.params.userId);
    res.json({ message: "Access revoked" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Revoke failed" });
  }
});
async function deliver(req, res, download) {
  try {
    const { doc, permission, status } = await access(
      req.params.id,
      req.user.id,
    );
    if (status) return res.status(status).json({ error: "Access denied" });
    if (download && permission === "VIEW")
      return res
        .status(403)
        .json({ error: "VIEW permission does not allow download" });
    const { data, error } = await admin.storage
      .from(BUCKET)
      .download(doc.storage_path);
    if (error) throw error;
    const bytes = Buffer.from(await data.arrayBuffer());
    res.setHeader("Content-Type", doc.mime_type);
    res.setHeader("Content-Length", bytes.length);
    res.setHeader(
      "Content-Disposition",
      `${download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(doc.file_name)}`,
    );
    await audit(req.user.id, download ? "DOWNLOAD" : "VIEW", doc.id);
    res.send(bytes);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Could not access document" });
  }
}
r.get("/:id/content", (req, res) => deliver(req, res, false));
r.get("/:id/download", (req, res) => deliver(req, res, true));
r.delete("/:id", async (req, res) => {
  try {
    const { doc, permission, status } = await access(
      req.params.id,
      req.user.id,
    );
    if (status)
      return res.status(status).json({ error: "Document unavailable" });
    if (permission !== "OWNER")
      return res.status(403).json({ error: "Only the owner can delete" });
    const { error } = await admin.from("documents").delete().eq("id", doc.id);
    if (error) throw error;
    await admin.storage.from(BUCKET).remove([doc.storage_path]);
    await audit(req.user.id, "DELETE", doc.id);
    res.json({ message: "Deleted" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Delete failed" });
  }
});
r.get("/:id/audit", async (req, res) => {
  const { doc, permission, status } = await access(req.params.id, req.user.id);
  if (status) return res.status(status).json({ error: "Access denied" });
  if (permission !== "OWNER")
    return res.status(403).json({ error: "Only owner can view audit trail" });
  const { data, error } = await admin
    .from("audit_logs")
    .select("*")
    .eq("document_id", doc.id)
    .order("created_at", { ascending: true });
  if (error) return res.status(500).json({ error: "Audit unavailable" });
  res.json(data);
});
// Revoke by Email - Frontend nunchi email vasthundi
r.post("/:id/revoke", async (req, res) => {
  try {
    const { doc, permission, status } = await access(req.params.id, req.user.id);
    if (status) return res.status(status).json({ error: "Document unavailable" });
    if (permission !== "OWNER")
      return res.status(403).json({ error: "Only the owner can revoke access" });
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Email required" });
    const { data: users, error: uerr } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (uerr) throw uerr;
    const target = users.users.find((x) => x.email?.toLowerCase() === email.toLowerCase());
    if (!target) return res.status(404).json({ error: "Not found" });
    const { error } = await admin.from("document_shares").delete().eq("document_id", doc.id).eq("user_id", target.id);
    if (error) throw error;
    await auditLog(req.user.id, "REVOKE", doc.id, target.id, { actor_email: req.user.email });
    res.json({ message: "Access revoked" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Revoke failed" });
  }
});
export default r;
