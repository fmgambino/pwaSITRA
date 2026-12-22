/* UI helpers: normalized reusable values, Spanish audit, admin integrations. */
const UI_ES={home:'Inicio',dashboard:'Panel de control',records:'Registros',record:'Registros',users:'Usuarios',user_view:'Usuarios',account:'Usuarios',shield:'Roles y permisos',permission:'Roles y permisos',user:'Mi perfil',profile:'Mi perfil',bell:'Notificaciones',notification:'Notificaciones',settings:'Sistema',config:'Sistema',audit:'Auditoría',state:'Estados de registros',integrations:'Integraciones',calculin:'Calculín',sync:'Sincronización',login:'Inicio de sesión',logout:'Cierre de sesión',create:'Crear',update:'Editar',delete:'Eliminar',read:'Consultar',view:'Consultar',export:'Exportar',created:'Creado',updated:'Actualizado',deleted:'Eliminado',access:'Acceso',pending:'Pendiente',published:'Publicado',failed:'Fallido'};
function uiSpanish(value){let s=String(value??'');return UI_ES[s.toLowerCase()]||s}
const catalogKey=v=>norm(String(v||'').replace(/\s+/g,' '));
function catalogValues(key,current=''){let values=new Map();for(let r of list('record')){let s=String(r[key]??'').trim();if(s&&!values.has(catalogKey(s)))values.set(catalogKey(s),s)}if(String(current||'').trim()&&!values.has(catalogKey(current)))values.set(catalogKey(current),String(current).trim());return [...values.values()].sort((a,b)=>a.localeCompare(b,'es-AR'))}
function catalogField(label,id,key,current='',required=false){
 let values=catalogValues(key,current),v=String(current??'').trim();return '<div class="catalog-field"><label for="'+id+'_select">'+e(label)+(required?' *':'')+'</label><div class="catalog-row"><select id="'+id+'_select" onchange="catalogChoose(\''+id+'\')" aria-label="'+e(label)+'"><option value="">Seleccionar '+e(label.toLowerCase())+'</option>'+values.map(x=>'<option value="'+e(x)+'" '+(norm(x)===norm(v)&&v?'selected':'')+'>'+e(x)+'</option>').join('')+'</select><button type="button" class="secondary" onclick="catalogNew(\''+id+'\')" title="Agregar valor">'+icon('plus')+' Nuevo</button></div><div class="catalog-new" id="'+id+'_new" '+(v?'hidden':'')+'><input id="'+id+'" value="'+e(v)+'" placeholder="Ingresá un valor nuevo" '+(required?'required':'')+' aria-label="'+e(label)+' nuevo"><small>El valor se incorporará al desplegable al guardar el registro.</small></div></div>'
}
function catalogChoose(id){let s=$('#'+id+'_select'),i=$('#'+id),n=$('#'+id+'_new');i.value=s.value;n.hidden=!!s.value;if(!s.value)i.focus()}
function catalogNew(id){$('#'+id+'_select').value='';$('#'+id+'_new').hidden=false;let i=$('#'+id);i.value='';i.focus()}
function catalogCanonical(key,value){let v=String(value||'').trim().replace(/\s+/g,' ');return catalogValues(key).find(x=>norm(x.replace(/\s+/g,' '))===norm(v))||v}
function assistantSettings(){return '<h2>Calculín · Asistente virtual</h2><p class="muted">Asistencia contextual, recorrido guiado y voz en español. La ayuda local funciona sin internet.</p><div class="integration-card"><label class="switch-line"><input id="calcEnabledCfg" type="checkbox" '+(settings.assistantEnabled!==false?'checked':'')+'><span><b>Habilitar Calculín para los usuarios</b><small>El asistente se mostrará al iniciar sesión.</small></span></label><label class="switch-line"><input id="calcRemoteCfg" type="checkbox" '+(settings.assistantRemote===true?'checked':'')+'><span><b>Permitir consultas externas de Calculín</b><small>Requiere servicios configurados, cuota disponible y autorización de tratamiento. Solo preguntas sobre uso; no enviar datos reales.</small></span></label>'+btn('Guardar configuración','check','saveAssistantSettings()','primary')+'</div>'}
function saveAssistantSettings(){if(me?.role!=='SuperAdmin')return;let current=list('config')[0]||{},enabled=$('#calcEnabledCfg').checked;let d={...current,assistantEnabled:enabled,assistantRemote:enabled&&$('#calcRemoteCfg').checked};delete d.id;delete d.rev;return saveExplicit('Guardando configuración de Calculín','config',d,'00000000-0000-4000-8000-000000000040')}
function integrationCard(title,desc,body){return '<section class="integration-card"><h3>'+e(title)+'</h3><p class="muted">'+e(desc)+'</p>'+body+'</section>'}
function integrationStatus(status){return '<span class="integration-status">'+e(status)+'</span>'}
function integrations(){if(me?.role!=='SuperAdmin')return go('home');let callback=oauthReturnUrl(), url=C.supabaseUrl||"https://ojlmbdudwobmhyhnqaar.supabase.co", key=C.supabaseKey||'';
 $('#content').innerHTML=heading('Integraciones','Conexiones y configuración segura de servicios')+'<div class="integration-notice">'+icon('shield')+' Las claves privadas de los servicios de Calculín se envían mediante una sesión autenticada al servidor. Nunca se guardan en el navegador ni en GitHub.</div><div class="integrations-grid">'+
 integrationCard('Supabase','Base de datos, autenticación y sincronización.',integrationStatus(cloudConfigured?'Conexión activa':'Sin configurar')+field('Project URL','intUrl',url,'url','oninput="refreshGoogleCallback()"')+field('Clave publicable o anon','intKey',key,'password')+'<div class="actions">'+btn('Verificar conexión','refresh','testSupabaseConfig()')+btn('Guardar y aplicar','check','saveDeviceCloudConfig()','primary')+btn('Generar config.js','download','downloadCloudConfig()')+'</div><p id="intSupabaseResult" class="muted">Guardar y aplicar activa la conexión en este dispositivo. Para todos los dispositivos, publicá el config.js generado en docs/config.js.</p>')+
 integrationCard('Google OAuth','Acceso con Google mediante Supabase Auth.',googleIntegrationMarkup(callback,url))+
 integrationCard('EmailJS · GmailSITRA','Una plantilla general para correos y autenticación.',integrationStatus('Estado de Secrets por verificar')+field('Service ID','intMailService',readEmailRefs().service)+field('Template ID','intMailTemplate',readEmailRefs().template)+'<div class="actions">'+btn('Guardar referencias','check','saveEmailRefs()','primary')+btn('Configuración paso a paso','records','emailJsGuide()')+btn('Copiar parámetros','records','copyEmailSetup()')+'<a class="secondary integration-link" href="https://dashboard.emailjs.com/admin" target="_blank" rel="noopener">Abrir EmailJS</a></div><p class="muted">Las referencias se guardan en este navegador. Las claves privadas se cargan una sola vez en Supabase Secrets.</p>')+
 calcIntegrationCards()+
 integrationCard('GitHub Pages','Publicación y actualización de la PWA.',integrationStatus('Gestor de patches')+'<p><a href="'+e(oauthSiteUrl())+'" target="_blank" rel="noopener">'+e(oauthSiteUrl())+'</a></p><p class="muted">Repositorio: fmgambino/pwaSITRA · Rama predeterminada dev o main. En GitHub, Settings → Pages → GitHub Actions. Configurá SITRA_GITHUB_BRANCH=dev en Secrets; nunca pegues el token aquí.</p>'+'<p class="muted">Migraciones automáticas: habilitación inicial en GitHub Actions (GUIA_044.md). No requiere copiar SQL en cada actualización.</p>'+''+btn('Ir a actualizaciones','refresh',"go('settings');tab='Actualizaciones';system()"))+
 '<section class="integration-card"><h3>Diagnóstico de servicios</h3><p class="muted">Verifica la presencia de la configuración, no expone los valores ni envía correos.</p>'+btn('Verificar servicios','refresh','verifyIntegrations()','primary')+'<div id="integrationResults" aria-live="polite"></div></section></div>';
 void refreshCalcIntegrationStatus();
}
/* Provider keys are write-only in this interface. Do not persist, echo or log them. */
const calcProviderInfo={
 gemini:{name:'Gemini',desc:'Modelo de lenguaje de Google para preguntas de asistencia.',url:'https://aistudio.google.com/apikey',link:'Google AI Studio'},
 tavily:{name:'Tavily',desc:'Búsqueda de información pública en Internet.',url:'https://app.tavily.com/',link:'Tavily Dashboard'},
 groq:{name:'Groq',desc:'Proveedor alternativo para consultas de lenguaje.',url:'https://console.groq.com/keys',link:'GroqCloud'},
 openrouter:{name:'OpenRouter',desc:'Proveedor alternativo mediante modelos disponibles.',url:'https://openrouter.ai/settings/keys',link:'OpenRouter'}
};
function calcIntegrationCards(){
 return Object.entries(calcProviderInfo).map(([provider,meta])=>integrationCard(
 'Calculín · '+meta.name,meta.desc,
 '<p class="integration-status" id="provider-state-'+provider+'" role="status">Estado sin consultar</p>'+
 '<label class="field">Nueva API Key (no se muestra la guardada)<input id="provider-key-'+provider+'" aria-label="Nueva clave de '+e(meta.name)+'" maxlength="2000" type="password" autocomplete="off" autocapitalize="off" spellcheck="false"></label>'+
 '<label class="switch-line"><input id="provider-free-'+provider+'" type="checkbox"><span>Confirmo que la cuenta utiliza el plan gratuito, sin facturación habilitada.</span></label>'+
 '<div class="actions">'+btn('Guardar clave','check',"configureCalcProvider('"+provider+"')",'primary')+
 '<a class="secondary integration-link" href="'+meta.url+'" target="_blank" rel="noopener noreferrer">'+e(meta.link)+'</a></div>'+
 '<p id="provider-result-'+provider+'" class="muted" role="status">La clave se envía por conexión segura al servidor autorizado; no se guarda ni se recupera desde este dispositivo.</p>'+
 '<small class="muted">Revisá el plan y los límites en la cuenta del proveedor. No habilites servicios pagos sin autorización.</small>'
 )).join('')+'<section class="integration-card"><h3>Cuotas y disponibilidad de Calculín</h3><p class="muted">Se muestran los límites y estados informados por el servidor; la cuenta del proveedor puede tener otros límites.</p>'+btn('Actualizar estado de IA','refresh','refreshCalcIntegrationStatus()')+'<div id="provider-overview" role="status">Estado sin consultar</div></section>';
}
function calcIntegrationSession(){return me?.role==='SuperAdmin'&&!accountPending&&cloudConnected&&sb&&navigator.onLine!==false}
let calcAdminSequence=0,calcAdminSaving=false;
async function refreshCalcIntegrationStatus(){
 const overview=$('#provider-overview'),actor=me?.id,client=sb;
 if(!overview)return;
 const seq=++calcAdminSequence;
 const current=()=>seq===calcAdminSequence&&me?.id===actor&&me?.role==='SuperAdmin'&&sb===client&&$('#provider-overview')===overview;
 if(!calcIntegrationSession()){overview.textContent='Se necesita una sesión activa en Supabase.';return}
 overview.textContent='Consultando disponibilidad…';
 try{
  const {data,error}=await client.functions.invoke('calculin',{body:{action:'admin_status'}});
  if(!current())return;
  if(error||!data?.ok)throw Error('status');
  const quota=data.quota;
  if(!quota||typeof quota!=='object')throw Error('status');
  overview.textContent=calcQuotaLine(quota);
  for(const id of Object.keys(calcProviderInfo)){
   const node=$('#provider-state-'+id),p=Array.isArray(quota.providers)?quota.providers.find(x=>x?.id===id):null;
   const meta=Array.isArray(data.integrations)?data.integrations.find(x=>x?.id===id):null;
   const origin=meta?.source==='vault'?'Clave guardada en servidor':meta?.source==='environment'?'Configuración del servidor':'';
   if(node)node.textContent=(p?calcProviderLine(p):meta?.configured===true?'Configurado':meta?.configured===false?'Sin configurar':'Estado sin confirmar')+(origin?' · '+origin:'');
  }
 }catch{
  if(!current())return;
  overview.textContent='No se pudo verificar la disponibilidad de IA. Intentá nuevamente.';
  for(const id of Object.keys(calcProviderInfo)){const node=$('#provider-state-'+id);if(node)node.textContent='Estado sin confirmar'}
 }
}
async function configureCalcProvider(provider){
 if(!Object.hasOwn(calcProviderInfo,provider))return;
 const input=$('#provider-key-'+provider),confirmFree=$('#provider-free-'+provider),status=$('#provider-result-'+provider);
 let secret=input?.value.trim()||'';
 if(input)input.value=''; // Clear before any validation, await or error.
 const confirmed=confirmFree?.checked===true;if(confirmFree)confirmFree.checked=false;
 if(!status)return;
 if(!calcIntegrationSession()){status.textContent='Iniciá sesión como SuperAdmin con conexión a Supabase.';return}
 if(calcAdminSaving){status.textContent='Esperá a que termine el guardado anterior. La clave no se guardó.';return}
 if(!confirmed){status.textContent='Confirmá que la cuenta corresponde al plan gratuito e ingresá nuevamente la clave.';return}
 if(!secret||secret.length>2000){status.textContent='Ingresá una clave válida y volvé a pulsar Guardar.';return}
 const actor=me.id,client=sb;
 const current=()=>me?.id===actor&&me?.role==='SuperAdmin'&&sb===client&&$('#provider-result-'+provider)===status;
 calcAdminSaving=true;status.textContent='Guardando clave en el servidor…';
 try{
  const saved=await runSaveProcess('Guardando clave de '+calcProviderInfo[provider].name,async p=>{
   p.step(35,'Enviando configuración al servidor');
   let response;
   try{
    const pending=client.functions.invoke('calculin',{body:{action:'configure',provider,key:secret,freeTierConfirmed:true}});
    secret='';
    response=await pending;
   }catch{throw Error('No se confirmó el guardado. Volvé a ingresar la clave si querés reintentar.')}
   if(response.error||!response.data?.ok)throw Error('No se confirmó el guardado. Revisá la clave y la configuración del servidor.');
   return {message:'Clave guardada en el servidor. Verificá el estado del proveedor.'};
  });
  if(!current())return;
  if(!saved){status.textContent='No se confirmó el guardado. Revisá la clave y volvé a intentar.';return}
  status.textContent='Clave guardada. Consultando disponibilidad…';
  await refreshCalcIntegrationStatus();
  if(current())status.textContent='Clave guardada en el servidor. Revisá el estado para comprobar disponibilidad.';
 }catch{
  if(current())status.textContent='No se confirmó el guardado. Volvé a ingresar la clave si querés reintentar.';
 }finally{secret='';calcAdminSaving=false}
}
function validatedCloudInputs(){return validatePublicConnection($('#intUrl').value,$('#intKey').value)}
async function testSupabaseConfig(){let out=$('#intSupabaseResult');try{let {u,k}=validatedCloudInputs();out.textContent='Verificando…';let r=await fetch(u+'/auth/v1/settings',{headers:{apikey:k}});if(!r.ok)throw Error('HTTP '+r.status);let j=await r.json();out.textContent='Supabase respondió correctamente. Google OAuth: '+(j.external?.google?'habilitado':'no confirmado o deshabilitado')+'.';let gs=$('#intGoogleStatus');if(gs)gs.textContent=j.external?.google?'Google está habilitado según Supabase (falta probar el ingreso).':'Google no está habilitado o no se pudo confirmar.';refreshGoogleCallback()}catch(err){out.textContent=err.message}}
function downloadCloudConfig(){try{let {u,k}=validatedCloudInputs();let cfg={...C,siteUrl:oauthSiteUrl(),supabaseUrl:u,supabaseKey:k,demo:false,lan:false};download('window.SITRA_CONFIG='+JSON.stringify(cfg,null,2)+';\n','config.js','text/javascript');toast('Publicá el archivo en docs/config.js del repositorio.')}catch(err){toast(err.message,true)}}
async function copyIntegration(id){try{await navigator.clipboard.writeText($('#'+id).value);toast('Copiado')}catch{toast('Seleccioná y copiá manualmente.',true)}}
async function copyEmailSetup(){let m='EMAILJS_SERVICE_ID='+$('#intMailService').value.trim()+'\nEMAILJS_TEMPLATE_ID='+$('#intMailTemplate').value.trim()+'\nEMAILJS_PUBLIC_KEY=<configurar en Secrets>\nEMAILJS_PRIVATE_KEY=<configurar en Secrets>';try{await navigator.clipboard.writeText(m);toast('Parámetros copiados')}catch{toast('No se pudo acceder al portapapeles',true)}}
async function verifyIntegrations(){let node=$('#integrationResults');if(!sb||!cloudConnected){node.textContent='La comprobación central necesita Supabase activo.';return}node.textContent='Consultando…';try{let {data,error}=await sb.functions.invoke('integration-status',{body:{action:'status'}});if(error||!data?.ok)throw Error(data?.error||error?.message||'Función no disponible');node.innerHTML='<ul>'+Object.entries(data.services).map(([k,v])=>'<li>'+e(k)+': '+(v?'Configuración presente':'Pendiente')+'</li>').join('')+'</ul>'}catch(err){node.textContent=err.message}}

