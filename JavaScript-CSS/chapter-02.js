// Глава II. Реплики перелистывает только читатель.
// Рисунок, подпись, текст, фрагмент звуковой дорожки (начало и конец в секундах).
window.melltMeadow = function({film,finale,back,front,view,motion,field,close,battle,nextChapter,lite}){
 const second=[
   [0,'Глава II','Человек, мечтавший стать ангелом',[0,4.7]],
   [1,'Неизвестный воин','Однажды я стану одним из вас. Однажды я стану...',[4.8,6.6]],
   [2,'???','Меллт, опять задумался?',[10.7,13.3]],
   [3,'???','Перестань смотреть на этих ангелов. У них своя работа, у нас своя.'],
   [8,'???','Они помогают Вселенной, а мы помогаем нашему миру.'],
   [4,'Меллт','Но почему мы не можем помогать всей Вселенной? Почему должны оставаться только в одном мире?',[22.1,26.6]],
   [8,'Меллт','Они способны помогать другим мирам, но не могут решить наши проблемы.'],
   [5,'???','Хватит унывать. Нам нужно готовиться. Скоро подойдёт враг.',[33.9,36.7]],
   [6,'Меллт','Они только наблюдают...'],
   [7,'Меллт','Иногда мне кажется, что для них это всего лишь развлечение.',[38.5,45.4]]
 ];
 const {chapters,numerals}=window.melltStory;
 const whole=(id,shot)=>id==='full'||(!shot&&['journal','waste','rite','watching'].includes(id));
 const pagesFor=id=>id===2?second:id===3?battle.pages:chapters[id];
 let pages=second,current=2;
 const sheets={meadow:new Image(),dusk:new Image(),iskra:view};
 const sources=['meadow','dusk','iskra'];
 const panel=document.createElement('section');
 panel.className='novel';panel.hidden=true;
 panel.innerHTML=`
   <div class="reading" aria-live="polite" aria-atomic="true">
     <div class="speaker"></div><p></p>
   </div>
   <div class="turns">
     <button class="soundII" type="button" aria-label="Настройки звука" title="Настройки звука"></button>
     <span class="pageNumber"></span>
     <button class="prevII" type="button">‹ Назад</button>
     <button class="nextII" type="button"></button>
   </div>`;
 film.append(panel);
 const q=sel=>panel.querySelector(sel);
 const next=q('.nextII'),prev=q('.prevII'),soundButton=q('.soundII');
 soundButton.append(film.querySelector('.volumeI svg').cloneNode(true));
 soundButton.hidden=!window.MelltMix;
 soundButton.onclick=()=>window.MelltMix.open();
 const number=q('.pageNumber'),title=q('.speaker'),words=q('p');
 const paper=back.getContext('2d'),air=front.getContext('2d');
 let page=-1,frame=0,last=0,wind=0,width=0,height=0,stopAt=0,elapsed=0;
 const key=id=>typeof id==='number'?sources[id>>2]:id;
 const revisedArt=new Set(['kin','young','alone','watching','stranger']);
 async function load(chapter,progress){
   const list=chapter===1?['iskra']:[...new Set(pagesFor(chapter).map(p=>key(p[0])).filter(id=>!battle.cosmic(id)&&!finale.covers(id)))];
   // Загружаем файлы параллельно, даём браузеру декодировать их до первой реплики.
   const images=list.map(name=>{
     const image=sheets[name] ||= new Image();
     if(!image.src||image.complete&&!image.naturalWidth){
       image.src='texture/Universe/'+name+'.webp'+(revisedArt.has(name)?'?v=observers2':'');
     }
     return image;
   });
   let done=0;
   await Promise.all(images.map(async image=>{
     if(image.decode)await image.decode();
     else if(!image.complete)await new Promise((ok,fail)=>{image.onload=ok;image.onerror=fail});
     if(!image.naturalWidth)throw Error('Рисунок не загружен');
     progress(++done/images.length);
   }));
 }
 function stopSound(){field.pause();stopAt=0;battle.stop()}
 function cue(times){
   stopSound();
   if(!times||document.hidden)return;
   if(typeof times==='string'){battle.cue(times);return}
   stopAt=times[1];field.currentTime=times[0];
   field.play().catch(()=>{});
 }
 field.ontimeupdate=()=>{if(stopAt&&field.currentTime>=stopAt)stopSound()};
 // Весь рисунок неподвижен. Координаты плана отсчитываются внутри одного кадра.
 function paint(){
   if(page<0)return;
   const [id,,,,shot]=pages[page],w=width,h=height;
   back.style.filter='none';
   if(finale.covers(id)){finale.sky(paper,w,h);return}
   if(battle.cosmic(id)){battle.sky(paper,w,h,id);return}
   const image=sheets[key(id)];
   if(whole(id,shot)){
     // Сохраняем рисунок целиком между заголовком и окном диалога.
     const y0=film.querySelector('.headI').getBoundingClientRect().bottom+4;
     const y1=panel.getBoundingClientRect().top-6;
     const ratio=Math.min(w/image.naturalWidth,Math.max(1,y1-y0)/image.naturalHeight);
     const dw=image.naturalWidth*ratio,dh=image.naturalHeight*ratio;
     const x=(w-dw)/2,y=(y0+y1-dh)/2;
     paper.fillStyle='#070b11';paper.fillRect(0,0,w,h);
     const haze=paper.createRadialGradient(w/2,y+dh/2,0,w/2,y+dh/2,Math.max(w,h)*.58);
     haze.addColorStop(0,current>6?'#185743':'#402d57');haze.addColorStop(1,'#080c12');
     paper.fillStyle=haze;paper.fillRect(0,0,w,h);
     paper.drawImage(image,x,y,dw,dh);
     return;
   }
   const focus=[.46,.52,.52,.51,.46,.62,.51,.55,.5][id]??battle.focus[id]??.5;
   const [cx,cy,zoom]=shot||(pages===second&&page===4?[.5,.23,1.94]:[focus,.46,1]);
   const narrow=w/h<1.1;
   const fieldShot=['battle','surge','drift','kin','young','arcades','nest','reflection','gaze'].includes(id);
   const wide=[0,3,6,8,'stranger','gift','alone','seed','aura','witness','radiant','wing'].includes(id);
   const portraitRatio=id==='young' ? (shot ? .66 : .79) : fieldShot ? .61 : wide ? .83 : 1.04;
   const area=narrow?Math.min(h*.69,w*portraitRatio):h;
   const top=narrow?Math.max(0,(h-area)*(fieldShot ? .39 : .32)):0;
   const split=typeof id==='number'&&id<8;
   const sw=image.naturalWidth/(split?2:1),sh=image.naturalHeight/(split?2:1);
   const factor=Math.max(w/sw,area/sh)*zoom,dw=sw*factor,dh=sh*factor;
   const x=Math.min(0,Math.max(w-dw,w*.5-cx*dw));
   let y=top+Math.min(0,Math.max(area-dh,area*.44-cy*dh));
   // Свет внизу нагрудника должен быть виден над репликой.
   if(!narrow&&id==='spark'&&!shot){
     const boundary=panel.getBoundingClientRect().top;
     y=Math.min(y,boundary-.88*dh);
   }
   // Цвет по краям кадра продолжается в свободное место над иллюстрацией и под ней.
   const twilight=narrow&&current>=5;
   const tint=id==='gaze'||id==='gift'||current===8?'#14392f':'#392551';
   if(twilight){
     const sky=paper.createLinearGradient(0,0,0,h);
     sky.addColorStop(0,'#09091a');sky.addColorStop(top/h,tint);
     sky.addColorStop((top+area)/h,tint);sky.addColorStop(1,'#080914');
     paper.fillStyle=sky;
   }else paper.fillStyle='#0c1012';
   paper.fillRect(0,0,w,h);
   paper.save();paper.beginPath();paper.rect(0,Math.ceil(top),w,Math.floor(area)-1);paper.clip();
   paper.drawImage(image,(split?id%2:0)*sw+3,(split?(id>>1)%2:0)*sh+3,sw-6,sh-6,x,y,dw,dh);
   if(narrow){
     const shade=paper.createLinearGradient(0,top,0,top+area);
     const edge=twilight?tint:'#0c1012';
     for(const [a,b] of [[0,edge],[.11,edge+'00'],[.82,edge+'00'],[1,edge]])shade.addColorStop(a,b);
     paper.fillStyle=shade;paper.fillRect(0,top,w,area);
   }
   paper.restore();
 }
 function drift(now){
   if(page<0||document.hidden||motion.matches)return;
   frame=requestAnimationFrame(drift);
   if(now-last<(pages[page][0]==='infinity'?30:45))return;
   const dt=Math.min(.1,(now-last)/1000);
   wind+=dt;elapsed+=dt;last=now;
   const w=width,h=height,id=pages[page][0];
   air.clearRect(0,0,w,h);
   if(finale.covers(id)){
     const limit=id==='infinity'?6:3;
     finale.draw(air,w,h,id,elapsed);
     if(elapsed>=limit)cancelAnimationFrame(frame);
     return;
   }
   if(battle.cosmic(id)){
     battle.ripple(air,w,h,id,elapsed);
     if(elapsed>=2.5)cancelAnimationFrame(frame);
     return;
   }
   air.fillStyle=pages===second?'#fff0c4':id==='battle'?'#ff9b48':current===5?'#f0dfff':'#ccff92';
   for(let n=0;n<(lite?18:36);n++){
     const a=n*237.8+wind*(1.9+n%3*.25);
     const x=w*(1-(n*.618+wind*(.02+.009*(n%5)))%1);
     const y=h*(.19+.52*((n*1.245)%1)+.04*Math.sin(a*.6));
     if(x>w*.18&&x<w*.83&&y<h*.52&&pages[page][0]!==8)continue;
     const r=Math.min(w,h)*(.0013+.0007*(n%5));
     air.globalAlpha=.27+.24*Math.sin(a*.7);
     air.beginPath();air.ellipse(x,y,r,r*(.2+.45*Math.abs(Math.sin(a))),a*.53,0,Math.PI*2);air.fill();
   }
   air.globalAlpha=1;
 }
 function motionChanged(){
   cancelAnimationFrame(frame);air.clearRect(0,0,width,height);
   if(page<0||document.hidden)return;
   const id=pages[page][0];
   if(finale.covers(id))finale.draw(air,width,height,id,motion.matches?6:elapsed);
   if(motion.matches){
     if(battle.cosmic(id))battle.ripple(air,width,height,id,3);
   }else{last=performance.now();frame=requestAnimationFrame(drift)}
 }
 motion.addEventListener('change',motionChanged);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSound();motionChanged()});
 function show(index,sound=true){
   page=index;elapsed=0;
   const [id,speaker,text,audio,shot]=pages[index];
   panel.classList.toggle('opening',index===0);
   title.textContent=speaker;words.textContent=text;
   number.textContent=index?(index+' / '+(pages.length-1)):'';
   prev.hidden=index===0;
   const more=current<8?'Глава '+numerals[current+1]+'  ›':'К карте  ›';
   next.textContent=!index?'Читать  ›':index<pages.length-1?'Далее  ›':more;
   panel.classList.toggle('epilogue',id==='infinity');
   film.classList.toggle('uncropped',whole(id,shot));
   paint();motionChanged();
   if(sound)cue(audio);else stopSound();
 }
 function turn(step){
   if(page<0)return;
   if(page+step>=pages.length){if(current<8)nextChapter(current+1);else close();return}
   if(page+step<0)return;
   show(page+step,step>0);
   if(prev.hidden&&document.activeElement===prev)next.focus({preventScroll:true});
 }
 next.onclick=()=>turn(1);prev.onclick=()=>turn(-1);
 film.addEventListener('click',e=>{
   if(page>=0&&!e.target.closest('button,.headI,.turns'))turn(1);
 });
 return {
   load,turn,
   enter(w,h,chapter){
     current=chapter;pages=pagesFor(chapter);
     const keep=new Set(pages.map(p=>key(p[0])));
     for(const name of Object.keys(sheets))if(name!=='iskra'&&!keep.has(name))delete sheets[name];
     width=w;height=h;back.style.opacity=1;
     panel.hidden=false;show(0);film.focus({preventScroll:true});
   },
   resize(w,h){width=w;height=h;paint();motionChanged()},
   leave(){film.classList.remove("uncropped");page=-1;panel.hidden=true;stopSound();cancelAnimationFrame(frame)}
 };
};
