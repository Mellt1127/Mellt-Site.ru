// Глава II. Реплики перелистывает только читатель.
// Рисунок, подпись, текст, фрагмент звуковой дорожки (начало и конец в секундах).
window.melltMeadow = function({film,back,front,view,motion,field,close}){
 const pages=[
   [0,'Глава II','Человек, мечтавший стать ангелом',[0,4.7]],
   [1,'Неизвестный воин','Однажды я стану одним из вас. Однажды я стану...',[4.8,6.6]],
   [2,'???','Меллт, опять задумался?',[10.7,13.3]],
   [3,'???','Перестань смотреть на этих ангелов. У них своя работа, у нас своя.'],
   [8,'???','Они помогают Вселенной, а мы — нашему миру.'],
   [4,'Меллт','Но почему мы не можем помогать всей Вселенной? Почему должны оставаться только в одном мире?',[22.1,26.6]],
   [0,'Меллт','Они способны помогать другим мирам, но не могут решить наши проблемы.'],
   [5,'???','Хватит унывать. Нам нужно готовиться. Скоро подойдёт враг.',[33.9,36.7]],
   [6,'Меллт','Они только наблюдают...'],
   [8,'Меллт','Иногда мне кажется, что для них это всего лишь развлечение.',[38.5,45.4]]
 ];
 const sheets=[new Image(),new Image(),view];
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
 let page=-1,frame=0,last=0,wind=0,width=0,height=0,stopAt=0,loaded=false;
 function load(){
   sheets.forEach((img,i)=>{
     if(!img.src||img.complete&&!img.naturalWidth)img.src='texture/Universe/'+sources[i]+'.webp';
   });
 }
 function stopSound(){field.pause();stopAt=0}
 function cue(times){
   stopSound();
   if(!times||document.hidden)return;
   stopAt=times[1];field.currentTime=times[0];
   field.play().catch(()=>{});
 }
 field.ontimeupdate=()=>{if(stopAt&&field.currentTime>=stopAt)stopSound()};
 // Рисунок остаётся неподвижным, перерисовывается при смене страницы и размера окна.
 function paint(){
   if(page<0||!loaded)return;
   const id=pages[page][0],image=sheets[id>>2];
   const w=width,h=height;
   const focus=[.46,.52,.52,.51,.46,.62,.51,.5,.5][id];
   const narrow=w/h<1.1;
   const pair=[0,3,6,8].includes(id);
   const area=narrow?Math.min(h*.71,w*(pair ? .86 : 1.08)):h;
   const top=narrow?Math.max(0,(h-area)*.34):0;
   const factor=Math.max(w/828,area/462);
   const x=Math.min(0,Math.max(w-828*factor,w*.5-focus*828*factor));
   const y=top+Math.min(0,Math.max(area-462*factor,(area-462*factor)*.30));
   const cols=id===8?1:2;
   const sw=image.naturalWidth/cols,sh=image.naturalHeight/cols;
   paper.fillStyle='#0c1012';paper.fillRect(0,0,w,h);
   paper.save();paper.beginPath();paper.rect(0,Math.ceil(top),w,Math.floor(area)-1);paper.clip();
   paper.drawImage(image,(id%2)*sw+3,((id>>1)%2)*sh+3,sw-6,sh-6,x,y,828*factor,462*factor);
   if(narrow){
     const shade=paper.createLinearGradient(0,top,0,top+area);
     for(const [a,b] of [[0,'#0c1012'],[.11,'#0c101200'],[.77,'#0c101200'],[1,'#0c1012']])shade.addColorStop(a,b);
     paper.fillStyle=shade;paper.fillRect(0,top,w,area);
   }
   paper.restore();
 }
 function drift(now){
   if(page<0||document.hidden||motion.matches)return;
   frame=requestAnimationFrame(drift);
   if(now-last<45)return;
   wind+=Math.min(.1,(now-last)/1000);last=now;
   const w=width,h=height;
   air.clearRect(0,0,w,h);air.fillStyle='#fff0c4';
   for(let n=0;n<36;n++){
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
   if(page>=0&&!document.hidden&&!motion.matches)frame=requestAnimationFrame(drift);
 }
 motion.addEventListener('change',motionChanged);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSound();motionChanged()});
 function show(index,sound=true){
   page=index;
   const [id,speaker,text,audio]=pages[index];
   const image=sheets[id>>2];
   loaded=!!image.naturalWidth;
   panel.classList.toggle('opening',index===0);
   title.textContent=loaded?speaker:'Глава II';
   words.textContent=loaded?text:image.complete?'Не удалось загрузить рисунок.':'Загрузка рисунка…';
   number.textContent=index?(index+' / '+(pages.length-1)):'';
   prev.hidden=index===0;
   next.disabled=!loaded&&!image.complete;
   next.textContent=!loaded?'Загрузить снова':!index?'Читать  ›':index===pages.length-1?'К карте  ›':'Далее  ›';
   paint();
   if(sound&&loaded)cue(audio);else stopSound();
 }
 sheets.forEach((img,i)=>{
   const ready=()=>{if(page>=0&&(pages[page][0]>>2)===i)show(page)};
   img.addEventListener('load',ready);img.addEventListener('error',ready);
 });
 function turn(step){
   if(page<0)return;
   if(step>0&&!loaded){load();show(page);return}
   if(page+step>=pages.length){close();return}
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
   enter(w,h){
     width=w;height=h;load();
     back.style.opacity=1;back.style.filter='none';
     panel.hidden=false;show(0);motionChanged();film.focus({preventScroll:true});
   },
   resize(w,h){width=w;height=h;paint()},
   leave(){page=-1;panel.hidden=true;stopSound();cancelAnimationFrame(frame)}
 };
};