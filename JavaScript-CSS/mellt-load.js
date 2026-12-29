(()=>{
 const root=document.documentElement;
 const portal=location.hash==='#via-1127';
 const style=document.createElement('style');
 style.textContent=`
 html.mellt-loading::before{content:"✦  Загрузка…";display:grid;place-items:center;position:fixed;inset:0;z-index:2147483647;color:#b5edce;font:16px system-ui;letter-spacing:.04em;background:radial-gradient(ellipse at center,#0d271e,#030c09 68%);transition:opacity .42s ease}
 html.mellt-loading[data-portal-arrival]::before{background:black;color:transparent;transition-duration:.78s}
 html.mellt-loading.revealing::before{opacity:0;pointer-events:none}
 @media(prefers-reduced-motion:reduce){html.mellt-loading::before{transition:none}}
 `;
 document.head.append(style);
 root.classList.add('mellt-loading');
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const frame=()=>new Promise(r=>requestAnimationFrame(r));
 const jobs=[];
 window.melltWaitFor=job=>jobs.push(job);
 function remove(){root.classList.remove('mellt-loading','revealing');style.remove()}
 const safety=setTimeout(remove,12000);
 addEventListener('DOMContentLoaded',async()=>{
   if(document.querySelector('#film1127[open]')){clearTimeout(safety);remove();return}
   const visible=Array.from(document.images).filter(im=>im.getClientRects().length&&im.getBoundingClientRect().top<innerHeight);
   await Promise.race([Promise.allSettled([...jobs,document.fonts.ready,...visible.map(im=>im.decode())]),wait(8500)]);
   await frame();await frame();
   clearTimeout(safety);
   root.classList.add('revealing');
   setTimeout(remove,portal?820:460);
 },{once:true});
})();
