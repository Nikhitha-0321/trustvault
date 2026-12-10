# PROMPTS.md — AI usage log

Fill this in honestly as you build. The challenge asks for specific AI mistakes and what you did about them; do not claim tests or fixes you have not personally verified.

## Entry template
- Date/time:
- Tool/prompt summary:
- AI suggestion:
- What was wrong or incomplete:
- How I checked it:
- What I changed:
- Test/evidence:

## Starter project note
AI-assisted starter code was used for the initial structure. It still requires Supabase project configuration, local execution, review, and G1–G5 security testing. Add dated entries for each actual prompt and correction you make.
## Entry 1

- Date/time: 10 Dec 2026, 11:00 AM
- Tool/prompt summary: Meta AI - "Getting Failed to fetch error, how to fix CORS?"
- AI suggestion: Check FRONTEND_ORIGIN env var and cors origin in server.js
- What was wrong or incomplete: I set FRONTEND_URL, but code expected FRONTEND_ORIGIN
- How I checked it: Opened backend/server.js and checked cors line
- What I changed: Added FRONTEND_ORIGIN=https://trustvault-1-d8lb.onrender.com in Render backend Environment
- Test/evidence: Login worked, Failed to fetch error gone, documents list loaded

## Entry 2

- Date/time: 10 Dec 2026, 11:30 AM
- Tool/prompt summary: Meta AI - "Render deploy succeeded but login is not working"
- AI suggestion: Hard refresh, check env var, click Save, rebuild and deploy
- What was wrong or incomplete: Env var was saved but backend was not redeployed
- How I checked it: Checked Render Events - Deploy status
- What I changed: Clicked Save, rebuild and deploy in Render
- Test/evidence: Deploy succeeded, Live status shown, login + upload + download worked

## Entry 3

- Date/time: 10 Dec 2026, 12:00 PM
- Tool/prompt summary: Meta AI - "What should I write in THREATS.md for G1, G2, G4?"
- AI suggestion: Gave template for IDOR, immediate revocation, audit trail
- What was wrong or incomplete: THREATS.md was missing clear G1-G5 mapping
- How I checked it: Checked share, revoke, audit logic in backend/routes
- What I changed: Wrote THREATS.md with G1-G5 threats, mitigations, residual risks
- Test/evidence: Tested with 2 users, after revoke download failed with 403

## Entry 4

- Date/time: 10 Dec 2026, 12:10 PM
- Tool/prompt summary: Meta AI - "How to test Share / Revoke / Audit Trail?"
- AI suggestion: Test with 2 accounts, check audit log after each action
- What was wrong or incomplete: I had not verified revoke blocks download immediately
- How I checked it: Logged in as User B, tried to download after User A revoked
- What I changed: No code change, confirmed revoke logic already re-checks share on every download
- Test/evidence: After revoke, User B got 403, audit log showed share + revoke actions
