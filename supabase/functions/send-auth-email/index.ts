import { Webhook } from 'https://esm.sh/standardwebhooks@1.0.0';
import { createClient } from 'npm:@supabase/supabase-js@2';
const env=(k:string)=>Deno.env.get(k)||'';
function greeting(){let h=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'America/Argentina/Tucuman',hour:'2-digit',hourCycle:'h23'}).format(new Date()));return h>=6&&h<12?'buenos días':h>=12&&h<20?'buenas tardes':'buenas noches'}
Deno.serve(async req=>{
 if(req.method!=='POST')return new Response('Method not allowed',{status:405});
 const secret=env('SEND_EMAIL_HOOK_SECRET').replace(/^v1,whsec_/,'');if(!secret)return new Response('Not configured',{status:503});
 let event:any;
 try{event=new Webhook(secret).verify(await req.text(),Object.fromEntries(req.headers))}catch{return new Response('Unauthorized',{status:401})}
 const user=event?.user,ed=event?.email_data,type=ed?.email_action_type;
 if(!user?.email||!['signup','magiclink','recovery','invite','reauthentication'].includes(type))return Response.json({error:{http_code:400,message:'Tipo de correo no soportado'}},{status:400});
 let title='',message='',link=env('SITRA_PUBLIC_URL'),action='Abrir SITRA';
 if(type==='signup'||type==='magiclink'||type==='reauthentication'){
  // Never generate, transform, or log the Auth token here. Supabase owns OTP verification.
  if(typeof ed.token!=='string'||!/^\d{6}$/.test(ed.token))return Response.json({error:{http_code:500,message:'Supabase debe emitir un código de 6 dígitos'}},{status:500});
  title=type==='signup'?'Verificá tu correo':'Código de verificación';message='Tu código de acceso de 6 dígitos es: '+ed.token+'\nIngresalo en SITRA. No compartas este código. Si no solicitaste el acceso, ignorá este mensaje.';
 }else{
  if(!ed.token_hash)return new Response('Missing token',{status:400});
  title=type==='recovery'?'Recuperación de contraseña':'Invitación a SITRA';
  message=type==='recovery'?'Recibimos una solicitud para recuperar tu contraseña. Usá el botón para continuar. Si no la solicitaste, ignorá este mensaje.':'Te invitamos a acceder a SITRA. Usá el botón para confirmar tu acceso.';
  let url=new URL(env('SUPABASE_URL')+'/auth/v1/verify');url.search=new URLSearchParams({token:ed.token_hash,type,redirect_to:env('SITRA_PUBLIC_URL')}).toString();link=url.href;action=type==='recovery'?'Recuperar contraseña':'Aceptar invitación';
 }
 const cfg={service_id:env('EMAILJS_SERVICE_ID'),template_id:env('EMAILJS_TEMPLATE_ID'),user_id:env('EMAILJS_PUBLIC_KEY'),accessToken:env('EMAILJS_PRIVATE_KEY')};
 if(Object.values(cfg).some(v=>!v)||!env('SITRA_PUBLIC_URL'))return new Response('Not configured',{status:503});
 const db=createClient(env('SUPABASE_URL'),env('SUPABASE_SERVICE_ROLE_KEY'));
 const id=req.headers.get('webhook-id');if(!id)return new Response('Missing ID',{status:400});
 let {data:ok,error}=await db.rpc('sitra_reserve_auth_email',{webhook_id:id});
 if(error||!ok)return Response.json({error:{http_code:429,message:'Límite o envío en curso. Intentá nuevamente más tarde.'}},{status:429});
 const name=user.user_metadata?.full_name||'usuario de SITRA';
 try{
  let response=await fetch('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...cfg,template_params:{to_email:user.email,nameUser:name,to_name:name,greeting:greeting(),subject:'SITRA · '+title,title,message,action_label:action,link_url:link,action_url:link,date_time:new Date().toLocaleString('es-AR',{timeZone:'America/Argentina/Tucuman'})}})});
  if(!response.ok)return Response.json({error:{http_code:502,message:'No se pudo entregar el correo'}},{status:502});
  return Response.json({});
 }catch{return Response.json({error:{http_code:502,message:'Entrega no confirmada'}},{status:502})}
});