function emailJsGuide(){modal('Configurar EmailJS en Supabase','<ol class="setup-steps"><li>En EmailJS creá o revisá el servicio de Gmail y una plantilla general.</li><li>La plantilla debe aceptar: <code>to_email</code>, <code>to_name</code>, <code>subject</code>, <code>message</code> y <code>action_url</code>.</li><li>En Supabase abrí <b>Project Settings → Edge Functions → Secrets</b>.</li><li>Creá <code>EMAILJS_SERVICE_ID</code>, <code>EMAILJS_TEMPLATE_ID</code>, <code>EMAILJS_PUBLIC_KEY</code> y <code>EMAILJS_PRIVATE_KEY</code>.</li><li>Para los códigos de alta, configurá <b>Authentication → Auth Hooks → Send Email</b> con la función <code>send-auth-email</code>. Guardá su secreto completo como <code>SEND_EMAIL_HOOK_SECRET</code> y la URL de SITRA como <code>SITRA_PUBLIC_URL</code>.</li><li>El cuerpo de la plantilla debe incluir <code>{{message}}</code>. De vuelta en SITRA, pulsá <b>Verificar servicios</b> y probá el envío con una cuenta de prueba.</li></ol><p class="security-note">No pegues la clave privada en esta pantalla, GitHub ni archivos del ZIP.</p>')}
function geminiGuide(){modal('Configurar Gemini para Calculín','<ol class="setup-steps"><li>En Google AI Studio generá tu API Key.</li><li>En Supabase abrí <b>Project Settings → Edge Functions → Secrets</b>.</li><li>Creá <code>GEMINI_API_KEY</code> con tu clave.</li><li>Creá <code>GEMINI_MODEL</code> con el modelo elegido en esta pantalla.</li><li>En Sistema → Calculín habilitá la IA externa.</li><li>Ejecutá <b>Verificar servicios</b>. La clave nunca se descarga al dispositivo.</li></ol>')}
function geminiModelReference(){try{const value=localStorage.getItem('sitra-gemini-model');return !value||value==='gemini-2.5-flash-lite'?'gemini-3.5-flash-lite':value}catch{return 'gemini-3.5-flash-lite'}}
function saveGeminiModel(){return runSaveProcess('Guardando referencia de Gemini',async p=>{if(me?.role!=='SuperAdmin')throw Error('No autorizado.');const value=$('#geminiModel')?.value.trim();if(!/^gemini-[a-z0-9.-]+$/i.test(value||''))throw Error('Nombre de modelo no válido');p.step(50,'Guardando referencia local');localStorage.setItem('sitra-gemini-model',value);if(localStorage.getItem('sitra-gemini-model')!==value)throw Error('No se pudo guardar la referencia.');return {message:'Modelo guardado como referencia en este navegador. No se modificó el Secret GEMINI_MODEL del servidor.'}})}

