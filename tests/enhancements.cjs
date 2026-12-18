const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const dir=path.resolve(__dirname,'../docs'),read=n=>fs.readFileSync(path.join(dir,n),'utf8');
const ctx=vm.createContext({console,norm:s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(),list:k=>k==='record'?[{oficina:'Tesorería',origen:'Hoja 1',expediente:'A1',observaciones:'Revisado'},{oficina:'TESORERIA',origen:'Hoja 1',expediente:'A2',observaciones:'Revisado'}]:[],allowed:()=>true,modules:[['records','Registros']],settings:{},e:v=>String(v??''),window:{addEventListener(){}},route:'home',unread:()=>3,icon:n=>'<svg></svg>',document:{querySelector:()=>null},setTimeout(){},money:n=>String(n)});
vm.runInContext(read('enhancements.js'),ctx);vm.runInContext(read('calculin.js'),ctx);
assert.equal(vm.runInContext("uiSpanish('audit')",ctx),'Auditoría');assert.equal(vm.runInContext("uiSpanish('settings')",ctx),'Sistema');
assert.equal(vm.runInContext("catalogValues('oficina').length",ctx),1);assert.equal(vm.runInContext("catalogCanonical('oficina','TESORERIA')",ctx),'Tesorería');
assert.equal(vm.runInContext("evaluateCalc('100+20*2')",ctx),140);assert.equal(vm.runInContext("evaluateCalc('100*0,79')",ctx),79);assert.equal(vm.runInContext("evaluateCalc('-10+2')",ctx),-8);assert.throws(()=>vm.runInContext("evaluateCalc('2/0')",ctx));assert.throws(()=>vm.runInContext("evaluateCalc('alert(1)')",ctx));
assert(vm.runInContext("localHelp('exportar pdf')",ctx).includes('PDF'));assert(vm.runInContext("localHelp('descuento')",ctx).includes('porcentaje'));
assert(read('app.js').includes("catalogField('Oficina'"));assert(read('app.js').includes("['integrations','Integraciones']"));assert(read('sw.js').includes("'calculin.js'"));assert(read('boot.js').includes("script('./calculin.js')"));
console.log('PASS: auditoría español, catálogos normalizados, aritmética segura, ayuda local, integración de shell');

let dock=vm.runInContext('mobileNavigation()',ctx);assert.equal((dock.match(/class="dock-link /g)||[]).length+(dock.match(/class="dock-link"/g)||[]).length,5);assert(dock.includes('Notificaciones')&&dock.includes('dock-count')&&dock.includes('Menú'));assert(read('app.js').includes('id="brandMenu"'));assert(!read('app.js').includes('class="iconbtn mobilemenu"'));assert(read('enhancements.js').includes('No molestar'));console.log('PASS: five mobile links, notification badge, logo drawer, dismissible notice');
vm.runInContext("var noticeMem=new Map(),sessionMem=new Map(),leaseKey='test',me={id:'u'},localStorage={getItem:k=>noticeMem.get(k),setItem:(k,v)=>noticeMem.set(k,v),removeItem:k=>noticeMem.delete(k)},sessionStorage={getItem:k=>sessionMem.get(k),setItem:(k,v)=>sessionMem.set(k,v),removeItem:k=>sessionMem.delete(k)}",ctx);
assert.equal(vm.runInContext('noticeIsHidden()',ctx),false);vm.runInContext("dismissNotice('session')",ctx);assert.equal(vm.runInContext('noticeIsHidden()',ctx),true);vm.runInContext('resetNoticeSession()',ctx);assert.equal(vm.runInContext('noticeIsHidden()',ctx),false);vm.runInContext("dismissNotice('never');resetNoticeSession()",ctx);assert.equal(vm.runInContext('noticeIsHidden()',ctx),true);console.log('PASS: notice close for session, never persists across new session');

vm.runInContext("window.matchMedia=q=>({matches:false}); var classes=new Set();var shell={classList:{toggle:(n,on)=>on?classes.add(n):classes.delete(n)}}; var mk=()=>({setAttribute(k,v){this[k]=v}});var brand=mk(),collapse=mk();document.querySelector=s=>({'.shell':shell,'#brandMenu':brand,'#sidebarCollapse':collapse}[s]||null)",ctx);
assert.equal(vm.runInContext("desktopSidebarCollapsed()",ctx),false);
vm.runInContext("toggleDesktopSidebar()",ctx);assert.equal(vm.runInContext("classes.has('sidebar-compact')",ctx),true);assert.equal(vm.runInContext("brand['aria-expanded']",ctx),'false');
vm.runInContext("applyDesktopSidebar()",ctx);assert.equal(vm.runInContext("classes.has('sidebar-compact')",ctx),true);
vm.runInContext("toggleDesktopSidebar()",ctx);assert.equal(vm.runInContext("classes.has('sidebar-compact')",ctx),false);
assert(read('app.js').includes('manualSync()'));assert(read('enhancements.js').includes('manualPwaUpdate'));assert(read('style.css').includes('grid-template-columns:68px minmax(0,1fr)'));
console.log('PASS: desktop collapse and persisted preference, manual progress hooks');
