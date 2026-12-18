const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const dir=path.join(__dirname,'../docs');const boot=fs.readFileSync(path.join(dir,'boot.js'),'utf8');
async function test(local){
 const calls=[];let win={SITRA_CONFIG:{version:'0.4.1'}};
 const libs=['sweetalert2.all.min.js','supabase.min.js','xlsx.full.min.js','jspdf.umd.min.js','jspdf.plugin.autotable.min.js'];
 const ctx={window:win,console,fetch:async()=>({ok:true,json:async()=>({version:'0.4.3',vendorLocal:local})}),document:{querySelector:()=>null,createElement:()=>({}),head:{appendChild(el){calls.push(el.src);let n=el.src;if(n.includes('sweetalert2'))win.Swal={};if(n.includes('supabase'))win.supabase={};if(n.includes('xlsx'))win.XLSX={};if(n.includes('jspdf.umd'))win.jspdf={jsPDF:{API:{}}};if(n.includes('autotable'))win.jspdf.jsPDF.API.autoTable=()=>{};el.onload()}}}};
 await vm.runInNewContext(boot,ctx);assert.equal(win.SITRA_CONFIG.version,'0.4.3');assert.equal(calls.filter(x=>x.startsWith('./vendor/')).length,local?5:0);assert.equal(calls.filter(x=>x.startsWith('https://')).length,local?0:5);assert(calls.includes('./app.js'));console.log('PASS boot: '+(local?'Pages vendor local':'Live Server CDN directo, sin 404 vendor'));
}
(async()=>{await test(false);await test(true);const p=require(path.join(dir,'patch.js'));assert.throws(()=>p.validate({format:'sitra-patch-v1',baseVersion:'0.4.0',version:'0.4.1'},'0.3.0'),/requiere versión 0.4.0/);console.log('PASS patch: rechazo comprensible de versión base incompatible')})().catch(e=>{console.error(e);process.exitCode=1});