let integrationCheck=0;
async function verifyIntegrationsV045(){
 const node=$('#integrationResults');
 if(!node)return;
 const request=++integrationCheck,client=sb,actor=me?.id;
 const current=()=>request===integrationCheck&&$('#integrationResults')===node&&sb===client&&me?.id===actor;
 if(!client||!cloudConnected){node.textContent='El diagnóstico necesita una conexión y sesión activa en Supabase.';return}
 node.textContent='Consultando servicios…';
 try{
  const {data,error}=await client.functions.invoke('integration-status',{body:{action:'status'}});
  if(error||!data?.ok)throw Error(await updateErrorMessage(data,error,'No se pudo obtener el estado de los servicios.'));
  if(!current())return;
  node.innerHTML='<ul class="service-results">'+Object.entries(data.services||{}).map(([k,v])=>'<li class="'+(v?'ok':'pending')+'">'+e(k)+': <b>'+(v?'Configuración presente':'Pendiente')+'</b></li>').join('')+'</ul>';
 }catch(err){
  if(!current())return;
  node.innerHTML='<div class="service-error"><b>No se pudo consultar el diagnóstico.</b><p>Verificá tu conexión o volvé a iniciar sesión. Si el error continúa, revisá que <code>integration-status</code> esté desplegada en Supabase. No hace falta volver a publicar SITRA.</p><small>'+e(err.message)+'</small></div>';
 }
}
verifyIntegrations=verifyIntegrationsV045;

document.addEventListener?.('click',ev=>{let button=ev.target?.closest?.('.top .tools button.iconbtn');if(!button||!button.querySelector('.avatar'))return;ev.preventDefault();ev.stopImmediatePropagation();if(!accountPending)photo()},true);

/* Mobile bottom navigation and lightweight drawer controls. */
function mobileNavigation(){const items=[['home','Inicio','home'],['records','Registros','records'],['bell','Notificaciones','bell'],['user','Perfil','user']];return '<div id="mobileBackdrop" class="mobile-backdrop" hidden onclick="toggleMobileMenu(false)"></div><nav class="mobile-dock" aria-label="Navegación móvil">'+items.map(([r,t,i])=>'<button type="button" class="dock-link '+(route===r?'active':'')+'" '+(allowed(r)?'onclick="go(\''+r+'\')"':'disabled')+' aria-label="'+e(t)+'" '+(route===r?'aria-current="page"':'')+'><span class="dock-icon">'+icon(i)+(r==='bell'&&unread()>0?'<span class="dock-count">'+e(unread()>99?'99+':unread())+'</span>':'')+'</span><span>'+e(t)+'</span></button>').join('')+'<button type="button" id="dockMenu" class="dock-link" aria-label="Abrir menú lateral" aria-expanded="false" aria-controls="sitraSidebar" onclick="toggleMobileMenu()"><span class="dock-icon">'+icon('menu')+'</span><span>Menú</span></button></nav>'}
function toggleMobileMenu(force){let aside=document.querySelector('#sitraSidebar'),backdrop=document.querySelector('#mobileBackdrop'),dock=document.querySelector('#dockMenu'),brand=document.querySelector('#brandMenu');if(!aside||!window.matchMedia('(max-width:760px)').matches)return;let open=typeof force==='boolean'?force:!aside.classList.contains('open');aside.classList.toggle('open',open);if(backdrop)backdrop.hidden=!open;for(let b of [dock,brand])if(b)b.setAttribute('aria-expanded',String(open));if(dock)dock.classList.toggle('active',open)}
function brandAction(){if(window.matchMedia('(max-width:760px)').matches)toggleMobileMenu();else toggleDesktopSidebar()}
window.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&document.querySelector('#sitraSidebar.open'))toggleMobileMenu(false)});
window.addEventListener('resize',()=>{if(!window.matchMedia('(max-width:760px)').matches){let a=document.querySelector('#sitraSidebar'),b=document.querySelector('#mobileBackdrop');a?.classList.remove('open');if(b)b.hidden=true;for(let id of ['#dockMenu','#brandMenu']){let x=document.querySelector(id);x?.setAttribute('aria-expanded','false');if(id==='#dockMenu')x?.classList.remove('active')}}});
function noticeKey(){return leaseKey+':notice:'+String(me?.id||'anonymous')}
function noticeIsHidden(){try{return localStorage.getItem(noticeKey())==='never'||sessionStorage.getItem(noticeKey())==='session'}catch{return false}}
function dismissNotice(mode){try{if(mode==='never')localStorage.setItem(noticeKey(),'never');else sessionStorage.setItem(noticeKey(),'session')}catch{}let n=document.querySelector('#extraNotice');if(n)n.hidden=true;document.querySelector('#noticeDialog')?.close()}
function resetNoticeSession(){try{if(me)sessionStorage.removeItem(noticeKey())}catch{}}
function resetNoticePreference(){try{localStorage.removeItem(noticeKey());sessionStorage.removeItem(noticeKey())}catch{}let n=document.querySelector('#extraNotice');if(n)n.hidden=false;toast('Aviso reactivado')}
function showNoticeDismiss(){let dlg=document.querySelector('#noticeDialog');if(dlg){dlg.showModal();return}if(!document.createElement)return;dlg=document.createElement('dialog');dlg.id='noticeDialog';dlg.className='notice-dialog';dlg.innerHTML='<h2>Ocultar aviso</h2><p>Elegí si querés volver a verlo en la próxima sesión.</p><div class="actions"><button type="button" class="secondary" onclick="dismissNotice(\'never\')">No molestar</button><button type="button" class="primary" onclick="dismissNotice(\'session\')">Cerrar</button></div><button type="button" class="link" onclick="document.querySelector(\'#noticeDialog\').close()">Cancelar</button>';document.body.appendChild(dlg);dlg.showModal()}
function extraNoticeMarkup(){return '<div id="extraNotice" class="notice dismissible-notice" '+(noticeIsHidden()?'hidden':'')+'>'+icon('info')+'<span>Extraoficial · No sustituye sistemas oficiales. '+(cloudConfigured?'Supabase configurado.':'Modo prueba: solo datos ficticios.')+'</span><button type="button" class="notice-close" title="Cerrar aviso" aria-label="Cerrar aviso" onclick="showNoticeDismiss()">×</button></div>'}

