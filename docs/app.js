const $=s=>document.querySelector(s),C=window.SITRA_CONFIG,TZ='America/Argentina/Tucuman',now=()=>new Date().toISOString(),date=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:TZ}).format(new Date()),fmt=x=>x?new Date(x).toLocaleString('es-AR',{timeZone:TZ}):'—',uid=()=>crypto.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{let r=crypto.getRandomValues(new Uint8Array(1))[0]&15;return(c==='x'?r:(r&3)|8).toString(16)}),e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(),money=x=>Number(x||0).toLocaleString('es-AR',{style:'currency',currency:'ARS'});
const paths={home:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',records:'M5 3h14v18H5zM8 7h8M8 11h8M8 15h6',users:'M3 21v-3q0-4 6-4t6 4v3M16 14q5 0 5 4v3M9 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8M16 3q6 4 0 8',shield:'M12 22 21 16V5l-9-3-9 3v11zM8 12l3 3 5-5',user:'M12 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8M4 22v-3q0-5 8-5t8 5v3',bell:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',integrations:'M8 3v5m8-5v5M6 8h12v4a6 6 0 0 1-12 0zM12 18v4',settings:'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2M12 5a7 7 0 1 0 0 14 7 7 0 1 0 0-14',audit:'M3 12h4l3-8 4 16 3-8h4',sun:'M12 2v3m0 14v3M2 12h3m14 0h3M12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10',moon:'M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11z',expand:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',logout:'M10 17l5-5-5-5m5 5H3M15 3h6v18h-6',plus:'M12 5v14M5 12h14',upload:'M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5',download:'M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4',edit:'M14 5l5 5M4 20l4-1L21 6l-4-4L4 15z',trash:'M3 6h18M8 6V3h8v3M6 6l1 15h10l1-15',left:'M15 18l-6-6 6-6',right:'M9 18l6-6-6-6',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 7v5l4 2',check:'M5 12l4 4L19 6',office:'M4 3h16v18H4zM8 7h2m4 0h2M8 11h2m4 0h2M10 21v-5h4v5',menu:'M3 6h18M3 12h18M3 18h18',info:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 11v5m0-8v.1',refresh:'M20 7v5h-5M4 17v-5h5M20 12a8 8 0 0 0-14-5M4 12a8 8 0 0 0 14 5'};
const icon=n=>'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(paths[n]||paths.info)+'"/></svg>',btn=(t,i,a,c='secondary')=>'<button class="'+c+'" onclick="'+a+'">'+icon(i)+e(t)+'</button>',ib=(i,a,t)=>'<button class="iconbtn" title="'+e(t)+'" aria-label="'+e(t)+'" onclick="'+a+'">'+icon(i)+'</button>';
const defs={title:'SITRA',subtitle:'Tesorería y Rendición de Cuentas',footer:'Una idea de C.P. Carolina Juárez López & Desarrollada en conjunto con Ing. Fernando Gambino',logo:'icon.svg',favicon:'icon.svg',appIcon:'icon.svg',assistantEnabled:true,assistantRemote:false},legal={terms:'Herramienta extraoficial independiente para facilitar tareas auxiliares de Tesorería y Rendición de Cuentas. No es un aplicativo formal del Ministerio de Educación de Tucumán, no reemplaza SIME, expedientes, actos administrativos ni controles oficiales. Utilizar únicamente con autorización institucional, verificar datos y no ingresar información reservada sin autorización. Las actividades quedan registradas. No utilizar credenciales del SIME. La institución debe validar el sistema antes de usarlo con datos reales.',privacy:'Se procesan datos profesionales, correo, rol, registros administrativos, notificaciones y trazas de actividad para gestionar tareas y seguridad. Acceso según permisos. Almacenamiento en dispositivo, servidor local o Supabase según configuración; proveedores de correo pueden procesar mensajes. Solicitudes de acceso, rectificación o supresión deben canalizarse con el responsable institucional designado. Deben definirse responsable, contacto, retención y alojamiento antes de uso real. No ingresar datos reales al modo demo.',cookies:'Se utiliza almacenamiento técnico local para sesión, tema, preferencias, caché y cola de cambios. No se incluyen cookies publicitarias. Google y Supabase pueden utilizar cookies técnicas de autenticación. El usuario puede limpiar los datos locales, previa sincronización o respaldo.'};
let db={items:{},queue:[],conflicts:[]},me=null,route='home',search='',page=1,size=10,filter='Todos',tab='Detalles',syncing=false,lastSync='',lan=false,settings={...defs},key='demo',installPrompt,accountPending=false;
const cloudConfigured=!!(C.supabaseUrl&&C.supabaseKey);let sb=cloudConfigured&&window.supabase?window.supabase.createClient(C.supabaseUrl,C.supabaseKey):null; let cloudOffline=false,cloudConnected=false,offlineLease=null,syncAgain=false;
const leaseKey='sitra-active-session:'+new URL('./',location.href).pathname;const trustKey=leaseKey+':trust';
const pendingSessionKey=leaseKey+':pending:'+encodeURIComponent(C.supabaseUrl||'demo');
const routeKey=()=>leaseKey+':route:'+encodeURIComponent(C.supabaseUrl||'demo')+':'+me.id;
let sessionBooting=true,authEntryStarted=false,restoringRecovery=false;
const modules=[['home','Dashboard'],['records','Registros'],['users','Usuarios'],['shield','Roles y permisos'],['user','Mi perfil'],['bell','Notificaciones'],['settings','Sistema'],['integrations','Integraciones'],['audit','Auditoría']], perms={SuperAdmin:modules.map(m=>m[0]),Referente:['home','records','users','user','bell'],Contable:['home','records','user','bell']};
const list=k=>Object.values(db.items).filter(x=>x.kind===k&&!x.deleted).map(x=>({...x.data,id:k==='user_view'?x.data.id:x.id,rev:x.rev})),allowed=r=>me&&!accountPending&&(!cloudConfigured||cloudConnected||['home','records','user','bell'].includes(r))&&(me.role==='SuperAdmin'||(!['settings','shield','audit','integrations'].includes(r)&&(list('permission').find(x=>x.role===me.role)?.modules||perms[me.role]||[]).includes(r)));
function toast(t,err=false){if(window.Swal)return Swal.fire({toast:true,position:'bottom-end',icon:err?'error':'success',title:t,timer:3000,showConfirmButton:false});$('#toast').textContent=t;$('#toast').style.display='block';setTimeout(()=>$('#toast').style.display='none',3000)}
function modal(title,html,cb,ok='Aceptar'){let d=$('#modal');$('#modalTitle').textContent=title;$('#modalBody').innerHTML=html;$('#modalOK').textContent=ok;d.onclose=()=>{if(d.returnValue==='ok'&&cb)cb()};d.showModal()}
function ask(title,msg,cb){if(window.Swal)Swal.fire({title,text:msg,icon:'warning',showCancelButton:true,confirmButtonText:'Confirmar',cancelButtonText:'Cancelar'}).then(r=>{if(r.isConfirmed)cb()});else modal(title,'<p>'+e(msg)+'</p>',cb,'Confirmar')}
function showLegal(k){modal({terms:'Términos y condiciones',privacy:'Política de privacidad',cookies:'Política de cookies'}[k],'<p style="line-height:1.7">'+e(legal[k])+'</p>')}
function persist(){try{localStorage.setItem(leaseKey+':data:'+key,JSON.stringify(db));return true}catch{toast('Almacenamiento local lleno',true);return false}}
function load(){try{db=JSON.parse(localStorage.getItem(leaseKey+':data:'+key))||{items:{},queue:[],conflicts:[]}}catch{db={items:{},queue:[],conflicts:[]}}if(!cloudConfigured)db.queue=[]}
const explicitSaveReceipts=new Map();
function settleExplicitSave(op,status,reason=''){const receipt=explicitSaveReceipts.get(op);if(receipt){receipt.status=status;receipt.reason=reason}}
function save(kind,data,id=uid(),deleted=false,noLog=false,receipt=null){
 if(cloudConfigured&&(!offlineLease||offlineLease.expires<Date.now())&&!cloudConnected){if(receipt)receipt.reason='La sesión offline venció. Conectate a Internet.';else toast('La sesión offline venció. Conectate a Internet.',true);return null}
 const old=db.items[id],oldQueue=db.queue,pending=oldQueue.find(x=>x.id===id),r={id,kind,data,deleted,rev:old?.rev||0,base_rev:pending?.base_rev??old?.rev??0,op:uid(),updated:now()};
 db.queue=oldQueue.filter(x=>x.id!==id);if(cloudConfigured)db.queue.push(r);else{r.rev=(old?.rev||0)+1;r.base_rev=r.rev}db.items[id]=r;
 if(!persist()){db.queue=oldQueue;if(old)db.items[id]=old;else delete db.items[id];if(receipt)receipt.reason='No se pudo escribir en el almacenamiento de este dispositivo.';return null}
 if(receipt){receipt.op=r.op;receipt.status=cloudConfigured?'pending':'local';if(cloudConfigured)explicitSaveReceipts.set(r.op,receipt)}
 if(!noLog&&kind!=='audit')log(deleted?'Eliminar':old?'Editar':'Crear',kind,id);sync();return id
}
// Explicit user saves only. Background saves, automatic sync and chat never open progress.
async function runSaveProcess(title,work){
 const p=processPopup(title);if(!p)return false;
 try{p.step(10,'Validando los cambios');const result=await work(p);p.finish(result.message,result.kind||'ok',result.after);return result.kind!=='error'}
 catch(err){p.finish(String(err?.message||'No se pudo completar el guardado.'),'error');return false}
}
function saveValidationError(message){return runSaveProcess('Guardando cambios',()=>{throw Error(message)})}
async function saveExplicitRows(title,rows,extra=''){
 const owner=me?.id;
 return runSaveProcess(title,async p=>{
  if(!owner||me?.id!==owner||accountPending)throw Error('Iniciá sesión para guardar los cambios.');
  p.step(30,'Guardando los cambios en este dispositivo');
  const receipts=rows.map(r=>{const receipt={status:'error'};save(r.kind,r.data,r.id,false,false,receipt);return receipt});
  try{
   if(cloudConfigured&&receipts.some(r=>r.status==='pending')){
    p.step(60,'Esperando confirmación de Supabase');
    const limit=Date.now()+15000;
    while(receipts.some(r=>r.status==='pending')&&me?.id===owner&&navigator.onLine&&sb&&(syncing||cloudConnected)&&Date.now()<limit)await processDelay(150);
   }
   const counts={synced:0,local:0,pending:0,error:0,conflict:0};
   for(const r of receipts)counts[r.status]++;
   let message,kind;
   if(receipts.length===1){const r=receipts[0];kind=r.status==='synced'||r.status==='local'?'ok':r.status==='pending'?'wait':'error';
    message=r.status==='synced'?'Cambios guardados y confirmados por Supabase.':r.status==='local'?'Cambios guardados en este dispositivo (modo demostración). No se enviaron a Supabase.':r.status==='pending'?'Cambios guardados localmente. La sincronización con Supabase aún está pendiente.':r.status==='conflict'?'No se confirmó el guardado en Supabase: hay un conflicto. Revisá Conflictos de sincronización.':r.reason||'No se pudo guardar.';
   }else{
    kind=counts.error||counts.conflict?'error':counts.pending?'wait':'ok';message=counts.synced+' confirmados por Supabase · '+counts.local+' guardados en modo demostración · '+counts.pending+' pendientes · '+counts.conflict+' conflictos · '+counts.error+' fallidos.';
   }
   if(extra&&kind!=='error')message+=' '+extra;
   return {kind,message,after:()=>{if(me?.id===owner)render()}};
  }finally{for(const r of receipts)if(r.op)explicitSaveReceipts.delete(r.op)}
 });
}
function saveExplicit(title,kind,data,id){return saveExplicitRows(title,[{kind,data,id}])}
function log(action,area,detail=''){if(typeof uiSpanish==='function'){action=uiSpanish(action);area=uiSpanish(area)}if(me&&cloudConfigured&&!cloudConnected)return;if(me&&sb){sb.rpc('sitra_event',{action_name:action,area_name:area,detail_text:detail}).then(()=>{});return}if(me&&!cloudConfigured)save('audit',{actor:me.name,action,area,detail,at:now()},uid(),false,true)}
function seed(){if(Object.keys(db.items).length)return;[['EXP-2026-001','Rendición de movilidad',185000,'Tesorería','Pendiente','2026-12-16'],['EXP-2026-002','Orden de pago',320500,'Contaduría','En otra oficina','2026-12-22'],['EXP-2026-003','Compra de insumos',98000,'Tesorería','Rendido','2026-12-20'],['EXP-2026-004','Fondo permanente',450000,'Rendición de Cuentas','En revisión','2026-12-23']].forEach((r,i)=>{let id='00000000-0000-4000-8000-00000000000'+i;db.items[id]={id,kind:'record',data:{expediente:r[0],fecha:'2026-12-14',concepto:r[1],importe:r[2],oficina:r[3],estado:r[4],vencimiento:r[5]},rev:0,updated:now()}});persist()}
function syncViewSignature(r=route){
 const relevant={home:['record','state'],records:['record','state'],users:['user_view','account'],bell:[],audit:['audit']}[r];
 if(!relevant)return '';
 return JSON.stringify([...new Set([...relevant,'notification','profile','config','permission'])].map(k=>list(k).sort((a,b)=>String(a.id).localeCompare(String(b.id)))));
}
async function sync(report){
  const step=typeof report==="function"?report:()=>{};
  if(syncing){syncAgain=true;return}if(!me||accountPending)return;syncing=true;syncAgain=false;
  try{
    if(!cloudConfigured){status();return}
    if(!sb||!navigator.onLine){cloudOffline=true;cloudConnected=false;status();return}
    step(25,"Validando sesión y permisos");const actor=me.id,actorKey=key;
    const changes=db.queue.slice(0,100);
    // Revalidate the account before uploading pending work or restoring access.
    const {data:sessionData,error:sessionError}=await sb.auth.getSession();
    if(sessionError)throw Error(sessionError.message);
    if(!sessionData?.session||sessionData.session.user.id!==actor)throw Error('SESSION_EXPIRED');
    const {data:prof,error:profError}=await sb.from('sitra_profiles').select('*').eq('id',actor).single();
    if(profError)throw Error(profError.message);
    if(!prof?.active)throw Error('ACCOUNT_DISABLED');
    if(!me||me.id!==actor||key!==actorKey)return;
    const roleChanged=me.role!==prof.role;me.role=prof.role;me.name=prof.name||me.email;
    step(50,'Intercambiando cambios con Supabase');const {data:result,error}=await sb.rpc('sitra_sync',{changes});
    if(error)throw Error(error.message);
    if(!me||me.id!==actor||key!==actorKey)return;
    step(75,'Conciliando registros y conflictos');const before=syncViewSignature(),wasOffline=cloudOffline;let server={};
    for(let r of result.rows||[])server[r.id]=r;
    for(let a of result.accepted||[]){
      let p=db.queue.find(x=>x.op===a.op);
      if(p)db.queue=db.queue.filter(x=>x.op!==a.op);
      else{let later=db.queue.find(x=>x.id===a.row.id);if(later){later.base_rev=a.row.rev;later.rev=a.row.rev}}
      if(!server[a.row.id]||Number(server[a.row.id].rev)<=Number(a.row.rev))server[a.row.id]=a.row;
      setConflictRetryResult(a.op,'synced');settleExplicitSave(a.op,'synced');
    }
    for(let c of result.conflicts||[]){
      settleExplicitSave(c.op,'conflict',String(c.reason||''));setConflictRetryResult(c.op,'failed',c.reason==='revision'?'La revisión volvió a cambiar; compará las versiones.':String(c.reason||'Supabase no aceptó el cambio.'));
      let p=db.queue.find(x=>x.op===c.op);if(!p)continue;
      if(!db.conflicts.some(x=>x.op===c.op))db.conflicts.push({...c,local:p});
      db.queue=db.queue.filter(x=>x.op!==c.op);
      if(c.row&&c.row.id===p.id&&(!server[p.id]||Number(server[p.id].rev)<=Number(c.row.rev)))server[p.id]=c.row;
    }
    for(let q of db.queue)server[q.id]=q;
    db.items=server;
    let changed=before!==syncViewSignature();
    lastSync=now();cloudOffline=false;cloudConnected=true;rememberLease();persist();if(route==='user')void fetchProfileOffices();step(90,"Guardando datos locales y verificando pendientes");
    const lostRoute=!allowed(route);if(lostRoute){route='home';rememberRoute()}
    if(lostRoute||((changed||roleChanged||wasOffline)&&!document.querySelector('dialog[open]')&&!$('#search')?.matches(':focus')&&['home','records','bell','audit','users'].includes(route)))render();else status();if(typeof mountTools==='function'){settings={...defs,...(list('config')[0]||{})};mountTools()}
    if(db.queue.length>0&&changes.length>0)syncAgain=true;
  }catch(err){
    cloudConnected=false;cloudOffline=true;
    if(/SESSION_EXPIRED|ACCOUNT_DISABLED|No autorizado|JWT expired|invalid JWT/i.test(String(err.message))){clearLease();me=null;accountPending=false;loginScreen();toast('La sesión requiere validación online. Los cambios pendientes se mantienen en el dispositivo.',true)}
    else {status();console.warn('SITRA sync:',err.message)}
  }finally{syncing=false;if(syncAgain&&me&&cloudConnected)setTimeout(sync,100)}
}
function status(){
  const connected=cloudConfigured&&cloudConnected&&navigator.onLine;
  const label=cloudConfigured?(connected?'Supabase conectado':navigator.onLine?'Reconectando a Supabase':'Sin conexión · trabajo local'):'Demostración · datos en este dispositivo';
  const statusEl=$('#syncStatus');if(statusEl)statusEl.innerHTML='<span class="dot '+(connected?'on':'wait')+'"></span>'+e(label)+' · '+(cloudConfigured?db.queue.length+' pendientes':'guardados localmente');
  const cf=$('#conflictCount');if(cf)cf.textContent=db.conflicts.length;
  const ban=$('#offlineBanner');if(ban){ban.hidden=!cloudConfigured||connected;ban.textContent=navigator.onLine?'No se confirmó la conexión a Supabase. Los cambios se guardan localmente; se sincronizarán al reconectar.':'Estás trabajando sin Internet. Los cambios quedan en este dispositivo hasta recuperar conexión.'}
}
/* Review conflicts explicitly. Keep every resolved local original in the account's backup. */
let conflictBatchBusy=false;
function conflictLocalLabel(c){
  const data=c.local?.data||{};
  return String(data.expediente||data.title||data.name||c.local?.kind||'Cambio local').slice(0,100);
}
function conflictDuplicate(c){return /duplicad|unique/i.test(String(c.reason||''))}
function conflictView(c){
  const local=c.local||{},current=db.items[local.id],row=current&&!current.op?current:null;
  const revision=Number(row?.rev)||0,stored=Number(c.row?.rev)||0;
  const version=row?revision+':'+Boolean(row.deleted):null;
  const canRetry=c.reason==='revision'&&!local.deleted&&!!row&&!row.deleted&&c.row?.id===local.id&&revision>=stored&&stored>0;
  return {op:c.op||local.op,version,canRetry,row,label:conflictLocalLabel(c),duplicate:conflictDuplicate(c)};
}
const conflictStates={kept:'Servidor conservado',queued:'Reintento pendiente de confirmar',synced:'Reintento confirmado en Supabase',failed:'No aplicado',skipped:'Dejado pendiente'};
function conflictReportSummary(entries){
  const count=s=>entries.filter(x=>x.state===s).length;
  return count('kept')+' servidor · '+count('synced')+' confirmados · '+count('queued')+' en espera · '+count('failed')+' no aplicados · '+count('skipped')+' sin cambios';
}
function conflictReportHtml(report=db.conflictReport){
  const entries=report?.entries||[];
  if(!entries.length)return '';
  return '<section><h3>Resultado del último lote</h3><p>'+e(conflictReportSummary(entries))+'</p><details open><summary>Ver resultado por ítem</summary><ul style="max-height:15rem;overflow:auto">'+entries.map(x=>'<li><strong>'+e(x.label)+':</strong> '+e(conflictStates[x.state]||'Sin confirmar')+(x.detail?' · '+e(x.detail):'')+'</li>').join('')+'</ul></details></section>';
}
function downloadConflictOriginals(){
  if(!me)return;
  download(JSON.stringify({version:C.version,at:now(),unresolved:db.conflicts,originals:db.conflictArchive||[]},null,2),'sitra-originales-conflictos-'+date()+'.json','application/json');
}
function conflictBulkChoice(choice){
  for(const item of document.querySelectorAll('#modalBody select[data-conflict-choice]')){
    const option=[...item.options].find(o=>o.value===choice);
    if(option&&!option.disabled)item.value=choice;
  }
}
function resolveConflicts(transientReport){
  if(!me||conflictBatchBusy)return;
  if(!db.conflicts.length&&!db.conflictArchive?.length&&!db.conflictReport?.entries?.length&&!transientReport?.entries?.length)return toast('No hay conflictos');
  const actor=me.id,actorKey=key,views=db.conflicts.map(conflictView);
  const rows=db.conflicts.map((c,i)=>{
    const v=views[i],reason=v.duplicate?'Identificador duplicado':c.reason==='revision'?'La revisión del servidor cambió':(c.reason||'Conflicto de sincronización');
    const localData=c.local?.deleted?{...c.local?.data,operación:'Eliminar'}:c.local?.data;
    const serverData=v.row?.deleted?'El registro fue eliminado en el servidor.':(v.row?.data||c.row?.data||(v.duplicate?'Ya existe otro registro con ese identificador. No se sobrescribirá.':'No hay una versión visible en el servidor.'));
    return '<fieldset style="margin:0 0 .8rem;padding:.65rem;border:1px solid var(--border);min-width:0"><legend>'+e(v.label)+'</legend><p class="muted">'+e(reason)+'</p><details><summary>Comparar local y servidor</summary><p><strong>Cambio local</strong></p><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+e(JSON.stringify(localData,null,2))+'</pre><p><strong>Servidor</strong></p><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+e(typeof serverData==='string'?serverData:JSON.stringify(serverData,null,2))+'</pre></details><label for="conflict-choice-'+i+'">Qué hacer con este ítem</label><select id="conflict-choice-'+i+'" data-conflict-choice><option value="skip">Dejar pendiente</option><option value="keep">Conservar servidor</option>'+(v.canRetry?'<option value="retry">Reintentar cambio local (revisión '+e(v.row.rev)+')</option>':'')+'</select>'+(!v.canRetry?'<small class="muted">No se puede reintentar automáticamente. Se conserva el original para descargar.</small>':'')+'</fieldset>';
  }).join('');
  const tools='<button class="secondary" type="button" onclick="downloadConflictOriginals()">Descargar originales (JSON)</button>';
  const choices=rows?'<p>'+views.length+' conflictos. No hay ninguna resolución preseleccionada. Reintentar el cambio local puede reemplazar los datos del servidor que ves en la comparación.</p><div class="actions"><button class="secondary" type="button" onclick="conflictBulkChoice(\'keep\')">Elegir servidor para todos</button><button class="secondary" type="button" onclick="conflictBulkChoice(\'skip\')">Quitar selecciones</button></div><div style="max-height:46vh;overflow:auto">'+rows+'</div>':'<p>No quedan conflictos para revisar.</p>';
  const d=$('#modal');if(d?.open)return;
  if(d)d.returnValue='';
  modal('Conflictos de sincronización',choices+tools+conflictReportHtml(transientReport||db.conflictReport),
    views.length?()=>{const decisions=views.map((view,i)=>({view,choice:$('#conflict-choice-'+i)?.value||'skip'}));void applyConflictBatch(decisions,actor,actorKey)}:null,
    views.length?'Aplicar decisiones':'Cerrar');
}
function setConflictRetryResult(op,state,detail=''){
  for(const item of db.conflictArchive||[])if(item.retryOp===op){item.state=state;item.detail=detail}
  for(const item of db.conflictReport?.entries||[])if(item.retryOp===op){item.state=state;item.detail=detail}
}
function commitConflictData(next){
  const storageKey=leaseKey+':data:'+key,previous=localStorage.getItem(storageKey);
  if(previous!==null&&previous!==JSON.stringify(db))throw Error('Los datos locales cambiaron en otra pestaña o no se guardaron. Sincronizá antes de resolver.');
  localStorage.setItem(storageKey,JSON.stringify(next));
  db=next;
}
async function applyConflictBatch(decisions,actor,actorKey,progressOverride){
  if(conflictBatchBusy||!me||me.id!==actor||key!==actorKey)return;
  if(!decisions.some(d=>['keep','retry'].includes(d.choice))){toast('No se eligió ningún cambio. Todos siguen pendientes.');return}
  const p=progressOverride||(typeof processPopup==='function'?processPopup('Resolviendo conflictos'):null);
  if(!p&&!progressOverride&&typeof processPopup==='function'){toast('Ya hay otro proceso abierto.',true);return}
  conflictBatchBusy=true;
  const report={at:now(),entries:[]};
  const sameAccount=()=>me?.id===actor&&key===actorKey&&!accountPending;
  const currentReport=()=>db.conflictReport?.at===report.at&&db.conflictReport.entries.length>=report.entries.length?db.conflictReport:report;
  try{
    for(let i=0;i<decisions.length;i++){
      if(!sameAccount())break;
      const {view,choice}=decisions[i];let item={op:view.op,label:view.label,state:'skipped',detail:''};
      p?.step(Math.round(90*i/decisions.length),(i+1)+'/'+decisions.length+' · Revisando '+view.label);
      if(p)await new Promise(resolve=>setTimeout(resolve,35));
      if(!sameAccount())break;
      try{
        if(['keep','retry'].includes(choice)){
          const c=db.conflicts.find(x=>(x.op||x.local?.op)===view.op);
          if(!c?.local?.id)throw Error('El conflicto ya no está disponible.');
          const id=c.local.id,latest=conflictView(c);
          if(db.queue.some(q=>q.id===id))throw Error('Ya hay un cambio local más reciente en la cola.');
          if(latest.version!==view.version)throw Error('El servidor cambió durante la revisión. Volvé a comparar.');
          if(choice==='retry'){
            if(!latest.canRetry||!view.canRetry)throw Error('No es seguro reintentar este cambio automáticamente.');
            if(!cloudConfigured||!cloudConnected||!navigator.onLine)throw Error('El reintento requiere conexión a Supabase.');
          }
          const next={...db,items:{...db.items},queue:[...db.queue],conflicts:db.conflicts.filter(x=>x!==c),
                      conflictArchive:[...(db.conflictArchive||[])]};
          if(choice==='retry'){
            const retry={...c.local,op:uid(),base_rev:latest.row.rev,rev:latest.row.rev,updated:now()};
            next.queue.push(retry);next.items[id]=retry;
            item={...item,state:'queued',retryOp:retry.op};
          }else{
            if(next.items[id]?.op===c.local.op)delete next.items[id];
            item={...item,state:'kept'};
          }
          next.conflictArchive.push({...item,at:now(),reason:c.reason,local:c.local});
          const prior=currentReport().entries;
          next.conflictReport={...report,entries:[...prior,item]};
          commitConflictData(next);report.entries=next.conflictReport.entries;
        }else{
          const prior=currentReport().entries;
          const next={...db,conflictReport:{...report,entries:[...prior,item]}};
          commitConflictData(next);report.entries=next.conflictReport.entries;
        }
      }catch(err){
        item={op:view.op,label:view.label,state:'failed',detail:err?.name==='QuotaExceededError'?'No hay espacio local para conservar el original; el conflicto no cambió.':String(err?.message||'No se pudo guardar.')};
        const prior=currentReport().entries;
        const next={...db,conflictReport:{...report,entries:[...prior,item]}};
        try{commitConflictData(next);report.entries=next.conflictReport.entries}
        catch{report.entries=next.conflictReport.entries}
      }
      p?.step(Math.round(90*(i+1)/decisions.length),(i+1)+'/'+decisions.length+' · '+view.label+': '+conflictStates[item.state]+' · '+conflictReportSummary(report.entries));
    }
    if(sameAccount()&&report.entries.some(x=>x.state==='queued')){
      p?.step(94,'Confirmando reintentos en Supabase. Los no confirmados quedan en cola.');
      await sync();
    }
    if(!sameAccount()){p?.finish('La sesión cambió. No se aplicaron más decisiones.','wait');return report}
    // A full device can still display the transient result without claiming a durable save.
    const complete=currentReport();
    const msg=conflictReportSummary(complete.entries);
    if(p)p.finish(msg,complete.entries.every(x=>x.state==='failed')?'error':'ok',()=>{if(sameAccount())resolveConflicts(complete)});
    else{toast(msg,complete.entries.some(x=>x.state==='failed'));status()}
    status();return complete;
  }finally{conflictBatchBusy=false}
}
function theme(){document.body.classList.toggle('dark',localStorage.getItem('sitra-theme')==='dark')}function toggleTheme(){localStorage.setItem('sitra-theme',document.body.classList.contains('dark')?'light':'dark');theme();render()}
function loginScreen(){if(typeof SitraChat!=='undefined')SitraChat.clearSession();if(typeof mountTools==='function')mountTools();theme();$('#root').innerHTML='<section class="login"><div class="login-side"><img src="icon.svg" alt="SITRA"><h1>Gestión clara.<br>Rendiciones ordenadas.</h1><p>Tesorería y Rendición de Cuentas · espacio de trabajo colaborativo.</p><div class="notice">'+icon('info')+' Herramienta extraoficial · no pertenece al SIME.</div></div><div class="login-form"><div class="login-card"><h2>Ingresar a SITRA</h2><p>'+(cloudConfigured?'Acceso mediante Supabase.':'Demostración · utilizar únicamente datos ficticios.')+'</p>'+((typeof readDeviceCloudConfig==='function'&&readDeviceCloudConfig())?'<button class="link" onclick="resetDeviceConnection()">Restablecer conexión local</button>':'')+field('Correo electrónico','email',cloudConfigured?'':'demo@sitra.test','email')+field('Contraseña','pass',cloudConfigured?'':'Demo2026!','password')+'<div class="legal"><label><input id="accept" type="checkbox"> Acepto los </label><button class="link" onclick="showLegal(\'terms\')">Términos</button>, <button class="link" onclick="showLegal(\'privacy\')">Privacidad</button> y <button class="link" onclick="showLegal(\'cookies\')">Cookies</button>.</div><label class="trust-row"><input type="checkbox" id="trustedDevice"><span>Dispositivo de confianza: conservar la sesión hasta 8 horas para continuar sin conexión. No marcar en equipos compartidos.</span></label><button class="primary full" onclick="login()">Ingresar</button>'+(readLease()?'<button class="secondary full offline-continue" onclick="resumeOffline(true)">Continuar sesión sin conexión</button>':'')+'<button class="secondary full" onclick="google()">Continuar con Google</button><div class="actions" style="justify-content:space-between;margin-top:15px"><button class="link" onclick="signup()">Crear cuenta</button><button class="link" onclick="recover()">Recuperar contraseña</button></div><p>Argentina · v'+e(C.version)+'</p></div></div></section>'}
function accepted(){if(!$('#accept')?.checked){toast('Aceptá las condiciones',true);return false}return true}
async function login(){
 if(!accepted())return;let email=$('#email').value.trim(),password=$('#pass').value;
 const trusted=!!$('#trustedDevice')?.checked;
 if(!cloudConfigured){if(!C.demo||email!=='demo@sitra.test'||password!=='Demo2026!')return toast('Credenciales demo incorrectas',true);me={id:'demo-admin',name:'Usuario de demostración',email,role:'SuperAdmin'};key='demo';load();seed();log('Inicio de sesión','Acceso');rememberLease(trusted);route='home';rememberRoute();if(typeof resetNoticeSession==='function')resetNoticeSession();render();window.SITRA_PWA?.offer();return}
 if(!sb||!navigator.onLine)return toast('El primer inicio de sesión requiere Internet. Si ya tenías una sesión vigente, usá Continuar sin conexión.',true);
 try{let {data,error}=await sb.auth.signInWithPassword({email,password});if(error)return toast(error.message,true);await startCloud(data.session,{trusted,offer:true})}catch(err){toast('No se pudo conectar a Supabase',true)}
}
function transientAuthError(error){
 const status=Number(error?.status);
 if(status>=500||status===408||status===0)return true;
 if(status>=400)return false;
 return /NETWORK_TIMEOUT|failed to fetch|fetch failed|network|timeout|load failed/i.test(String(error?.message||''));
}
async function bootDeadline(request){
 let timer;
 try{return await Promise.race([request,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('NETWORK_TIMEOUT')),6500)})])}
 finally{clearTimeout(timer)}
}
function rememberRoute(){
 if(!me||accountPending)return;
 try{sessionStorage.setItem(routeKey(),route)}catch{}
}
function restoreRoute(){
 let saved;
 try{saved=sessionStorage.getItem(routeKey())}catch{}
 route=modules.some(([r])=>r===saved)&&allowed(saved)?saved:'home';
 search='';page=1;filter='Todos';
}
async function startCloud(session,{trusted=false,offer=true,restore=false}={}){
 if(!session?.user?.id||!sb)return false;
 const actor=session.user.id;
 let snapshot;
 try{
   const {data,error}=await bootDeadline(sb.from('sitra_profiles').select('*').eq('id',actor).single());
   if(error)throw error;
   if(data?.id!==actor||!Object.hasOwn(perms,data.role))throw Error('INVALID_PROFILE');
   if(restore&&data.active===true){
     // Permission configuration can change while a page is closed; do not render cached roles online.
     const result=await bootDeadline(sb.rpc('sitra_sync',{changes:[]}));
     if(result.error)throw result.error;
     if(!Array.isArray(result.data?.rows))throw Error('INVALID_SNAPSHOT');
     snapshot=result.data.rows;
   }
   if(restore&&restoringRecovery)return true;
   accountPending=data.active!==true;
   me={id:data.id,role:data.role,name:data.name||session.user.email,email:session.user.email};
   key=me.id;cloudOffline=false;cloudConnected=true;route='home';
   if(accountPending){
     clearLease();try{sessionStorage.setItem(pendingSessionKey,JSON.stringify({id:actor,expires:Date.now()+8*3600000}))}catch{}
     db={items:{},queue:[],conflicts:[]};
     render();return true;
   }
   load();
   if(snapshot){
     const permitted=Object.fromEntries(snapshot.map(r=>[r.id,r]));
     db.items=permitted;
     for(const q of db.queue){
       const moduleForKind={record:'records',state:'records',notification:'bell',profile:'user',permission:'shield',config:'settings'};
       if(!Object.hasOwn(moduleForKind,q.kind)||!allowed(moduleForKind[q.kind]))continue;
       if(q.kind==='profile'&&(q.id!==me.id||q.data?.userId!==me.id))continue;
       // Existing pending edits may not be displayed if fresh permissions hide their source.
       if(q.base_rev>0&&!permitted[q.id])continue;
       permitted[q.id]=q;
     }
     db.items=permitted;lastSync=now();persist();
   }
   try{sessionStorage.removeItem(pendingSessionKey)}catch{}
   rememberLease(trusted);
   if(restore)restoreRoute();else rememberRoute();
   if(offer&&typeof resetNoticeSession==='function')resetNoticeSession();
   if(offer)log('Inicio de sesión','Acceso');
   render();
   if(!snapshot||db.queue.length)sync();
   if(offer)window.SITRA_PWA?.offer();
   return true;
 }catch(error){
   if(restore)throw error;
   toast('No se pudo validar la cuenta en Supabase',true);return false;
 }
}
function cloudAuthReady(){if(!cloudConfigured){modal('Conexión pendiente','<p>Ingresá con la cuenta de demostración, abrí Integraciones → Supabase, completá la clave publicable y pulsá Guardar y aplicar. También podés publicar config.js para todos los equipos.</p>');return false}if(!navigator.onLine){toast('Esta operación requiere Internet.',true);return false}if(!sb){toast('No se cargó la biblioteca de Supabase. Volvé a cargar con Internet.',true);return false}return true}
function authRedirect(){return typeof oauthReturnUrl==='function'?oauthReturnUrl():location.origin+location.pathname}
async function google(){if(!accepted()||!cloudAuthReady())return;try{sessionStorage.setItem('accepted','yes');sessionStorage.setItem(trustKey,$('#trustedDevice')?.checked?'yes':'no');let {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:authRedirect()}});if(error)throw error}catch(err){sessionStorage.removeItem('accepted');sessionStorage.removeItem(trustKey);toast('Google: '+err.message,true)}}
function validAuthEmail(value){let email=String(value||'').trim();return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)?email:''}
function signup(){
 if(!accepted()||!cloudAuthReady())return;
 modal('Crear cuenta','<p>Te enviaremos un código de 6 dígitos. El acceso queda sujeto a aprobación del administrador.</p>'+field('Correo electrónico','signupEmail','','email','required'),async()=>{
  const email=validAuthEmail($('#signupEmail').value);
  if(!email)return toast('Ingresá un correo válido.',true);
  try{
   const {error}=await sb.auth.signInWithOtp({email,options:{shouldCreateUser:true}});
   if(error)throw error;
   signupCode(email);
  }catch(err){toast('No se pudo solicitar el código. Intentá de nuevo más tarde.',true)}
 },'Enviar código');
}
function signupCode(email){
 modal('Código de acceso','<p>Ingresá el código de 6 dígitos que recibiste. Revisá también Spam.</p>'+field('Código de verificación','otp','','text','inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required'),async()=>{
  const token=$('#otp').value.trim();
  if(!/^[0-9]{6}$/.test(token)){toast('Ingresá los 6 dígitos del correo.',true);return signupCode(email)}
  try{
   const {data,error}=await sb.auth.verifyOtp({email,token,type:'email'});
   if(error||!data?.session)throw new Error('Código no verificado');
   passwordPrompt('Definir contraseña',data.session);
  }catch{toast('No se pudo verificar el código. Revisalo o solicitá uno nuevo.',true);signupCode(email)}
 },'Verificar');
}
function passwordPrompt(title,session){modal(title,field('Nueva contraseña (mínimo 12 caracteres)','np','','password','minlength="12" required'),async()=>{let password=$('#np').value;if(password.length<12)return runSaveProcess('Guardando contraseña',()=>({kind:'error',message:'La contraseña debe tener al menos 12 caracteres.',after:()=>passwordPrompt(title,session)}));return runSaveProcess('Guardando contraseña',async p=>{p.step(50,'Actualizando la contraseña en Supabase');const {error}=await sb.auth.updateUser({password});if(error)return {kind:'error',message:error.message,after:()=>passwordPrompt(title,session)};return {message:'Contraseña actualizada y confirmada por Supabase.',after:()=>startCloud(session)}})},'Guardar');const d=$('#modal'),previous=d.onclose;d.onclose=()=>{if(d.returnValue==='ok')previous();else sb.auth.signOut().catch(()=>{})}}
function recover(){if(!cloudAuthReady())return;modal('Recuperar contraseña','<p>Ingresá el correo de tu cuenta.</p>'+field('Correo electrónico','recoverEmail',validAuthEmail($('#email')?.value)||'','email','required'),async()=>{let email=validAuthEmail($('#recoverEmail').value);if(!email)return toast('Ingresá un correo válido.',true);try{let {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:authRedirect()});if(error)throw error;modal('Solicitud enviada','<p>Si corresponde, recibirás las instrucciones por correo. Revisá también Spam.</p>')}catch(err){toast('No se pudo solicitar el recupero: '+err.message,true)}},'Enviar instrucciones')}

