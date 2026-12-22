import { createClient } from 'npm:@supabase/supabase-js@2';
const env=(k:string)=>Deno.env.get(k)||'';
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS'};
const answer=(x:unknown,status=200)=>Response.json(x,{status,headers});
const fail=(code:string,status:number)=>answer({ok:false,code},status);
const toneHint=(mode:unknown)=>mode==='usted'?'Tratamiento formal de usted.':'Usá voseo argentino.';
const detailHint=(mode:unknown)=>mode==='detallada'?'Podés dar pasos concretos sin superar el límite.':mode==='breve'?'Respondé en no más de tres oraciones.':'Sé conciso.';
function upstreamError(status:number){return status===429?'quota':status===404?'model':status===401||status===403?'key':status===400?'config':'provider'}
const facts='SITRA es una herramienta extraoficial. Panel de control: totales y estados. Registros: alta, identificador único, oficina/observaciones/hoja de origen reutilizables, editar/ver/eliminar, casillas, búsqueda, paginación, importar XLS/XLSX/CSV, exportar CSV/Excel/PDF, estados. Usuarios: administrar cuentas según permisos. Roles: SuperAdmin, Referente, Contable. Mi perfil: datos, foto, contraseña. Notificaciones: bandeja, correos mediante EmailJS configurado. Sistema (SuperAdmin): detalles, zona horaria Tucumán, respaldo, actualizaciones ZIP, historial, Calculín. Integraciones (SuperAdmin): Supabase, Google OAuth, EmailJS, Gemini, GitHub. Auditoría (SuperAdmin): eventos, fecha, actor, módulo. Calculadora: operaciones básicas, porcentajes. No hay acceso al SIME. Offline: cola local y reconexión; no inventes funciones ni accesos.';
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers});
 if(req.method!=='POST')return answer({ok:false,error:'Método inválido'},405);
 const token=req.headers.get('Authorization')?.replace(/^Bearer\s+/i,'')||'';
 if(!token)return fail('session',401);
 const db=createClient(env('SUPABASE_URL'),env('SUPABASE_SERVICE_ROLE_KEY'));
 const {data:auth,error:ae}=await db.auth.getUser(token);
 if(ae||!auth?.user)return fail('session',401);
 const {data:p}=await db.from('sitra_profiles').select('id,active,role').eq('id',auth.user.id).single();
 if(!p?.active)return fail('session',403);
 try{
  const body=await req.text();if(body.length>3000)return fail('sensitive',400);
  const input=JSON.parse(body),q=typeof input?.question==='string'?input.question.trim():'';
  if(!q||q.length>500||/@|\b\d{6,}\b|\b\d{2}-\d{8}-\d\b|https?:\/\//i.test(q))return fail('sensitive',400);
  const api=env('GEMINI_API_KEY'),configured=env('GEMINI_MODEL').trim();
  // Gemini 2.5 Flash-Lite requires legacy project eligibility. Use its
  // current free-tier-capable successor without changing the stored secret.
  const model=configured==='gemini-2.5-flash-lite'?'gemini-3.5-flash-lite':configured;
  if(!api||!/^gemini-[a-z0-9.-]+$/.test(model))return fail('config',503);
  const {data:reserved,error}=await db.rpc('sitra_reserve_ai',{target:p.id});
  if(error)return fail('provider',503);
  if(!reserved)return fail('limit',429);
  let r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{method:'POST',signal:AbortSignal.timeout(15000),headers:{'x-goog-api-key':api,'Content-Type':'application/json'},body:JSON.stringify({systemInstruction:{parts:[{text:'Sos Calculín, asistente de ayuda de SITRA. Respondé en español argentino, sin solicitar datos sensibles, sin ejecutar acciones, sin inventar funciones ni permisos. No brindes asesoría contable o jurídica. Rol del usuario: '+p.role+'. '+toneHint(input.tone)+' '+detailHint(input.detail)+' Guía: '+facts}]},contents:[{role:'user',parts:[{text:q}]}],generationConfig:{maxOutputTokens:768,...(model.startsWith('gemini-3')?{}:{temperature:0.25})}})});
  if(!r.ok)return fail(upstreamError(r.status),r.status===429?429:502);
  let j=await r.json(),text=j.candidates?.[0]?.content?.parts?.filter((v:{thought?:boolean})=>!v.thought).map((v:{text?:string})=>v.text||'').join(' ').trim();
  if(!text)return fail('empty',502);return answer({ok:true,answer:text.slice(0,2400),model})
 }catch(e){return e instanceof SyntaxError?fail('sensitive',400):fail('provider',502)}
});
