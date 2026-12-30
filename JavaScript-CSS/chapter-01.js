// История Вселенной 1127. Глава I. Время в секундах от начала главы.
window.melltChapterOne = function({
 map,background,galaxy,glint,glow,dot,stars,constellation,ease,motion,dismiss,planet,position,resume,lite
}){
 let duration=33,ending=false;
 const introLines=[
  [1.1,5.3,'Глава I','Возвращение в прошлое'],
  [6,8.7,'','◀◀'],
  [14.2,18.55,'','Когда-то Вселенная 1127 была фиолетовой.'],
  [18.6,22,'','Как и большинство других вселенных.'],
  [23,25.9,'','Искра'],
  [26.8,32,'Искра','Здесь когда-то жили ангелы.']
 ];
 const {min,max,sin,cos,PI}=Math, tau=2*PI;
 const mix=(a,b,k)=>a+(b-a)*k;
 const watch=document.getElementById('watch1127');
 const film=document.createElement('dialog');
 film.id='filmI';film.setAttribute('aria-label','История Вселенной 1127');
 film.innerHTML=`
 <canvas aria-hidden="true"></canvas><canvas aria-hidden="true"></canvas>
 <div class="shadeI"></div>
 <div class="headI"><span class="markI"><b>✦</b>Вселенная 1127</span><div class="chaptersI"></div><label class="pickerI"><span></span> ▾<select aria-label="Выбрать главу"></select></label><button type="button" class="leaveI" title="Закрыть (Esc)">К карте　×</button></div>
 <div class="waitI" hidden><span role="status"></span><progress max="1"></progress><button type="button" hidden>Попробовать снова</button></div>
 <div class="textI" aria-live="polite"><small></small><span></span></div>
 <div class="stripI">
 <button class="playI" type="button" autofocus>Ⅱ</button>
 <time></time>
 <input type="range" min="0" max="${duration}" step="0.05" value="0" aria-label="Время первой главы">
 <span>0:33</span>
 <button class="volumeI" type="button" aria-label="Настройки звука" title="Настройки звука"><svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></svg></button>
 <button class="restartI" title="С начала" aria-label="С начала" type="button">↺</button>
 </div>
`;
 map.append(film);
 const q=sel=>film.querySelector(sel);
 const [space,front]=film.querySelectorAll('canvas');
 const g=space.getContext('2d'),c=front.getContext('2d');
 const output=q('.textI'),range=q('input'),play=q('.playI');
 const view=new Image();
 const {titles,numerals}=window.melltStory;
 const picker=q('.pickerI select'),contents=document.getElementById('contents1127');
 titles.forEach((title,i)=>{
   if(!i)return;
   const option=numerals[i]+'. '+title;
   const tab=document.createElement('button');
   tab.type='button';tab.title=title;tab.textContent=numerals[i];
   tab.setAttribute('aria-label',option);
   tab.onclick=()=>restart(i);q('.chaptersI').append(tab);
   for(const select of [picker,contents])select.add(new Option(option,i));
 });
 picker.onchange=()=>restart(Number(picker.value));
 contents.onchange=()=>{
   const chapter=Number(contents.value);contents.value='';
   if(chapter)openFilm(chapter);
 };
 const tabs=[...q('.chaptersI').children];
 let reading=false,loading=false,generation=0;
 const waitPanel=q('.waitI'),status=q('.waitI span'),meter=q('.waitI progress'),retry=q('.waitI button');
 const paintFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 const fx=['time','field'].map(file=>{
   const a=new Audio();a.preload='none';a.src='sound/Universe/'+file+'.mp3';return a;
 });
 function volume(){for(const a of fx)a.volume=window.MelltMix?.gain('fx')??.35}
 volume();window.addEventListener('mellt-volume',volume);
 const battle=window.melltBattle({background,galaxy,glow,glint,stars,planet,lite});
 const finale=window.melltFinale({galaxy,glow,glint,stars,lite,planet,motion,battle});
 const meadow=window.melltMeadow({film,back:space,front,view,motion,field:fx[1],battle,lite,nextChapter:restart});
 function syncSound(force=false){
   if(ending){
     finale.sound(seconds,running&&film.open&&!document.hidden&&seconds<duration,force);
     return;
   }
   const a=fx[0];
   if(!running||reading||!film.open||document.hidden||seconds>=duration){a.pause();return}
   if(force||a.readyState>=2&&Math.abs(a.currentTime-seconds)>.32)a.currentTime=seconds;
   if(force)a.play().catch(()=>{});
 }
 let world,iris,origin,previous,raf,seconds=0,running=false,drag=false,wasPlaying=false;
 let w,h,unit,scale,underEye=false;
 // На слабом устройстве под почти непрозрачным Глазом можно оставить последний кадр неба.
 function scene(){
   const covered=lite&&seconds>=1.9&&seconds<=4.49;
   if(!covered||!underEye)rewind();
   underEye=covered;
   eye();
 }
 const phase=(a,b)=>ease(seconds,a,b);
 const span=(a,b,c,d)=>phase(a,b)*(1-phase(c,d));
 const dark=(alpha,color='#000')=>{
    c.globalAlpha=alpha;c.fillStyle=color;c.fillRect(0,0,w,h);c.globalAlpha=1;
 };
 function size(){
   underEye=false;w=film.clientWidth;h=film.clientHeight;
   unit=min(w,h);scale=lite&&!reading?min(devicePixelRatio||1,1.15,980/max(w,h)):min(devicePixelRatio||1,2,1720/max(w,h));
   for(const a of [space,front]){
     const ratio=lite&&reading&&a===front?min(scale,1):scale;
     a.width=Math.round(w*ratio);a.height=Math.round(h*ratio);
     a.getContext('2d').setTransform(ratio,0,0,ratio,0,0);
   }
 }
 // Радиальные волокна радужки остаются неподвижными относительно зрачка.
 function makeIris(){
   const img=document.createElement('canvas');img.width=img.height=600;
   const p=img.getContext('2d');p.translate(300,300);
   const grad=p.createRadialGradient(0,0,0,0,0,300);
   for(const [a,b] of [[0,'#fff291'],[.26,'#d7ff32'],[.6,'#54df33'],[.84,'#06834f'],[.96,'#053a29'],[1,'#021813']])grad.addColorStop(a,b);
   dot(p,0,0,300,grad);
   for(let i=0;i<(lite?1500:3200);i++){
     const v=stars[i%stars.length],a=i*2.39996,r=290-v.z**3*95;
     p.strokeStyle=i%3?'#073705':'#efffa5';
     p.globalAlpha=.06+v.z*.48;p.lineWidth=.4+v.z*1.6;
     p.beginPath();p.moveTo(cos(a)*r,sin(a)*r);
     const k=25+v.phase*30;
     p.quadraticCurveTo(cos(a+.02)*k,sin(a+.02)*k,cos(a)*k*.72,sin(a)*k*.72);p.stroke();
   }
   return img;
 }
 function eye(){
    const t=seconds, appear=span(.88,1.85,4.52,5.5);
    if(!appear)return;
    const r=min(w*.35,h*.55)*(1+.054*t);
    const open=span(1,1.87,4.5,5.19)*(1-.61*span(3.43,3.98,4.18,4.6));
    const dx=motion.matches?0:-.13+.21*phase(1.7,2.52)-.08*phase(2.58,3.13);
    dark(.91*appear,'#000905');
    c.save();c.translate(w/2,h*.436);c.scale(r,r);
    c.globalAlpha=appear;
    glow(c,0,0,1.32,'#18784374');
    function lid(){
      c.beginPath();c.moveTo(-1,0);
      c.bezierCurveTo(-.43,-.52*open,.4,-.52*open,1,0);
      c.bezierCurveTo(.47,.43*open,-.35,.43*open,-1,0);
    }
    c.save();lid();c.clip();c.fillStyle='#000904';c.fillRect(-1,-1,2,2);
    glow(c,dx,0,.92,'#54c15db8');
    c.drawImage(iris,dx-.386,-.414,.772,.772);
    const pupil=.075+.025*phase(2.68,3.45);
    c.save();c.translate(dx,-.026);
    c.beginPath();c.moveTo(0,-.331);
    c.bezierCurveTo(-pupil*1.4,-.15,-pupil*1.4,.15,0,.331);
    c.bezierCurveTo(pupil*1.4,.15,pupil*1.4,-.15,0,-.331);
    c.fillStyle='#000704';c.fill();c.restore();
    const shade=c.createLinearGradient(0,-.38*open,0,.32*open+.001);
    shade.addColorStop(0,'#000f0bee');shade.addColorStop(.52,'#00000000');shade.addColorStop(1,'#001c1699');
    c.fillStyle=shade;c.fillRect(-1,-1,2,2);
    glint(c,dx+.106,-.145,.052,'#ffffcd');dot(c,dx+.16,-.113,.009,'#fff');
    c.restore();
    lid();c.strokeStyle='#b8ffbd';c.lineWidth=.003;c.stroke();
    c.globalCompositeOperation='lighter';
    for(const s of constellation){
      const x=s.x+(s.iris?dx:0),y=s.y*open;
      c.globalAlpha=appear*(.32+.28*sin(s.phase+t*2))*(s.iris?.3:1);
      if(s.r>2)glint(c,x,y,s.r*.004,s.color);
      else dot(c,x,y,s.r*.0023,s.color);
    }
    c.restore();
 }
 function trails(R,T,power){
   if(power<=0)return;
   g.save();g.rotate(-.2);g.scale(1,T);g.globalCompositeOperation='lighter';
   for(let i=0;i<(lite?200:590);i++){
     const s=stars[i],a=s.phase-seconds*(.62+s.z),r=R*(.16+.86*s.z);
     g.globalAlpha=power*(.04+s.y*.05+.14*(1-s.z));
     g.strokeStyle=s.color;g.lineWidth=.45+1.6*s.z;
     g.beginPath();g.arc(0,0,r,a,a+.06+power*s.z*.84);g.stroke();
   }
   g.restore();
 }
 function rewind(){
   const enter=phase(0,1.25),speed=span(5.65,10.8,11.1,12.25);
   const past=phase(12.1,13.3);
   const collapse=1-phase(9.8,12.28),birth=phase(12.94,15.95);
   const dive=phase(17.2,24.5);
   const radius=min(w*(w<h?.79:.65),h*.92);
   const R=mix(origin.radius,radius,enter)*(collapse+birth)*(1+.13*speed+.25*dive);
   const T=mix(origin.tilt,w<h?.74:.53,enter)+.22*speed;
   const clock=motion.matches?origin.time:origin.time+seconds*.68-298*phase(5.7,13.1)-2.4*max(0,seconds-13);
   const x=mix(origin.x,w*.5,enter)+dive*w*.5,y=mix(origin.y,h*.447,enter)-dive*h*.22;
   g.clearRect(0,0,w,h);space.style.opacity=phase(0,.37);
   space.style.filter=past?'hue-rotate('+past*123+'deg) saturate(1.4)':'none';
   background(g,w,h,seconds+origin.time,(.35*speed+.9*dive)*(motion.matches?0:1));
   g.save();g.translate(x,y);
   if(R>1){
     galaxy(g,R,clock,false,T,0);
     if(!motion.matches)trails(R,T,speed);
     for(const [i,el] of origin.planets.entries()){
       if(past)break;
       const a=el.phase-(motion.matches?0:phase(5.55,12.6)*tau*(1.15+.19*i));
       const distance=.52+.17*i;
       const k=phase(0,1.6);
       const px=mix(el.x-origin.x,R*distance*cos(a),k);
       const py=mix(el.y-origin.y,R*.53*distance*sin(a),k);
       const l=mix(el.size,R*(.29-.04*i)*(1+.19*sin(a)),k);
       g.drawImage(el.image,px-l/2,py-l/2,l,l);
     }
   }
   g.restore();
   const pulse=span(10.3,11.92,12.32,12.89)+span(12.96,13.4,13.6,15.6);
   if(pulse){
     g.save();g.translate(x,y);g.globalCompositeOperation='lighter';
     const k=phase(10.5,12.38),out=phase(12.96,15.75);
     for(let i=0;i<(lite?260:800);i++){
       const s=stars[i],a=s.phase;
       const rad=radius*(.03+s.z)*(1-k+out*1.65);
       g.globalAlpha=pulse*(.35+.55*s.z);g.strokeStyle=s.color;
       g.beginPath();g.moveTo(rad*cos(a),rad*sin(a));g.lineTo(rad*1.13*cos(a),rad*1.13*sin(a));g.stroke();
     }
     g.globalAlpha=pulse;glow(g,0,0,unit*.38,'#b3ffdbac');glint(g,0,0,unit*.092,'#fffdec');
     g.restore();
   }
 }
 // Подлёт к Искре и переход сквозь освещённую часть атмосферы.
 function approach(){
   const alpha=phase(17.2,19.5);if(!alpha)return;
   const near=phase(18,23.7),dive=phase(23.6,26.8);
   const r=unit*(.044+.257*near)/(1-.936*dive*dive);
   const x=mix(.28,.5,near)*w-r*.38*dive;
   const y=mix(.55,.425,near)*h+r*.18*dive;
   c.save();c.globalAlpha=alpha;
   glow(c,x,y,1.66*r,'#88bdff84');
   c.save();c.translate(x,y);c.rotate(-.27+.32*near);
   dot(c,0,0,r*1.013,'#998ad1');
   c.drawImage(world,-r,-r,r*2,r*2);
   c.beginPath();c.arc(0,0,r,0,tau);c.clip();
   const halo=c.createRadialGradient(0,0,.68*r,0,0,r);
   halo.addColorStop(0,'#9b95ff00');halo.addColorStop(.85,'#ac8cf837');halo.addColorStop(1,'#fff6f5bf');
   c.fillStyle=halo;c.fillRect(-r,-r,2*r,2*r);
   c.globalCompositeOperation='lighter';
   glow(c,r*.89,-r*.448,r*.41,'#ffb795aa');
   glint(c,r*.89,-r*.448,.094*r,'#ffedbc');
   c.restore();c.restore();
 }
 // Крылья и корпус летящих силуэтов рисуются отдельно.
 function angel(x,y,s,beat){
   c.save();c.translate(x,y);c.scale(s,s);c.rotate(.21);
   dot(c,0,-6,1.55,'#342647');
   c.beginPath();c.moveTo(-1,-5);c.lineTo(1,-5);c.lineTo(2,2);
   c.lineTo(-2,10);c.lineTo(-1,4);c.lineTo(-4,7);c.closePath();c.fill();
   for(const side of [-1,1]){
     c.save();c.scale(side,1);c.rotate(-.34+.67*sin(beat));
     c.beginPath();c.moveTo(0,-2);c.quadraticCurveTo(6,-11,19,-9);
     c.quadraticCurveTo(12,-5,9,-4);c.lineTo(14,-5);
     c.quadraticCurveTo(8,-1,6,-1);c.lineTo(10,-1);
     c.quadraticCurveTo(4,2,0,1);c.fill();c.restore();
   }
   c.restore();
 }
 function surface(){
   const t=seconds-25.6;
   if(t<0)return;
   const k=phase(25.6,26.65);
   if(view.naturalWidth){
     const aspect=view.naturalWidth/view.naturalHeight;
     const height=max(h,w/aspect),width=height*aspect;
     const y=(h-height)*.14;
     c.globalAlpha=k;
     c.drawImage(view,(w-width)/2,y,width,height);
     const z=height/940;
     c.save();c.globalCompositeOperation='lighter';
     c.globalAlpha=k*(.4+.22*sin(t*2.7));
     glow(c,w*.5,y+height*.205,80*z,'#ffb065c0');
     glint(c,w*.5,y+height*.205,33*z,'#fff4bf');c.restore();
     for(let i=0;i<5;i++){
       const s=i%2?1:-1;
       const px=w*(.5+s*(.15+.09*i-.026*t));
       const py=h*(.42+.07*i-.039*t)+.023*h*sin(i+t);
       angel(px,py,(.46+.085*i)*unit/760,3.8*t+i*1.7);
     }
     for(const a of stars.slice(0,130)){
       const px=((a.x+.53)*w+sin(a.phase+t*.7)*9+w)%w;
       const py=((a.y+.5)*h-t*(6+a.z*17)+h)%h;
       c.globalAlpha=k*(.38+.33*sin(a.phase+2*t));
       if(a.z>.91)glint(c,px,py,3.2,'#ffdd8d');else dot(c,px,py,.55+a.z,'#fff4b0');
     }
     c.globalAlpha=1;
   }
   dark(span(25.65,26.33,26.37,27.28)*.98,'#ffebd4');
   dark(phase(31.45,33)*.1,'#040515');
 }
 function intro(){
   const real=seconds;
   if(motion.matches){
     const key=[0,1.1,5.5,6,9,12.25,13.3,17.2,21.8,25.6,26.8,32].filter(t=>t<=real).pop();
     seconds=({0:0,1.1:3.1,5.5:5.7,6:7,9:10,12.25:12.5,13.3:16,17.2:18.3,21.8:23,25.6:24,26.8:29,32:33})[key];
   }
   if(seconds<26.7||!view.naturalWidth){
     scene();
     const moment=seconds;
     if(!view.naturalWidth)seconds=min(23.6,seconds);
     approach();seconds=moment;
   }
   if(view.naturalWidth)surface();
   seconds=real;
 }
 function draw(){
   c.clearRect(0,0,w,h);
   if(ending)finale.draw(g,w,h,seconds);else intro();
   const lines=ending?finale.lines:introLines;
   const line=lines.find(([a,b])=>seconds>=a&&seconds<b);
   output.style.opacity=line?span(line[0],line[0]+.48,line[1]-.46,line[1]):0;
   if(line&&line[1]!==previous){
      q('.textI small').textContent=line[2];q('.textI span').textContent=line[3];previous=line[1];
   }
   q('time').textContent='0:'+String(Math.floor(seconds)).padStart(2,'0');
   range.value=seconds;

 }
 let last=0;
 function update(){
   const ended=ending&&seconds>=duration;
   play.textContent=ended?'↺':running?'Ⅱ':'▶';
   play.title=ended?'Смотреть ещё раз':running?'Пауза':'Продолжить';
   play.setAttribute('aria-label',play.title);
 }
 // Не засчитываем пропущенные при перемотке части заставки и финала.
 const watched={1:0,8:0};
 function tick(now){
   if(!film.open||!running||document.hidden)return;
   if(last===0)last=now;
   if(now-last>=31){
     const id=ending?8:1,from=seconds;
     seconds=min(duration,seconds+min(120,now-last)/1000);
     if(from<=watched[id] && seconds>watched[id]){
       watched[id]=seconds;
       if(seconds>=duration)window.complete1127Chapter?.(id);
     }
     last=now;draw();syncSound();
   }
   if(seconds>=duration){if(ending)setRunning(false);else restart(2);return}
   raf=requestAnimationFrame(tick);
 }
 function setRunning(value){
   cancelAnimationFrame(raf);last=0;running=value;update();syncSound(true);
   if(value)raf=requestAnimationFrame(tick);
 }
 function seek(time){
   if(reading)return;
   seconds=max(0,min(time,duration));last=0;
   if(seconds>=duration&&!ending){restart(2);return}
   if(ending&&seconds>=duration)setRunning(false);
   draw();update();syncSound(true);
 }
 async function restart(chapter=1){
   const token=++generation;
   picker.value=chapter;
   q('.pickerI span').textContent='Глава '+numerals[chapter];
   const current=()=>token===generation&&film.open;
   drag=false;setRunning(false);meadow.leave();
   if(ending&&chapter!==8)finale.release();
   loading=true;ending=chapter===8;reading=chapter!==1&&!ending;
   previous=null;duration=ending?finale.duration:33;
   range.max=duration;range.setAttribute('aria-label','Время главы '+numerals[chapter]);
   q('.stripI span').textContent='0:'+duration;
   film.classList.toggle('ending',ending);
   film.classList.toggle('meadow',reading);
   film.classList.add('preparing');
   waitPanel.hidden=false;retry.hidden=true;meter.hidden=false;meter.value=0;
   status.textContent='Готовлю главу '+numerals[chapter]+'…';
   tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===chapter-1)));
   if(chapter>=3)battle.unlock();
   try{
     await paintFrame();await paintFrame();
     if(!current())return;
     size();
     const progress=fraction=>{if(current())meter.value=fraction/steps.length};
     const steps=[()=>ending?finale.load(progress):meadow.load(chapter,progress)];
     if(chapter===1){
       steps.push(()=>{iris ||= makeIris()},()=>{world ||= planet(min(lite?420:920,Math.ceil(unit*scale)))});
     }else if(chapter===3)steps.push(battle.prepare);
     else if(chapter===8)steps.push(finale.prepare);
     for(const [i,step] of steps.entries()){
       if(!current())return;
       await step();
       if(!current())return;
       meter.value=(i+1)/steps.length;
       await paintFrame();
     }
     if(!current())return;
     if(reading)meadow.enter(w,h,chapter);
     else{space.style.opacity=1;space.style.filter='none';seek(0)}
     waitPanel.hidden=true;film.classList.remove('preparing');loading=false;
     if(!reading){setRunning(true);play.focus({preventScroll:true})}
   }catch(error){
     if(!current())return;
     console.warn('История Вселенной',error);
     status.textContent='Не удалось загрузить главу.';
     meter.hidden=true;retry.hidden=false;retry.onclick=()=>restart(chapter);
   }
 }
 function toggle(){if(ending&&seconds>=duration)seek(0);setRunning(!running)}
 function close(){
   generation++;loading=false;setRunning(false);meadow.leave();film.close();drag=false;reading=false;
   for(const a of [space,front])a.width=a.height=1;
   world=iris=null;finale.release();ending=false;
   resume();
 }
 function openFilm(start){
   if(film.open)return;
   dismiss();
   const rect=map.getBoundingClientRect();
   origin={...position(),x:rect.x+rect.width/2,y:rect.y+rect.height*.442,
     planets:['spark','ocean','home'].map((id,i)=>{
       const image=document.querySelector('#'+id+' canvas'),r=image.getBoundingClientRect();
       return {image,x:r.x+r.width/2,y:r.y+r.height/2,size:r.width,phase:[2.56,-.63,-1.98][i]};
     })};
   film.showModal();
   restart(start);
 }
 watch.onclick=()=>openFilm(1);
 document.getElementById('second1127').onclick=()=>openFilm(2);
 document.getElementById('third1127').onclick=()=>openFilm(3);

 q('.leaveI').onclick=close;
 q('.restartI').onclick=()=>{seek(0);setRunning(true)};
 play.onclick=toggle;
 q('.volumeI').hidden=!window.MelltMix;
 q('.volumeI').onclick=()=>window.MelltMix.open();
 film.oncancel=e=>{e.preventDefault();close()};
 range.onpointerdown=()=>{drag=true;wasPlaying=running;setRunning(false)};
 range.oninput=()=>seek(+range.value);
 function release(){
   if(!drag)return;
   drag=false;if(wasPlaying&&seconds<duration)setRunning(true);
 }
 window.addEventListener('pointerup',release);
 window.addEventListener('pointercancel',release);
 film.onkeydown=e=>{
   if(e.key==='Escape'){e.preventDefault();close();return}
   if(loading||e.target.matches('select'))return;
   if(reading){
     if(e.key==='ArrowRight'||e.key==='ArrowLeft'||(e.code==='Space'&&!e.target.closest('button'))||(e.key==='Enter'&&!e.target.closest('button'))){
       e.preventDefault();if(!e.repeat)meadow.turn(e.key==='ArrowLeft'?-1:1);
     }
     return;
   }
   if(e.code==='Space'&&(!e.target.matches('button')||e.target===play)){e.preventDefault();if(!e.repeat)toggle()}
   if(e.code==='ArrowRight'||e.code==='ArrowLeft'){
     e.preventDefault();seek(seconds+(e.code==='ArrowRight'?3:-3));
   }
 };
 window.addEventListener('resize',()=>{if(film.open){size();if(loading)return;if(reading)meadow.resize(w,h);else draw()}});
 document.addEventListener('visibilitychange',()=>{last=0;cancelAnimationFrame(raf);syncSound(true);
   if(running&&!document.hidden)raf=requestAnimationFrame(tick);
 });
 window.addEventListener('pagehide',()=>{if(film.open)close()});
};
