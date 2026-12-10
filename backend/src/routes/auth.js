import {Router} from 'express'; import {authClient} from '../supabase.js';
const r=Router();
r.post('/register',async(req,res)=>{const {email,password}=req.body||{}; if(!email||!password||password.length<8)return res.status(400).json({error:'Email and password (8+ characters) required'}); const {data,error}=await authClient.auth.signUp({email,password}); if(error)return res.status(400).json({error:error.message}); res.json({user:data.user,session:data.session, message:data.session?'Account created':'Check your email to confirm your account'});});
r.post('/login',async(req,res)=>{const {email,password}=req.body||{}; const {data,error}=await authClient.auth.signInWithPassword({email,password}); if(error)return res.status(401).json({error:'Invalid email or password'}); res.json(data);});
export default r;