function desktopSidebarCollapsed(){try{let v=localStorage.getItem('sitra.sidebar.compact');if(v==='yes'||v==='no')return v==='yes'}catch{}return window.matchMedia('(max-width:1000px)').matches}
function sidebarArrow(collapsed){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(collapsed?'m9 6 6 6-6 6 m5-12 6 6-6 6':'m15 6-6 6 6 6 m-5-12-6 6 6 6')+'"/></svg>'}
function sidebarToggleMarkup(){return '<button id="sidebarCollapse" class="nav sidebar-collapse" type="button" onclick="brandAction()" aria-controls="sitraSidebar" aria-label="Contraer menú lateral" title="Contraer menú lateral">'+sidebarArrow(false)+'<span>Contraer menú</span></button>'}
function applyDesktopSidebar(){const shell=document.querySelector('.shell'),brand=document.querySelector('#brandMenu'),button=document.querySelector('#sidebarCollapse');if(!shell)return;let mobile=window.matchMedia('(max-width:760px)').matches,compact=!mobile&&desktopSidebarCollapsed();shell.classList.toggle('sidebar-compact',compact);if(!mobile){let label=compact?'Expandir menú lateral':'Contraer menú lateral';if(brand){brand.setAttribute('aria-expanded',String(!compact));brand.setAttribute('aria-label','SITRA, '+label);brand.title=label}if(button){button.innerHTML=sidebarArrow(compact)+'<span>'+ (compact?'Expandir menú':'Contraer menú')+'</span>';button.title=label;button.setAttribute('aria-label',label);button.setAttribute('aria-expanded',String(!compact))}}else{if(brand){brand.setAttribute('aria-label','SITRA, abrir o cerrar menú lateral');brand.title='Abrir o cerrar menú lateral'}if(button){button.title='Cerrar menú lateral';button.setAttribute('aria-label','Cerrar menú lateral');button.innerHTML=sidebarArrow(false)+'<span>Cerrar menú</span>'}}}
function toggleDesktopSidebar(){try{localStorage.setItem('sitra.sidebar.compact',desktopSidebarCollapsed()?'no':'yes')}catch{}applyDesktopSidebar()}
window.addEventListener('resize',applyDesktopSidebar);

const progressPhrases=['Cada pequeño avance cuenta.','El trabajo organizado hace la diferencia.','Un paso más hacia una gestión eficiente.','¡Gracias por tu compromiso!'];
let activeProgress=null;
function processPopup(title){if(activeProgress)return null;const dia=document.createElement('dialog');dia.className='process-dialog';dia.setAttribute('aria-label',title);dia.innerHTML='<div class="process-icon">'+icon('refresh')+'</div><h2>'+e(title)+'</h2><p class="process-stage" role="status">Preparando…</p><progress max="100" value="0" aria-label="Progreso por etapas"></progress><p class="process-percent">0 % · por etapas</p><p class="process-phrase"></p><button class="primary" type="button" hidden>Cerrar</button>';document.body.append(dia);let stage=dia.querySelector('.process-stage'),bar=dia.querySelector('progress'),percent=dia.querySelector('.process-percent'),phrase=dia.querySelector('.process-phrase'),button=dia.querySelector('button');let i=0,done=false;phrase.textContent=progressPhrases[i];const timer=setInterval(()=>{phrase.textContent=progressPhrases[++i%progressPhrases.length]},2500);dia.addEventListener('cancel',ev=>{ev.preventDefault();if(done)button.click()});dia.showModal();const control={isOpen:()=>dia.open&&dia.isConnected,step(n,msg){bar.value=n;percent.textContent=n+' % · por etapas';stage.textContent=msg},finish(msg,kind='ok',onClose){clearInterval(timer);done=true;dia.dataset.result=kind;stage.textContent=msg;phrase.textContent=kind==='ok'?'¡Buen trabajo!':kind==='queued'?'No vuelvas a subir el parche mientras GitHub lo procesa.':kind==='wait'?'Podés continuar cuando esté disponible la conexión.':'Intentá nuevamente cuando sea posible.';if(kind==='ok'){bar.value=100;percent.textContent='100 % · proceso finalizado'}else percent.textContent=kind==='queued'?'En publicación · esperando GitHub':'Proceso sin completar';button.hidden=false;button.textContent=onClose?(title==='Publicando actualización'?'Cerrar y recargar':'Continuar'):'Cerrar';button.onclick=()=>{dia.close();dia.remove();activeProgress=null;if(onClose)onClose()}}};activeProgress=control;return control}
const processDelay=ms=>new Promise(r=>setTimeout(r,ms));
async function waitProcess(test,timeout=25000){const start=Date.now();while(!test()){if(Date.now()-start>timeout)throw Error('El proceso sigue pendiente o excedió el tiempo de espera.');await processDelay(125)}}
async function manualSync(){let p=processPopup('Sincronizando SITRA');if(!p)return;try{p.step(10,'Verificando conexión y datos pendientes');if(!me)throw Error('Iniciá sesión primero.');if(!cloudConfigured){persist();await processDelay(300);p.finish('Modo demostración: datos guardados en este dispositivo. No se enviaron a Supabase.');return}if(!navigator.onLine||!sb){p.finish('Sin conexión a Supabase. Los cambios quedan pendientes en este dispositivo.','wait');return}await waitProcess(()=>!syncing);let attempts=0;do{await sync((n,m)=>p.step(n,m));if(!me||!cloudConnected)break;if(db.queue.length){p.step(90,'Procesando el siguiente lote de registros');await waitProcess(()=>!syncing)}}while(db.queue.length&&++attempts<20);if(!me||!cloudConnected)p.finish('No se confirmó la sincronización. Los cambios pendientes se mantienen localmente.','wait');else if(db.queue.length||db.conflicts.length)p.finish(db.queue.length+' pendientes · '+db.conflicts.length+' conflictos. Revisá el estado de sincronización.','wait');else p.finish('Datos sincronizados correctamente. Sin registros pendientes.','ok',()=>{if(me)render()})}catch(err){p.finish(err.message,'error')}}
async function manualPwaUpdate(){const p=processPopup('Actualizando SITRA');if(!p)return;try{p.step(10,'Comprobando conexión y versión instalada');if(!navigator.onLine){p.finish('Sin conexión a Internet. Se conserva la versión instalada.','wait');return}let sw=navigator.serviceWorker,r=await sw?.getRegistration();if(!r)throw Error('La actualización PWA requiere HTTPS o localhost.');p.step(30,'Buscando una nueva versión');await r.update();if(r.installing){p.step(55,'Descargando y preparando los archivos');const w=r.installing;await waitProcess(()=>['installed','activated','redundant'].includes(w.state));if(w.state==='redundant')throw Error('La nueva versión no pudo instalarse.')}let w=r.waiting;if(!w){p.finish('Comprobación terminada: no hay una actualización pendiente.');return}p.step(80,'Activando la nueva versión');w.postMessage('SKIP_WAITING');await waitProcess(()=>w.state==='activated'||sw.controller===w);p.step(95,'Nueva versión activa');p.finish('Actualización preparada. Continuá para recargar la PWA.','ok',()=>location.reload())}catch(err){p.finish(err.message,'error')}}

const SITRA_PRODUCTION_URL='https://fmgambino.github.io/pwaSITRA/';
function oauthSiteUrl(){return SITRA_PRODUCTION_URL}
function oauthReturnUrl(href=location.href){let u=new URL(href);if(u.origin==='https://fmgambino.github.io'&&/^\/pwaSITRA(?:\/|$)/.test(u.pathname))return SITRA_PRODUCTION_URL;return new URL('./',u).href}
function googleCallbackUrl(projectUrl){try{let u=new URL(String(projectUrl).trim());if(u.protocol!=='https:'||!/^([a-z0-9-]+)\.supabase\.co$/i.test(u.hostname)||u.port||u.username||u.password||u.pathname!=='/'||u.search||u.hash)return '';return u.origin+'/auth/v1/callback'}catch{return ''}}
function googleIntegrationMarkup(current,project){const prod=oauthSiteUrl(),origin=new URL(prod).origin,local='http://127.0.0.1:5500/';let row=(id,label,value)=>'<label for="'+id+'">'+e(label)+'</label><div class="oauth-copy-row"><input id="'+id+'" readonly value="'+e(value)+'"><button type="button" class="secondary" onclick="copyIntegration(\''+id+'\')" aria-label="Copiar '+e(label)+'" title="Copiar">'+icon('records')+'</button></div>';return integrationStatus('Configurar proveedor Google')+row('intSite','Supabase · Site URL y Redirect URL de producción',prod)+row('intRedirect','Supabase · Redirect URL de esta sesión',current)+row('intLocal','Supabase · Redirect URL de Live Server',local)+row('intOrigin','Google Cloud · Origen JavaScript (sin ruta)',origin)+row('intGoogleCb','Google Cloud · URI de redirección autorizada',googleCallbackUrl(project))+'<p class="muted">En Supabase, Authentication → Sign In / Providers → Google (no OAuth Apps). En Google Cloud, el callback es el de Supabase, no GitHub Pages.</p><div class="actions"><a class="secondary integration-link" href="https://console.cloud.google.com/auth/clients" target="_blank" rel="noopener">Google Cloud</a><a class="secondary integration-link" href="https://supabase.com/dashboard/projects" target="_blank" rel="noopener">Supabase</a><button class="secondary" type="button" onclick="oauthGuide()">Ver paso a paso</button></div><p id="intGoogleStatus" class="muted" role="status">Verificá el proveedor desde la tarjeta Supabase.</p>'}
function refreshGoogleCallback(){let f=$('#intGoogleCb');if(f)f.value=googleCallbackUrl($('#intUrl')?.value||'')}
function oauthGuide(){modal('Configurar Google OAuth','<ol><li>Google Auth Platform: Branding, Audience (agregá usuarios de prueba) y Clients → Web application.</li><li>Origen JavaScript: <b>'+e(new URL(oauthSiteUrl()).origin)+'</b>. URI autorizada: <b>'+e(googleCallbackUrl($('#intUrl')?.value||'')||'Ingresá la URL del proyecto Supabase')+'</b>.</li><li>Copiá Client ID y Secret en Supabase → Authentication → Sign In / Providers → Google. Activá y guardá.</li><li>URL Configuration: Site URL <b>'+e(oauthSiteUrl())+'</b>. Agregá también esa URL y <b>'+e(oauthReturnUrl())+'</b> en Redirect URLs. Para Live Server agregá http://127.0.0.1:5500/.</li><li>Volvé a SITRA, verificá Supabase y generá config.js. Publicá en docs/config.js. Probá ingresar con Google; la cuenta debe estar autorizada en SITRA.</li></ol><p class="muted">Nunca publiques Client Secret, service_role ni secretos del proveedor. Consultá la guía incluida en el ZIP.</p>')}

