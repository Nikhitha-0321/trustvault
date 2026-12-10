import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/auth.js";
import documentRoutes from "./routes/documents.js";
import { requireAuth } from "./middleware/auth.js";
import { notFound, errors } from "./middleware/errors.js";
const app = express();
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173" }),
);
app.use(express.json({ limit: "1mb" }));
app.get("/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/documents", requireAuth, documentRoutes);
app.use(notFound);
app.use(errors);
const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`TrustVault API running on ${port}`));
