# TrustVault — Secure Document Sharing

A React + Express + Supabase starter for private document upload, per-document VIEW/DOWNLOAD permissions, immediate revocation, and append-only audit records.

## Important before use
This is source code, not a deployed app. Add your own Supabase project credentials, create the schema and private bucket, then run the two-user security tests. Do not publish `.env` or the Supabase service-role key. The backend deliberately performs authorization checks on every document operation; the frontend hiding a button is not security.

## Requirements
Node.js 20+, npm, a Supabase project.

## Setup (Windows PowerShell)
1. Extract the ZIP. Open the `TrustVault` folder in VS Code.
2. Install Node.js LTS from https://nodejs.org/ and restart VS Code.
3. In Supabase SQL Editor, run `database/schema.sql`.
4. In Supabase Storage, create a **private** bucket named `trustvault-private`.
5. Copy `.env.example` to `backend/.env` and `frontend/.env`. Fill in the matching Supabase URL and anon key; put the service-role key only in `backend/.env`.
6. Open a terminal in the project root and run `npm install`, `npm run install:all`, then `npm run dev`.
7. Open http://localhost:5173 and register two different accounts for permission testing.

## Core flows
- New documents are private to their owner.
- Owner can share a document with a registered user's email at VIEW or DOWNLOAD level.
- VIEW permission streams an inline preview; DOWNLOAD permission allows attachment download.
- Revocation deletes the grant. Every subsequent request checks the database again; old links are not reusable signed URLs.
- Only the owner can share, revoke, or delete their document.
- Audit rows are inserted by the backend and cannot be updated/deleted through the app.

## API
`POST /api/documents` upload (multipart field `file`); `GET /api/documents`; `POST /api/documents/:id/share`; `DELETE /api/documents/:id/share/:userId`; `GET /api/documents/:id/content`; `GET /api/documents/:id/download`; `DELETE /api/documents/:id`; `GET /api/documents/:id/audit`.

## Tests and submission checklist
Run `npm test`. Then follow `THREATS.md` to test G1–G5 using two accounts, including trying old URLs after revoke. Add your actual test evidence and decisions to `PROMPTS.md`. Deploy the backend and frontend, configure production environment variables and CORS, and publish your GitHub repository only when ready. The challenge requires a public working app URL and a public repository link at submission time.