/* Public device configuration. Persisted before client initialization. Never store service-role or private keys. */
function deviceConnectionKey(){return 'sitra-device-connection:'+new URL('./',location.href).pathname}
function validatePublicConnection(url,key){
 let parsed;try{parsed=new URL(String(url).trim())}catch{throw Error('Ingresá una Project URL válida')}
 if(parsed.protocol!=='https:'||!/^([a-z0-9]+)\.supabase\.co$/.test(parsed.hostname)||parsed.port||parsed.username||parsed.password||parsed.pathname!=='/'||parsed.search||parsed.hash)throw Error('Utilizá la URL HTTPS oficial del proyecto Supabase');
 let k=String(key).trim();if(!/^sb_publishable_[A-Za-z0-9_-]+$/.test(k)){try{let p=k.split('.');if(p.length!==3)throw Error();let v=JSON.parse(atob(p[1].replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(p[1].length/4)*4,'=')));if(v.role!=='anon'||!p[2])throw Error()}catch{throw Error('Solo se admite una clave anon o publishable. Nunca una clave privada.')}}
 return {u:parsed.origin,k}
}
function readDeviceCloudConfig(){try{let v=JSON.parse(localStorage.getItem(deviceConnectionKey()));return v?validatePublicConnection(v.u,v.k):null}catch{return null}}
function applySavedCloudConfig(){const v=readDeviceCloudConfig(),cfg=window.SITRA_CONFIG;if(v&&cfg&&(!cfg.supabaseKey||cfg.supabaseUrl.replace(/\/$/,'')===v.u)){Object.assign(cfg,{supabaseUrl:v.u,supabaseKey:v.k,demo:false});return true}return false}
function integrationFeedback(title,message,cb){if(window.Swal)return window.Swal.fire({title,text:message,icon:'success',confirmButtonText:cb?'Aplicar y reiniciar':'Aceptar',allowOutsideClick:!cb,allowEscapeKey:!cb}).then(r=>{if(r.isConfirmed&&cb)cb()});if(cb)modal(title,'<p>'+e(message)+'</p>',cb,'Aplicar y reiniciar');else modal(title,'<p>'+e(message)+'</p>')}
async function saveDeviceCloudConfig(){
 return runSaveProcess('Guardando conexión de Supabase',async p=>{
  if(me?.role!=='SuperAdmin')throw Error('No autorizado.');
  const out=$('#intSupabaseResult');
  try{
   const {u,k}=validatedCloudInputs();
   if(cloudConfigured&&u!==C.supabaseUrl.replace(/\/$/,''))throw Error('No se permite cambiar de proyecto con una sesión real activa.');
   if(!navigator.onLine)throw Error('Conectate a Internet para verificar esta configuración.');
   p.step(35,'Verificando conexión antes de guardar');
   if(out)out.textContent='Verificando conexión antes de guardar...';
   const r=await fetch(u+'/auth/v1/settings',{headers:{apikey:k}});if(!r.ok)throw Error('Supabase rechazó la conexión (HTTP '+r.status+')');const info=await r.json();
   p.step(75,'Guardando configuración local');
   localStorage.setItem(deviceConnectionKey(),JSON.stringify({u,k}));const saved=readDeviceCloudConfig();if(saved?.k!==k||saved?.u!==u)throw Error('No se pudo conservar la configuración.');
   if(out)out.textContent='Guardado localmente. Google OAuth: '+(info.external?.google?'habilitado':'no habilitado')+'.';
   return {message:'Conexión verificada y configuración guardada en este navegador. Continuá para reiniciar SITRA. Los datos de demostración se mantienen separados.',after:()=>{clearLease();sessionStorage.removeItem('accepted');sessionStorage.removeItem(trustKey);location.reload()}};
  }catch(err){if(out)out.textContent=err.message;throw err}
 });
}
function emailRefKey(){return deviceConnectionKey()+':email-refs'}
function readEmailRefs(){try{let v=JSON.parse(localStorage.getItem(emailRefKey()));if(v)return {service:v.service||'',template:v.template||''}}catch{}return {service:'service_suq7g5n',template:''}}
function saveEmailRefs(){return runSaveProcess('Guardando referencias de EmailJS',async p=>{if(me?.role!=='SuperAdmin')throw Error('No autorizado.');const service=$('#intMailService').value.trim(),template=$('#intMailTemplate').value.trim();if(!/^[A-Za-z0-9_-]+$/.test(service)||!(/^[A-Za-z0-9_-]+$/.test(template)))throw Error('Completá los dos identificadores válidos de EmailJS.');p.step(50,'Guardando referencias locales');localStorage.setItem(emailRefKey(),JSON.stringify({service,template}));const saved=readEmailRefs();if(saved.service!==service||saved.template!==template)throw Error('No se pudieron guardar las referencias.');return {message:'Referencias guardadas en este navegador. No se modificaron los Secrets ni se confirmó el envío de correo.'}})}

function resetDeviceConnection(){ask('Restablecer conexión local','Se quitará la configuración guardada solo en este navegador. No se borrarán registros ni se modificarán usuarios en Supabase.',async()=>{try{if(sb)await sb.auth.signOut({scope:'local'});localStorage.removeItem(deviceConnectionKey());clearLease();sessionStorage.removeItem('accepted');sessionStorage.removeItem(trustKey);location.reload()}catch(err){toast('No se pudo restablecer la conexión.',true)}})}


