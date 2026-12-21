const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const dir=path.resolve(__dirname,'../docs');const read=n=>fs.readFileSync(path.join(dir,n),'utf8');
const manifest=JSON.parse(read('manifest.webmanifest'));assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');
for(const [n,size] of [['icon-192.png',192],['icon-512.png',512],['icon-maskable.png',512]]){let b=fs.readFileSync(path.join(dir,n));assert.equal(b.readUInt32BE(16),size);assert.equal(b.readUInt32BE(20),size)}
for(const f of ['index.html','app.js','boot.js','pwa.js','sw.js','config.js','style.css','.nojekyll'])assert(fs.existsSync(path.join(dir,f)));
function storage(){const map=new Map();return {getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)}}
const elements=new Map();
function el(id){if(!elements.has(id))elements.set(id,{id,open:false,hidden:false,innerHTML:'',textContent:'',value:'',checked:false,style:{},href:'',handlers:{},classList:{toggle(){},contains(){return false}},addEventListener(k,v){this.handlers[k]=v},matches(){return false},showModal(){this.open=true},close(){this.open=false},focus(){}});return elements.get(id)}
const listeners={};const localStorage=storage();const sessionStorage=storage();const nav={onLine:true,userAgent:'Chrome',platform:'Win32'};const location={href:'https://demo.github.io/sitra/',protocol:'https:',hostname:'demo.github.io',pathname:'/sitra/',origin:'https://demo.github.io'};
const document={querySelector:id=>id==='dialog[open]'?null:el(id),querySelectorAll:()=>[],body:el('body'),title:''};
const base={window:{addEventListener:(k,v)=>listeners[k]=v},document,localStorage,sessionStorage,navigator:nav,location,URL,URLSearchParams,matchMedia:()=>({matches:false}),setTimeout:f=>{f();return 1},setInterval(){},console,Intl,Date,crypto:require('node:crypto').webcrypto};
const pwa=vm.createContext(base);vm.runInContext(read('pwa.js'),pwa);listeners.DOMContentLoaded();
const h=base.window.SITRA_PWA;h.offer();assert(el('#install-dialog').open);
el('#install-later').handlers.click();assert(!el('#install-dialog').open);assert.equal(h.preference(),'later');
h.offer();assert(!el('#install-dialog').open);h.nextLogin();h.offer();assert(el('#install-dialog').open);
el('#install-never').handlers.click();assert.equal(h.preference(),'never');h.nextLogin();h.offer();assert(!el('#install-dialog').open);
h.resetPreference();h.offer();assert(el('#install-dialog').open);el('#install-now').handlers.click();assert(!el('#install-help').hidden);
h.manual();listeners.appinstalled();assert.equal(h.preference(),'installed');assert(!el('#install-dialog').open);
console.log('PASS: manifest, PNG icons, relative paths, install later/never/manual/installed');
const appBase={...base,window:{SITRA_CONFIG:{demo:true,version:'0.2.0'},addEventListener(){},SITRA_PWA:{offer(){},nextLogin(){}}},setTimeout(){},setInterval(){}};
const app=vm.createContext(appBase);vm.runInContext(read('app.js'),app);assert(el('#root').innerHTML.includes('Ingresar a SITRA'));
(async()=>{
  el('#accept').checked=true;el('#email').value='demo@sitra.test';el('#pass').value='Demo2026!';el('#trustedDevice').checked=true;
  await vm.runInContext('login()',app);assert(el('#root').innerHTML.includes('Usuario')||el('#root').innerHTML.includes('SuperAdmin'));
  let id=vm.runInContext("save('record',{expediente:'PRUEBA-STATIC',concepto:'Prueba',importe:100,estado:'Pendiente'})",app);assert(id);assert.equal(vm.runInContext("list('record').some(x=>x.id==='"+id+"')",app),true);
  assert.equal(vm.runInContext('db.queue.length',app),0);
  vm.runInContext("me=null;resumeOffline()",app);assert(vm.runInContext('!!me',app));
  console.log('PASS: static demonstration, record local, bounded session restore');
})().catch(err=>{console.error(err);process.exitCode=1});
