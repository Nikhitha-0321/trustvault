import { authClient } from '../supabase.js';
export async function requireAuth(req,res,next){
  try { const h=req.headers.authorization||''; if(!h.startsWith('Bearer ')) return res.status(401).json({error:'Sign in required'});
    const {data,error}=await authClient.auth.getUser(h.slice(7)); if(error||!data.user) return res.status(401).json({error:'Invalid session'});
    req.user=data.user; next();
  } catch { res.status(401).json({error:'Authentication failed'}); }
}
