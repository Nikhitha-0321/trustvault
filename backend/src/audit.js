import { admin } from './supabase.js';
export async function audit(actor,action,documentId=null,targetUserId=null,details={}){
 const {error}=await admin.from('audit_logs').insert({actor_id:actor,action,document_id:documentId,target_user_id:targetUserId,details});
 if(error) throw error;
}
