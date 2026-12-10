# Deployment guide

1. Create a Supabase project and apply `database/schema.sql`; create a private Storage bucket named `trustvault-private`.
2. Deploy `backend/` to a Node hosting provider. Set `PORT`, `FRONTEND_ORIGIN`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` as server secrets.
3. Deploy `frontend/` as a Vite app. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`; set API base URL in `frontend/.env` as `VITE_API_URL=https://YOUR_BACKEND_HOST`.
4. Update CORS origin to the deployed frontend URL. Enable HTTPS. Never expose the service-role key.
5. Test with two independent accounts and collect G1–G5 evidence. Only then publish the repository and submit both public URLs.

Provider-specific button names change; follow the current provider documentation. 
Deployed by me:
Frontend: https://trustvault-1-d8lb.onrender.com
Backend: https://trustvault-backend-new.onrender.com