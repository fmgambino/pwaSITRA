const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const mem=new Map(),fields={'#intUrl':{value:'https://example.supabase.co'},'#intKey':{value:'sb_publishable_example'},'#intSupabaseResult':{},'#intMailService':{value:'service_demo'},'#intMailTemplate':{value:'template_demo'}},messages=[];
const cfg={supabaseUrl:'https://example.supabase.co',supabaseKey:'',demo:true,version:'0.4.4'};
function context(){return vm.createContext({URL,atob,console,window:{SITRA_CONFIG:{...cfg},addEventListener(){},Swal:{fire:o=>{messages.push(o);return Promise.resolve({isConfirmed:false})}}},location:{href:'https://fmgambino.github.io/pwaSITRA/index.html'},localStorage:{getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)},navigator:{onLine:true},fetch:async()=>({ok:true,json:async()=>({external:{google:true}})}),me:{role:'SuperAdmin'},cloudConfigured:false,C:cfg,$:s=>fields[s],toast:t=>messages.push(t),runSaveProcess:async(title,work)=>{try{const result=await work({step(){}});messages.push({title,...result});return true}catch(err){messages.push({title,kind:'error',message:err.message});return false}},norm:s=>s,document:{querySelector:()=>null}})}
(async()=>{
 let c=context();vm.runInContext(read('docs/enhancements.js'),c);const run=s=>vm.runInContext(s,c);
 assert.throws(()=>run("validatePublicConnection('https://example.supabase.co','sb_secret_bad')"));
 assert.throws(()=>run("validatePublicConnection('https://example.supabase.co@evil.test','sb_publishable_x')"));
 await run('saveDeviceCloudConfig()');assert.equal(messages[0].title,'Guardando conexión de Supabase');assert.match(messages[0].message,/guardada en este navegador/);
 assert.equal(run('readDeviceCloudConfig().k'),'sb_publishable_example');
 await run('saveEmailRefs()');assert.equal(run('readEmailRefs().template'),'template_demo');
 c=context();vm.runInContext(read('docs/enhancements.js'),c);assert.equal(run('applySavedCloudConfig()'),true);assert.equal(c.window.SITRA_CONFIG.demo,false);assert.equal(c.window.SITRA_CONFIG.supabaseKey,'sb_publishable_example');assert.equal(c.window.SITRA_CONFIG.version,'0.4.4');
 fields['#intKey'].value='sb_publishable_wrong';c.fetch=async()=>({ok:false,status:401});await run('saveDeviceCloudConfig()');assert.equal(run('readDeviceCloudConfig().k'),'sb_publishable_example');
 let app=read('docs/app.js');assert(app.includes("modal('Crear cuenta'"));assert(app.includes("modal('Recuperar contraseña'"));assert(app.includes('signInWithOAuth'));assert(app.includes('verifyOtp'));assert(app.includes('passwordPrompt'));
 fields['#geminiModel']={value:'gemini-3.5-flash-lite'};mem.set('sitra-gemini-model','gemini-2.5-flash-lite');assert.equal(run('geminiModelReference()'),'gemini-3.5-flash-lite');await run('saveGeminiModel()');assert.equal(mem.get('sitra-gemini-model'),'gemini-3.5-flash-lite');assert.match(messages.at(-1).message,/No se modificó el Secret/);
 let wf=read('.github/workflows/pages.yml');assert(wf.includes('needs: database'));assert(wf.includes('supabase db push --dry-run --yes --remote'));assert(wf.includes('supabase db push --yes --remote'));let migrations=fs.readdirSync(path.join(root,'supabase/migrations'));assert(migrations.every(n=>n==="20261218_calculin.sql" || /^\d{14}_.+\.sql$/.test(n)));assert.equal(new Set(migrations.map(n=>n.split("_")[0])).size,migrations.length);
 console.log('PASS: integración persistida/reinicio, rechazo claves privadas y conexión fallida, EmailJS referencias, flujos separados y migraciones ordenadas');
})().catch(e=>{console.error(e);process.exitCode=1});

