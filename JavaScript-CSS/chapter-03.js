// Глава III. Переход к следующему кадру всегда остаётся за читателем.
window.melltBattle = function({background,galaxy,glow,glint,stars,planet,lite}){
 // Кадр, подпись, реплика, звук. В последнем столбце можно задать центр и масштаб плана.
 const pages=[
   ['battle','Глава III','Появление Зелёного Ангела','steel'],
   ['loss','Меллт','Милли...'],
   ['spark','Искра','В груди у Меллта вспыхнула Искра. У обычных людей она так ярко не светится.','spark'],
   ['surge','Искра','Волна уничтожила вражеское войско и ударила по своим.','wave'],
   ['spark','Меллт','Нет, стой! Хватит!',null,[.465,.26,1.63]],
   ['wave','Искра','Меллт пытался остановить волну, но она уже прошла сквозь планету.','wave'],
   ['collapse','Вселенная 1127','Когда волна дошла до чёрной дыры в центре Вселенной, пространство начало рушиться.','break'],
   ['radiant','Искра','К Зелёному Ангелу подлетели другие ангелы.','spark'],
   ['witness','Ангел','Этого не может быть... Неужели предвестник великой силы появился настолько рано?'],
   ['witness','Другой ангел','Что ты натворил?! Ты разрушил нашу Вселенную!',null,[.65,.4,1.48]],
   ['wing','Зелёный Ангел','Нет... Я не хотел этого. Я всё исправлю. Я восстановлю её.'],
   ['radiant','Искра','Ангелы покинули разрушенный мир.',null,[.5,.57,1.27]]
 ];
 const focus={battle:.5,loss:.43,spark:.5,surge:.5,radiant:.5,witness:.55,wing:.5};
 const cosmic=id=>id==='wave'||id==='collapse';
 let globe;
 function prepare(){globe ||= planet(lite?204:384)}
 // Неподвижная галактика рисуется один раз. Фронт волны на отдельном слое.
 function sky(ctx,w,h,id){
   const u=Math.min(w,h),crack=id==='collapse';
   background(ctx,w,h,4,0);
   ctx.save();ctx.translate(w*(crack?.5:.7),h*.39);
   galaxy(ctx,u*(crack?1.06:.7),7,false,w<h?.71:.48,0);ctx.restore();
   if(!crack){
     const x=.25*w,y=.49*h,r=.178*u;
     glow(ctx,x,y,r*1.35,'#9cc8ffff');
     ctx.drawImage(globe,x-r,y-r,2*r,2*r);
   }
 }
 function ripple(ctx,w,h,id,t){
   const u=Math.min(w,h),crack=id==='collapse';
   const x=w*(crack?.5:.25),y=h*(crack?.39:.49);
   const p=Math.min(1,t/2.5),reach=crack?Math.max(w,h)*.69:Math.hypot(w*.45,h*.1);
   const r=reach*(.07+.93*(1-(1-p)**2));
   ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter';
   if(crack){
     for(let i=0;i<17;i++){
       const a=i*2.4;
       ctx.rotate(a);ctx.beginPath();
       ctx.moveTo(.143*u,0);
       for(let j=1;j<=16;j++){
         const s=stars[i*17+j];
         ctx.lineTo(.143*u+j*r*.066,(s.y+j*.06)*r*.09);
       }
       ctx.strokeStyle=i%3?'#dfb4ff9a':'#bcffeeca';
       ctx.lineWidth=i%3?1:2;ctx.stroke();ctx.rotate(-a);
     }
     glow(ctx,0,0,.33*u,'#ba6cff80');
     glint(ctx,-.145*u,0,.061*u,'#fff9ce');
   }else{
     const halo=ctx.createRadialGradient(0,0,0,0,0,r);
     halo.addColorStop(0,'#83fec51a');halo.addColorStop(.82,'#a5ffc900');
     halo.addColorStop(.99,'#72ffbf88');halo.addColorStop(1,'#ffffffaa');
     ctx.fillStyle=halo;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
     glint(ctx,0,0,u*.05,'#e1ffcd');
   }
   ctx.restore();
 }
 // Короткие звуковые акценты. Контекст запускается только по нажатию.
 let audio,bus;
 function volume(){if(bus)bus.gain.value=window.MelltMix?.gain('fx')??.35}
 function unlock(){
   if(!window.AudioContext)return;
   try{
     if(!audio){
       audio=new AudioContext();bus=audio.createGain();bus.connect(audio.destination);
       volume();window.addEventListener('mellt-volume',volume);
     }
     if(audio.state==='suspended')audio.resume().catch(()=>{});
   }catch{audio=null}
 }
 function cue(name){
   if(!audio||!name||document.hidden)return;
   const now=audio.currentTime;
   const tones={
     steel:[[128,46,.2,.3],[904,870,.48,.12],[1393,1388,1,.05],[2731,2620,.6,.04]],
     spark:[[392,392,2,.08],[587,587,2.4,.06],[1175,1175,1.4,.025]],
     wave:[[130,35,2,.35],[90,44,2.6,.24],[270,40,1.8,.07]],
     break:[[81,30,3,.32],[136,51,2.8,.22],[233,32,1.7,.1]]
   };
   for(const [from,to,length,gain] of tones[name]){
     const osc=audio.createOscillator(),env=audio.createGain();
     osc.frequency.setValueAtTime(from,now);osc.frequency.exponentialRampToValueAtTime(to,now+length);
     env.gain.setValueAtTime(0,now);env.gain.linearRampToValueAtTime(gain,now+(name==='steel'?.004:.09));
     env.gain.exponentialRampToValueAtTime(.0001,now+length);
     osc.connect(env).connect(bus);osc.start(now);osc.stop(now+length);
   }
 }
 function stop(){if(bus){bus.disconnect();bus=audio.createGain();bus.connect(audio.destination);volume()}}
 return {pages,focus,cosmic,sky,ripple,prepare,unlock,cue,stop};
};