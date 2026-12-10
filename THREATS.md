# THREATS.md — TrustVault threat model

| Threat | Mitigation in this project | Test evidence to collect |
|---|---|---|
| G1: unauthorised document access by guessing IDs/URLs | Every content/list/share/delete route authenticates the bearer token and checks owner or active grant server-side. Storage objects are private; no public object URL is exposed. | Account B requests Account A's unshared document ID and content endpoint: expect 403/404. |
| G2: revoked user keeps access through an old link | Content/download endpoints query the current grant on every request. No long-lived signed URL is generated. | Share to B, open content, revoke, repeat same URL: expect 403/404. |
| G3: VIEW user downloads | VIEW endpoint streams inline and download endpoint requires DOWNLOAD grant or owner. Browser controls are not treated as security. | B with VIEW calls `/download`: expect 403. B with DOWNLOAD succeeds. |
| G4: non-owner changes sharing/deletes | Share, revoke and delete routes require `document.owner_id === auth user id`. | B attempts share/revoke/delete on A's document: expect denial. |
| G5: audit tampering | Audit inserts occur server-side; SQL trigger rejects UPDATE/DELETE. App exposes read-only audit route to owner. | Attempt SQL UPDATE/DELETE as normal app role; expect rejection. Verify one row per logged action. |

## Additional risks / limitations
- Admin/service-role credentials are powerful: keep only in backend environment, never in frontend or Git.
- File type and size are restricted, but production should add malware scanning, rate limiting, backups, monitoring, and stronger content-disposition/CSP policies.
- Email identity lookup is case-insensitive. Supabase Auth email confirmation settings may affect registration/testing.
- This threat model is a plan, not proof. Record actual test results, timestamps, and screenshots before submission.
