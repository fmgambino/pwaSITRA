let patchPreview=null,updateRows=[],updateBusy=false;
const updateKey=()=>leaseKey+':updates';
const updateLocal=()=>{try{return JSON.parse(localStorage.getItem(updateKey())||'[]')}catch{return []}};
const updateBaseline=()=>({id:'baseline',version:C.version,base_version:'—',description:window.SITRA_RELEASE?.description||'Versión instalada del proyecto; publicación previa sin responsable registrado.',modules:window.SITRA_RELEASE?.modules||['Sistema'],actor_name:'No registrado',created_at:window.SITRA_RELEASE?.releasedAt||null,status:'installed',source:'release'});
const updateStatusLabels={installed:'Instalada en este dispositivo',validated:'Validado · demostración',submitting:'Preparando publicación',queued:'En publicación',published:'Publicado en GitHub Pages',failed:'Falló la publicación',unknown:'Requiere verificación'};
function updatePanel(){
 return '<div class="update-summary"><div><p class="muted">VERSIÓN INSTALADA</p><h2>v'+e(C.version)+'</h2><p class="muted">'+(cloudConfigured?'Canal GitHub Pages · Supabase':'Modo demostración · sin publicación remota')+'</p></div><div class="actions">'+btn('Buscar actualización','refresh','checkUpdate()','primary')+btn('Instalar PWA','download','installApp()')+btn('Reactivar invitación','refresh','resetInstall()')+'</div></div>'+
 '<div class="update-upload"><div><h3>Adjuntar patch de actualización</h3><p class="muted">El ZIP debe estar preparado específicamente para la versión instalada (v'+e(C.version)+'). Máximo 2 MB.</p><p class="muted">Las migraciones SQL versionadas se aplican automáticamente por GitHub Actions antes de publicar, si el administrador técnico habilitó el flujo. No adjuntes SQL ni un ZIP completo aquí. Consultá GUIA_044.md.</p><p class="muted">'+(cloudConfigured?'La publicación requiere el canal GitHub Pages configurado en Supabase; la versión se activa tras el despliegue.':'En modo demostración / Live Server solo se comprueba y registra el patch. Para instalar código, descomprimí la distribución completa actualizada y volvé a abrir Live Server. No borres los datos del sitio.')+'</p></div><label class="update-file"><span>'+icon('upload')+' Seleccionar patch (.zip)</span><input id="patchFile" type="file" accept=".zip,application/zip" onchange="readUpdatePatch(this)"></label><div id="patchPreview"></div></div>'+
 '<div class="update-history-head"><h3>Historial de actualizaciones</h3><div class="actions">'+btn('Actualizar historial','refresh','loadUpdateHistory()')+btn('Exportar CSV','download','exportUpdateHistory()')+'</div></div><p id="updateMessage" class="muted" role="status"></p><div class="tablewrap" id="updateHistory"></div>'
}
function updateView(){let node=$('#updateHistory');if(!node)return;let rows=[...updateRows];if(!rows.some(r=>r.version===C.version&&r.status==='published'))rows.push(updateBaseline());node.innerHTML='<table><thead><tr><th>Versión / base</th><th>Detalle</th><th>Módulos</th><th>SuperAdmin</th><th>Fecha y hora</th><th>Estado</th><th>Acción</th></tr></thead><tbody>'+rows.map((r,i)=>'<tr><td><strong>v'+e(r.version)+'</strong><br><small>Base: '+e(r.base_version||'—')+'</small></td><td class="update-detail">'+e(r.description)+'</td><td>'+e((r.modules||[]).join(', '))+'</td><td>'+e(r.actor_name||'—')+(r.actor_email?'<br><small>'+e(r.actor_email)+'</small>':'')+'</td><td>'+e(r.created_at?fmt(r.created_at):'Sin registro')+'</td><td><span class="patch-state patch-'+e(r.status)+'">'+e(updateStatusLabels[r.status]||r.status)+'</span></td><td><button class="secondary" onclick="showUpdateDetail('+i+')">Ver</button></td></tr>').join('')+'</tbody></table>';window.updateDisplayed=rows}
function showUpdateDetail(i){let r=window.updateDisplayed?.[i];if(!r)return;modal('Detalle de la actualización','<p><b>Versión:</b> '+e(r.version)+'</p><p><b>Versión base:</b> '+e(r.base_version)+'</p><p><b>Detalle:</b> '+e(r.description)+'</p><p><b>Módulos:</b> '+e((r.modules||[]).join(', '))+'</p><p><b>Responsable:</b> '+e(r.actor_name||'—')+' '+e(r.actor_email||'')+'</p><p><b>Fecha:</b> '+e(r.created_at?fmt(r.created_at):'—')+'</p><p><b>Estado:</b> '+e(updateStatusLabels[r.status]||r.status)+'</p><p><b>Publicado:</b> '+e(r.published_at?fmt(r.published_at):'—')+'</p><p><b>Archivo:</b> '+e(r.filename||'—')+'</p><p class="patch-hash"><b>SHA256 del ZIP (cliente):</b> '+e(r.zip_sha||'—')+'</p><p class="patch-hash"><b>Commit:</b> '+e(r.commit_sha||'—')+'</p><p><b>Resultado:</b> '+e(r.result||'—')+'</p>')}
// supabase-js exposes a non-2xx function's Response on FunctionsHttpError.context.
async function updateErrorMessage(data,error,fallback){
 let detail=typeof data?.error==='string'?data.error.trim():'';
 let response=error?.context,status=response?.status;
 if(!detail&&typeof response?.clone==='function'){
  try{let payload=await response.clone().json();if(typeof payload?.error==='string')detail=payload.error.trim();
   else if(typeof payload?.message==='string')detail=payload.message.trim()}catch{/* Keep fallback for a non-JSON response. */}
 }
 if(!detail)detail=typeof error?.message==='string'&&error.message!=='Edge Function returned a non-2xx status code'?error.message:fallback;
 return (Number.isInteger(status)?'HTTP '+status+': ':'')+detail.slice(0,360);
}
let historyRequest=0;
async function loadUpdateHistory(){
 const table=$('#updateHistory'),message=$('#updateMessage');
 if(!table||!message||me?.role!=='SuperAdmin')return;
 const request=++historyRequest,actor=me.id,client=sb;
 const current=()=>request===historyRequest&&me?.role==='SuperAdmin'&&me.id===actor&&sb===client&&$('#updateHistory')===table&&$('#updateMessage')===message;
 if(!cloudConfigured){updateRows=updateLocal();updateView();return}
 try{
  if(!client||!navigator.onLine)throw Error('Sin conexión');
  const {data,error}=await client.functions.invoke('updates',{body:{action:'list'}});
  if(error||!data?.ok)throw Error(await updateErrorMessage(data,error,'No se pudo consultar el historial'));
  if(!current())return;
  updateRows=Array.isArray(data.rows)?data.rows:[];
  message.textContent='Historial centralizado en Supabase.';
 }catch(err){
  if(!current())return;
  updateRows=[];
  message.textContent='Historial central no disponible. '+err.message;
 }
 updateView();
}
async function readUpdatePatch(input){
 patchPreview=null;let box=$('#patchPreview');if(!box)return;box.innerHTML='';if(!input.files?.[0])return;
 try{let f=input.files[0];if(!f.name.toLowerCase().endsWith('.zip')||f.size>2*1024*1024)throw Error('Seleccioná un ZIP de hasta 2 MB');let p=await SitraPatch.parse(await f.arrayBuffer(),C.version);patchPreview={...p,filename:f.name};let m=p.manifest;box.innerHTML='<div class="patch-preview"><h4>Patch validado · v'+e(m.version)+'</h4><p><strong>Versión base:</strong> '+e(m.baseVersion)+' · <strong>Módulos:</strong> '+e(m.modules.join(', '))+'</p><p>'+e(m.description)+'</p><p>'+m.files.length+' archivo(s) · SHA-256 verificado</p><p class="patch-hash">'+e(p.zipSha)+'</p><p class="muted">Revisá y utilizá únicamente parches de confianza. '+(cloudConfigured?'El servidor validará la autorización y publicará un commit.':'La demo solo registra la validación; no modifica la versión ni el sitio.')+'</p>'+btn(cloudConfigured?'Publicar actualización':'Registrar validación de prueba','check','confirmUpdatePatch()','primary')+'</div>'}
 catch(err){box.innerHTML='<div class="offline-banner">'+e(err.message)+'</div><p class="muted">Verificá la versión base del patch. Si incorpora módulos o migraciones que tu instalación aún no reconoce, actualizá primero con el paquete completo de SITRA. Un ZIP completo no es un patch.</p>';input.value=''}
}
function confirmUpdatePatch(){if(me?.role!=='SuperAdmin'||!patchPreview||updateBusy)return;let m=patchPreview.manifest;modal(cloudConfigured?'Confirmar publicación':'Registrar prueba','<p>Versión <b>'+e(m.version)+'</b> desde '+e(m.baseVersion)+'.</p><p>'+e(cloudConfigured?'La publicación reemplazará los archivos declarados del frontend y activará GitHub Actions. Verificá que el patch sea de una fuente de confianza.':'Se registrará una validación local, sin instalar ni publicar código.')+'</p>',publishUpdatePatch,cloudConfigured?'Publicar':'Registrar')}
async function reloadPublishedSitra(){
 try{
  const sw=navigator.serviceWorker,registration=await sw?.getRegistration();
  if(registration){
   await registration.update();
   const installing=registration.installing;
   if(installing)await waitProcess(()=>['installed','activated','redundant'].includes(installing.state),12000);
   const waiting=registration.waiting;
   if(waiting){waiting.postMessage('SKIP_WAITING');await waitProcess(()=>waiting.state==='activated'||sw.controller===waiting,10000)}
  }
 }catch{/* Reload still works when a service worker is absent or unavailable. */}
 location.reload();
}
async function watchSitraPublication(progress,job,version,client,actor){
 if(!progress.isOpen||!job.id)return;
 const end=Date.now()+120000;
 while(progress.isOpen()&&Date.now()<end&&me?.id===actor&&me?.role==='SuperAdmin'&&sb===client){
  if(navigator.onLine)try{
   const {data,error}=await client.functions.invoke('updates',{body:{action:'list'}});
   if(!progress.isOpen()||me?.id!==actor||sb!==client)return;
   if(!error&&data?.ok){
    const row=data.rows?.find(x=>x.id===job.id&&x.commit_sha===job.commit);
    if(row?.status==='failed'){progress.finish('GitHub informó que la publicación falló. Revisá el detalle en el historial.','error');void loadUpdateHistory();return}
    if(row?.status==='published'){
     const live=await fetch('./release.json?sitraPublication='+encodeURIComponent(String(job.commit))+'&t='+Date.now(),{cache:'no-store'});
     const current=live.ok&&(await live.json()).version;
     if(progress.isOpen()&&me?.id===actor&&sb===client&&typeof current==='string'&&SitraPatch.cmp(current,version)>=0){
      progress.finish('SITRA v'+current+' se publicó con éxito en GitHub Pages.','ok',reloadPublishedSitra);
      void loadUpdateHistory();return;
     }
    }
   }
  }catch{/* Recheck transient errors while the dialog remains open. */}
  await new Promise(resolve=>setTimeout(resolve,6000));
 }
 if(progress.isOpen()&&me?.id===actor&&sb===client)progress.finish('Todavía no finalizó. Se está esperando la publicación en GitHub. Podés consultarla desde el historial.','queued');
}
async function publishUpdatePatch(){
 if(!patchPreview||updateBusy||me?.role!=='SuperAdmin')return;let progress=processPopup('Publicando actualización');if(!progress)return;updateBusy=true;let p=patchPreview,m=p.manifest;progress.step(20,'Verificando versión y patch');
 try{
  if(!cloudConfigured){let rows=updateLocal();if(rows.some(x=>x.zip_sha===p.zipSha))throw Error('Este patch ya fue registrado');rows.unshift({id:uid(),version:m.version,base_version:m.baseVersion,description:m.description,modules:m.modules,actor_name:me.name,actor_email:me.email,created_at:now(),filename:p.filename,zip_sha:p.zipSha,status:'validated',result:'Prueba local. No se aplicaron archivos.'});localStorage.setItem(updateKey(),JSON.stringify(rows));log('Validar patch','Actualizaciones',m.version);progress.finish('Validación de demostración registrada. No se publicó ni instaló código.')}
  else{if(!navigator.onLine||!sb)throw Error('Publicar requiere conexión a Supabase');progress.step(55,'Enviando patch al servidor de publicación');let {data,error}=await sb.functions.invoke('updates',{body:{action:'publish',...p}});if(error||!data?.ok)throw Error(await updateErrorMessage(data,error,'Publicación no confirmada'));progress.step(90,'Solicitud confirmada por el servidor');progress.finish('Todavía no finalizó. Se está esperando la publicación en GitHub.','queued');void watchSitraPublication(progress,data,m.version,sb,me.id)}
  patchPreview=null;if($('#patchFile'))$('#patchFile').value='';if($('#patchPreview'))$('#patchPreview').innerHTML='';
 }catch(err){progress.finish(err.message,'error')}finally{updateBusy=false;loadUpdateHistory()}
}
function exportUpdateHistory(){let rows=window.updateDisplayed||[],safeCsv=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};let arr=[['Versión','Base','Detalle','Módulos','Responsable','Correo','Fecha/hora','Estado','SHA256','Commit','Resultado'],...rows.map(r=>[r.version,r.base_version,r.description,(r.modules||[]).join(', '),r.actor_name,r.actor_email,r.created_at?fmt(r.created_at):'',updateStatusLabels[r.status]||r.status,r.zip_sha,r.commit_sha,r.result])];download('\uFEFF'+arr.map(r=>r.map(safeCsv).join(';')).join('\r\n'),'SITRA-historial-actualizaciones.csv','text/csv;charset=utf-8')}
