const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const source=fs.readFileSync(path.resolve(__dirname,'../docs/app.js'),'utf8');
const map=new Map(),sess=new Map(),nodes=new Map();
const store=m=>({getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)});
function node(id){if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',hidden:false,value:'',style:{},classList:{toggle(){},contains(){return false}},matches(){return false}});return nodes.get(id)}
const uuid='11111111-1111-4111-8111-111111111111';
let profile={id:uuid,active:true,role:'Contable',name:'Prueba'},loginSession={user:{id:uuid,email:'prueba@example.test'}};
let sent=0,rows=new Map(),ops=new Map(),online=false;
const client={auth:{getSession:async()=>({data:{session:loginSession},error:null}),signOut:async()=>{},onAuthStateChange(){}},from(){return {select(){return this},eq(){return this},single:async()=>({data:profile,error:null})}},rpc:async(name,args)=>{if(name!=='sitra_sync')return {data:null,error:null};sent+=args.changes.length;let accepted=[];for(let c of args.changes){if(ops.has(c.op)){accepted.push(ops.get(c.op));continue}let row={id:c.id,kind:c.kind,data:c.data,deleted:c.deleted,rev:(rows.get(c.id)?.rev||0)+1,updated:new Date().toISOString()};rows.set(row.id,row);let a={op:c.op,row};ops.set(c.op,a);accepted.push(a)}return {data:{accepted,conflicts:[],rows:[...rows.values()]},error:null}}};
const nav={get onLine(){return online}};
const ctx=vm.createContext({window:{SITRA_CONFIG:{supabaseUrl:'https://mock.supabase.co',supabaseKey:'test',demo:false,offlineHours:8},supabase:{createClient:()=>client},addEventListener(){},SITRA_PWA:{offer(){},nextLogin(){}}},document:{querySelector:id=>id==='dialog[open]'?null:node(id),querySelectorAll:()=>[],body:node('body')},localStorage:store(map),sessionStorage:store(sess),navigator:nav,location:{href:'https://cuenta.github.io/sitra/'},URL,URLSearchParams,console,Intl,Date,crypto:require('node:crypto').webcrypto,setTimeout(){},setInterval(){}});
vm.runInContext(source,ctx);
(async()=>{
 vm.runInContext("me={id:'"+uuid+"',role:'Contable',name:'Prueba',email:'prueba@example.test'};key=me.id;load();cloudConnected=true;rememberLease(true);cloudConnected=false",ctx);
 let id=vm.runInContext("save('record',{expediente:'OFF-1',concepto:'Sin conexión',estado:'Pendiente'})",ctx);
 await vm.runInContext('sync()',ctx);assert.equal(sent,0);assert.equal(vm.runInContext('db.queue.length',ctx),1);
 vm.runInContext("me=null;resumeOffline()",ctx);assert.equal(vm.runInContext('db.queue.length',ctx),1);
 online=true;await vm.runInContext('sync()',ctx);
 assert.equal(sent,1);assert.equal(vm.runInContext('db.queue.length',ctx),0);assert.equal(rows.get(id).rev,1);
 await vm.runInContext('sync()',ctx);assert.equal(sent,1);
 assert.equal(vm.runInContext('cloudConnected',ctx),true);
 profile.active=false;await vm.runInContext('sync()',ctx);assert.equal(vm.runInContext('me',ctx),null);assert.equal(vm.runInContext('readLease()',ctx),null);
 console.log('PASS: offline cloud queue, reload, reconnect, no duplicate resend, revocation (mock Supabase)');
})().catch(err=>{console.error(err);process.exitCode=1});
