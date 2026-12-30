// Глава III. Переход к следующему кадру всегда остаётся за читателем.
window.melltBattle = function({glow,glint,stars,lite}){
 // Кадр, подпись, реплика, звук. В последнем столбце можно задать центр и масштаб плана.
 const pages=[
   ['battle','Глава III','Появление Зелёного Ангела','steel'],
   ['loss','Меллт','Милли...'],
   ['spark','Искра','В груди у Меллта вспыхнула Искра. У обычных людей она так ярко не светится.','spark'],
   ['surge','Искра','Волна уничтожила вражеское войско и ударила по своим.','wave'],
   ['spark','Меллт','Нет, стой! Хватит!',null,[.465,.26,1.63]],
   ['wave','Искра','Меллт пытался остановить волну, но она уже прошла сквозь планету.','wave'],
   ['collapse','Вселенная 1127','Когда волна дошла до чёрной дыры в центре Вселенной, пространство начало рушиться.','break'],
   ['aura','Искра','К Зелёному Ангелу подлетели другие ангелы.','spark'],
   ['full','Ангел','Этого не может быть... Неужели предвестник великой силы появился настолько рано?'],
   ['witness','Другой ангел','Что ты натворил?! Ты разрушил нашу Вселенную!',null,[.73,.25,1.78]],
   ['wing','Зелёный Ангел','Нет... Я не хотел этого. Я всё исправлю. Я восстановлю её.'],
   ['radiant','Искра','Ангелы покинули разрушенный мир.',null,[.5,.57,1.27]]
 ];
 const focus={battle:.5,loss:.43,spark:.5,surge:.5,radiant:.5,witness:.49,wing:.5};
 const cosmic=id=>id==='wave'||id==='collapse';
 const scenes={wave:new Image(),collapse:new Image()};
 const tau=Math.PI*2;
 const clamp=x=>Math.max(0,Math.min(x,1));
 function progress(t,a,b){
   const f=clamp((t-a)/(b-a));
   return f*f*(3-2*f);
 }
 async function prepare(){
   await Promise.all(Object.entries(scenes).map(async([name,image])=>{
     if(!image.src||image.complete&&!image.naturalWidth)image.src='texture/Universe/'+name+'.webp';
     if(image.decode)await image.decode();
     else if(!image.complete)await new Promise((ok,fail)=>{image.onload=ok;image.onerror=fail});
     if(!image.naturalWidth)throw Error('Не удалось загрузить фон главы III');
   }));
 }
 // Координаты всех эффектов даны в пространстве рисунка шириной 600.
 // На узком экране в общем плане должны поместиться Искра, чёрная дыра и весь путь волны.
 function framing(w,h,id){
   const width=Math.min(w*(id==='wave'?1.02:1.55),Math.max(w,h*1.35),h*2.15);
   const scale=width/600;
   return {scale,x:(w-width)/2,y:h*.39-scale*(id==='wave'?144:134)};
 }
 function sky(ctx,w,h,id){
   const {x,y,scale}=framing(w,h,id);
   const image=scenes[id],dh=600*scale*image.naturalHeight/image.naturalWidth;
   ctx.canvas.style.filter='none';
   ctx.save();
   ctx.fillStyle='#090711';ctx.fillRect(0,0,w,h);
   ctx.drawImage(image,x,y,600*scale,dh);
   const fade=ctx.createLinearGradient(0,y,0,y+dh);
   for(const [p,color] of [[0,'#090711'],[.11,'#09071100'],[.77,'#09071100'],[1,'#090711']])fade.addColorStop(p,color);
   ctx.fillStyle=fade;ctx.fillRect(0,0,w,h);
   ctx.restore();
 }
 // Ореол, цвет и светлая сердцевина проходят по одной траектории.
 function light(ctx,path,width,alpha){
   ctx.save();
   ctx.globalCompositeOperation='lighter';
   ctx.lineCap=ctx.lineJoin='round';
   for(const [size,color,power] of [[8,'#00cb85',.09],[3,'#27ff90',.29],[1,'#dcffd0',1]]){
     ctx.globalAlpha=clamp(alpha*power);
     ctx.lineWidth=width*size;ctx.strokeStyle=color;ctx.stroke(path);
   }
   ctx.restore();
 }
 function flare(ctx,x,y,r,alpha){
   ctx.save();ctx.translate(x,y);
   ctx.globalAlpha=clamp(alpha);ctx.globalCompositeOperation='lighter';
   glow(ctx,0,0,r*2.8,'#00ed8975');
   glow(ctx,0,0,r,'#c7ff9dc9');
   ctx.scale(2.5,.75);glint(ctx,0,0,.68*r,'#eeffbb');
   ctx.restore();
 }
 // Сферический фронт и его след. Пыль ближе к камере движется быстрее.
 function departure(ctx,t){
   const travel=progress(t,.24,2.38),burst=progress(t,0,.47);
   const x=217+199*travel,y=148-24*travel-12*Math.sin(travel*Math.PI);
   ctx.save();ctx.globalCompositeOperation='lighter';
   const orb=ctx.createRadialGradient(136,149,58,136,149,116);
   orb.addColorStop(0,'#00ffaf00');orb.addColorStop(.8,'#00ff9e14');
   orb.addColorStop(.9,'#94ffba8f');orb.addColorStop(1,'#00ff9000');
   ctx.globalAlpha=burst*(1-.64*travel);ctx.fillStyle=orb;ctx.fillRect(18,31,236,236);
   ctx.restore();
   for(let j=0;j<3;j++){
     const a=progress(t,.17*j,2.45+.33*j),r=8+87*a;
     const ring=new Path2D();
     ring.ellipse(212+52*a,148-8*a,.44*r,r,.27,-1.62,1.64);
     light(ctx,ring,1.4-j*.31,burst*(1-.92*a));
     for(let k=0;k<14;k++){
       const angle=k*.2-1.3,dx=.44*r*Math.cos(angle),dy=r*Math.sin(angle);
       ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=burst*(1-.75*a);
       glow(ctx,212+52*a+dx*.964-dy*.267,148-8*a+dx*.267+dy*.964,r*.24,'#1aff9830');
       ctx.restore();
     }
   }
   // Пучок изогнутых нитей. Центр вспышки остаётся возле поверхности Искры.
   ctx.save();ctx.globalCompositeOperation='lighter';
   for(let j=0;j<14;j++){
     const u=j/14;
     glow(ctx,217+(x-217)*u,148+(y-148)*u-12*Math.sin(Math.PI*u)*travel,
       17+19*Math.sin(Math.PI*u),'#0bff9132');
   }
   ctx.restore();
   const n=lite?12:22;
   for(let j=0;j<n;j++){
     const path=new Path2D(),z=stars[j].z,side=j%2?1:-1;
     const amp=j===0?0:side*(6+z*28);
     for(let k=0;k<=32;k++){
       const u=k/32;
       const bend=Math.sin(Math.PI*u);
       const dy=amp*(Math.sin(u*5+j*3.1-t*4)*.42+.7)*bend;
       path.lineTo(217+(x-217)*u,148+(y-148)*u+dy-12*bend*travel);
     }
     light(ctx,path,j===0?2.3:.38+z*.55,j===0?.85:.22+z*.31);
   }
   ctx.save();ctx.globalCompositeOperation='lighter';
   for(let j=0;j<(lite?60:120);j++){
     const s=stars[j],u=(s.x+.5+t*(.4+s.z*.51))%1;
     const px=217+u*(x-217),py=148+(y-148)*u+s.y*110*Math.sin(u*Math.PI)-9*u;
     ctx.globalAlpha=burst*(.26+.68*s.z);
     ctx.strokeStyle=j%4?'#93ffba':'#ffffbf';ctx.lineWidth=.25+s.z;
     ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+2+6*s.z,py-1);ctx.stroke();
   }
   ctx.restore();
   flare(ctx,217,148,19+12*(1-travel),.8);
   flare(ctx,x,y,9+12*progress(t,2,2.5),burst);
 }

 // Удар в левый край диска. Разломы растут от места контакта.
 const fissures=[
   [[211,148],[228,142],[237,128],[252,125],[276,98],[295,93],[309,74],[313,54],[323,44],[329,24],[353,9]],
   [[211,148],[238,151],[250,146],[269,150],[285,139],[302,140],[323,120],[329,126],[356,112],[369,118],[391,96],[439,85]],
   [[211,148],[230,156],[242,173],[261,177],[278,197],[300,206],[324,241],[358,253]],
   [[252,125],[271,129],[281,120],[294,120]],
   [[285,139],[302,154],[323,148],[342,163],[359,164]],
   [[309,74],[296,62],[291,40],[277,31]],
   [[211,148],[196,135],[179,102],[153,90],[140,67],[92,47]],
   [[211,148],[192,171],[185,197],[154,210],[147,228],[109,252]]
 ];
 function fracture(ctx,points,p,weight){
   if(p<=0)return;
   const path=new Path2D(),end=p*(points.length-1);
   path.moveTo(...points[0]);
   for(let i=1;i<=Math.ceil(end);i++){
     const [a,b]=points[i-1],[x,y]=points[i],f=Math.min(1,end-i+1);
     // Зубчатый край остаётся на месте, пока трещина растёт.
     const seed=i*11+points[1][0];
     for(let j=1;j<=Math.ceil(5*f);j++){
       const u=Math.min(f,j/5),offset=j===5?0:stars[seed+j].y*.16;
       path.lineTo(a+(x-a)*u+(y-b)*offset,b+(y-b)*u-(x-a)*offset);
     }
   }
   ctx.save();ctx.lineWidth=weight*3.4;ctx.strokeStyle='#06021b99';ctx.stroke(path);ctx.restore();
   light(ctx,path,weight,.93);
 }
 function collapse(ctx,t){
   const inFlight=progress(t,0,.53),hit=progress(t,.48,.77);
   const spread=progress(t,.53,2.48),remnant=1-progress(t,.8,2.3);
   for(let i=0;i<(lite?8:15);i++){
     const stream=new Path2D(),s=stars[i],a=80*s.y;
     stream.moveTo(-5,182+a);
     stream.bezierCurveTo(71,167+a+21*Math.sin(t*7+i),147,118-a*.6,211,148);
     const length=250;
     ctx.save();ctx.setLineDash([length,length]);ctx.lineDashOffset=(1-inFlight)*length;
     light(ctx,stream,i===0?2.3:.39+s.z*.71,(.23+remnant*.77)*(i===0?1:.6));
     ctx.restore();
   }
   if(!hit)return;
   // Тёмные сколы прерывают светлую кромку. Часть горизонта ещё цела.
   ctx.save();ctx.globalAlpha=hit;
   for(const [x,y,a,r] of [[211,148,3,19],[323,44,5,9],[386,109,6,7]]){
     ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(r*hit,r*hit);
     ctx.fillStyle='#08040f';ctx.beginPath();
     ctx.moveTo(-.6,-1.3);ctx.lineTo(.2,-.68);ctx.lineTo(.06,-.48);
     ctx.lineTo(.72,-.21);ctx.lineTo(.39,.01);ctx.lineTo(.52,.46);ctx.lineTo(-.46,1.2);
     ctx.fill();ctx.strokeStyle='#80ffe4';ctx.lineWidth=.85/r;ctx.stroke();
     ctx.restore();
   }
   ctx.restore();
   for(let i=0;i<fissures.length;i++){
     const delay=i===3?.92:i===4?1.14:i===5?1.51:.52+.09*(i%3);
     fracture(ctx,fissures[i],progress(t,delay,i<3?2.23:2.46),i<3?1.12:.52);
   }
   // Два наклонных фронта проходят перед диском.
   for(let i=0;i<2;i++){
     const ring=new Path2D(),f=progress(t,.48+i*.16,2.5);
     ring.ellipse(211+49*f,148,1+f*(356-i*57),1+f*(97-i*13),-.32,.18,Math.PI*1.6);
     light(ctx,ring,1.5-i*.6,hit*(1-.94*f));
   }
   ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=hit;
   glow(ctx,211,148,94,'#14ffaf61');
   glow(ctx,323,44,70,'#00ed8231');
   for(let i=0;i<34;i++){
     const s=stars[i],a=2.93+s.y*1.95,r=42+spread*167*s.z;
     ctx.lineWidth=.4+.63*s.z;ctx.strokeStyle=i%2?'#eeffe9aa':'#18ffb57d';
     ctx.beginPath();ctx.moveTo(211+r*Math.cos(a),148+r*Math.sin(a));
     ctx.lineTo(211+(r+3+6*remnant)*Math.cos(a),148+(r+3+6*remnant)*Math.sin(a));ctx.stroke();
   }
   ctx.restore();
   flare(ctx,211,148,19+30*remnant,hit);
   flare(ctx,323,44,11,progress(t,1.64,2.11));
   flare(ctx,386,108,8,progress(t,1.77,2.25));
   for(let i=0;i<(lite?64:126);i++){
     const s=stars[i],angle=s.phase%tau,depth=.38+s.z;
     const r=90+(12+109*depth)*(1-(1-spread)**2);
     const x=298+Math.cos(angle)*r,y=131+Math.sin(angle)*r*.89;
     ctx.save();ctx.translate(x,y);ctx.globalAlpha=hit;
     if(i%3){
       ctx.rotate(angle);ctx.fillStyle=i%4?'#b8ffdf':'#fed3ff';
       ctx.fillRect(0,0,(1+5*remnant)*depth,.86*depth);
     }else{
       ctx.rotate(angle+spread*(s.y*6));
       const size=1+s.z**3*9;
       ctx.scale(size,size);
       ctx.fillStyle='#120b21';ctx.strokeStyle='#94fdd5';ctx.lineWidth=.48/size;
       ctx.beginPath();ctx.moveTo(-1,-.28);ctx.lineTo(.24,-.72);ctx.lineTo(.61,.07);
       ctx.lineTo(.31,.77);ctx.closePath();ctx.fill();ctx.stroke();
       ctx.fillStyle='#753969';ctx.beginPath();ctx.moveTo(-1,-.28);ctx.lineTo(.24,-.72);
       ctx.lineTo(.16,-.19);ctx.fill();
     }
     ctx.restore();
   }
 }
 function ripple(ctx,w,h,id,t){
   const {x,y,scale}=framing(w,h,id);
   ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
   if(id==='wave')departure(ctx,Math.min(t,2.5));
   else collapse(ctx,Math.min(t,2.5));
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