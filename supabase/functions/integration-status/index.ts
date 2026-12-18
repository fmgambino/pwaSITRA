import { createClient } from 'npm:@supabase/supabase-js@2';
const env=(k:string)=>Deno.env.get(k)||'';
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS'};
const res=(x:unknown,status=200)=>Response.json(x,{status,headers});
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers});
 if(req.method!=='POST')return res({ok:false,error:'Método inválido'},405);
 const token=req.headers.get('Authorization')?.replace(/^Bearer\s+/i,'')||'';
 const db=createClient(env('SUPABASE_URL'),env('SUPABASE_SERVICE_ROLE_KEY'));
 if(!token)return res({ok:false,error:'No autorizado'},401);
 const {data:auth,error}=await db.auth.getUser(token);
 if(error||!auth?.user)return res({ok:false,error:'No autorizado'},401);
 const {data:p}=await db.from('sitra_profiles').select('active,role').eq('id',auth.user.id).single();
 if(!p?.active||p.role!=='SuperAdmin')return res({ok:false,error:'Solo SuperAdmin'},403);
 return res({ok:true,services:{'Supabase':true,'EmailJS':!!(env('EMAILJS_SERVICE_ID')&&env('EMAILJS_TEMPLATE_ID')&&env('EMAILJS_PUBLIC_KEY')&&env('EMAILJS_PRIVATE_KEY')),'Hook de autenticación EmailJS (secret)':!!env('SEND_EMAIL_HOOK_SECRET'),'Gemini':!!(env('GEMINI_API_KEY')&&env('GEMINI_MODEL')),'GitHub':!!(env('SITRA_GITHUB_REPO')&&env('SITRA_GITHUB_TOKEN'))}})
});
