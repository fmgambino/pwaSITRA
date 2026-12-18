import { createClient } from 'npm:@supabase/supabase-js@2';
const env=(k:string)=>Deno.env.get(k)||'';
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS'};
const answer=(x:unknown,status=200)=>Response.json(x,{status,headers});
const facts='SITRA es una herramienta extraoficial. Panel de control: totales y estados. Registros: alta, identificador único, oficina/observaciones/hoja de origen reutilizables, editar/ver/eliminar, casillas, búsqueda, paginación, importar XLS/XLSX/CSV, exportar CSV/Excel/PDF, estados. Usuarios: administrar cuentas según permisos. Roles: SuperAdmin, Referente, Contable. Mi perfil: datos, foto, contraseña. Notificaciones: bandeja, correos mediante EmailJS configurado. Sistema (SuperAdmin): detalles, zona horaria Tucumán, respaldo, actualizaciones ZIP, historial, Calculín. Integraciones (SuperAdmin): Supabase, Google OAuth, EmailJS, Gemini, GitHub. Auditoría (SuperAdmin): eventos, fecha, actor, módulo. Calculadora: operaciones básicas, porcentajes. No hay acceso al SIME. Offline: cola local y reconexión; no inventes funciones ni accesos.';
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers});
 if(req.method!=='POST')return answer({ok:false,error:'Método inválido'},405);
 const token=req.headers.get('Authorization')?.replace(/^Bearer\s+/i,'')||'';
 if(!token)return answer({ok:false,error:'No autorizado'},401);
 const db=createClient(env('SUPABASE_URL'),env('SUPABASE_SERVICE_ROLE_KEY'));
 const {data:auth,error:ae}=await db.auth.getUser(token);
 if(ae||!auth?.user)return answer({ok:false,error:'No autorizado'},401);
 const {data:p}=await db.from('sitra_profiles').select('id,active,role').eq('id',auth.user.id).single();
 if(!p?.active)return answer({ok:false,error:'No autorizado'},403);
 try{
  const body=await req.text();if(body.length>3000)return answer({ok:false,error:'Pregunta demasiado larga'},400);
  const q=String(JSON.parse(body).question||'').trim();
  if(!q||q.length>500||/@|\b\d{6,}\b|\b\d{2}-\d{8}-\d\b|https?:\/\//i.test(q))return answer({ok:false,error:'No envíes datos personales, expedientes, identificadores o enlaces'},400);
  const api=env('GEMINI_API_KEY'),model=env('GEMINI_MODEL');
  if(!api||!/^gemini-[a-z0-9.-]+$/.test(model))return answer({ok:false,error:'Proveedor no configurado'},503);
  const {data:reserved,error}=await db.rpc('sitra_reserve_ai',{target:p.id});
  if(error||!reserved)return answer({ok:false,error:'Asistente remoto deshabilitado o límite diario alcanzado'},429);
  let r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{method:'POST',headers:{'x-goog-api-key':api,'Content-Type':'application/json'},body:JSON.stringify({systemInstruction:{parts:[{text:'Sos Calculín, asistente de ayuda de SITRA. Respondé en español argentino, breve, sin solicitar datos sensibles, sin ejecutar acciones, sin inventar funciones ni permisos. No brindes asesoría contable o jurídica. Rol del usuario: '+p.role+'. Guía: '+facts}]},contents:[{role:'user',parts:[{text:q}]}],generationConfig:{maxOutputTokens:400,temperature:0.25}})});
  if(!r.ok)return answer({ok:false,error:'Proveedor temporalmente no disponible'},502);
  let j=await r.json(),text=j.candidates?.[0]?.content?.parts?.filter((v:{thought?:boolean})=>!v.thought).map((v:{text?:string})=>v.text||'').join(' ').trim();
  if(!text)return answer({ok:false,error:'Sin respuesta'},502);return answer({ok:true,answer:text.slice(0,2400)})
 }catch{return answer({ok:false,error:'No se pudo procesar la consulta'},400)}
});
