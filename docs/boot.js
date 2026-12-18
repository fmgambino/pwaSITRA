/* GitHub Actions packages local pinned dependencies. Branch deployment can fall back to CDN. */
(async()=>{
  const message=t=>{const e=document.querySelector('#boot-status');if(e)e.textContent=t};
  const deps=[
    ['sweetalert2.all.min.js','https://cdn.jsdelivr.net/npm/sweetalert2@11.17.2/dist/sweetalert2.all.min.js',()=>window.Swal],
    ['supabase.min.js','https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js',()=>window.supabase],
    ['xlsx.full.min.js','https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',()=>window.XLSX],
    ['jspdf.umd.min.js','https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js',()=>window.jspdf],
    ['jspdf.plugin.autotable.min.js','https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.3/dist/jspdf.plugin.autotable.min.js',()=>window.jspdf?.jsPDF?.API?.autoTable]
  ];
  function script(src){return new Promise((resolve,reject)=>{let el=document.createElement('script');el.src=src;el.onload=resolve;el.onerror=()=>reject(Error(src));document.head.appendChild(el)})}
  async function dependency([file,cdn,check]){if(check())return;if(window.SITRA_RELEASE?.vendorLocal===true){try{await script('./vendor/'+file);if(check())return}catch{}}try{await script(cdn);if(!check())throw Error(file)}catch{console.warn('Dependencia no disponible:',file)}}
  try{
    try{let r=await fetch('./release.json');if(r.ok){window.SITRA_RELEASE=await r.json();window.SITRA_CONFIG.version=window.SITRA_RELEASE.version}}catch{}
    message('Cargando herramientas de trabajo…');
    await Promise.all(deps.slice(0,4).map(dependency));
    await dependency(deps[4]);
    await script('./patch.js');await script('./updates.js');await script('./enhancements.js');if(typeof applySavedCloudConfig==='function')applySavedCloudConfig();await script('./calculin.js');await script('./app.js');
  }catch(err){message('No se pudo abrir SITRA. Verificá tu conexión y volvé a cargar la página.');console.error(err)}
})();
