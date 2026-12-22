/* Calculín and calculator, independent of page rerenders. */
const HELP={
 home:{title:'Panel de control',text:'En el Dashboard podés consultar registros totales, atrasados, en otras oficinas y rendidos. La sección Registros recientes muestra los últimos movimientos.',steps:[['#content','Este es el panel de control. Revisá las cifras y los gráficos antes de trabajar.'],['#content button.primary','Nuevo registro abre el formulario de alta.']]},
 records:{title:'Registros',text:'Abrí Registros y pulsá Nuevo registro. Seleccioná oficina, identificador, observaciones y hoja de origen, o elegí Nuevo para ingresar valores. Usá los iconos Ver, Editar o Eliminar; las casillas permiten seleccionar varias filas. Buscá en todos los campos, elegí filas por página y exportá CSV, Excel o PDF. Los estados se administran con el botón Estados.',steps:[['#content button.primary','Nuevo registro: abre el formulario, completá los campos y guardá.'],['#search','La búsqueda inteligente filtra todas las columnas.'],['#table','Las casillas seleccionan registros; los iconos de información, lápiz y papelera permiten ver, editar y eliminar.'],['#content','Importar reúne las hojas de Excel; Exportar elige CSV, Excel o PDF. Estados administra las etiquetas.']]},
 users:{title:'Usuarios',text:'Permite consultar y administrar usuarios según permisos. En Supabase se aprueban cuentas activas y se asignan roles; en demo los usuarios son de prueba.',steps:[['#content','En Usuarios revisá nombre, correo, rol y estado. Los iconos permiten editar cuando tu rol lo permite.']]},
 shield:{title:'Roles y permisos',text:'El SuperAdmin modifica accesos de Referente y Contable. Los permisos remotos se revisan en Supabase.',steps:[['#content','Seleccioná los módulos autorizados y guardá los permisos para cada rol.']]},
 user:{title:'Mi perfil',text:'Editá información profesional, foto de perfil y contraseña cuando Supabase está configurado.',steps:[['#content','Mi perfil permite actualizar datos y fotografía. La contraseña real depende de Supabase.']]},
 bell:{title:'Notificaciones',text:'Consultá la bandeja, creá mensajes y administrá según permisos. La copia por correo usa EmailJS cuando su servicio está configurado.',steps:[['#content','La bandeja reúne mensajes generales y dirigidos. Los iconos permiten gestionar notificaciones.']]},
 settings:{title:'Sistema',text:'SuperAdmin: detalles, zona horaria Argentina, respaldo, actualizaciones y Calculín. Adjuntá un patch ZIP para validarlo y publicarlo con GitHub configurado.',steps:[['#content .tabs','Estas pestañas organizan los detalles, la zona horaria, el respaldo, las actualizaciones y la configuración de Calculín.']]},
 integrations:{title:'Integraciones',text:'SuperAdmin: verificá Supabase, generá config.js, copiá redirect de Google, configurá EmailJS mediante Secrets y los proveedores de Calculín mediante el formulario seguro, y verificá servicios. Nunca pegues claves privadas en GitHub.',steps:[['#content','Integraciones permite verificar, copiar parámetros y generar la configuración pública; los secretos permanecen en Supabase.']]},
 audit:{title:'Auditoría',text:'Revisá fecha, usuario, acción, módulo y detalle. Buscá y exportá los eventos visibles. La auditoría registra las operaciones admitidas; no es un reemplazo de registros oficiales.',steps:[['#content','Auditoría muestra eventos en español y horario de Tucumán. Podés buscar y exportar.']]}
};
const faceSVG='<svg class="book-face" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="92" rx="30" ry="5" fill="#052f5730"/><path d="M25 20Q44 11 76 18L79 77Q57 85 26 79Z" fill="#f5c64b" stroke="#6c4d14" stroke-width="2"/><path d="M20 13Q15 13 15 24V76Q17 87 29 82L32 16Z" fill="#0d4e78"/><path d="M29 18Q49 10 77 18V76Q48 68 29 81Z" fill="#187fae" stroke="#075d91" stroke-width="2"/><path d="M31 22Q49 18 73 22" fill="none" stroke="#77cbe1" stroke-width="3" stroke-linecap="round"/><path d="M31 80L75 75V81L31 87Z" fill="#fff3cb"/><circle class="eye-frame" cx="43" cy="43" r="13" fill="#f3f9fc" stroke="#233b51" stroke-width="4"/><circle class="eye-frame" cx="69" cy="43" r="13" fill="#f3f9fc" stroke="#233b51" stroke-width="4"/><path d="M56 43h1M29 43h-8M82 43h5" stroke="#233b51" stroke-width="4" stroke-linecap="round"/><g class="book-eyes"><circle cx="44" cy="43" r="4" fill="#15374f"/><circle cx="68" cy="43" r="4" fill="#15374f"/></g><g class="sleep-eyes"><path d="M39 44h9M64 44h9" stroke="#15374f" stroke-width="3" stroke-linecap="round"/></g><path class="book-smile" d="M47 62q9 12 18 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path class="book-grump" d="M47 67q9-8 18 0M35 30l12 4M65 34l12-4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path class="book-bored" d="M47 64h17" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle class="book-wow" cx="56" cy="65" r="5" fill="#fff"/><path d="M37 88l-4 6M68 87l4 7" stroke="#075d91" stroke-width="4" stroke-linecap="round"/></svg>';
const calcSvg='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 6h8M8 10h2m4 0h2M8 14h2m4 0h2M8 18h2m4 0h2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
let inspectedRoutes=new Set(),toolsEnabled=null,toolAccount='',chatMessages=[],chatOpen=false,calcOpen=false,chatMood='happy',chatWelcome=false,tourSteps=[],tourIndex=-1,tourTarget=null,voiceEnabled=true,voiceName='',chatBusy=false,allowRemote=false,moodTimer,calcExpr='',calcResult='0',calcError='',calcPrefs={},calcEpoch=0;
function currentToolUser(){return typeof me!=='undefined'&&me?me.id:''}
function calcMemoryKey(user){return 'sitra-calculin-prefs-v1:'+user}
function calcNickname(v){const n=String(v||'').trim().replace(/\s+/g,' ');return /^(?=.{1,32}$)\p{L}+(?:[ '\u2019-]\p{L}+){0,3}$/u.test(n)?n:''}
function loadCalcPrefs(user){
 const defaults={nickname:'',tone:'vos',detail:'normal',voice:true,voiceName:''};
 if(!user)return defaults;
 try{const r=JSON.parse(localStorage.getItem(calcMemoryKey(user))||'{}')||{};return {
  nickname:calcNickname(r.nickname||(!('nickname' in r)?localStorage.getItem('sitra-calculin-name:'+user):'')),
  tone:r.tone==='usted'?'usted':'vos',
  detail:['breve','detallada'].includes(r.detail)?r.detail:'normal',
  voice:r.voice!==false,voiceName:typeof r.voiceName==='string'?r.voiceName.slice(0,120):''
 }}catch{return defaults}
}
function rememberCalcPrefs(data){
 const user=currentToolUser();if(!user||user!==toolAccount)return;
 calcPrefs={...calcPrefs,...data};voiceEnabled=calcPrefs.voice;voiceName=calcPrefs.voiceName;
 try{localStorage.setItem(calcMemoryKey(user),JSON.stringify(calcPrefs))}catch{}
}
function calcCallName(){return calcPrefs.nickname||String(me?.name||'').trim().split(/\s+/)[0]||''}
function calcMemoryReply(q){
 const n=norm(q).replace(/^[¿¡]+/,'');
 const name=q.trim().match(/^(?:decime|dime|ll[aá]mame|llamame|llam[aá]me|pod[eé]s llamarme)\s+(?:como\s+)?(.{1,50}?)\s*[.!]?$/iu);
 if(name){const v=calcNickname(name[1]);if(!v)return 'Para guardar un apodo, usá solo letras (hasta 32 caracteres).';rememberCalcPrefs({nickname:v});return 'Listo, '+v+'. Voy a llamarte así en este dispositivo.'}
 if(/^(?:como me llamo|recordas mi nombre|cual es mi nombre|que recordas(?: de mi)?)[?!. ]*$/.test(n))return calcPrefs.nickname?'Te llamo '+calcPrefs.nickname+'. Tu trato está configurado como '+calcPrefs.tone+'; las preferencias se guardan en este dispositivo.':'Todavía no guardé un apodo. Escribí «Decime Fer» para elegir uno.';
 if(/^(?:olvida|borra)(?: mi (?:nombre|apodo)| (?:la |tu )?memoria)[!. ]*$/.test(n)){
  const all=n.includes('memoria');rememberCalcPrefs(all?loadCalcPrefs(null):{nickname:''});
  try{localStorage.removeItem('sitra-calculin-name:'+currentToolUser());if(all)localStorage.removeItem(calcMemoryKey(currentToolUser()))}catch{}
  return all?'Listo. Borré tus preferencias de Calculín en este dispositivo.':'Listo. Borré el apodo que tenía guardado.';
 }
 if(/^(?:tratame|hablame) de (vos|usted)[!. ]*$/.test(n)){rememberCalcPrefs({tone:n.includes('usted')?'usted':'vos'});return n.includes('usted')?'Entendido. A partir de ahora le hablaré de usted.':'Entendido. A partir de ahora te hablo de vos.'}
 if(/^(?:prefiero|quiero) respuestas (?:cortas|breves|largas|detalladas)[!. ]*$/.test(n)){const detail=/largas|detalladas/.test(n)?'detallada':'breve';rememberCalcPrefs({detail});return 'Guardé tu preferencia por respuestas '+(detail==='breve'?'breves.':'detalladas.')}
 return null;
}
/* Quota is ephemeral, scoped to the current session. Values are only those
   confirmed by the server; unknown provider limits are never invented. */
const calcProviderNames={gemini:'Gemini',groq:'Groq',openrouter:'OpenRouter',tavily:'Tavily'};
const calcProviderStates={available:'Disponible',ready:'Disponible',configured:'Configurado',active:'Disponible',ok:'Disponible',quota:'Cuota agotada',exhausted:'Cuota agotada',rate_limited:'Límite temporal',cooldown:'En espera',unavailable:'No disponible',unconfigured:'Sin configurar',not_configured:'Sin configurar',missing:'Sin configurar',disabled:'Deshabilitado',error:'Error del servicio',invalid_key:'Clave no válida',unknown:'Sin confirmar'};
let calcQuota=null,calcQuotaAt=0,calcQuotaPending=false,calcQuotaSeq=0,calcQuotaFailed=false;
function calcQuotaNumber(value){return Number.isFinite(value)&&value>=0?Math.floor(value).toLocaleString('es-AR'):'Sin confirmar'}
function calcQuotaDate(value){
 if(typeof value!=='string'||!value.trim())return '';
 const t=new Date(value);if(!Number.isFinite(t.getTime()))return '';
 return t.toLocaleString('es-AR',{timeZone:'America/Argentina/Tucuman',dateStyle:'short',timeStyle:'short'})+' (Argentina)';
}
function calcQuotaLine(q){
 if(!q||typeof q!=='object')return 'Cuota diaria sin confirmar';
 const state=q.enabled===false?'IA externa deshabilitada · ':q.available===false?'IA externa en pausa · ':q.available===true?'IA externa disponible · ':'';
 const when=calcQuotaDate(q.resumeAt)||calcQuotaDate(q.resetAt);
 return state+'Consultas restantes: '+calcQuotaNumber(q.remainingRequests)+' · Tokens restantes: '+calcQuotaNumber(q.remainingTokens)+(when&&q.enabled!==false?' · '+(q.available===false&&calcQuotaDate(q.resumeAt)?'Reintentar desde: ':'Reinicio informado: ')+when:'');
}
function calcProviderLine(p){
 if(!p||typeof p!=='object')return 'Estado sin confirmar';
 const state=Object.hasOwn(calcProviderStates,p.state)?calcProviderStates[p.state]:p.configured===false?'Sin configurar':'Estado sin confirmar';
 const windowLabel=w=>w==='day'?' / día':w==='minute'?' / minuto':'';
 const r=calcQuotaDate(p.requestsResetAt),t=calcQuotaDate(p.tokensResetAt),resume=calcQuotaDate(p.resumeAt),common=calcQuotaDate(p.resetAt);
 return state+' · Consultas'+windowLabel(p.requestWindow)+': '+calcQuotaNumber(p.remainingRequests)+' · Tokens'+windowLabel(p.tokenWindow)+': '+calcQuotaNumber(p.remainingTokens)+(r?' · Reinicio de consultas: '+r:'')+(t?' · Reinicio de tokens: '+t:'')+(!r&&!t&&common?' · Reinicio: '+common:'')+(resume?' · Reintentar desde: '+resume:'');
}
function calcQuotaMarkup(){
 if(!calcQuota)return '<p role="status">'+(calcQuotaFailed?'Cuotas sin confirmar. La ayuda local sigue disponible.':'Consultando cuota diaria…')+'</p>';
 const lines=Array.isArray(calcQuota.providers)?calcQuota.providers.filter(p=>p&&Object.hasOwn(calcProviderNames,p.id)).map(p=>'<li><b>'+calcProviderNames[p.id]+'</b>: '+e(calcProviderLine(p))+'</li>'):[];
 return '<p role="status">'+e(calcQuotaLine(calcQuota))+'</p>'+(calcQuotaFailed?'<p>Último estado confirmado; no se pudo actualizar.</p>':'')+(calcQuota.available===false?'<small>Las consultas externas de IA están pausadas. Ayuda local, recorrido y calculadora siguen funcionando. El clima se consulta aparte si está disponible.</small>':'')+
 (lines.length?'<details'+(document.querySelector('.calc-quota details')?.open?' open':'')+'><summary>Estado por proveedor</summary><ul>'+lines.join('')+'</ul></details>':'');
}
function paintCalcQuota(){const node=document.querySelector('#calcQuotaContent');if(node)node.innerHTML=calcQuotaMarkup()}
function clearCalcQuota(){calcQuota=null;calcQuotaAt=0;calcQuotaPending=false;calcQuotaFailed=false;calcQuotaSeq++}
function acceptCalcQuota(q,account,epoch){
 if(account!==currentToolUser()||epoch!==calcEpoch||!q||typeof q!=='object')return false;
 calcQuota=q;calcQuotaAt=Date.now();calcQuotaFailed=false;calcQuotaSeq++;calcQuotaPending=false;paintCalcQuota();return true;
}
async function refreshCalcQuota(force=false){
 if(!settings.assistantRemote||!cloudConfigured||!currentToolUser())return;
 const account=currentToolUser(),epoch=calcEpoch,client=sb;
 if(!client||!cloudConnected||navigator.onLine===false){calcQuotaFailed=true;calcQuotaAt=0;paintCalcQuota();return}
 if(calcQuotaPending||(!force&&Date.now()-calcQuotaAt<60000))return;
 const seq=++calcQuotaSeq;calcQuotaPending=true;calcQuotaAt=Date.now();
 const current=()=>seq===calcQuotaSeq&&epoch===calcEpoch&&account===currentToolUser()&&sb===client;
 try{
  const {data,error}=await client.functions.invoke('calculin',{body:{action:'status'}});
  if(!current())return;
  if(error||!data?.ok||!data.quota||typeof data.quota!=='object')throw Error('status');
  acceptCalcQuota(data.quota,account,epoch);
 }catch{
  if(!current())return;
  calcQuotaFailed=true;paintCalcQuota()
 }finally{if(current())calcQuotaPending=false}
}
function weatherCalcQuery(q){
 const n=norm(q);
 return /\b(clima|temperatura|pronostico|lluvia|llovera?|llueve|lloviendo|lluvias|sensacion termica)\b/.test(n)&&!/(clima laboral|temperatura (?:del? |de la )?(?:pc|computadora|procesador|cpu|gpu))/.test(n);
}
async function calcQuotaBlocked(q){
 if(calcQuota?.enabled!==false&&weatherCalcQuery(q))return false;
 if(calcQuota?.available!==false&&calcQuota?.enabled!==false)return false;
 // An existing pause is enforced until confirmed otherwise. Once the
 // server's retry date passes, refresh before allowing another request.
 const resume=Date.parse(calcQuota.resumeAt||calcQuota.resetAt||'');
 if((Number.isFinite(resume)&&resume<=Date.now())||Date.now()-calcQuotaAt>=60000)await refreshCalcQuota(true);
 return calcQuota?.enabled===false||calcQuota?.available===false;
}
function toolsHost(){return document.querySelector('#sitraFloatingTools')}
function mountTools(){
 if(!document.createElement||!document.body)return;
 let host=toolsHost(),u=currentToolUser();
 if(!u){clearCalcQuota();if(host)host.remove();stopTour();toolsEnabled=null;if(toolAccount)calcEpoch++;toolAccount='';chatBusy=false;calcPrefs={};chatMessages=[];chatOpen=false;calcOpen=false;chatWelcome=false;return}
 if(toolAccount!==u){clearCalcQuota();if(host){host.remove();host=null}toolAccount=u;calcEpoch++;chatBusy=false;calcPrefs=loadCalcPrefs(u);voiceEnabled=calcPrefs.voice;voiceName=calcPrefs.voiceName;chatMessages=[];chatOpen=false;chatWelcome=false;allowRemote=false;calcOpen=false;tourIndex=-1;calcExpr='';calcResult='0';calcError=''}
 let fresh=!host;if(!host){host=document.createElement('div');host.id='sitraFloatingTools';document.body.appendChild(host)}
 let enabled=settings.assistantEnabled!==false;
 let changed=toolsEnabled!==enabled;toolsEnabled=enabled;if(!enabled){chatOpen=false;stopTour()}
 if(enabled&&!chatWelcome){chatWelcome=true;let name=calcCallName();chatMessages.push({who:'assistant',text:(name?'¡Hola, '+name+'!':'¡Hola!')+(calcPrefs.tone==='usted'?' Soy Calculín, el asistente de SITRA. ¿En qué puedo ayudarle?':' Soy Calculín, tu asistente de SITRA. ¿En qué te ayudo?')});setTimeout(()=>{if(currentToolUser()!==u||settings.assistantEnabled===false)return;let dialog=document.querySelector('#install-dialog');if(dialog?.open){dialog.addEventListener('close',()=>{if(currentToolUser()===u&&settings.assistantEnabled!==false){chatOpen=true;paintTools();void refreshCalcQuota(true)}},{once:true})}else{chatOpen=true;paintTools();void refreshCalcQuota(true)}},1500)}
 if(fresh||changed)paintTools();if(chatOpen)void refreshCalcQuota()
}
function paintTools(){
 let host=toolsHost();if(!host)return;
 let enabled=settings.assistantEnabled!==false;
 host.innerHTML='<div class="floating-buttons">'+(enabled?'<button class="floating-btn assistant-fab mood-'+chatMood+'" onclick="toggleChat()" title="Calculín" aria-label="Abrir Calculín">'+faceSVG+'</button>':'')+'<button class="floating-btn calc-fab" onclick="toggleCalculator()" title="Calculadora" aria-label="Abrir calculadora">'+calcSvg+'</button></div>'+
 (chatOpen&&enabled?chatMarkup():'')+(calcOpen?calcMarkup():'');
 let messages=document.querySelector('#chatMessages');if(messages)messages.scrollTop=messages.scrollHeight
}
function toggleChat(){if(settings.assistantEnabled===false)return;chatOpen=!chatOpen;if(chatOpen){calcOpen=false;chatMood='happy'}else{stopTour();chatMood='sleepy'}paintTools();if(chatOpen)void refreshCalcQuota(true)}
function toggleCalculator(){calcOpen=!calcOpen;if(calcOpen){chatOpen=false;stopTour()}paintTools();if(calcOpen&&window.matchMedia?.("(pointer: fine)").matches)focusCalculatorInput()}
function setMood(m){chatMood=m;if(moodTimer)clearTimeout(moodTimer);if(['happy','bored','fun'].includes(m))moodTimer=setTimeout(()=>{if(chatOpen&&!chatBusy&&tourIndex<0)setMood(m==='bored'?'sleepy':'bored')},45000);let avatar=document.querySelector('.chat-avatar'),fab=document.querySelector('.assistant-fab');for(let x of [avatar,fab])if(x){x.className=x.className.replace(/mood-\w+/g,'')+' mood-'+m}}
function chatMarkup(){let remote=settings.assistantRemote&&cloudConfigured;return '<section class="floating-panel chat-panel" aria-label="Calculín"><header class="float-header"><div class="chat-avatar mood-'+chatMood+'">'+faceSVG+'</div><div><b>Calculín</b><small>Asistente de SITRA · '+(remote?'IA opcional':'ayuda local')+'</small></div><button class="iconbtn" onclick="toggleChat()" aria-label="Cerrar chat">✕</button></header><div class="chat-messages" id="chatMessages" role="log" aria-live="polite">'+chatMessages.map(m=>'<div class="chat-bubble '+m.who+'">'+e(m.text)+(m.source?'<small class="calc-source">'+e(m.source)+'</small>':'')+'</div>').join('')+'</div>'+ (tourIndex>=0?'<div class="tour-controls"><b>Recorrido '+(tourIndex+1)+' / '+tourSteps.length+'</b><div><button onclick="tourMove(-1)" '+(tourIndex===0?'disabled':'')+'>Anterior</button><button class="primary" onclick="tourMove(1)">'+(tourIndex===tourSteps.length-1?'Finalizar':'Siguiente')+'</button><button onclick="stopTour();paintTools()">Salir</button></div></div>':'<div class="chat-suggestions"><button onclick="startTour()">Recorrido guiado</button><button onclick="quickHelp(\'registros\')">Crear registro</button><button onclick="quickHelp(\'exportar\')">Exportar</button></div>')+
 '<div class="voice-row"><label><input type="checkbox" '+(voiceEnabled?'checked':'')+' onchange="rememberCalcPrefs({voice:this.checked});if(!voiceEnabled)window.speechSynthesis?.cancel()"> Voz</label><button class="link" onclick="testVoice()">Probar voz</button></div>'+voiceSelector()+''+
 (remote?'<label class="remote-opt"><input type="checkbox" '+(allowRemote?'checked':'')+' onchange="allowRemote=this.checked"> Consultar IA externa si la ayuda local no alcanza. No incluí datos personales ni expedientes.</label>':'')+
 (remote?'<section class="calc-quota"><div id="calcQuotaContent">'+calcQuotaMarkup()+'</div><button type="button" class="link" onclick="refreshCalcQuota(true)">Actualizar cuota</button></section>':'')+
 '<small class="remote-opt">Memoria local: probá «Decime Fer», «Tratame de usted» o «Borrá mi apodo».</small>'+
 '<form class="chat-compose" onsubmit="handleChat(event)"><input id="chatQuestion" maxlength="500" placeholder="Preguntame sobre SITRA…" autocomplete="off"><button class="primary" type="submit" '+(chatBusy?'disabled':'')+' aria-label="Enviar">➤</button></form></section>'}
function pushChat(who,text,source=''){chatMessages.push({who,text:String(text).slice(0,2400),source});if(chatMessages.length>60)chatMessages.shift();paintTools()}
function voiceSelector(){let voices=window.speechSynthesis?.getVoices?.()||[],es=voices.filter(v=>v.lang.toLowerCase().startsWith('es'));return es.length?'<label class="voice-row">Voz <select aria-label="Voz de Calculín" onchange="rememberCalcPrefs({voiceName:this.value})"><option value="">Automática (Argentina preferida)</option>'+es.map(v=>'<option value="'+e(v.name)+'" '+(voiceName===v.name?'selected':'')+'>'+e(v.name)+' ('+e(v.lang)+')</option>').join('')+'</select></label>':''}
function speak(text,force=false){if((!voiceEnabled&&!force)||!window.speechSynthesis||typeof SpeechSynthesisUtterance==='undefined')return;try{speechSynthesis.cancel();let voices=speechSynthesis.getVoices(),female=/female|mujer|paulina|sabina|helena|monica|mónica|laura|lucia|lucía|sofia|sofía|valentina|camila|paloma/i,ar=voices.filter(v=>v.lang.toLowerCase()==='es-ar'),es=voices.filter(v=>v.lang.toLowerCase().startsWith('es'));let voice=voices.find(v=>v.name===voiceName)||ar.find(v=>female.test(v.name))||ar[0]||es.find(v=>female.test(v.name))||es[0];let u=new SpeechSynthesisUtterance(text);u.lang=voice?.lang||'es-AR';if(voice)u.voice=voice;u.rate=.94;u.pitch=1.13;u.onstart=()=>setMood('fun');u.onend=()=>setMood('happy');speechSynthesis.speak(u)}catch{}}
function testVoice(){rememberCalcPrefs({voice:true});let voices=window.speechSynthesis?.getVoices()||[];let ar=voices.some(v=>v.lang.toLowerCase()==='es-ar');pushChat('assistant',ar?'Encontré una voz con acento argentino en este dispositivo.':'No detecté una voz argentina instalada. Voy a usar la voz en español disponible.');speak('¡Hola! Soy Calculín. Vamos a recorrer SITRA juntos.',true)}
function localHelp(q){
 let n=norm(q);if(/recorrido|tour|guiame|tutorial/.test(n))return 'Podés elegir Recorrido guiado y avanzar módulo por módulo con la voz.';
 if(/calcul|descuento|impuesto|iva/.test(n))return 'Tocá el botón flotante de calculadora. Escribí una operación o importe; Descuento % resta un porcentaje e Impuesto % lo suma. No determina obligaciones fiscales.';
 if(/export|csv|pdf|excel|import|buscar|filtro|eliminar|nuevo registro|expediente|oficina|observacion|hoja/.test(n))return allowed('records')?HELP.records.text:'Tu rol no permite acceder al módulo Registros.';
 if(/actualiz|patch|respaldo|sistema/.test(n)&&allowed('settings'))return HELP.settings.text;
 if(/emailjs|supabase|oauth|integracion|gemini|tavily|groq|openrouter/.test(n)&&allowed('integrations'))return HELP.integrations.text;
 for(let [k,v] of Object.entries(HELP))if(allowed(k)&&(n.includes(norm(v.title))||n===k))return v.text;
 if(/hola|buen dia|buenas|gracias/.test(n)){const name=calcCallName();return (name?'¡Un gusto, '+name+'!':'¡Un gusto!')+(calcPrefs.tone==='usted'?' Puede consultarme sobre registros, exportación o calculadora.':' Preguntame por registros, exportación, calculadora o el recorrido guiado.')}
 return null
}
function quickHelp(q){handleQuestion(q)}
async function handleChat(ev){ev.preventDefault();let q=document.querySelector('#chatQuestion')?.value.trim();if(q)await handleQuestion(q)}
class CalcRemoteIssue extends Error{
 constructor(code){super(code);this.calcCode=code}
}
async function askCalcRemote(q){
 if(!sb||!cloudConnected||typeof navigator!=='undefined'&&navigator.onLine===false)throw new CalcRemoteIssue('offline');
 if(/@|\b\d{6,}\b|\b\d{2}-\d{8}-\d\b|https?:\/\//i.test(q))throw new CalcRemoteIssue('sensitive');
 const account=currentToolUser(),epoch=calcEpoch,client=sb;
 const {data,error}=await client.functions.invoke('calculin',{body:{question:q,tone:calcPrefs.tone,detail:calcPrefs.detail}});
 if(client!==sb||account!==currentToolUser()||epoch!==calcEpoch)throw new CalcRemoteIssue('session');
 const hadQuota=acceptCalcQuota(data?.quota,account,epoch);
 if(error||!data?.ok){
  let body=data,status=error?.context?.status;
  if(error?.context?.json)try{body=await error.context.json()}catch{}
  if(!hadQuota&&!acceptCalcQuota(body?.quota,account,epoch))void refreshCalcQuota(true);
  throw new CalcRemoteIssue(body?.code||({404:'undeployed',401:'session',403:'session',429:'limit',503:'config'})[status]||'network');
 }
 if(!hadQuota)void refreshCalcQuota(true);
 if(typeof data.answer!=='string'||!data.answer.trim())throw new CalcRemoteIssue('empty');
 const model=typeof data.model==='string'&&/^[a-z0-9_./:-]{1,100}$/i.test(data.model)?data.model:'';
 const provider=Object.hasOwn(calcProviderNames,data.provider)?calcProviderNames[data.provider]:'';
 const source=data.source==='Open-Meteo'?'Internet · Open-Meteo':data.source==='Tavily'?'Internet · Tavily':typeof data.source==='string'&&/^Tavily \+ (Gemini|Groq|OpenRouter)$/.test(data.source)?'Internet · '+(model||data.source.slice(9))+' + Tavily':model?'IA externa · '+model:provider?'IA externa · '+provider:'';
 return {answer:data.answer.slice(0,2400),source}
}
const calcErrorText={
 undeployed:'La función Calculín todavía no está desplegada en Supabase.',
 offline:'No tengo conexión con Supabase.',
 session:'No se pudo validar tu sesión para usar Calculín.',
 sensitive:'No envié esa consulta: contiene un enlace o un dato que puede ser privado.',
 quota:'Los proveedores disponibles alcanzaron su cuota. Revisá el estado antes de intentar nuevamente.',
 limit:'La IA externa está deshabilitada para SITRA o alcanzó el límite diario.',
 config:'No hay un proveedor externo configurado y disponible.',
 model:'El modelo externo configurado no está disponible para esta cuenta.',
 key:'El proveedor no aceptó la clave o el proyecto no tiene acceso.',
 network:'No pude comunicarme con el servicio de IA.',
 empty:'El proveedor no devolvió texto para esta consulta.',
 provider:'No se pudo obtener respuesta de los proveedores externos.'
};
async function handleQuestion(q){
 if(chatBusy||settings.assistantEnabled===false)return;
 const account=currentToolUser(),epoch=calcEpoch;
 if(!account)return;pushChat('user',q);
 let answer=calcMemoryReply(q)||localHelp(q),source='';
 if(!answer&&allowRemote&&settings.assistantRemote){
  chatBusy=true;setMood('thinking');paintTools();
  try{if(await calcQuotaBlocked(q)){answer='La IA externa está en pausa. '+calcQuotaLine(calcQuota)+'. La ayuda local sigue disponible.'}else if(account===currentToolUser()&&epoch===calcEpoch){const remote=await askCalcRemote(q);answer=remote.answer;source=remote.source}}
  catch(err){answer=(calcErrorText[err.calcCode]||calcErrorText.network)+' La ayuda local sigue disponible.'}
  finally{if(epoch===calcEpoch&&account===currentToolUser())chatBusy=false}
 }
 if(epoch!==calcEpoch||currentToolUser()!==account||settings.assistantEnabled===false)return;
 if(!answer){answer='Todavía no tengo una respuesta específica. Puedo explicar '+modules.filter(([k])=>allowed(k)).map(m=>m[1]).join(', ')+' y la calculadora.';setMood('bored')}
 else setMood(/error|no funciona/.test(norm(q))?'grump':'happy');
 pushChat('assistant',answer,source);speak(answer)
}
function clearTourHighlight(){if(tourTarget){tourTarget.classList.remove('tour-focus');tourTarget=null}}
function stopTour(){clearTourHighlight();tourIndex=-1;tourSteps=[];inspectedRoutes.clear();window.speechSynthesis?.cancel()}
function startTour(){if(settings.assistantEnabled===false)return;chatOpen=true;calcOpen=false;stopTour();tourSteps=[...(window.matchMedia?.('(max-width:760px)').matches?[{route:null,sel:'.mobile-dock',text:'En el móvil tenés Inicio, Registros, Notificaciones, Perfil y Menú. El logo SITRA también abre el menú lateral.'}]:[]),{route:null,sel:'.top .badge',text:'Esta etiqueta muestra tu rol y determina qué módulos podés consultar.'},{route:null,sel:'.fullscreen',text:'El icono de expandir activa o desactiva la pantalla completa.'},{route:null,sel:'.tools button[title=Tema]',text:'El icono de sol o luna cambia el tema claro y oscuro.'},{route:null,sel:'.bellwrap',text:'La campana muestra las notificaciones y el contador de mensajes sin leer.'},{route:null,sel:'.tools button:nth-last-child(2)',text:'Tu avatar permite abrir el perfil.'},{route:null,sel:'.tools button[title=Salir]',text:'El icono de salida cierra la sesión. Antes de salir, verificá los cambios pendientes.'},{route:null,sel:'#syncStatus',text:'La barra lateral muestra conexión, sincronización, conflictos y versión.'},...modules.filter(([k])=>allowed(k)&&HELP[k]).flatMap(([k])=>HELP[k].steps.map(([sel,text])=>({route:k,sel,text}))),{route:null,sel:'.calc-fab',text:'Con la calculadora flotante podés calcular operaciones, descuentos e impuestos sin salir del módulo.'}];tourIndex=0;tourStep()}
function tourMove(delta){if(tourIndex<0)return;let n=tourIndex+delta;if(n>=tourSteps.length){stopTour();pushChat('assistant','¡Listo! Ya recorrimos los módulos disponibles para tu rol. Podés consultarme cuando quieras.');setMood('fun');speak('¡Excelente! Terminamos el recorrido.');return}tourIndex=Math.max(0,n);tourStep()}
function tourStep(){clearTourHighlight();let step=tourSteps[tourIndex];if(!step)return;if(step.route&&route!==step.route)go(step.route);if(step.route&&!inspectedRoutes.has(step.route)){inspectedRoutes.add(step.route);let controls=Array.from(document.querySelectorAll('#content button,#content input,#content select'));let seen=new Set();let detail=[];for(let el of controls){let label=controlLabel(el);if(!label||seen.has(label)||detail.length>=16)continue;seen.add(label);detail.push({route:step.route,findLabel:label,text:controlExplanation(label)})}let pos=tourIndex+1;while(tourSteps[pos]?.route===step.route)pos++;tourSteps.splice(pos,0,...detail)}chatOpen=true;pushChat('assistant',step.text);setTimeout(()=>{if(tourIndex<0)return;tourTarget=step.findLabel?Array.from(document.querySelectorAll('#content button,#content input,#content select')).find(el=>controlLabel(el)===step.findLabel):document.querySelector(step.sel);if(tourTarget){tourTarget.classList.add('tour-focus');tourTarget.scrollIntoView?.({behavior:'smooth',block:'nearest'})}},100);speak(step.text)}
function controlLabel(el){return (el.getAttribute('aria-label')||el.getAttribute('title')||el.getAttribute('placeholder')||el.textContent?.trim()||el.id||'').trim().slice(0,90)}
function controlExplanation(label){let n=norm(label),dictionary={ver:'Muestra el detalle del registro sin modificarlo.',editar:'Permite editar los datos del registro seleccionado.',eliminar:'Solicita eliminar el registro seleccionado. Revisá los datos antes de confirmar.',exportar:'Abre la selección de formato de exportación.',importar:'Permite seleccionar un archivo e importar registros.',estados:'Administra los estados disponibles.',guardar:'Guarda los cambios ingresados.',buscar:'Filtra los resultados visibles.',anterior:'Página anterior.',siguiente:'Página siguiente.',respaldo:'Permite generar un respaldo local.',actualizaciones:'Abre el gestor de patches.',seleccionar:'Marca registros para acciones masivas.',nuevo:'Abre un alta nueva.'};let key=Object.keys(dictionary).find(k=>n.includes(k));return 'Control '+label+': '+(key?dictionary[key]:'Usalo según su nombre para gestionar este módulo; no realiza cambios durante el recorrido.')}
/* Strict arithmetic; no eval, no dynamic code. */
function evaluateCalc(input){let s=String(input).replace(/\s/g,'').replace(/,/g,'.');if(!s||s.length>100||!/^[\d.+\-*/]+$/.test(s))throw Error('Operación inválida');let tokens=s.match(/(?:\d+\.?\d*|\.\d+)|[+\-*/]/g)||[];if(tokens.join('')!==s)throw Error('Número inválido');let i=0;function factor(){let sign=1;while(tokens[i]==='+'||tokens[i]==='-'){if(tokens[i++]==='-')sign*=-1}let t=tokens[i++];if(!t||!/^\d*\.?\d+$|^\d+\.$/.test(t))throw Error('Falta un número');return sign*Number(t)}function term(){let n=factor();while(tokens[i]==='*'||tokens[i]==='/'){let op=tokens[i++],v=factor();if(op==='/'&&v===0)throw Error('No se puede dividir por cero');n=op==='*'?n*v:n/v}return n}let n=term();while(tokens[i]==='+'||tokens[i]==='-'){let op=tokens[i++],v=term();n=op==='+'?n+v:n-v}if(i!==tokens.length||!Number.isFinite(n)||Math.abs(n)>1e15)throw Error('Resultado fuera de rango');return Number(n.toFixed(8))}
function calcMarkup(){let keys=['7','8','9','/','C','4','5','6','*','⌫','1','2','3','-','=',',','0','00','+','='];return '<section class="floating-panel calc-panel" aria-label="Calculadora"><header class="float-header"><div>'+calcSvg+'</div><div><b>Calculadora</b><small>Operaciones y porcentajes</small></div><button class="iconbtn" onclick="toggleCalculator()" aria-label="Cerrar calculadora">✕</button></header><div class="calc-display"><input id="calcInput" aria-label="Operación" inputmode="decimal" maxlength="100" autocomplete="off" spellcheck="false" value="'+e(calcExpr)+'" placeholder="0" oninput="calcExpr=this.value.slice(0,100)"><strong>'+e(calcResult)+'</strong><small id="calcWarning">'+e(calcError)+'</small></div><div class="calc-percent"><button onclick="calcPercent(\'discount\')">Descuento %</button><button onclick="calcPercent(\'tax\')">Impuesto %</button></div><div class="calc-keys">'+keys.map(k=>'<button class="'+(k==='='?'equals':['+','-','*','/','C','⌫'].includes(k)?'operator':'')+'" onclick="calcKey(\''+k+'\')">'+e(k)+'</button>').join('')+'</div><p class="calc-key-hints">Teclado: números y operadores · Enter o = calcular · C / Supr limpiar · Esc cerrar</p><button class="secondary calc-copy" onclick="copyCalc()">Copiar resultado</button></section>'}
function calcKey(k){calcError='';if(k==='C'){calcExpr='';calcResult='0'}else if(k==='⌫')calcExpr=calcExpr.slice(0,-1);else if(k==='='){try{let r=evaluateCalc(calcExpr||'0');calcExpr=String(r);calcResult=String(r)}catch(err){calcError=err.message}}else calcExpr=(calcExpr+k).slice(0,100);paintTools()}
function calcPercent(kind){let base;try{base=evaluateCalc(calcExpr||calcResult||'0')}catch(err){calcError=err.message;paintTools();return}modal(kind==='discount'?'Aplicar descuento':'Agregar impuesto','<p>Importe base: '+money(base)+'</p>'+field('Porcentaje','percentValue',kind==='tax'?'21':'10','number','min="0" max="1000" step="0.01" required')+'<p class="muted">Se aplica al importe mostrado; verificá el porcentaje que corresponde.</p>',()=>{let p=Number($('#percentValue').value);if(!Number.isFinite(p)||p<0||p>(kind==='discount'?100:1000)){calcError='Porcentaje inválido';paintTools();return}let sum=Number((base*(kind==='discount'?1-p/100:1+p/100)).toFixed(2));calcExpr=String(sum);calcResult=String(sum);calcError='';paintTools()},'Aplicar')}
async function copyCalc(){try{await navigator.clipboard.writeText(calcResult);toast('Resultado copiado')}catch{toast('No se pudo copiar',true)}}

function focusCalculatorInput(){let el=document.querySelector('#calcInput');if(!el)return;el.focus({preventScroll:true});el.setSelectionRange?.(el.value.length,el.value.length)}
function calculatorKeyboard(ev){if(!calcOpen||!currentToolUser()||ev.defaultPrevented||ev.isComposing||ev.ctrlKey||ev.metaKey||ev.altKey||document.querySelector('dialog[open],.swal2-container'))return;const t=ev.target,entry=t?.id==='calcInput';if(!entry&&(t?.matches?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])')||t?.isContentEditable))return;let k=ev.key;if(k==='Escape'){ev.preventDefault();toggleCalculator();document.querySelector('.calc-fab')?.focus();return}if(k==='Enter'||k==='=')k='=';else if(k==='Delete'||(!ev.shiftKey&&k.toLowerCase()==='c'))k='C';else if(k==='Backspace'){if(entry)return;k='⌫'}else if(/^[0-9+*/.,-]$/.test(k)){if(entry)return}else if(k==='x'||k==='X')k='*';else return;ev.preventDefault();calcKey(k);focusCalculatorInput()}
window.addEventListener('keydown',calculatorKeyboard);

