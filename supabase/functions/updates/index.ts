import { createClient } from 'npm:@supabase/supabase-js@2';
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS'};
const res=(body:unknown,status=200)=>Response.json(body,{status,headers:cors});
const env=(k:string)=>Deno.env.get(k)||'';
const allowed=new Set(['docs/app.js','docs/style.css','docs/index.html','docs/boot.js','docs/pwa.js','docs/sw.js','docs/manifest.webmanifest','docs/updates.js','docs/enhancements.js','docs/calculin.js','docs/patch.js','docs/icon.svg','docs/icon-192.png','docs/icon-512.png','docs/icon-maskable.png']);
const ver=(x:unknown)=>typeof x==='string'&&/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(x);
const cmp=(a:string,b:string)=>{let x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return Math.sign(x[i]-y[i]);return 0};
const hex=(b:ArrayBuffer)=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const b64=(s:string)=>btoa(String.fromCharCode(...new TextEncoder().encode(s)));
function settings(){let repo=env('SITRA_GITHUB_REPO'),branch=env('SITRA_GITHUB_BRANCH')||(repo.toLowerCase()==='fmgambino/pwasitra'?'dev':'main'),token=env('SITRA_GITHUB_TOKEN');if(!/^[\w.-]+\/[\w.-]+$/.test(repo)||!/^[-\w.]+$/.test(branch)||!token)throw Error('Configurar repositorio, rama y token en Secrets');return {repo,branch,token}}
async function gh(cfg:ReturnType<typeof settings>,path:string,method='GET',body?:unknown){let r=await fetch('https://api.github.com/repos/'+cfg.repo+path,{method,headers:{Authorization:'Bearer '+cfg.token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});if(!r.ok)throw Error('GitHub HTTP '+r.status+' ('+method+' '+path.split('?')[0]+')');return r.json()}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors});
 if(req.method!=='POST')return res({ok:false,error:'Método inválido'},405);
 const db=createClient(env('SUPABASE_URL'),env('SUPABASE_SERVICE_ROLE_KEY'));
 const token=req.headers.get('Authorization')?.replace(/^Bearer\s+/i,'')||'';
 if(!token)return res({ok:false,error:'No autorizado'},401);
 const {data:auth,error:ae}=await db.auth.getUser(token);
 if(ae||!auth?.user)return res({ok:false,error:'No autorizado'},401);
 const {data:profile}=await db.from('sitra_profiles').select('id,name,email,role,active').eq('id',auth.user.id).single();
 if(!profile?.active||profile.role!=='SuperAdmin')return res({ok:false,error:'Solo SuperAdmin activo'},403);
 let id:string|undefined,commit:string|undefined,refAttempt=false;
 try{
  const bytes=await req.arrayBuffer();if(bytes.byteLength>6*1024*1024)throw Error('Solicitud demasiado grande');
  const body=JSON.parse(new TextDecoder().decode(bytes));
  if(body.action==='list'){
   let {data:rows,error}=await db.from('sitra_update_history').select('*').order('created_at',{ascending:false}).limit(200);if(error)throw Error('No se pudo leer historial; ejecutar migración');
   for(const row of rows??[]){
    if(!['queued','unknown'].includes(row.status)||!row.commit_sha)continue;
    try{const cfg=settings(),runs=await gh(cfg,'/actions/workflows/pages.yml/runs?head_sha='+encodeURIComponent(row.commit_sha)+'&per_page=3');let run=runs.workflow_runs?.[0];if(run?.status==='completed'){let status=run.conclusion==='success'?'published':'failed';let change={status,result:'GitHub Actions: '+run.conclusion,published_at:status==='published'?run.updated_at:null};await db.from('sitra_update_history').update(change).eq('id',row.id);Object.assign(row,change)}}catch{/* preserve unsettled status */}
   }
   return res({ok:true,rows})
  }
  if(body.action!=='publish')throw Error('Acción inválida');
  const m=body.manifest;if(!m||m.format!=='sitra-patch-v1'||!ver(m.baseVersion)||!ver(m.version)||cmp(m.version,m.baseVersion)<=0)throw Error('Versión inválida');
  if(typeof m.description!=='string'||!m.description.trim()||m.description.length>2000||!Array.isArray(m.modules)||!m.modules.length||m.modules.length>20||m.modules.some((x:unknown)=>typeof x!=='string'||!x.trim()||x.length>80))throw Error('Metadatos inválidos');
  if(!Array.isArray(m.files)||!m.files.length||m.files.length>20||!Array.isArray(body.files)||body.files.length!==m.files.length||!/^\w[\w .-]{0,180}\.zip$/i.test(body.filename)||!/^[a-f0-9]{64}$/.test(body.zipSha))throw Error('Patch inválido');
  let seen=new Set(),total=0,verified=[];
  for(let f of m.files){
   if(!allowed.has(f.path)||seen.has(f.path)||!/^[a-f0-9]{64}$/.test(f.sha256)||!Number.isSafeInteger(f.size)||f.size<1||f.size>2*1024*1024)throw Error('Archivo no permitido');seen.add(f.path);
   const item=body.files.find((v:{path:string})=>v.path===f.path);if(!item||typeof item.base64!=='string')throw Error('Falta archivo');
   let bytes=Uint8Array.from(atob(item.base64),x=>x.charCodeAt(0));total+=bytes.length;
   if(total>4*1024*1024||bytes.length!==f.size||hex(await crypto.subtle.digest('SHA-256',bytes))!==f.sha256)throw Error('SHA-256 o tamaño incorrecto');
   verified.push({path:f.path,content:item.base64});
  }
  const cfg=settings(),ref=await gh(cfg,'/git/ref/heads/'+cfg.branch),head=ref.object.sha;
  const current=await gh(cfg,'/contents/docs/release.json?ref='+head);
  const currentVersion=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(current.content.replace(/\s/g,'')),x=>x.charCodeAt(0)))).version;
  if(currentVersion!==m.baseVersion)throw Error('Versión del repositorio '+currentVersion+' no coincide con la base '+m.baseVersion);
  const {data:row,error:ie}=await db.from('sitra_update_history').insert({version:m.version,base_version:m.baseVersion,description:m.description,modules:m.modules,actor_id:profile.id,actor_name:profile.name||profile.email,actor_email:profile.email,filename:body.filename,zip_sha:body.zipSha,files:m.files,status:'submitting'}).select('id').single();
  if(ie||!row)throw Error('Versión ya registrada o historial no inicializado');id=row.id;
  verified.push({path:'docs/release.json',content:b64(JSON.stringify({version:m.version,description:m.description,modules:m.modules,releasedAt:new Date().toISOString()}))});
  const base=await gh(cfg,'/git/commits/'+head),tree=[];
  for(let f of verified){let blob=await gh(cfg,'/git/blobs','POST',{content:f.content,encoding:'base64'});tree.push({path:f.path,mode:'100644',type:'blob',sha:blob.sha})}
  const t=await gh(cfg,'/git/trees','POST',{base_tree:base.tree.sha,tree});
  const c=await gh(cfg,'/git/commits','POST',{message:'SITRA: actualización '+m.version+' ('+id+')',tree:t.sha,parents:[head]});commit=c.sha;
  // Store commit before writing the ref so an uncertain response is traceable.
  let {error:ce}=await db.from('sitra_update_history').update({commit_sha:commit}).eq('id',id);if(ce)throw Error('No se pudo registrar el commit previo a publicación');
  refAttempt=true;await gh(cfg,'/git/refs/heads/'+cfg.branch,'PATCH',{sha:commit,force:false});
  const {error:qe}=await db.from('sitra_update_history').update({status:'queued',result:'Commit creado; esperando GitHub Actions'}).eq('id',id);
  if(qe)throw Error('Commit creado; revisar historial');
  return res({ok:true,id,commit})
 }catch(err){let message=err instanceof Error?err.message:'Error inesperado';if(id)await db.from('sitra_update_history').update({status:refAttempt?'unknown':'failed',commit_sha:commit||null,result:message.slice(0,500)}).eq('id',id);return res({ok:false,error:message},400)}
});