async function logout(){
 if(!me)return;try{sessionStorage.removeItem(routeKey())}catch{}if(typeof resetNoticeSession==='function')resetNoticeSession();const pending=cloudConfigured&&db.queue.length;if(pending)toast('Los cambios pendientes quedan guardados; se enviarán al volver a iniciar sesión.');
 log('Cerrar sesión','Acceso');await sync();clearLease();window.SITRA_PWA?.nextLogin();if(sb){try{await sb.auth.signOut({scope:'local'})}catch{}}
 selected.clear();selectedOwner=null;me=null;accountPending=false;document.body.classList.remove('account-pending');document.querySelector('#pendingGate')?.remove();cloudConnected=false;cloudOffline=false;route='home';loginScreen()
}
// Keep the user's viewport on same-table renders, including background sync.
function captureTableScroll(){
 const wrap=$('#table .tablewrap');
 if(!wrap?.dataset||wrap.dataset.sitraTableRoute!==route||wrap.dataset.sitraTableOwner!==me?.id)return null;
 const viewport=document.scrollingElement;
 return {route,owner:me.id,left:wrap.scrollLeft,top:wrap.scrollTop,viewportLeft:viewport?.scrollLeft,viewportTop:viewport?.scrollTop};
}
function restoreTableScroll(saved){
 if(!saved||saved.route!==route||saved.owner!==me?.id)return;
 const wrap=$('#table .tablewrap');
 if(!wrap?.dataset||wrap.dataset.sitraTableRoute!==saved.route||wrap.dataset.sitraTableOwner!==saved.owner)return;
 // Synchronous restore after DOM replacement. Native browser clamps to the new scroll range.
 // No deferred animation or listener overwrites a later user scroll.
 wrap.scrollLeft=saved.left;wrap.scrollTop=saved.top;
 const viewport=document.scrollingElement;if(viewport&&Number.isFinite(saved.viewportTop)){viewport.scrollTop=saved.viewportTop;viewport.scrollLeft=saved.viewportLeft}
}
function go(r){if(!allowed(r))return toast('Sin permiso',true);const switching=route!==r;route=r;search='';page=1;filter='Todos';rememberRoute();log('Consultar',r);render();if(switching&&document.scrollingElement){document.scrollingElement.scrollTop=0;document.scrollingElement.scrollLeft=0}}
function avatar(){let p=list('profile').find(x=>x.userId===me.id);return p?.photo?'<img class="avatar" src="'+e(p.photo)+'" alt="Foto">':'<span class="avatar">'+e(me.name.slice(0,2).toUpperCase())+'</span>'}
const notifications=()=>list('notification').filter(n=>n.to==='Todos'||n.to===me.email||n.from===me.email||me.role==='SuperAdmin'),unread=()=>notifications().filter(n=>!(n.readBy||[]).includes(me.email)).length;
function render(){if(!me)return loginScreen();if(accountPending)return applyPendingGate();const savedScroll=captureTableScroll();if(typeof SitraChat!=='undefined')SitraChat.mount();settings={...defs,...(list('config')[0]||{})};theme();document.title=settings.title+' · '+settings.subtitle;document.querySelector('link[rel=icon]').href=settings.favicon;let nav=modules.filter(m=>allowed(m[0])).map(m=>'<button class="nav '+(route===m[0]?'active':'')+'" title="'+e(m[1])+'" aria-label="'+e(m[1])+'" onclick="go(\''+m[0]+'\')">'+icon(m[0])+'<span>'+m[1]+'</span></button>').join(''),preview=notifications().slice(-4).reverse().map(n=>'<div><strong>'+e(n.title)+'</strong> · '+((n.readBy||[]).includes(me.email)?'Leída':'Nueva')+'<br><small>'+e(n.message)+'</small></div>').join('')||'Sin notificaciones';$('#root').innerHTML='<header class="top"><div class="brand"><button id="brandMenu" class="brand-trigger" type="button" aria-label="SITRA, expandir o contraer menú lateral" aria-expanded="false" aria-controls="sitraSidebar" onclick="brandAction()"><img src="'+e(settings.logo)+'" alt="SITRA"></button><div><strong>'+e(settings.title)+'</strong><small>'+e(settings.subtitle)+'</small></div></div><span class="spacer"></span><span class="badge">'+e(me.role)+'</span><div class="tools"><span class="fullscreen">'+ib('expand','fullscreen()','Pantalla completa')+'</span>'+ib(document.body.classList.contains('dark')?'sun':'moon','toggleTheme()','Tema')+'<div class="bellwrap"><button class="iconbtn" onclick="go(\'bell\')">'+icon('bell')+'<span class="count">'+unread()+'</span></button><div class="preview"><strong>Notificaciones</strong>'+preview+'</div></div><button class="iconbtn" onclick="go(\'user\')">'+avatar()+'</button>'+ib('logout','logout()','Salir')+'</div></header><div class="shell"><aside id="sitraSidebar" aria-label="Menú lateral">'+nav+'<div class="aside-bottom"><div id="syncStatus" class="status"></div><button class="nav" title="Sincronizar" aria-label="Sincronizar" onclick="manualSync()">'+icon('refresh')+'<span>Sincronizar</span></button><button class="nav" title="Conflictos de sincronización" aria-label="Conflictos de sincronización" onclick="resolveConflicts()">'+icon('info')+'<span>Conflictos: <b id="conflictCount">'+db.conflicts.length+'</b></span></button><div class="aside-version">Versión '+e(C.version)+' · Tucumán</div></div>'+(typeof sidebarToggleMarkup==='function'?sidebarToggleMarkup():'')+'</aside><main><div id="offlineBanner" class="offline-banner" hidden></div>'+(typeof extraNoticeMarkup==='function'?extraNoticeMarkup():'<div class="notice">Extraoficial · No sustituye sistemas oficiales.</div>')+'<div id="content"></div><footer class="footer">'+e(settings.footer)+'</footer></main></div>'+(typeof mobileNavigation==='function'?mobileNavigation():'');if(typeof applyDesktopSidebar==='function')applyDesktopSidebar();status();({home:dashboard,records,users,shield:roles,user:profile,bell:notices,settings:system,integrations:typeof integrations==='function'?integrations:dashboard,audit}[route]||dashboard)();if(typeof mountTools==='function')mountTools();restoreTableScroll(savedScroll)}
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.()}
function applyPendingGate(){
 if(!accountPending||!me)return;
 $('#root').innerHTML='';if(typeof SitraChat!=='undefined')SitraChat.clearSession();if(typeof mountTools==='function')mountTools();
 document.body.classList.add('account-pending');
 let gate=document.querySelector('#pendingGate');if(gate)return;
 gate=document.createElement('section');gate.id='pendingGate';gate.className='pending-gate';gate.setAttribute('role','alertdialog');gate.setAttribute('aria-modal','true');
 gate.innerHTML='<div class="pending-card">'+icon('clock')+'<h2>Cuenta en verificación</h2><p>Tu registro fue recibido correctamente. Un SuperAdmin debe habilitar tu cuenta antes de que puedas ejecutar acciones.</p><p>La revisión puede demorar hasta <strong>48 horas hábiles</strong>.</p><small>Podés cerrar sesión y volver a ingresar más tarde. Recibirás acceso cuando tu cuenta sea habilitada.</small><button class="primary" onclick="logout()">Cerrar sesión</button></div>';
 document.body.appendChild(gate)
}
const heading=(t,s,a='')=>'<div class="heading"><div><h1>'+e(t)+'</h1><p>'+e(s)+'</p></div><div class="actions">'+a+'</div></div>',field=(l,id,v='',type='text',extra='')=>'<label class="field">'+e(l)+'<input id="'+id+'" type="'+type+'" value="'+e(v)+'" '+extra+'></label>',sel=(l,id,vs,v)=>'<label class="field">'+e(l)+'<select id="'+id+'">'+vs.map(x=>'<option '+(x===v?'selected':'')+'>'+e(x)+'</option>').join('')+'</select></label>',late=r=>r.estado!=='Rendido'&&r.vencimiento&&r.vencimiento<date();
function dashboard(){let rs=list('record'),ms=[['records',rs.length,'Registros totales'],['clock',rs.filter(late).length,'Atrasados'],['office',rs.filter(r=>r.estado==='En otra oficina').length,'En otra oficina'],['check',rs.filter(r=>r.estado==='Rendido').length,'Rendidos']];$('#content').innerHTML=heading('Dashboard','Resumen operativo · '+date(),btn('Nuevo registro','plus',"go('records');editRecord()",'primary'))+'<div class="cards" style="margin-top:20px">'+ms.map(m=>'<div class="card"><span class="symbol">'+icon(m[0])+'</span><strong class="value">'+m[1]+'</strong><label>'+m[2]+'</label></div>').join('')+'</div><div class="grid2" style="margin-top:16px"><section class="panel"><h2>Registros por estado</h2>'+['Pendiente','En revisión','En otra oficina','Rendido'].map(s=>{let n=rs.filter(r=>r.estado===s).length;return '<div class="barline"><span>'+s+'</span><div class="bar"><i style="width:'+(rs.length?100*n/rs.length:0)+'%"></i></div><b>'+n+'</b></div>'}).join('')+'</section><section class="panel"><h2>Importes registrados</h2><strong style="font-size:30px">'+money(rs.reduce((s,r)=>s+Number(r.importe||0),0))+'</strong><p class="muted">Total auxiliar de registros visibles.</p><p>Última sincronización: '+e(fmt(lastSync))+'</p><p>'+db.queue.length+' pendientes · '+db.conflicts.length+' conflictos</p></section></div><section class="panel" style="margin-top:16px"><h2>Registros recientes</h2>'+rs.slice(-5).reverse().map(r=>'<div style="display:flex;justify-content:space-between;padding:11px 0;border-bottom:1px solid var(--border)"><span><b>'+e(r.expediente)+'</b> · '+e(r.concepto)+'</span><span class="tag">'+e(r.estado)+'</span></div>').join('')+'</section>'}
const baseCols=[['expediente','Expediente'],['fecha','Fecha'],['concepto','Concepto'],['importe','Importe (ARS)'],['oficina','Oficina'],['estado','Estado'],['vencimiento','Vencimiento'],['observaciones','Observaciones'],['origen','Hoja origen']],userCols=[['name','Nombre'],['email','Correo'],['role','Rol'],['active','Activo']],noticeCols=[['title','Asunto'],['message','Mensaje'],['from','Remitente'],['to','Destinatario'],['created','Fecha'],['read','Lectura']],auditCols=[['at','Fecha y hora'],['actor','Usuario'],['action','Acción'],['area','Módulo'],['detail','Detalle']];
const defaultStates=[['Pendiente','#d9a321'],['Revisado','#1686be'],['Aprobado','#12855c'],['Devuelto','#a66b19'],['Rechazado','#b7413e'],['En otra oficina','#4779aa'],['Rendido','#12855c'],['En revisión','#1686be']];
function states(){return [...defaultStates,...list('state').map(x=>[x.name,x.color])]}
function recordCols(){let seen=new Map(baseCols);for(let r of list('record'))for(let [k,v] of Object.entries(r.extra||{}))if(!seen.has('extra:'+k))seen.set('extra:'+k,k);return [...seen]}
let tableState={},currentRows=[],selected=new Set(),selectedOwner=null;
const tablePageSizes=[5,10,25,50,100,250,500,1000],pageSizesByKind=new Map();
function changeTableSize(input){const n=Number(input);if(!tablePageSizes.includes(n))return;size=n;pageSizesByKind.set(tableState.kind,n);page=1;renderTable()}
function changeTablePage(delta){page=Math.max(1,Math.min(Math.ceil(currentRows.length/size)||1,page+delta));renderTable()}
function changeTableSearch(value){search=value;page=1;renderTable(true)}
function changeTableFilter(value){filter=value;page=1;renderTable()}
function currentPageRows(){return currentRows.slice((page-1)*size,page*size)}
function val(r,k){return k.startsWith('extra:')?r.extra?.[k.slice(6)]:r[k]}
function cell(r,k){let v=val(r,k);if(k==='estado'){let color=states().find(x=>x[0]===v)?.[1]||'#64748b';if(!/^#[0-9a-f]{6}$/i.test(color))color='#64748b';return '<span class="tag" style="background:'+color+'22;color:var(--text);border-left:4px solid '+color+'">'+e(v)+'</span>'}if(k==='importe')return e(money(v));if(['at','created'].includes(k))return e(fmt(v));return e(v??'—')}
function tableHtml(rows,cols,kind,actions,filters=[]){tableState={rows,cols,kind,actions,filters};size=pageSizesByKind.get(kind)||10;if(selectedOwner!==me?.id){selected.clear();selectedOwner=me?.id}if(kind==='record'){const available=new Set(rows.map(r=>r.id));for(const id of selected)if(!available.has(id))selected.delete(id)}currentRows=rows.filter(r=>(filter==='Todos'||Object.values(r).some(v=>String(v)===filter))&&norm(JSON.stringify(r)).includes(norm(search)));let max=Math.max(1,Math.ceil(currentRows.length/size));page=Math.max(1,Math.min(page,max));let pg=()=>'<div class="pager"><span>'+ (currentRows.length?(page-1)*size+1:0)+'–'+Math.min(page*size,currentRows.length)+' de '+currentRows.length+'</span><div class="actions"><label>Filas <select aria-label="Filas por página" onchange="changeTableSize(this.value)">'+tablePageSizes.map(n=>'<option value="'+n+'" '+(n===size?'selected':'')+'>'+n+'</option>').join('')+'</select></label><button '+(page===1?'disabled':'')+' aria-label="Página anterior" onclick="changeTablePage(-1)">'+icon('left')+'</button>'+page+' / '+max+'<button '+(page===max?'disabled':'')+' aria-label="Página siguiente" onclick="changeTablePage(1)">'+icon('right')+'</button></div></div>';return '<div class="panel tablepanel"><div class="tabletools"><input id="search" class="search" placeholder="Buscar en todos los campos…" value="'+e(search)+'" oninput="changeTableSearch(this.value)">'+(filters.length?'<select style="width:auto" onchange="changeTableFilter(this.value)">'+['Todos',...filters].map(x=>'<option '+(filter===x?'selected':'')+'>'+e(x)+'</option>').join('')+'</select>':'')+'<div class="actions">'+(kind==='record'?btn('Importar','upload','importFile()')+btn('Seleccionar todos','check','selectAll()')+btn('Eliminar ('+selected.size+')','trash','deleteSelected()','danger'):'')+btn('Exportar','download','exportPopup()')+'</div></div>'+pg()+'<div class="tablewrap" data-sitra-table-route="'+e(route)+'" data-sitra-table-owner="'+e(me?.id)+'"><table><thead><tr>'+(kind==='record'?'<th><input type="checkbox" aria-label="Seleccionar página" '+(currentPageRows().length&&currentPageRows().every(r=>selected.has(r.id))?'checked':'')+' onclick="selectPage(this.checked)"></th>':'')+cols.map(c=>'<th>'+e(c[1])+'</th>').join('')+(actions?'<th>Acciones</th>':'')+'</tr></thead><tbody>'+currentPageRows().map(r=>'<tr>'+(kind==='record'?'<td><input type="checkbox" '+(selected.has(r.id)?'checked':'')+' onchange="toggleSelect(\''+r.id+'\',this.checked)"></td>':'')+cols.map(([k])=>'<td>'+cell(r,k)+'</td>').join('')+(actions?'<td>'+actions(r)+'</td>':'')+'</tr>').join('')+(!currentRows.length?'<tr><td colspan="'+(cols.length+2)+'" class="empty">No hay resultados.</td></tr>':'')+'</tbody></table></div>'+pg()+'</div>'}
function renderTable(focus=false){const savedScroll=captureTableScroll();let pos=$('#search')?.selectionStart;$('#table').innerHTML=tableHtml(tableState.rows,tableState.cols,tableState.kind,tableState.actions,tableState.filters);if(focus){$('#search').focus({preventScroll:true});$('#search').setSelectionRange(pos,pos)}restoreTableScroll(savedScroll)}
function showTable(h,rs,cols,k,acts,fs=[]){$('#content').innerHTML=h+'<div id="table" style="margin-top:18px">'+tableHtml(rs,cols,k,acts,fs)+'</div>'}
function toggleSelect(id,on){on?selected.add(id):selected.delete(id);renderTable()}function selectPage(on){currentPageRows().forEach(r=>on?selected.add(r.id):selected.delete(r.id));renderTable()}function selectAll(){if(currentRows.every(r=>selected.has(r.id)))currentRows.forEach(r=>selected.delete(r.id));else currentRows.forEach(r=>selected.add(r.id));renderTable()}function deleteSelected(){if(!selected.size)return toast('Seleccioná registros',true);ask('Eliminar seleccionados','Se eliminarán '+selected.size+' registros.',()=>{selected.forEach(id=>{if(db.items[id]?.kind==='record')save('record',db.items[id].data,id,true)});selected.clear();render()})}
function records(){showTable(heading('Registros','Formulario unificado de expedientes y rendiciones',btn('Estados','settings','newState()')+btn('Nuevo registro','plus','editRecord()','primary')),list('record'),recordCols(),'record',r=>ib('info',"viewRecord('"+r.id+"')",'Ver')+ib('edit',"editRecord('"+r.id+"')",'Editar')+ib('trash',"remove('record','"+r.id+"')",'Eliminar'),states().map(x=>x[0]))}
function viewRecord(id){let r=list('record').find(x=>x.id===id);modal('Detalle del registro',recordCols().map(([k,l])=>'<p><b>'+e(l)+':</b> '+e(val(r,k)||'—')+'</p>').join(''),null,'Cerrar')}
function newState(){modal('Nuevo estado',field('Nombre','sn','','text','required')+field('Color','sc','#1686be','color'),()=>{let name=$('#sn').value.trim();if(!name)return saveValidationError('Ingresá un nombre.');if(states().some(x=>norm(x[0])===norm(name)))return saveValidationError('Estado duplicado.');return saveExplicit('Guardando estado','state',{name,color:$('#sc').value})},'Guardar')}
function editRecord(id){let r=list('record').find(x=>x.id===id)||{}, extras=recordCols().filter(([k])=>k.startsWith('extra:'));modal(id?'Editar registro':'Nuevo registro',catalogField('Expediente / identificador','exp','expediente',r.expediente,true)+field('Fecha','fecha',r.fecha||date(),'date')+field('Concepto','concepto',r.concepto)+field('Importe','importe',r.importe??0,'number','min="0" step="0.01"')+catalogField('Oficina','oficina','oficina',r.oficina||'Tesorería')+sel('Estado','estado',states().map(x=>x[0]),r.estado)+field('Vencimiento','vencimiento',r.vencimiento,'date')+catalogField('Observaciones','obs','observaciones',r.observaciones)+catalogField('Hoja de origen','origen','origen',r.origen)+extras.map(([k,l],i)=>field(l,'extra'+i,val(r,k))).join(''),()=>{let d={expediente:$('#exp').value.trim(),fecha:$('#fecha').value,concepto:$('#concepto').value,importe:Number($('#importe').value),oficina:catalogCanonical('oficina',$('#oficina').value),estado:$('#estado').value,vencimiento:$('#vencimiento').value,observaciones:catalogCanonical('observaciones',$('#obs').value),origen:catalogCanonical('origen',$('#origen').value),extra:Object.fromEntries(extras.map(([k],i)=>[k.slice(6),$('#extra'+i).value]))};if(!d.expediente)return saveValidationError('Ingresá un identificador.');if(list('record').some(x=>x.id!==id&&norm(x.expediente)===norm(d.expediente)))return saveValidationError('Identificador duplicado.');return saveExplicit('Guardando registro','record',d,id)},'Guardar')}
function remove(kind,id){ask('Eliminar','La eliminación se sincroniza mediante una marca persistente.',()=>{save(kind,db.items[id].data,id,true);selected.delete(id);render()})}
function users(){let rs=sb?list('user_view'):[{id:'demo-admin',name:me.name,email:me.email,role:me.role,active:true},...list('account')];showTable(heading('Usuarios','Gestión de cuentas',!sb?btn('Nuevo usuario demo','plus','editUser()','primary'):''),rs,userCols,'user',r=>r.id==='demo-admin'?'—':ib('edit',"editUser('"+r.id+"')",'Editar')+(!sb?ib('trash',"remove('account','"+r.id+"')",'Eliminar'):''))}
function editUser(id){let r=(sb?list('user_view'):list('account')).find(x=>x.id===id)||{};modal('Usuario',field('Nombre','un',r.name,'text','required')+field('Correo','ue',r.email,'email','required')+sel('Rol','ur',['Contable','Referente','SuperAdmin'],r.role)+sel('Estado','ua',['Activo','Inactivo'],r.active===false?'Inactivo':'Activo'),async()=>{let d={name:$('#un').value,email:$('#ue').value,role:$('#ur').value,active:$('#ua').value==='Activo'};if(!d.name.trim()||!validAuthEmail(d.email))return saveValidationError('Completá nombre y correo válido.');if(sb)return runSaveProcess('Guardando usuario',async p=>{if(!navigator.onLine)throw Error('La administración de usuarios requiere conexión. No se guardaron cambios.');if(d.email!==r.email)throw Error('No se permite cambiar el correo de una cuenta de Supabase desde esta pantalla.');p.step(50,'Enviando los cambios a Supabase');const {error}=await sb.rpc('sitra_admin_profile',{target:id,new_role:d.role,new_active:d.active,new_name:d.name});if(error)throw error;p.step(80,'Verificando la cuenta actualizada');try{await waitProcess(()=>!syncing,6000);await sync();const updated=list('user_view').find(u=>u.id===id);if(cloudConnected&&updated?.role===d.role&&updated?.active===d.active&&updated?.name===d.name)return {message:'Usuario actualizado y confirmado por Supabase.',after:()=>{if(me)render()}}}catch{}return {kind:'wait',message:'Supabase respondió al cambio, pero todavía no se pudo verificar la cuenta actualizada. Revisá Usuarios después de sincronizar.',after:()=>{if(me)render()}}});return saveExplicit('Guardando usuario','account',d,id)},'Guardar')}
function roles(){$('#content').innerHTML=heading('Roles y permisos','SuperAdmin: acceso completo')+'<div class="grid2" style="margin-top:18px">'+['Referente','Contable'].map(r=>'<section class="panel"><h2>'+r+'</h2>'+modules.filter(m=>!['settings','shield','audit','integrations'].includes(m[0])).map(m=>'<label class="field"><input type="checkbox" data-role="'+r+'" value="'+m[0]+'" '+((list('permission').find(x=>x.role===r)?.modules||perms[r]).includes(m[0])?'checked':'')+'> '+m[1]+'</label>').join('')+btn('Guardar permisos','check',"saveRole('"+r+"')",'primary')+'</section>').join('')+'</div>'}
function saveRole(role){return saveExplicit('Guardando permisos','permission',{role,modules:[...document.querySelectorAll('[data-role="'+role+'"]:checked')].map(x=>x.value)},role==='Referente'?'00000000-0000-4000-8000-000000000021' :'00000000-0000-4000-8000-000000000022')}
// Profile offices are editable and cached in the already account-scoped local DB.
const cleanProfileOffice=value=>String(value??'').normalize('NFC').trim().replace(/\s+/g,' ').slice(0,200);
const profileOfficeKey=value=>norm(cleanProfileOffice(value));
function uniqueProfileOffices(...sources){
  const names=new Map();
  for(const source of sources){
    if(!Array.isArray(source))continue;
    for(const value of source){
      if(typeof value!=='string')continue;
      const name=cleanProfileOffice(value),id=profileOfficeKey(name);
      if(id&&!names.has(id))names.set(id,name);
    }
  }
  return [...names.values()].sort((a,b)=>a.localeCompare(b,'es',{sensitivity:'base'}));
}
function profileOfficeCanonical(value){
  const name=cleanProfileOffice(value),id=profileOfficeKey(name);
  return uniqueProfileOffices(db.officeCatalog).find(x=>profileOfficeKey(x)===id)||name;
}
function rememberProfileOffice(value){
  const names=uniqueProfileOffices(db.officeCatalog,[value]);
  if(JSON.stringify(names)!==JSON.stringify(db.officeCatalog||[])){db.officeCatalog=names;persist()}
  refreshProfileOfficeOptions();
}
function profileOfficeOptions(current){
  const id=profileOfficeKey(current),names=uniqueProfileOffices(db.officeCatalog,[current]);
  return '<option value="none"'+(!id?' selected':'')+'>Sin oficina asignada</option>'+
    names.map(name=>'<option value="'+e('office:'+profileOfficeKey(name))+'"'+(profileOfficeKey(name)===id?' selected':'')+'>'+e(name)+'</option>').join('')+
    '<option value="new">Nueva oficina / editar</option>';
}
function profileOfficeField(current){
  return '<label class="field">Elegir oficina<select id="profile-office-select" aria-describedby="profile-office-help">'+profileOfficeOptions(current)+'</select></label>'+
    field('Oficina (editable)','po',current,'text','maxlength="200" autocomplete="organization" aria-describedby="profile-office-help"')+
    '<p id="profile-office-help" class="muted">Seleccioná una oficina existente o escribí una nueva. Al guardar, quedará disponible para elegirla nuevamente.</p>';
}
function refreshProfileOfficeOptions(){
  const select=$('#profile-office-select'),input=$('#po');if(!select||!input||route!=='user')return;
  // Do not overwrite the current value, even during an asynchronous refresh.
  select.innerHTML=profileOfficeOptions(input.value);
}
let profileOfficeFetch=null,profileOfficeFetchedAt=0,profileOfficeFetchedFor='';
async function fetchProfileOffices(){
  if(!cloudConfigured||!cloudConnected||!sb||!me||accountPending||route!=='user')return;
  const actor=me.id,actorKey=key,client=sb,stamp=Date.now(),scope=actorKey+':'+actor;
  if(profileOfficeFetch?.scope===scope||profileOfficeFetchedFor===scope&&stamp-profileOfficeFetchedAt<30000)return;
  const pending={scope};profileOfficeFetch=pending;profileOfficeFetchedFor=scope;profileOfficeFetchedAt=stamp;
  try{
    const {data,error}=await client.rpc('sitra_profile_offices');
    if(error||!Array.isArray(data)||!me||me.id!==actor||key!==actorKey||client!==sb)return;
    const names=uniqueProfileOffices(data,db.officeCatalog);
    if(JSON.stringify(names)!==JSON.stringify(db.officeCatalog||[])){db.officeCatalog=names;persist()}
    profileOfficeFetchedAt=Date.now();profileOfficeFetchedFor=scope;
    refreshProfileOfficeOptions();
  }catch{}finally{if(profileOfficeFetch===pending)profileOfficeFetch=null}
}
function bindProfileOffice(){
  const select=$('#profile-office-select'),input=$('#po');if(!select||!input)return;
  select.addEventListener('change',()=>{
    if(select.value==='none'){input.value='';return}
    if(select.value==='new'){input.focus();input.select?.();return}
    const selected=uniqueProfileOffices(db.officeCatalog,[input.value]).find(x=>'office:'+profileOfficeKey(x)===select.value);
    if(selected)input.value=selected;
  });
  input.addEventListener('input',()=>{
    const id=profileOfficeKey(input.value),existing=uniqueProfileOffices(db.officeCatalog).some(x=>profileOfficeKey(x)===id);
    select.value=id?(existing?'office:'+id:'new'):'none';
  });
  void fetchProfileOffices();
}
function profile(){let p=list('profile').find(x=>x.userId===me.id)||{};$('#content').innerHTML=heading('Mi perfil','Datos profesionales y cuenta')+'<section class="panel" style="margin-top:18px"><div class="profile">'+avatar()+'<div><h2>'+e(me.name)+'</h2><p>'+e(me.email)+' · '+e(me.role)+'</p><button onclick="photo()">Cambiar foto</button></div></div>'+field('Nombre profesional','pn',p.name||me.name)+field('Matrícula / legajo','pl',p.legajo)+field('Cargo','pc',p.cargo)+profileOfficeField(p.oficina||'')+btn('Guardar','check','saveProfile()','primary')+' '+btn('Cambiar contraseña','shield','changePassword()')+'</section>';bindProfileOffice()}
async function saveProfile(){const owner=me?.id,ownerKey=key;let p=list('profile').find(x=>x.userId===me.id)||{},office=typeof profileOfficeCanonical==='function'?profileOfficeCanonical($('#po').value):$('#po').value;const ok=await saveExplicit('Guardando perfil','profile',{...p,userId:me.id,name:$('#pn').value,legajo:$('#pl').value,cargo:$('#pc').value,oficina:office},p.id||(sb?me.id:'00000000-0000-4000-8000-000000000030'));if(ok&&me?.id===owner&&key===ownerKey&&typeof rememberProfileOffice==='function')rememberProfileOffice(office);return ok}
function photo(){let i=document.createElement('input');i.type='file';i.accept='image/png,image/jpeg,image/webp';i.onchange=()=>{let f=i.files[0];if(!f||f.size>500000)return toast('Máximo 500 KB',true);let rd=new FileReader();rd.onload=()=>{let p=list('profile').find(x=>x.userId===me.id)||{};save('profile',{...p,userId:me.id,photo:rd.result},p.id||(sb?me.id:'00000000-0000-4000-8000-000000000030'));render()};rd.readAsDataURL(f)};i.click()}
function changePassword(){if(!sb)return toast('Requiere Supabase',true);modal('Cambiar contraseña',field('Nueva contraseña','np','','password','minlength="12" required'),()=>{const password=$('#np').value;return runSaveProcess('Guardando contraseña',async p=>{if(password.length<12)throw Error('La contraseña debe tener al menos 12 caracteres.');if(!navigator.onLine)throw Error('El cambio de contraseña requiere conexión.');p.step(50,'Actualizando la contraseña en Supabase');const {error}=await sb.auth.updateUser({password});if(error)throw error;return {message:'Contraseña actualizada y confirmada por Supabase.'}})},'Guardar')}
function notices(){showTable(heading('Notificaciones','Bandeja y comunicaciones',btn('Nueva notificación','plus','editNotice()','primary'))+'<section id="sitra-chat-private-notices" hidden></section>',notifications().map(n=>({...n,read:(n.readBy||[]).includes(me.email)?'Leída':'Nueva'})),noticeCols,'notification',r=>ib('check',"readNotice('"+r.id+"')",'Marcar leída')+((r.from===me.email||me.role==='SuperAdmin')?ib('edit',"editNotice('"+r.id+"')",'Editar')+ib('trash',"remove('notification','"+r.id+"')",'Eliminar'):''),['Leída','Nueva']);if(typeof SitraChat!=='undefined')SitraChat.mountNotices()}
function readNotice(id){let n=list('notification').find(x=>x.id===id);save('notification',{...n,readBy:[...new Set([...(n.readBy||[]),me.email])]},id);render()}
function noticeRecipients(){
 const users=cloudConfigured?(allowed('users')?list('user_view'):[]):[{name:me.name,email:me.email,active:true},...list('account')];
 const seen=new Set();
 return users.filter(u=>{
  const email=String(u.email||'').trim(),key=email.toLowerCase();
  if(u.active!==true||!email||seen.has(key))return false;
  seen.add(key);return true;
 }).sort((a,b)=>String(a.name||a.email).localeCompare(String(b.name||b.email),'es'));
}
function selectedNoticeRecipients(all,boxes,manual=''){
 if(all)return ['Todos'];
 const addresses=new Map();
 for(const box of boxes)if(box.checked)addresses.set(box.value.toLowerCase(),box.value);
 const email=manual.trim();
 if(!addresses.size&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))addresses.set(email.toLowerCase(),email);
 return [...addresses.values()];
}
function editNotice(id){
 const n=id?list('notification').find(x=>x.id===id):null;
 if(id&&(!n||(n.from!==me.email&&me.role!=='SuperAdmin')))return toast('No podés editar esta notificación.',true);
 const users=n?[]:noticeRecipients();
 const recipients=n?'<p class="muted">Destinatario original: <b>'+e(n.to)+'</b></p>':
 '<fieldset class="notice-recipients"><legend>Destinatarios</legend><label class="notice-option"><input type="checkbox" id="noticeAll"><span>Todos los usuarios activos</span></label>'+
 (users.length?'<div class="notice-recipient-list">'+users.map(u=>'<label class="notice-option"><input type="checkbox" data-notice-user value="'+e(String(u.email).trim())+'"><span>'+e(u.name||u.email)+(u.name?'<small>'+e(u.email)+'</small>':'')+'</span></label>').join('')+'</div>':
 '<p class="muted">No hay un listado de usuarios activos disponible para tu sesión. Podés indicar un correo conocido o elegir Todos.</p>'+field('Correo de un destinatario','noticeManual','','email'))+
 '<p class="muted" id="noticeCount" role="status">Ningún destinatario seleccionado.</p></fieldset>';
 const sender=me.id;
 const checked=()=>Array.from(document.querySelectorAll('#modalBody input[data-notice-user]'));
 const targets=()=>n?[n.to]:selectedNoticeRecipients($('#noticeAll')?.checked,checked(),$('#noticeManual')?.value||'');
 modal('Notificación',field('Asunto','nt',n?.title,'text','required')+recipients+
 '<label class="field">Mensaje<textarea id="nm" required>'+e(n?.message)+'</textarea></label><p class="muted">El envío de correo depende de la configuración del servicio.</p>',()=>{
  if(me?.id!==sender||!allowed('bell'))return;
  const title=$('#nt').value.trim(),message=$('#nm').value.trim(),to=targets();
  if(!title||!message||!to.length)return saveValidationError('Completá el asunto, el mensaje y los destinatarios.');
  const created=n?.created||now();
  return saveExplicitRows('Guardando notificación',to.map(recipient=>({kind:'notification',id:n?.id,data:{title,to:recipient,message,from:n?.from||me.email,created,readBy:[]}})),'El estado de entrega por correo no se confirma en este guardado.');
 },n?'Guardar cambios':'Enviar');
 $('#modal').returnValue='';
 const all=$('#noticeAll'),manual=$('#noticeManual'),count=$('#noticeCount');
 const refresh=()=>{
  const to=targets();
  if(count)count.textContent=all?.checked?'Envío a todos los usuarios activos.':to.length===1?'1 destinatario seleccionado.':to.length+' destinatarios seleccionados.';
  $('#modalOK').disabled=!to.length||!$('#nt').value.trim()||!$('#nm').value.trim();
 };
 if(all)all.onchange=()=>{for(const box of checked())box.checked=all.checked;if(manual)manual.disabled=all.checked;refresh()};
 for(const box of checked())box.onchange=()=>{if(!box.checked&&all.checked)all.checked=false;refresh()};
 if(manual)manual.oninput=refresh;
 $('#nt').oninput=refresh;$('#nm').oninput=refresh;refresh();
}
function audit(){showTable(heading('Auditoría','Registro de eventos · hora Argentina'),list('audit').map(r=>({...r,action:typeof uiSpanish==='function'?uiSpanish(r.action):r.action,area:typeof uiSpanish==='function'?uiSpanish(r.area):r.area})).sort((a,b)=>b.at.localeCompare(a.at)),auditCols,'audit',null)}
function system(){let h=heading('Sistema','Configuración exclusiva del SuperAdmin')+'<div class="tabs" style="margin:18px 0">'+['Detalles','Zona horaria','Respaldo','Actualizaciones','Calculín'].map(x=>'<button class="'+(tab===x?'active':'secondary')+'" onclick="tab=\''+x+'\';system()">'+x+'</button>').join('')+'</div><section class="panel">';if(tab==='Detalles')h+=(typeof SitraChat!=='undefined'?SitraChat.settingsHtml():'')+field('Título','st',settings.title)+field('Subtítulo','ss',settings.subtitle)+field('Logo','sl',settings.logo)+field('Favicon','sf',settings.favicon)+field('Icono app (referencia)','si',settings.appIcon)+field('Footer','sft',settings.footer)+btn('Guardar','check','saveSettings()','primary')+(typeof resetNoticePreference==='function'?btn('Reactivar aviso','refresh','resetNoticePreference()'):'');if(tab==='Zona horaria')h+='<h2>Argentina</h2><p>America/Argentina/Tucuman · UTC−03:00.</p>';if(tab==='Respaldo')h+='<h2>Respaldo local</h2><p>Registros, cola y conflictos. Para respaldo integral consultar README.</p>'+btn('Descargar JSON','download','backup()','primary');if(tab==='Actualizaciones')h+=updatePanel();if(tab==='Calculín')h+=assistantSettings();$('#content').innerHTML=h+'</section>';if(tab==='Actualizaciones')loadUpdateHistory();if(tab==='Detalles'&&typeof SitraChat!=='undefined')SitraChat.bindSettings()}
function saveSettings(){return saveExplicit('Guardando configuración','config',{...(list('config')[0]||{}),title:$('#st').value,subtitle:$('#ss').value,logo:$('#sl').value,favicon:$('#sf').value,appIcon:$('#si').value,footer:$('#sft').value},'00000000-0000-4000-8000-000000000040')}
function download(data,name,type){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)}
function backup(){download(JSON.stringify({version:C.version,at:now(),data:db},null,2),'sitra-respaldo.json','application/json');log('Exportar','Respaldo')}
function exportRows(scope,state=tableState,filtered=currentRows){
 if(scope==='all')return state.rows;
 if(scope==='selected')return state.kind==='record'?state.rows.filter(r=>selected.has(r.id)):[];
 return filtered;
}
function exportPopup(){
 const owner=me?.id,kind=tableState.kind;
 const choices=[['filtered','Resultados filtrados · '+currentRows.length],['all','Todos los registros disponibles · '+tableState.rows.length]];
 if(kind==='record')choices.unshift(['selected','Registros seleccionados · '+exportRows('selected').length]);
 const initial=kind==='record'&&exportRows('selected').length?'selected':'filtered';
 modal('Exportar resultados','<p>Elegí el alcance. La exportación incluye todas las páginas del alcance elegido.</p>'+
 '<label class="field">Exportar<select id="exportScope">'+choices.map(([v,l])=>'<option value="'+v+'" '+(v===initial?'selected':'')+(v==='selected'&&!exportRows(v).length?' disabled':'')+'>'+e(l)+'</option>').join('')+'</select></label>'+
 sel('Formato','format',['CSV','Excel','PDF'],'CSV'),()=>{
  if(!me||me.id!==owner||tableState.kind!==kind||!allowed(route))return toast('La vista cambió. Volvé a abrir la exportación.',true);
  exportData($('#format').value,$('#exportScope').value);
 },'Exportar');
}
function safe(v){let s=String(v??'');return /^[=+\-@\t\r]/.test(s)?"'"+s:s}
function exportText(r,k){return ['at','created'].includes(k)?fmt(val(r,k)):String(val(r,k)??'')}
function pdfColumnWidth(k,label){
 if(['concepto','observaciones','message','detail','email'].includes(k))return 62;
 if(['expediente','actor','name','title','origen'].includes(k))return 43;
 if(String(label).length>28)return 48;
 return 31;
}
function pdfColumnGroups(cs,width){
 if(!cs.length)return [];
 const make=(c,i)=>({index:i,width:Math.min(width,pdfColumnWidth(c[0],c[1]))});
 const repeated=make(cs[0],0),groups=[];let current=[repeated],used=repeated.width;
 for(let i=1;i<cs.length;i++){
  const c=make(cs[i],i);
  if(current.length>1&&used+c.width>width){groups.push(current);current=[repeated];used=repeated.width}
  current.push(c);used+=c.width;
 }
 groups.push(current);return groups;
}
function exportPdf(cs,rs,name){
 if(!window.jspdf?.jsPDF||!window.jspdf.jsPDF.API?.autoTable)return toast('Librería PDF no disponible',true);
 const doc=new jspdf.jsPDF({orientation:'landscape',format:'a4',unit:'mm'});
 const w=doc.internal.pageSize.getWidth(),h=doc.internal.pageSize.getHeight(),margin=10,groups=pdfColumnGroups(cs,w-margin*2);
 const printedAt=fmt(now()),title=settings.title+' | '+settings.subtitle;
 const banner=(i)=>{
  doc.setFillColor(7,93,145);doc.rect(0,0,w,25,'F');doc.setTextColor(255);doc.setFontSize(13);
  doc.text(title,margin,8,{maxWidth:w-margin*2});
  doc.setFontSize(9);doc.text('Extraoficial · Solicitante: '+me.name+' · '+printedAt,margin,15,{maxWidth:w-margin*2});
  doc.text('Registros: '+rs.length+' · Bloque de columnas '+(i+1)+' / '+groups.length,margin,21,{maxWidth:w-margin*2});
 };
 groups.forEach((group,i)=>{
  if(i)doc.addPage();
  const total=group.reduce((n,c)=>n+c.width,0),scale=(w-margin*2)/total;
  doc.autoTable({
   head:[group.map(c=>cs[c.index][1])],
   body:rs.map(r=>group.map(c=>r[c.index])),
   columnStyles:Object.fromEntries(group.map((c,j)=>[j,{cellWidth:c.width*scale}])),
   margin:{left:margin,right:margin,top:30,bottom:14},startY:30,
   styles:{fontSize:9,overflow:'linebreak',cellPadding:2,valign:'top',lineWidth:.1,lineColor:[210,224,232]},
   headStyles:{fillColor:[7,93,145],textColor:255,fontStyle:'bold'},
   alternateRowStyles:{fillColor:[240,246,249]},showHead:'everyPage',rowPageBreak:'avoid',
   didDrawPage:()=>banner(i)
  });
 });
 const pages=doc.getNumberOfPages();
 for(let n=1;n<=pages;n++){doc.setPage(n);doc.setTextColor(70);doc.setFontSize(9);doc.text('Página '+n+' / '+pages,w-margin,h-6,{align:'right'})}
 doc.save(name+'.pdf');
 return true;
}
function exportData(f,scope='filtered'){
 const cs=tableState.cols,rows=exportRows(scope),heads=cs.map(c=>c[1]),rs=rows.map(r=>cs.map(([k])=>exportText(r,k))),name='SITRA-'+tableState.kind+'-'+date();
 if(!rows.length)return toast('No hay resultados para exportar',true);
 try{
  if(f==='CSV')download('\uFEFF'+[heads,...rs].map(r=>r.map(v=>'"'+safe(v).replaceAll('"','""')+'"').join(';')).join('\r\n'),name+'.csv','text/csv;charset=utf-8');
  else if(f==='Excel'){
   if(!window.XLSX)return toast('Librería Excel no disponible',true);
   const w=XLSX.utils.book_new();XLSX.utils.book_append_sheet(w,XLSX.utils.aoa_to_sheet([heads,...rs].map(r=>r.map(safe))),'Registros');XLSX.writeFile(w,name+'.xlsx');
  }else if(f==='PDF'){if(!exportPdf(cs,rs,name))return}
  else return toast('Formato no reconocido',true);
  log('Exportar',tableState.kind,f+' · '+rows.length+' registros');toast('Exportado');
 }catch(err){toast('No se pudo exportar: '+err.message,true)}
}
function csvParse(s){s=s.replace(/^\uFEFF/,'');let sep=s.split(/\r?\n/)[0].includes(';')?';':',',out=[],row=[],v='',q=false;for(let i=0;i<s.length;i++){let c=s[i];if(c==='"'){if(q&&s[i+1]==='"'){v+='"';i++}else q=!q}else if(!q&&c===sep){row.push(v);v=''}else if(!q&&c==='\n'){row.push(v.replace(/\r$/,''));out.push(row);row=[];v=''}else v+=c}if(v||row.length){row.push(v);out.push(row)}return out}
function importFile(){let i=document.createElement('input');i.type='file';i.accept='.xls,.xlsx,.csv';i.onchange=async()=>{try{let f=i.files[0];if(!f)return;let sheets;if(f.name.toLowerCase().endsWith('.csv'))sheets=[[f.name,csvParse(await f.text())]];else{if(!window.XLSX)throw Error('Librería Excel no disponible');let w=XLSX.read(await f.arrayBuffer(),{type:'array'});sheets=w.SheetNames.map(n=>[n,XLSX.utils.sheet_to_json(w.Sheets[n],{header:1,raw:false,defval:''})])}let data=[],dupes=0,seen=new Set(list('record').map(r=>norm(r.expediente))),aliases={expediente:['expediente','nro expediente','numero expediente','expte','htc','h.t.c.','nro htc'],fecha:['fecha','fecha ingreso'],concepto:['concepto','detalle','descripcion','asunto'],importe:['importe','monto','importe (ars)'],oficina:['oficina','destino','sector'],estado:['estado'],vencimiento:['vencimiento'],observaciones:['observaciones','obs']};for(let [sheet,rows] of sheets){let start=rows.findIndex(r=>r.filter(x=>String(x).trim()).length>1);if(start<0)continue;let headers=rows[start].map((x,j)=>String(x||'Columna '+(j+1)).trim());for(let r of rows.slice(start+1)){if(!r.some(x=>String(x).trim()))continue;let d={origen:sheet,extra:{},estado:'Pendiente',importe:0};headers.forEach((h,j)=>{let k=Object.keys(aliases).find(k=>aliases[k].includes(norm(h)));let v=String(r[j]??'').trim();if(k&&v)d[k]=v;else if(v)d.extra[h]=v});if(!d.expediente){let str=JSON.stringify([sheet,r]);let hash=2166136261;for(let ch of str)hash=Math.imul(hash^ch.charCodeAt(0),16777619);d.expediente='IMP-'+(hash>>>0).toString(16).padStart(8,'0')}let k=norm(d.expediente);if(seen.has(k)){dupes++;continue}seen.add(k);let amt=String(d.importe);d.importe=Number(amt.includes(',')?amt.replace(/\./g,'').replace(',','.'):amt)||0;data.push(d)}}modal('Importación unificada','<p>'+sheets.length+' hojas · '+data.length+' registros candidatos · '+dupes+' duplicados omitidos.</p><p>Verificá el encabezado detectado y los identificadores antes de confirmar. Columnas adicionales se conservan.</p><pre style="white-space:pre-wrap;max-height:240px;overflow:auto">'+e(JSON.stringify(data.slice(0,3),null,2))+'</pre>',()=>{data.forEach(d=>save('record',d));render();toast(data.length+' registros importados')},'Importar')}catch(err){toast(err.message,true)}};i.click()}
async function checkUpdate(){return manualPwaUpdate()}
function installApp(){window.SITRA_PWA?.manual()}function resetInstall(){window.SITRA_PWA?.resetPreference();toast('La invitación volverá a mostrarse en el próximo inicio de sesión')}

function readLease({legacy=false}={}){
 try{
   const v=JSON.parse(sessionStorage.getItem(leaseKey)||localStorage.getItem(leaseKey)||'null');
   if(!v||!Number.isFinite(v.expires)||v.expires<=Date.now()||v.expires>Date.now()+8*3600000||!v.profile?.id||v.cloud!==cloudConfigured||!Object.hasOwn(perms,v.profile.role))return null;
   if(v.verified!==true){if(!legacy||!cloudConfigured)return null}
   else if(v.project!==(C.supabaseUrl||''))return null;
   return v;
 }catch{return null}
}
function rememberLease(trusted){
 if(!me||accountPending||(cloudConfigured&&!cloudConnected))return;
 if(trusted===undefined)trusted=offlineLease?.trusted||false;
 offlineLease={profile:{...me},cloud:cloudConfigured,project:C.supabaseUrl||'',verified:true,trusted,expires:Date.now()+Math.max(1,Math.min(8,Number(C.offlineHours)||8))*3600000};
 try{sessionStorage.setItem(leaseKey,JSON.stringify(offlineLease));if(trusted)localStorage.setItem(leaseKey,JSON.stringify(offlineLease));else localStorage.removeItem(leaseKey)}catch{}
}
function clearLease(){offlineLease=null;try{sessionStorage.removeItem(leaseKey);sessionStorage.removeItem(pendingSessionKey);localStorage.removeItem(leaseKey)}catch{}}
function readPendingSession(){try{const p=JSON.parse(sessionStorage.getItem(pendingSessionKey)||'null');return p?.id&&p.expires>Date.now()&&p.expires<=Date.now()+8*3600000?p:null}catch{return null}}
function resumeOffline(manual=false){
 const l=readLease();if(!l||accountPending)return false;
 // Offline resumption is not a new authentication; only restore an already verified bounded session.
 if(cloudConfigured&&cloudConnected&&navigator.onLine)return false;
 offlineLease=l;me=l.profile;key=cloudConfigured?me.id:'demo';load();cloudOffline=cloudConfigured;cloudConnected=false;restoreRoute();render();
 if(manual){toast('Sesión local recuperada');window.SITRA_PWA?.offer()}if(navigator.onLine)sync();return true
}
function showSessionBoot(){
 const status=$('#boot-status');
 if(status)status.textContent='Validando tu sesión…';
}
async function restoreSession(){
 if(me||authEntryStarted||restoringRecovery)return;
 const lease=readLease({legacy:true}),pending=readPendingSession();
 const expected=lease?.profile.id||pending?.id;
 if(!expected){clearLease();loginScreen();return}
 showSessionBoot();
 if(!cloudConfigured||!navigator.onLine||!sb){if(!resumeOffline())loginScreen();return}
 try{
   const {data,error}=await bootDeadline(sb.auth.getSession());
   if(authEntryStarted||restoringRecovery)return;
   if(error)throw error;
   if(!data?.session||data.session.user.id!==expected){clearLease();loginScreen();return}
   if(!await startCloud(data.session,{trusted:lease?.trusted||false,offer:false,restore:true})){clearLease();loginScreen()}
 }catch(error){
   if((!navigator.onLine||transientAuthError(error))&&resumeOffline())return;
   clearLease();loginScreen();
 }
}
async function initializeSession(){
 theme();
 // INITIAL_SESSION from Supabase only represents OAuth when the user started that flow.
 let oauthFlow=false,oauthTrusted=false;
 try{oauthFlow=sessionStorage.getItem('accepted')==='yes';oauthTrusted=sessionStorage.getItem(trustKey)==='yes'}catch{}
 const authHash=new URLSearchParams((location.hash||'').slice(1));
 const recoveryHint=authHash.get('type')==='recovery';
 let callbackResolve;
 const authCallback=oauthFlow||recoveryHint?new Promise(resolve=>{callbackResolve=resolve}):null;
 if(sb)sb.auth.onAuthStateChange((event,session)=>{
   if(event==='PASSWORD_RECOVERY'&&session&&!restoringRecovery){
     restoringRecovery=true;
     try{sessionStorage.removeItem('accepted');sessionStorage.removeItem(trustKey)}catch{}
     callbackResolve?.({recovery:true});
     setTimeout(()=>{
       const ui=$('#root');if(ui)ui.innerHTML='';
       passwordPrompt('Recuperar contraseña',session);
       const dialog=$('#modal'),closed=dialog.onclose;
       dialog.onclose=()=>{closed?.();if(dialog.returnValue!=='ok'){restoringRecovery=false;clearLease();loginScreen()}};
     },0);
   } else if(authCallback&&oauthFlow&&(event==='SIGNED_IN'||event==='INITIAL_SESSION')&&session){
     callbackResolve?.({session});
   }
 });
 try{
   if(authCallback&&sb){
     showSessionBoot();
     let result;
     // Wait for OAuth SDK to finish URL processing; never treat an old lease as fresh OAuth.
     try{result=await bootDeadline(authCallback)}catch{}
     try{sessionStorage.removeItem('accepted');sessionStorage.removeItem(trustKey)}catch{}
     if(restoringRecovery||result?.recovery)return;
     if(result?.session){
       authEntryStarted=true;
       if(!await startCloud(result.session,{trusted:oauthTrusted,offer:true}))loginScreen();
       return;
     }
   }
   await restoreSession();
 }finally{sessionBooting=false}
}
window.addEventListener('online',()=>{if(!sessionBooting){status();sync()}});
window.addEventListener('offline',()=>{cloudConnected=false;cloudOffline=true;if(me){if(!allowed(route))route='home';render()}else if(!sessionBooting)status()});
window.addEventListener('focus',()=>{if(me&&!sessionBooting)sync()});
setInterval(()=>{if(sessionBooting)return;if(me&&cloudConfigured&&offlineLease&&offlineLease.expires<Date.now()&&!cloudConnected){clearLease();me=null;accountPending=false;loginScreen();toast('Sesión offline vencida. Conectate a Internet para validarla.',true)}else sync()},8000);
initializeSession().catch(()=>{sessionBooting=false;if(!me&&!restoringRecovery)loginScreen()});
