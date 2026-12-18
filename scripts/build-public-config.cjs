/* Only the public Supabase key is allowed in the static bundle. */
const fs=require('node:fs');
const k=process.env.SITRA_SUPABASE_PUBLIC_KEY?.trim()||'',ref=process.env.SUPABASE_PROJECT_ID?.trim()||'';
if(!/^[a-z0-9]{20}$/.test(ref))throw Error('SUPABASE_PROJECT_ID inválido');
let ok=/^sb_publishable_[A-Za-z0-9_-]+$/.test(k);
if(!ok){try{const p=k.split('.');const payload=JSON.parse(Buffer.from(p[1],'base64url').toString('utf8'));ok=p.length===3&&!!p[2]&&payload.role==='anon'&&(!payload.ref||payload.ref===ref)}catch{}}
if(!ok)throw Error('SITRA_SUPABASE_PUBLIC_KEY debe ser una clave publishable o anon, no secreta');
const release=JSON.parse(fs.readFileSync('docs/release.json','utf8'));
const cfg={supabaseUrl:'https://'+ref+'.supabase.co',supabaseKey:k,lan:false,version:release.version,siteUrl:'https://fmgambino.github.io/pwaSITRA/',demo:false,offlineHours:8};
fs.writeFileSync('docs/config.js','window.SITRA_CONFIG='+JSON.stringify(cfg,null,2)+';\n');
console.log('Configuración pública de producción incorporada.');
