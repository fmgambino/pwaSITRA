/* Patch format ZIP (stored or deflate); no execution of uploaded code in browser. */
(function(g){
const LIMIT=2*1024*1024, TOTAL=4*1024*1024, MAX=20;
const allowed=new Set(['docs/app.js','docs/style.css','docs/index.html','docs/boot.js','docs/pwa.js','docs/sw.js','docs/manifest.webmanifest','docs/updates.js','docs/enhancements.js','docs/calculin.js','docs/patch.js','docs/icon.svg','docs/icon-192.png','docs/icon-512.png','docs/icon-maskable.png']);
const ver=v=>typeof v==='string'&&/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(v);
const cmp=(a,b)=>{let x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return Math.sign(x[i]-y[i]);return 0};
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
async function digest(b){return hex(await crypto.subtle.digest('SHA-256',b))}
function validate(m,base){
 if(!m||m.format!=='sitra-patch-v1'||!ver(m.baseVersion)||!ver(m.version)||cmp(m.version,m.baseVersion)<=0)throw Error('Manifest de versión inválido');
 if(base&&m.baseVersion!==base)throw Error('El patch requiere versión '+m.baseVersion+'; versión actual '+base);
 if(typeof m.description!=='string'||!m.description.trim()||m.description.length>2000||!Array.isArray(m.modules)||!m.modules.length||m.modules.length>20||m.modules.some(x=>typeof x!=='string'||!x.trim()||x.length>80))throw Error('Detalle o módulos inválidos');
 if(!Array.isArray(m.files)||!m.files.length||m.files.length>MAX)throw Error('Archivos del patch inválidos');
 let seen=new Set();for(let f of m.files){if(!allowed.has(f.path)||seen.has(f.path)||!/^[a-f0-9]{64}$/.test(f.sha256)||!Number.isSafeInteger(f.size)||f.size<1||f.size>LIMIT)throw Error('Archivo no permitido o inválido: '+f.path);seen.add(f.path)}
 if(m.files.reduce((s,f)=>s+f.size,0)>TOTAL)throw Error('Patch demasiado grande');return m
}
async function parse(buffer,base){
 const b=new Uint8Array(buffer),d=new DataView(buffer);if(b.length>LIMIT||b.length<22)throw Error('ZIP inválido o mayor a 2 MB');
 let end=-1;for(let i=b.length-22;i>=Math.max(0,b.length-65557);i--)if(d.getUint32(i,true)===0x06054b50&&i+22+d.getUint16(i+20,true)===b.length){end=i;break}if(end<0||d.getUint16(end+4,true)||d.getUint16(end+6,true))throw Error('ZIP no compatible');
 let count=d.getUint16(end+10,true),p=d.getUint32(end+16,true),cs=d.getUint32(end+12,true),entries=new Map(),total=0;
 if(count<2||count>MAX+5||p+cs!==end||d.getUint16(end+8,true)!==count)throw Error('Índice ZIP inválido');
 let dec=new TextDecoder('utf-8',{fatal:true});
 for(let j=0;j<count;j++){
  if(p+46>end||d.getUint32(p,true)!==0x02014b50)throw Error('Directorio ZIP inválido');
  let flags=d.getUint16(p+8,true),method=d.getUint16(p+10,true),packed=d.getUint32(p+20,true),size=d.getUint32(p+24,true),nl=d.getUint16(p+28,true),xl=d.getUint16(p+30,true),cl=d.getUint16(p+32,true),off=d.getUint32(p+42,true);
  if(p+46+nl+xl+cl>end||(flags&1)||![0,8].includes(method)||size>LIMIT||(total+=size)>TOTAL||off+30>p)throw Error('Entrada ZIP no admitida');
  let name=dec.decode(b.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;
  if(name==='docs/'||name==='files/'||name==='files/docs/')continue;
  if(entries.has(name)||!(name==='patch.json'||name.startsWith('files/')&&allowed.has(name.slice(6))))throw Error('Entrada no permitida: '+name);
  if(d.getUint32(off,true)!==0x04034b50)throw Error('Cabecera ZIP inválida');
  let start=off+30+d.getUint16(off+26,true)+d.getUint16(off+28,true);if(start+packed>p||start+packed>end)throw Error('Tamaño ZIP inválido');
  let bytes=b.slice(start,start+packed);
  if(method===8){
   if(typeof DecompressionStream==='undefined')throw Error('Este navegador no admite ZIP comprimido. Usá Chrome/Edge actualizado.');
   let reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),parts=[],n=0;
   while(true){let {done,value}=await reader.read();if(done)break;n+=value.length;if(n>size||n>LIMIT){await reader.cancel();throw Error('Límite de descompresión excedido')}parts.push(value)}
   bytes=new Uint8Array(n);let k=0;for(let v of parts){bytes.set(v,k);k+=v.length}
  }
  if(bytes.length!==size)throw Error('Tamaño de archivo incorrecto');entries.set(name,bytes)
 }
 if(p!==end||!entries.has('patch.json'))throw Error('Falta patch.json');
 const m=validate(JSON.parse(dec.decode(entries.get('patch.json'))),base);
 if(entries.size!==m.files.length+1)throw Error('El ZIP contiene archivos no declarados');
 let files=[];for(let f of m.files){let bytes=entries.get('files/'+f.path);if(!bytes||bytes.length!==f.size||await digest(bytes)!==f.sha256)throw Error('SHA-256 incorrecto: '+f.path);let str='';for(let i=0;i<bytes.length;i+=8192)str+=String.fromCharCode(...bytes.subarray(i,i+8192));files.push({path:f.path,base64:btoa(str)})}
 return {manifest:m,files,zipSha:await digest(b)}
}
g.SitraPatch={parse,validate,cmp,digest,allowed};if(typeof module!=='undefined')module.exports=g.SitraPatch
})(globalThis);