/* Internal chat. Content is kept in memory and the server checks membership on every operation. */
const SitraChat=(()=>{
 const emojiGroups={'Caras':'😀 😃 😄 😁 😆 😅 😂 🤣 🙂 🙃 😉 😊 😇 🥰 😍 🤩 😘 😋 😜 🤪 🤔 🤨 😐 😑 😏 😒 🙄 😬 😮 😴 😌 😔 😢 😭 😤 😡 🤯 😳 🥺 😱 😎 🤓 🫡 🤗 🫠 🤫 🧐 😕 😅','Gestos':'👋 👍 👎 👌 ✌️ 🤞 🤟 🤘 🤝 🙌 👏 🙏 💪 🤙 👉 👈 👆 👇 👀 🫶 ✋ 🤚 🙋','Corazones':'❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 💖 💕 💓 💞 💗 💘 💝','Trabajo':'✅ ❌ ⚠️ ❗ ❓ 💡 📌 📎 📁 📄 📋 📅 ⏰ 📊 📈 💻 🔍 🔔 📝 📥 📤 🔒 ☑️','Festejos':'🎉 🎊 🎈 🎁 🥳 ✨ ⭐ 🌟 🔥 💯 🏆 🥇 🎯 🚀 🌈 ☀️ ☕ 🧉','Banderas':'🇦🇷 🇺🇾 🇨🇱 🇧🇷 🇵🇪 🇵🇾 🇧🇴 🇨🇴 🇲🇽 🇪🇸'};
 const extensions=new Set('png jpg jpeg gif webp pdf doc docx xls xlsx csv txt ppt pptx odt ods zip rar'.split(' '));
 const maxFile=5*1024*1024;
 let unread=0,inboxBusy=false,inboxAt=0,alertBox,alertTimer,alertData,audio=null,sound=true,visualTimer,receiptAvailable=true,pendingRoom,recent=null;
 const alerted=new Set(),readAck=new Set();
 let owner,enabled=false,checking=false,stateError='',fab,dialog,ui,room=null,people=[],rooms=[],messages=[],older=[],directoryBusy=false,listBusy=false,sending=false,adminBusy=false,pulse=0,poll=0,beat=0,epoch=0,request=0,extraDialog,previousFocus;
 const urls=new Set();
 const get=(tag,text,cls)=>{const x=document.createElement(tag);if(text!=null)x.textContent=text;if(cls)x.className=cls;return x};
 function button(label,action,cls='secondary'){const x=get('button',label,cls);x.type='button';x.addEventListener('click',action);return x}
 function icon(){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 48 48');svg.setAttribute('aria-hidden','true');
  for(const [d,cls] of [['M19 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12m0 3c-7 0-11 4-11 9v4h22v-4c0-5-4-9-11-9z','one'],['M32 20a5 5 0 1 0 0-10 5 5 0 0 0 0 10m2 3c6 1 9 5 9 9v3h-9v-2c0-3-1-6-4-9z','two']]){
   const path=document.createElementNS(ns,'path');path.setAttribute('d',d);path.setAttribute('class',cls);svg.append(path);
  }return svg;
 }
 function soundSetting(){try{return localStorage.getItem('sitra.chat.sound.'+owner)!=='off'}catch{return true}}
 function unlockSound(){
  if(!active()||!enabled||!sound)return;
  try{const ctor=window.AudioContext||window.webkitAudioContext;if(!ctor)return;if(!audio)audio=new ctor();if(audio.state==='suspended')void audio.resume().catch(()=>{})}catch{}
 }
 function ring(){
  const ac=audio;if(!sound||!ac||ac.state!=='running')return;
  try{for(const [n,hz] of [607,809,1019].entries()){
    const start=ac.currentTime+n*.095,o=ac.createOscillator(),v=ac.createGain();o.type='sine';o.frequency.value=hz;
    v.gain.setValueAtTime(.001,start);v.gain.exponentialRampToValueAtTime(.085,start+.015);v.gain.exponentialRampToValueAtTime(.001,start+.16);
    o.connect(v);v.connect(ac.destination);o.start(start);o.stop(start+.17);
  }}catch{}
 }
 function paintBadge(){
  if(!fab)return;
  const v=fab.querySelector('.sitra-chat-badge');if(!v)return;
  v.hidden=unread<1;v.textContent=unread>99?'99+':String(unread);
  fab.setAttribute('aria-label',unread?'Abrir chat interno, '+unread+' mensajes sin leer':'Abrir chat interno');
 }
 function dismissAlert(){clearTimeout(alertTimer);alertBox?.remove();alertBox=null;alertData=null}
 function openAlert(item){
  dismissAlert();
  if(dialog?.open)choose(item.room,item.room_label||item.author||'Chat interno');
  else{pendingRoom=item;open()}
 }
 function messageAlert(items){
  const item=items.at(-1);if(!item)return;
  dismissAlert();alertData=item;
  alertBox=get('div',null,'sitra-chat-alert');alertBox.setAttribute('role','region');alertBox.setAttribute('aria-label','Aviso de mensaje nuevo');
  const msg=get('span',null,'sitra-chat-alert-label');msg.setAttribute('role','status');
  msg.append(get('b',item.author||'Otro usuario'),get('span',(items.length>1?items.length+' mensajes nuevos':'Te envió un mensaje')+(item.is_group?' · '+(item.room_label||'Grupo'):'')));
  const openMessage=button('',()=>openAlert(item),'sitra-chat-alert-open');openMessage.append(msg);
  alertBox.append(openMessage,button('×',dismissAlert,'sitra-chat-alert-close'));
  alertBox.lastChild.setAttribute('aria-label','Cerrar aviso');
  (dialog?.open?dialog:document.body).append(alertBox);
  alertTimer=setTimeout(dismissAlert,9000);
  if(fab){fab.classList.remove('chat-arrival');void fab.offsetWidth;fab.classList.add('chat-arrival');clearTimeout(visualTimer);visualTimer=setTimeout(()=>fab?.classList.remove('chat-arrival'),1450)}
  ring();
 }
 function visibleRoom(id){return !!(room===id&&ui?.feed&&dialog?.open&&!extraDialog?.open&&!document.hidden&&(!document.hasFocus||document.hasFocus()))}
 function hasBottom(node){return node.scrollHeight-node.scrollTop-node.clientHeight<65}
 async function inbox(){
  if(!enabled||inboxBusy||!receiptAvailable)return;
  const version=epoch;inboxBusy=true;inboxAt=Date.now();
  try{
   const showRecent=!!document.getElementById('sitra-chat-private-notices');
   const data=await rpc('inbox',showRecent?{include_recent:true}:{},version);
   if(!current(version)||!data||!Array.isArray(data.items))return;
   unread=Number(data.unread_total)||0;paintBadge();
   if(showRecent){recent=Array.isArray(data.recent)?data.recent:[];paintNotices()}
   const incoming=data.items.filter(i=>!alerted.has(i.id)&&!(visibleRoom(i.room)&&hasBottom(ui.feed)));
   for(const item of data.items)alerted.add(item.id);
   while(alerted.size>500)alerted.delete(alerted.values().next().value);
   if(incoming.length)messageAlert(incoming);
   if(data.items.length){
    const ids=data.items.map(i=>i.id);
    await rpc('ack',{kind:'delivered',ids},version);
    if(current(version)&&ui){if(data.items.some(i=>i.room===room))void refreshMessages();void refreshSidebar()}
   }
  }catch(err){if(current(version)&&err.chatLegacy){receiptAvailable=false;paintNotices()}}
  finally{if(current(version))inboxBusy=false}
 }
 async function readVisible(){
  if(!receiptAvailable||!visibleRoom(room))return;
  const feed=ui.feed,bounds=feed.getBoundingClientRect(),version=epoch;
  const ids=[...feed.querySelectorAll('[data-chat-incoming]')].filter(node=>{
   if(readAck.has(node.dataset.chatIncoming))return false;
   const rect=node.getBoundingClientRect();return rect.height>0&&rect.top<bounds.bottom&&rect.bottom>bounds.top;
  }).slice(-50).map(node=>node.dataset.chatIncoming);
  if(!ids.length)return;
  for(const id of ids)readAck.add(id);
  while(readAck.size>1000)readAck.delete(readAck.values().next().value);
  try{await rpc('ack',{kind:'read',ids},version);if(current(version))void inbox()}
  catch(err){if(current(version)){for(const id of ids)readAck.delete(id);if(err.chatLegacy)receiptAvailable=false}}
 }
 function paintNotices(){
  const host=document.getElementById('sitra-chat-private-notices');if(!host)return;
  host.hidden=!enabled||!active()||!receiptAvailable;
  if(host.hidden){host.replaceChildren();host.removeAttribute('data-revision');return}
  const key=JSON.stringify(recent);if(host.dataset.revision===key)return;host.dataset.revision=key;
  host.replaceChildren(get('h3','Avisos privados del chat'));
  if(!recent?.length){host.append(get('p',recent?'No tenés avisos del chat.':'Consultando avisos…','muted'));return}
  const list=get('ul',null,'sitra-chat-notice-list');
  for(const n of recent){
   const line=get('li'),link=button(null,()=>openAlert(n),'sitra-chat-person');
   link.append(get('span',n.author||'Otro usuario'),get('small',(n.is_group?(n.room_label||'Grupo')+' · ':'')+new Date(n.sent_at).toLocaleString('es-AR',{dateStyle:'short',timeStyle:'short'}),'muted'));
   if(!n.read)link.append(get('span','Sin leer','sitra-chat-room-unread'));
   line.append(link);list.append(line);
  }
  host.append(list);
 }
 function mountNotices(){paintNotices();void inbox()}
 function receiptMark(r){
  const total=Number(r?.recipients)||0,delivered=Number(r?.delivered)||0,read=Number(r?.read)||0;
  const state=total&&read>=total?'read':total&&delivered>=total?'delivered':'sent';
  const label=state==='read'?'Leído'+(total>1?' por todos':''):state==='delivered'?'Entregado'+(total>1?' a todos':''):'En el servidor';
  const el=get('span',state==='sent'?'✓':'✓✓','sitra-chat-receipt '+state);
  el.title=total>1?label+' · Entregados: '+delivered+'/'+total+' · Leídos: '+read+'/'+total:label;
  el.setAttribute('aria-label',el.title);el.setAttribute('role','img');return el;
 }
 function presence(online){
  const p=get('span',online?'En línea':'Sin conexión','sitra-chat-presence '+(online?'online':'offline'));return p;
 }
 function active(){return !!(me?.id&&cloudConfigured&&sb&&cloudConnected&&!accountPending)}
 function current(token){return token===epoch&&active()&&me.id===owner}
 async function rpc(action,payload={},token=epoch){
  const client=sb;if(!current(token))throw Error('El chat requiere una sesión activa y conexión a Supabase.');
  const {data,error}=await client.rpc('sitra_chat',{p_action:action,p_payload:payload});
  if(!current(token)||client!==sb)throw Error('La sesión de chat cambió.');
  if(error){const err=Error(error.code==='PGRST202'?'No está instalada la migración del chat.':(error.message||'No se pudo conectar al chat.'));err.chatLegacy=error.code==='PGRST202'||/acci[oó]n.*(inv[aá]lida|no admitida|desconocida)|unknown action/i.test(error.message||'');throw err}
  return data;
 }
 function say(message=''){if(ui)ui.status.textContent=message}
 function clearUrls(){for(const u of urls)URL.revokeObjectURL(u);urls.clear()}
 function clearScreen(){
  const groupWindow=extraDialog,chatWindow=dialog;extraDialog=null;dialog=null;groupWindow?.close();groupWindow?.remove();chatWindow?.close();chatWindow?.remove();
  if(alertBox&&chatWindow?.contains(alertBox))dismissAlert();
  ui=null;room=null;people=[];rooms=[];messages=[];older=[];sending=false;request++;directoryBusy=false;listBusy=false;clearUrls();
 }
 function clearSession(){
  epoch++;owner=null;enabled=false;checking=false;stateError='';pulse=0;poll=0;beat=0;
  clearScreen();fab?.remove();fab=null;dismissAlert();clearTimeout(visualTimer);unread=0;inboxBusy=false;inboxAt=0;receiptAvailable=true;pendingRoom=null;recent=null;alerted.clear();readAck.clear();if(audio){void audio.close().catch(()=>{});audio=null}
 }
 function paintState(){
  if(!active()||!enabled){fab?.remove();fab=null;dismissAlert();if(dialog)clearScreen()}
  else if(!fab){fab=button(null,open,'sitra-chat-fab');fab.append(icon(),get('span','0','sitra-chat-badge'));fab.title='Chat interno';document.body.append(fab);paintBadge()}
  paintNotices();
  const ctrl=document.getElementById('sitra-chat-setting'),status=document.getElementById('sitra-chat-setting-result');
  if(ctrl){ctrl.checked=enabled;ctrl.disabled=!active()||checking||adminBusy||!!stateError}
  if(status)status.textContent=active()?(stateError||(checking?'Consultando…':enabled?'Habilitado para usuarios activos.':'Deshabilitado.')):'Disponible al conectar con Supabase.';
 }
 async function state(force=false){
  if(!active()||checking||adminBusy||(!force&&Date.now()-beat<30000))return;
  const version=epoch;checking=true;beat=Date.now();paintState();
  try{const data=await rpc('heartbeat',{},version);if(current(version)){enabled=data?.enabled===true;stateError='';if(enabled&&!inboxAt)void inbox()}}
  catch(err){if(current(version)){enabled=false;stateError=err.message}}
  finally{if(current(version)){checking=false;paintState()}}
 }
 function mount(){
  if(!active()){if(owner||dialog||fab)clearSession();paintState();return}
  if(owner!==me.id){clearSession();owner=me.id;sound=soundSetting()}
  paintState();
  if(!document.hidden)void state();
 }
 function periodic(){
  if(!active()){if(owner)mount();return}
  mount();
  if(Date.now()-inboxAt>(document.hidden?12000:4000))void inbox();
  if(document.hidden)return;
  if(!dialog?.open||!enabled)return;
  if(Date.now()-pulse>14000){pulse=Date.now();void refreshSidebar()}
  if(room&&Date.now()-poll>4500){poll=Date.now();void refreshMessages();void readVisible()}
 }
 function settingsHtml(){return '<section class="sitra-chat-config"><h3>Chat interno</h3><label><input id="sitra-chat-setting" type="checkbox"> Habilitar chat para usuarios activos</label><p id="sitra-chat-setting-result" role="status" class="muted"></p><small>Al apagarlo se bloquea el acceso sin borrar mensajes y archivos.</small></section>'}
 function bindSettings(){
  const ctrl=document.getElementById('sitra-chat-setting');if(!ctrl||me?.role!=='SuperAdmin')return;
  mount();if(stateError&&!checking)void state(true);
  ctrl.addEventListener('change',async()=>{
   if(adminBusy)return;
   const version=epoch,desired=ctrl.checked;adminBusy=true;paintState();
   try{const result=await rpc('configure',{enabled:desired},version);if(current(version)){enabled=result?.enabled===true;stateError='';beat=0;toast(enabled?'Chat interno habilitado':'Chat interno deshabilitado')}}
   catch(err){if(current(version))toast(err.message,true)}
   finally{adminBusy=false;if(current(version))paintState()}
  });
 }
 function open(){
  if(!active()||!enabled||dialog?.open)return;
  unlockSound();previousFocus=document.activeElement;
  dialog=get('dialog',null,'sitra-chat');
  dialog.setAttribute('aria-label','Chat interno');
  const header=get('header',null,'sitra-chat-head'), controls=get('div',null,'sitra-chat-controls');
  const soundButton=button('',()=>{sound=!sound;try{localStorage.setItem('sitra.chat.sound.'+owner,sound?'on':'off')}catch{}unlockSound();syncSound()});
  const syncSound=()=>{soundButton.textContent=sound?'Sonido activo':'Sonido silenciado';soundButton.setAttribute('aria-pressed',String(sound))};syncSound();
  controls.append(soundButton,button('Cerrar',()=>dialog?.close()));header.append(get('h2','Chat interno'),controls);
  const grid=get('div',null,'sitra-chat-grid'),sidebar=get('div',null,'sitra-chat-sidebar'),body=get('section',null,'sitra-chat-thread');
  const conversationList=get('div'),peopleList=get('div'),officeFilter=get('select',null,'sitra-chat-office-filter'),roomTitle=get('h3','Elegí una conversación'),feed=get('div',null,'sitra-chat-feed'),status=get('p',null,'muted sitra-chat-status');
  sidebar.setAttribute('role','region');sidebar.setAttribute('aria-label','Conversaciones y personas');
  feed.setAttribute('aria-label','Mensajes de la conversación');status.setAttribute('role','status');
  feed.addEventListener('scroll',()=>void readVisible(),{passive:true});
  const olderButton=button('Cargar mensajes anteriores',()=>void loadOlder());olderButton.hidden=true;
  const form=get('form',null,'sitra-chat-compose'),text=get('textarea'),file=get('input'),emojis=get('details',null,'sitra-chat-emoji'),emojiSet=get('select'),emojiRow=get('div',null,'sitra-chat-emoji-grid');
  text.placeholder='Escribí un mensaje…';text.maxLength=4000;text.rows=2;text.setAttribute('aria-label','Mensaje');
  file.type='file';file.accept=[...extensions].map(x=>'.'+x).join(',');file.setAttribute('aria-label','Adjuntar archivo de hasta 5 MiB');
  emojiSet.setAttribute('aria-label','Categoría de emojis');
  const changeEmoji=()=>emojiRow.replaceChildren(...emojiGroups[emojiSet.value].split(' ').map(v=>button(v,()=>{text.setRangeText(v,text.selectionStart,text.selectionEnd,'end');text.focus()},'sitra-chat-emoji-button')));
  for(const key of Object.keys(emojiGroups)){const option=get('option',key);option.value=key;emojiSet.append(option)}
  emojiSet.addEventListener('change',changeEmoji);changeEmoji();
  emojis.append(get('summary','😀 Emojis'),emojiSet,emojiRow);
  const send=get('button','Enviar','primary');send.type='submit';
  const actions=get('div',null,'sitra-chat-actions');actions.append(emojis,file,send);
  form.append(text,actions);form.hidden=true;
  form.addEventListener('submit',ev=>{ev.preventDefault();void sendMessage()});
  const officeLabel=get('label',null,'sitra-chat-office-label');
  officeLabel.append(get('span','Filtrar contactos por oficina'),officeFilter);
  officeFilter.setAttribute('aria-label','Filtrar contactos por oficina');
  officeFilter.addEventListener('change',()=>paintPeople());
  sidebar.append(button('Nuevo grupo',group,'primary'),get('h3','Conversaciones'),conversationList,get('h3','Personas'),officeLabel,peopleList);
  body.append(roomTitle,olderButton,feed,status,form);grid.append(sidebar,body);dialog.append(header,grid);
  ui={conversationList,peopleList,officeFilter,roomTitle,olderButton,feed,status,form,text,file,send};
  const opened=dialog;dialog.addEventListener('close',()=>{if(dialog!==opened)return;const restore=previousFocus;clearScreen();if(restore?.isConnected)restore.focus()});
  document.body.append(dialog);dialog.showModal();pulse=Date.now();void refreshSidebar();
  if(pendingRoom){const target=pendingRoom;pendingRoom=null;choose(target.room,target.room_label||target.author||'Chat interno')}
  if(alertData)dismissAlert();
  void inbox();
 }
 // Keep the directory complete for group creation. The office filter is only a
 // presentation filter for the contact list, never an authorization decision.
 function officeName(p){return typeof p.office==='string'?p.office.trim().replace(/\s+/g,' '):''}
 function officeKey(p){const name=officeName(p);return name?'office:'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es'):'none'}
 function paintPeople(refreshOptions=false){
  if(!ui)return;
  const select=ui.officeFilter;
  if(refreshOptions||!select.options.length){
   const selected=select.value||'all',offices=new Map();
   for(const p of people){const key=officeKey(p);if(key!=='none'&&!offices.has(key))offices.set(key,officeName(p))}
   const options=[['all','Todas las oficinas'],...[...offices].sort((a,b)=>a[1].localeCompare(b[1],'es'))];
   if(people.some(p=>officeKey(p)==='none'))options.push(['none','Sin oficina asignada']);
   // Retain the current filter if the office disappears during a refresh.
   if(selected!=='all'&&!options.some(([key])=>key===selected))options.push([selected,select.selectedOptions[0]?.textContent||'Oficina seleccionada']);
   select.replaceChildren(...options.map(([key,label])=>{const opt=get('option',label);opt.value=key;return opt}));
   select.value=selected;
  }
  const filtered=people.filter(p=>select.value==='all'||officeKey(p)===select.value);
  ui.peopleList.replaceChildren(...(filtered.length?filtered.map(p=>{
   const b=button(null,()=>void create('direct',{peer:p.id},p.name||'Usuario'),'sitra-chat-person');
   b.append(get('span',p.name||'Usuario'),presence(p.online),get('small',officeName(p)||'Sin oficina asignada','sitra-chat-office'));return b;
  }):[get('p',people.length?'No hay contactos en esta oficina.':'No hay otros usuarios activos.','muted')]));
 }
 async function refreshSidebar(){
  if(directoryBusy||!ui)return;
  const target=ui,version=epoch;directoryBusy=true;
  try{
   const [directory,conversations]=await Promise.all([rpc('directory',{},version),rpc('rooms',{},version)]);
   if(!current(version)||ui!==target)return;
   people=directory.slice().sort((a,b)=>Number(b.online)-Number(a.online)||(a.name||'').localeCompare(b.name||'','es'));rooms=conversations;
   paintPeople(true);
   target.conversationList.replaceChildren(...(rooms.length?rooms.map(r=>{
    const b=button(null,()=>choose(r.id,r.label),'sitra-chat-person');
    b.append(get('span',(r.is_group?'Grupo · ':'')+r.label));
    if(!r.is_group&&typeof r.peer_online==='boolean')b.append(presence(r.peer_online));
    if(Number(r.unread)>0)b.append(get('span',r.unread+' sin leer','sitra-chat-room-unread'));
    if(r.id===room)b.setAttribute('aria-current','true');return b;
   }):[get('p','Todavía no hay conversaciones.','muted')]));
  }catch(err){if(ui===target&&current(version))say(err.message)}
  finally{if(ui===target)directoryBusy=false}
 }
 async function create(action,payload,title){
  const target=ui,version=epoch;
  try{const data=await rpc(action,payload,version);if(ui===target&&current(version)){choose(data.id,title);void refreshSidebar();return true}}
  catch(err){if(ui===target&&current(version))say(err.message)}
  return false;
 }
 function group(){
  if(!people.length){say('No hay usuarios activos disponibles para crear un grupo.');return}
  if(extraDialog?.open)return;
  const modal=get('dialog',null,'sitra-chat-group');extraDialog=modal;modal.setAttribute('aria-label','Nuevo grupo');
  const form=get('form'),name=get('input'),available=get('div',null,'sitra-chat-members'),selection=[],hint=get('p','Elegí de 1 a 29 integrantes.','muted');
  name.required=true;name.maxLength=100;name.placeholder='Nombre del grupo';name.setAttribute('aria-label','Nombre del grupo');
  for(const p of people){const input=get('input'),label=get('label',null,'notice-option');input.type='checkbox';input.value=p.id;label.append(input,get('span',(p.name||'Usuario')+' · '+(officeName(p)||'Sin oficina asignada')));available.append(label);selection.push(input)}
  const submit=get('button','Crear grupo','primary');submit.type='submit';
  form.append(get('h2','Nuevo grupo'),name,hint,available,button('Cancelar',()=>modal.close()),submit);
  form.addEventListener('submit',async ev=>{
   ev.preventDefault();const title=name.value.trim(),members=selection.filter(x=>x.checked).map(x=>x.value);
   if(!title||members.length<1||members.length>29){hint.textContent='Ingresá un nombre y elegí de 1 a 29 integrantes.';return}
   submit.disabled=true;
   const ok=await create('group',{name:title,members},title);
   if(ok&&modal.open)modal.close();else if(modal.open){submit.disabled=false;hint.textContent=ui?.status.textContent||'No se pudo crear el grupo.'}
  });
  modal.append(form);modal.addEventListener('close',()=>{modal.remove();if(extraDialog===modal)extraDialog=null});
  document.body.append(modal);modal.showModal();
 }
 function choose(id,title){
  if(!ui||id===room)return;
  room=id;request++;messages=[];older=[];if(alertData?.room===id)dismissAlert();listBusy=false;poll=Date.now();clearUrls();
  ui.roomTitle.textContent=title;ui.form.hidden=false;ui.olderButton.hidden=true;ui.text.value='';ui.file.value='';
  ui.feed.replaceChildren();say('Cargando mensajes…');void refreshMessages(true);
 }
 function paintMessages(){
  const parent=ui.feed;const top=parent.scrollHeight-parent.scrollTop-parent.clientHeight<65;
  const rows=new Map();for(const x of [...older,...messages])rows.set(x.id,x);
  parent.replaceChildren(...[...rows.values()].sort((a,b)=>a.id-b.id).map(m=>{
   const article=get('article',null,'sitra-chat-msg'+(m.sender===me.id?' own':''));
   const meta=get('header',(m.sender===me.id?'Vos':m.author)+' · '+new Date(m.sent_at).toLocaleString('es-AR',{dateStyle:'short',timeStyle:'short'}));
   if(m.sender===me.id)meta.append(receiptMark(m.receipt));else article.dataset.chatIncoming=String(m.id);
   article.append(meta);if(m.body)article.append(get('p',m.body));
   if(m.file_name){
    article.append(button('⬇ '+m.file_name+' · '+Math.ceil(m.file_size/1024)+' KiB',()=>void attachment(m,false)));
    if(['png','jpg','jpeg','gif','webp'].includes(m.file_ext)){
     const preview=button('Ver imagen',()=>void attachment(m,true,article,preview));article.append(preview);
    }
   }
   return article;
  }));
  if(top)parent.scrollTop=parent.scrollHeight;
  ui.olderButton.hidden=(older.length===0?messages.length:older.length%50||50)<50;
 }
 async function refreshMessages(show=false){
  if(listBusy||!room||!ui)return;
  const id=room,target=ui,marker=request,version=epoch;listBusy=true;
  try{
   const data=await rpc('messages',{room:id},version);
   if(ui!==target||marker!==request||!current(version))return;
   if(show||JSON.stringify(data)!==JSON.stringify(messages)){
    if(!show&&messages.length&&data.length){const earliest=data[0].id;older.push(...messages.filter(m=>m.id<earliest&&!older.some(o=>o.id===m.id)))}
    messages=data;paintMessages();
   }
   void readVisible();
   if(show)say('');else if(target.status.textContent==='No se pudo actualizar el chat. Volveremos a intentar.')say('');
  }catch(err){if(ui===target&&marker===request&&current(version))say(show?err.message:'No se pudo actualizar el chat. Volveremos a intentar.')}
  finally{if(ui===target&&marker===request)listBusy=false}
 }
 async function loadOlder(){
  if(!room||!ui)return;
  const target=ui,marker=request,id=room,before=(older[0]||messages[0])?.id;
  if(!before)return;target.olderButton.disabled=true;
  try{
   const data=await rpc('messages',{room:id,before});
   if(ui!==target||marker!==request)return;
   const scroll=target.feed.scrollHeight-target.feed.scrollTop;
   older=[...data,...older];paintMessages();target.olderButton.hidden=data.length<50;target.feed.scrollTop=target.feed.scrollHeight-scroll;void readVisible();
  }catch(err){if(ui===target&&marker===request)say(err.message)}
  finally{if(ui===target)target.olderButton.disabled=false}
 }
 function base64(bytes){let result='';for(let i=0;i<bytes.length;i+=16384)result+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(result)}
 async function sendMessage(){
  if(sending||!room||!ui)return;
  const target=ui,marker=request,id=room,version=epoch,txt=target.text.value.trim(),file=target.file.files[0];
  if(!txt&&!file){say('Escribí un mensaje o adjuntá un archivo.');return}
  sending=true;target.send.disabled=true;say('Enviando…');
  try{
   const payload={room:id,text:txt,nonce:crypto.randomUUID()};
   if(file){
    if(!extensions.has(file.name.split('.').pop().toLowerCase()))throw Error('Formato no permitido. No se admiten ejecutables.');
    if(!file.size||file.size>maxFile)throw Error('El adjunto debe pesar como máximo 5 MiB.');
    payload.file_name=file.name;payload.file_data=base64(new Uint8Array(await file.arrayBuffer()));
   }
   if(ui!==target||marker!==request||!current(version))return;
   await rpc('send',payload,version);
   if(ui===target&&marker===request&&current(version)){target.text.value='';target.file.value='';say('Mensaje enviado.');await refreshMessages()}
  }catch(err){if(ui===target&&marker===request&&current(version))say(err.message)}
  finally{if(ui===target){sending=false;target.send.disabled=false}}
 }
 async function attachment(msg,preview,article,trigger){
  const id=room,target=ui,version=epoch,marker=request;
  try{
   const data=await rpc('download',{room:id,id:msg.id},version);
   if(ui!==target||marker!==request||!current(version))return;
   const binary=atob(data.data),bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
   const types={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp'};
   if(preview&&(!types[data.ext]||!article.isConnected||!trigger.isConnected))return;
   const u=URL.createObjectURL(new Blob([bytes],{type:preview?types[data.ext]:'application/octet-stream'}));
   if(preview){
    urls.add(u);const img=get('img',null,'sitra-chat-preview');img.alt=data.name;img.src=u;trigger.replaceWith(img);
    img.addEventListener('load',()=>{URL.revokeObjectURL(u);urls.delete(u)},{once:true});
    img.addEventListener('error',()=>{URL.revokeObjectURL(u);urls.delete(u);img.replaceWith(get('span','No se pudo mostrar la imagen.'))},{once:true});
   }else{
    const link=get('a');link.href=u;link.download=data.name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);
   }
  }catch(err){if(ui===target&&marker===request&&current(version))say(err.message)}
 }
 document.addEventListener?.('pointerdown',unlockSound,{passive:true});
 document.addEventListener?.('keydown',unlockSound);
 document.addEventListener?.('visibilitychange',()=>{if(!document.hidden){periodic();void readVisible()}});
 window.addEventListener?.('focus',()=>{periodic();void readVisible()});
 window.setInterval?.(periodic,5000);
 return {mount,clearSession,settingsHtml,bindSettings,mountNotices};
})();
