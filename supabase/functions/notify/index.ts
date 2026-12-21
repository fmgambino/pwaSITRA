import { createClient } from 'npm:@supabase/supabase-js@2';
const env=(k:string)=>Deno.env.get(k)||'';
const greeting=(d=new Date())=>{const h=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'America/Argentina/Tucuman',hour:'2-digit',hourCycle:'h23'}).format(d));return h<12&&h>=6?'buenos días':h>=12&&h<20?'buenas tardes':'buenas noches'};
Deno.serve(async req=>{
 if(req.method!=='POST'||env('WORKER_SECRET').length<32||req.headers.get('x-worker-secret')!==env('WORKER_SECRET'))return new Response('Forbidden',{status:403});
 const cfg={service_id:env('EMAILJS_SERVICE_ID'),template_id:env('EMAILJS_TEMPLATE_ID'),user_id:env('EMAILJS_PUBLIC_KEY'),accessToken:env('EMAILJS_PRIVATE_KEY')};
 if(Object.values(cfg).some(x=>!x))return new Response('EmailJS secrets missing',{status:503});
 const db=createClient(env('SUPABASE_URL'),env('SUPABASE_SERVICE_ROLE_KEY'));
 let sent=0,failed=0;
 for(let i=0;i<10;i++){
  const {data,error}=await db.rpc('sitra_claim_email');if(error)return Response.json({sent,failed,error:'Queue claim failed'},{status:500});
  const item=data?.[0];if(!item)break;
  let status='failed',last_error='';
  try{
   const {data:p}=await db.from('sitra_profiles').select('name,active').eq('email',item.recipient).maybeSingle();
   if(!p?.active){last_error='Destinatario no activo';}
   else{
    let params={to_email:item.recipient,nameUser:p.name||'usuario de SITRA',to_name:p.name||'usuario de SITRA',greeting:greeting(),subject:'SITRA · '+String(item.subject||'Notificación').slice(0,140),title:String(item.subject||'Notificación').slice(0,140),message:String(item.message||'').slice(0,8000),date_time:new Date().toLocaleString('es-AR',{timeZone:'America/Argentina/Tucuman'}),action_label:'Abrir SITRA',link_url:env('SITRA_PUBLIC_URL'),action_url:env('SITRA_PUBLIC_URL')};
    let send=await fetch('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...cfg,template_params:params})});
    if(send.ok){status='sent';sent++}else last_error='EmailJS HTTP '+send.status;
   }
  }catch{status='uncertain';last_error='No puede confirmarse entrega; revisar antes de reenviar'}
  if(status!=='sent')failed++;
  const {error:ue}=await db.from('sitra_email_queue').update({status,last_error,sent_at:status==='sent'?new Date().toISOString():null}).eq('id',item.id).eq('status','sending');if(ue)return Response.json({sent,failed,error:'Result uncertain; manual review required'},{status:500});
  await new Promise(r=>setTimeout(r,1100))
 }
 return Response.json({sent,failed})
});

