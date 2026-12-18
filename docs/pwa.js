/* Install lifecycle. Shared browser-origin preference, independent from a login account. */
(() => {
  let deferred=null, sessionOffered=false, reg=null, installing=false;
  const storageKey='sitra-install-preference:'+new URL('./',location.href).pathname;
  const getPref=()=>{try{return localStorage.getItem(storageKey)}catch{return null}};
  const setPref=v=>{try{localStorage.setItem(storageKey,v)}catch{}};
  const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  const D=()=>document.querySelector('#install-dialog');
  const close=()=>{if(D()?.open)D().close()};
  function help(){
    let ios=/iPad|iPhone|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    return ios?'En Safari: tocá Compartir y elegí Agregar a pantalla de inicio.':'En Chrome o Edge: abrí el menú del navegador y elegí Instalar SITRA o Instalar esta página como aplicación. Si no aparece, comprobá que estés usando HTTPS y un navegador compatible.';
  }
  function show(manual=false){
    if(standalone()||getPref()==='installed')return false;
    if(!manual&&(getPref()==='never'||sessionOffered))return false;
    if(!D()||D().open)return false;
    sessionOffered=true;document.querySelector('#install-help').hidden=true;
    document.querySelector('#install-now').textContent='Instalar ahora';D().showModal();return true;
  }
  async function install(){
    if(installing)return;
    if(deferred){installing=true;const p=deferred;deferred=null;try{await p.prompt();const choice=await p.userChoice;if(choice?.outcome==='accepted'){setPref('installed');close()}else{setPref('later');close()}}catch{fallback()}finally{installing=false}}
    else fallback();
  }
  function fallback(){const h=document.querySelector('#install-help');h.textContent=help();h.hidden=false}
  window.addEventListener('beforeinstallprompt',ev=>{ev.preventDefault();deferred=ev});
  window.addEventListener('appinstalled',()=>{setPref('installed');deferred=null;close()});
  window.addEventListener('DOMContentLoaded',()=>{
    document.querySelector('#install-now')?.addEventListener('click',install);
    document.querySelector('#install-later')?.addEventListener('click',()=>{setPref('later');close()});
    document.querySelector('#install-never')?.addEventListener('click',()=>{setPref('never');close()});
    D()?.addEventListener('cancel',()=>setPref('later'));
  });
  window.SITRA_PWA={
    offer:()=>setTimeout(()=>show(),650),
    nextLogin:()=>{sessionOffered=false},
    manual:()=>show(true),
    preference:()=>getPref(),
    resetPreference:()=>{try{localStorage.removeItem(storageKey)}catch{};sessionOffered=false},
    installed:standalone,
    registration:()=>reg
  };
  if('serviceWorker'in navigator&&location.protocol==='https:'){
    navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(r=>{reg=r}).catch(err=>console.warn('SITRA: service worker',err));
  }else if('serviceWorker'in navigator&&['localhost','127.0.0.1'].includes(location.hostname)){
    navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(r=>{reg=r}).catch(()=>{});
  }
})();
