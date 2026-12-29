// Вход через ядро. Метка живёт только до загрузки следующей страницы.
(() => {
  const root=document.documentElement;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  if(location.hash==='#via-1127'){
    try{history.replaceState(history.state,'',location.href.split('#')[0])}catch{}
    root.dataset.portalArrival='true';
    if(!reduce.matches&&!window.melltWaitFor){
      const style=document.createElement('style');
      style.textContent='html[data-portal-arrival]::after{content:"";position:fixed;inset:0;background:#000;z-index:2147483647;pointer-events:none;animation:portalReveal .78s ease-in-out both;animation-play-state:paused}@keyframes portalReveal{to{opacity:0}}';
      document.head.append(style);setTimeout(()=>style.remove(),5000);
      addEventListener('DOMContentLoaded',()=>{
        // Start the reveal after the page has prepared its first frame.
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          if(style.sheet)style.sheet.cssRules[0].style.animationPlayState='running';
          setTimeout(()=>style.remove(),1000);
        }));
      },{once:true});
    }
  }

  window.bindMelltPortal=(link,prepare,origin=link)=>{
    let overlay,raf,timeout;
    function cleanup(){
      cancelAnimationFrame(raf);clearTimeout(timeout);
      if(overlay){overlay.close();overlay.remove();overlay=null}
    }
    addEventListener('pagehide',cleanup);
    link.addEventListener('click',e=>{
      if(e.defaultPrevented||e.button!==0||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey||reduce.matches)return;
      e.preventDefault();
      if(overlay)return;
      const go=()=>{
        clearTimeout(timeout);cancelAnimationFrame(raf);
        location.assign(link.href+'#via-1127');
        timeout=setTimeout(cleanup,3500);
      };
      try{
        let rect=origin.getBoundingClientRect();
        if(rect.bottom<0||rect.top>innerHeight||!rect.width)rect=link.getBoundingClientRect();
        const render=prepare(rect);
        overlay=document.createElement('dialog');
        overlay.setAttribute('aria-label','Переход через чёрную дыру');
        overlay.style.cssText='position:fixed;inset:0;margin:0;padding:0;width:100%;height:100%;max-width:none;max-height:none;border:0;background:black;overflow:hidden;opacity:0';
        overlay.innerHTML='<style>.portalDive::backdrop{background:transparent}</style><canvas style="display:block;width:100%;height:100%"></canvas>';
        overlay.className='portalDive';
        (document.fullscreenElement||document.body).append(overlay);
        overlay.showModal();
        overlay.oncancel=e=>{e.preventDefault();cleanup()};
        const canvas=overlay.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
        const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,1.5,1600/Math.max(w,h));
        canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
        ctx.scale(d,d);
        const x=rect.left+rect.width/2,y=rect.top+rect.height/2;
        const start=performance.now();
        function draw(now){
          const p=Math.min(1,Math.max(0,(now-start)/1480));
          const f=Math.min(1,p/.75),move=f*f*(3-2*f);
          overlay.style.opacity=Math.min(1,p*4);
          const push=1/(1-.999*p**3.5);
          ctx.save();
          if(p<.988)render(ctx,w,h,p,push,x+(w/2-x)*move,y+(h/2-y)*move);
          ctx.restore();
          if(p>.88){
            ctx.fillStyle='rgba(0,0,0,'+Math.min(1,(p-.88)/.10)+')';
            ctx.fillRect(0,0,w,h);
          }
          raf=requestAnimationFrame(p===1?go:draw);
        }
        timeout=setTimeout(go,2300);
        raf=requestAnimationFrame(draw);
      }catch{cleanup();go()}
    });
  };
})();

