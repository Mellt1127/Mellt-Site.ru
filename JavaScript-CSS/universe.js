(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const lite = matchMedia('(pointer: coarse), (max-width: 700px)').matches ||
    navigator.hardwareConcurrency<=4 || navigator.deviceMemory<=4;
  const tau = 2*Math.PI, {sin,cos,sqrt,pow,abs,exp,min,max} = Math;
  const unit = n => min(1,max(0,n));
  function ease(t,start,end){
    const u = unit((t-start)/(end-start));
    return u*u*(3-2*u);
  }
  let seed = 1127;
  function random(){ seed = seed*16807%2147483647; return seed/2147483647 }
  const scatter = ()=>random()+random()+random()-1.5;
  function buffer(n){
    const el = document.createElement('canvas');
    el.width = el.height = n;
    return el.getContext('2d');
  }
  function dot(ctx,x,y,r,fill){
    ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  }
  function glow(ctx,x,y,r,color){
    const gradient = ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);gradient.addColorStop(1,color.slice(0,7)+'00');
    ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function glint(ctx,x,y,r,color){
    glow(ctx,x,y,r*1.6,color+'52');
    ctx.fillStyle=color;ctx.beginPath();
    ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x,y,x+r*.78,y);
    ctx.quadraticCurveTo(x,y,x,y+r);ctx.quadraticCurveTo(x,y,x-r*.78,y);
    ctx.quadraticCurveTo(x,y,x,y-r);ctx.fill();
  }

  // Шум для рельефа планет и межзвёздной пыли. Рассчитывается только при создании текстур.
  const table=Float32Array.from({length:65536},()=>random()*2-1);
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y),a=(j&255)<<8,b=((j+1)&255)<<8,l=i&255,r=(i+1)&255;
    let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);
    return (table[a+l]*(1-u)+table[a+r]*u)*(1-v)+(table[b+l]*(1-u)+table[b+r]*u)*v;
  }
  function clouds(x,y){
    return noise(x,y)*.55+noise(x*2.15,y*2.15)*.29+noise(x*4.4,y*4.4)*.17+
      noise(x*9,y*9)*.11+noise(x*19,y*19)*.064+noise(x*38,y*38)*.037;
  }

  function makeSpiral(n){
    const g=buffer(n),pic=g.createImageData(n,n),d=pic.data;
    let k=0;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++,k+=4){
      const x=2*i/n-1,y=2*j/n-1,r=sqrt(x*x+y*y);
      if(r>=1)continue;
      const dust=clouds(x*6+39,y*6),fine=clouds(x*21,y*21+54);
      const phase=Math.atan2(y,x)+4.65*Math.log(.27+r)+dust*.52+fine*.22;
      const arms=.5+.5*cos(phase*3+.68*sin(phase*2+1.6));
      const cloud=max(0,.68+dust+fine*.46);
      const edge=1-ease(r,.51,1);
      const band=(.088+.38*arms*arms+.5*pow(arms,9))*cloud*cloud;
      const a=edge*(band+.24*exp(-r*r*12))*(.8+random()*.42);
      d[k]=a*(12+55*a);
      d[k+1]=a*190;
      d[k+2]=a*(110+64*r+66*fine);
      d[k+3]=255;
    }
    g.putImageData(pic,0,0);
    // Рассеянные скопления вдоль спиральных рукавов
    g.globalCompositeOperation='lighter';
    const palette=['#9dffd6','#6affb7','#d1fffc','#ffe49a','#59e7c7'];
    const count=n>700?57000:11500;
    for(let i=0;i<count;i++){
      const r=.035+random()*.91,t=tau*(i%3)/3-4.65*Math.log(r+.27)+scatter()*.43;
      const x=(1+r*cos(t))*n/2,y=(1+r*sin(t))*n/2;
      const s=random()**7, color=palette[i%5];
      g.globalAlpha=(1-ease(r,.45,.95))*(.25+random()*.7);
      if(i%53===0)glow(g,x,y,2+random()*n*.012,color+'35');
      g.fillStyle=color;g.fillRect(x,y,.5+1.2*s,.5+1.2*s);
    }
    // Растворяем края диска в фоне страницы, в том числе в светлой теме.
    const edge=g.createRadialGradient(n/2,n/2,n*.21,n/2,n/2,n*.5);
    edge.addColorStop(0,'#000');edge.addColorStop(.58,'#0007');edge.addColorStop(1,'#0000');
    g.globalAlpha=1;g.globalCompositeOperation='destination-in';
    g.fillStyle=edge;g.fillRect(0,0,n,n);
    return g.canvas;
  }

  // Свет падает со стороны ядра. Видны море, острова, облака и тонкая атмосфера.
  function makeHole(){
    const n=660,g=buffer(n),R=94;
    g.translate(n/2,n/2);
    glow(g,0,0,R*3.5,'#59ffb799');
    glow(g,0,0,R*1.8,'#d3ff9dbb');
    g.globalCompositeOperation='lighter';
    // Дальняя сторона диска видна над горизонтом событий.
    for(let i=0;i<350;i++){
      const q=random()**2;
      g.beginPath();g.ellipse(0,0,R*(1.025+q*.5),R*(1.015+q*.28),0,0,tau);
      g.strokeStyle=i%4?'#52ffae0a':'#ffe3950d';g.lineWidth=.4+random()*1.7;g.stroke();
    }
    g.globalCompositeOperation='source-over';
    dot(g,0,0,R*1.02,'#00150e');
    dot(g,0,0,R,'#000102');
    return g.canvas;
  }
  function accretion(){
    const g=buffer(768);
    g.translate(384,384);
    g.globalCompositeOperation='lighter';
    for(let i=0;i<1700;i++){
      const r=96+random()**1.8*268,t=random()*tau;
      g.beginPath();g.arc(0,0,r,t,t+.06+random()*1.8);
      g.lineWidth=.55+random()*2.2;
      g.globalAlpha=(1-ease(r,120,364))*(.04+random()*.16);
      g.strokeStyle=['#86ffbf','#efffbc','#17af83','#0aba7c','#dbb566'][i%5];
      g.stroke();
    }
    return g.canvas;
  }
  let hole,disc,smallArms,largeArms;
  function nucleus(c,R,t,little){
    hole ||= makeHole();disc ||= accretion();
    c.save();c.scale(R,R);
    c.drawImage(hole,-3.51,-3.51,7.02,7.02);
    c.globalCompositeOperation='lighter';
    // И диск, и его блики остаются за границей чёрной дыры.
    c.beginPath();c.rect(-5,-5,10,10);
    c.arc(0,0,little ? 1.04 : 1,0,tau);
    c.clip('evenodd');
    c.save();
    c.scale(1,little?.32:.17);
    c.rotate(t*.87);c.drawImage(disc,-3.9,-3.9,7.8,7.8);c.restore();
    if(!little){
      c.scale(1,.038);glow(c,0,0,4.9,'#94ffca9a');glow(c,0,0,2.4,'#ffeeb9b0');
    }
    c.restore();
  }


  const stars=Array.from({length:2350},()=>({
    x:random()-.5,y:random()-.5,z:random(),phase:random()*tau,
    color:['#c5f6e8','#eaffea','#6cefc2','#ffe5b9','#addafb'][Math.floor(random()*5)]
  }));
  function background(c,w,h,t,dive){
    c.fillStyle='#010708';c.fillRect(0,0,w,h);
    const d=max(w,h);
    glow(c,w*.43,h*.39,d*.56,'#07312ad9');
    glow(c,w*.84,h*.25,d*.36,'#07313790');
    c.save();c.translate(w/2,h*.425);
    c.rotate(.025*sin(.08*t));c.globalCompositeOperation='lighter';
    for(let i=0;i<(lite?780:stars.length);i++){
      const s=stars[i],q=s.z**3,m=1.38+.015*sin(t*.4)*q+dive*(.1+q);
      const x=s.x*w*m,y=s.y*h*m;
      if(abs(x)>w*.66||abs(y)>h*.68)continue;
      c.globalAlpha=(.28+.18*sin(s.phase+t*1.6)+.52*q)*.88;
      const r=.4+.94*q;
      if(i%69===0)glint(c,x,y,2+5*s.z,s.color);
      else if(dive>.05){
        c.lineWidth=r;c.strokeStyle=s.color;c.beginPath();c.moveTo(x,y);c.lineTo(x*(1+dive*.12),y*(1+dive*.12));c.stroke();
      }else{c.fillStyle=s.color;c.fillRect(x,y,r,r)}
    }
    c.restore();
  }

  function galaxy(c,D,t,little,tilt,drift,narrow=0){
    // D задаёт видимый радиус диска. Движение проецируется на наклонную плоскость.
    const R=D*(little?.255:.137);
    const spin=t*.027;
    c.save();c.rotate((little?-.38:-.205)+drift*.1);
    c.save();c.scale(1,tilt);
    c.globalCompositeOperation='lighter';
    const tex=little?smallArms:largeArms;
    c.rotate(spin);
    c.drawImage(tex,-D,-D,D*2,D*2);
    c.rotate(spin*.76+2.06);
    c.globalAlpha=.46;
    c.drawImage(tex,-D*.79,-D*.79,D*1.58,D*1.58);
    c.restore();
    c.save();c.globalCompositeOperation='lighter';
    const count=lite?(little?145:510):(little?275:1490);
    for(let i=0;i<count;i++){
      const s=stars[i],r=.16+.81*s.z;
      const phi=s.phase+spin*(.78+.48/r),k=1/(1-.18*r*sin(phi));
      const x=D*r*cos(phi)*k,y=D*(r*sin(phi)*tilt+s.y*.19)*k;
      const v=.5+.46*sin(i+t*(1+s.z));
      c.globalAlpha=(1-ease(r,.74,.995))*(.44+.56*v);
      if(i%(little?18:54)===0)glint(c,x,y,(little?2:3)+v*(little?3:6),s.color);
      else {c.fillStyle=s.color;c.fillRect(x,y,.5+v,.5+v)}
    }
    c.restore();
    nucleus(c,R,t,little);
    c.restore();
  }
  const constellation=(()=>{
    let seed=1127;
    const rand=()=>((seed=seed*48271%2147483647)/2147483647);
    const haze=()=>rand()+rand()+rand()-1.5;
    return Array.from({length:1050},(_,i)=>{
      const bright=i<25,spread=bright?.014:.016+.15*rand()**3;
      let x,y;
      if(i<19||i>=25&&i<670){
        x=bright?(Math.floor(i/2)-4.5)/4.65:2*rand()-1;
        y=(1-x*x)*(i%2?.28:-.36);
      }else{
        const a=rand()*tau,r=.13+.166*rand();
        x=r*cos(a);y=r*sin(a)-.035;
        if(i<25){x=.26*cos(i*1.03);y=.26*sin(i*1.03)-.035}
      }
      return {iris:i>=19&&i<25||i>=670,x:x+haze()*spread,y:y+haze()*spread,phase:rand()*tau,
        r:bright?2.1+rand()*2.9:.35+rand()**3*1.25,
        color:['#7bffc3','#bbffda','#4cdca2','#81eac8'][i%4]};
    }).filter((_,i)=>!lite||i<25||i%3===0);
  })();

const map=byId('map'), sky=byId('sky'), c=sky.getContext('2d',{alpha:false});
const profile=window.MelltWorld, detail=byId('detail'), portrait=byId('portrait');
const lore=byId('lore'), editor=byId('editor'), water=byId('water');
const fallback='#a163ed',grass='#3fa443',ground=byId('ground');
const info={
 spark:['Забытая Искра','Когда-то этот мир звали Искрой. Ангелы строили города над облаками и мечтали однажды поселить жизнь в других мирах. Потом небо вспыхнуло красным. Ангелы покинули планету, а их острова до сих пор висят над лесом. Ночью между колоннами загорается свет.','AoS.html','spark'],
 ocean:['Океания','Издалека здесь видна одна вода. Только у самого экватора из волн выступают несколько островов. На одном из них, Энитусе, ты приходишь в себя у кромки моря. Кто высек на камне Великое Око? И куда исчезли те, кто ему поклонялся?','oceania.html','oceania'],
 dark1:['Неизвестный мир','В этом месте звёзды гаснут одна за другой. Что скрывается в темноте, пока неизвестно.'],
 dark2:['Неизвестный мир','Иногда отсюда приходит короткий сигнал. Пока его никто не смог разобрать.']
};
function island(g,x,y,k){
 g.save();g.translate(x,y);g.scale(k,k);
 g.fillStyle='#15394b';g.beginPath();g.moveTo(-31,0);g.lineTo(31,0);g.lineTo(18,16);g.lineTo(9,15);g.lineTo(-2,36);g.lineTo(-12,18);g.lineTo(-21,19);g.fill();
 g.fillStyle='#58c5a1';g.fillRect(-32,-3,64,5);
 for(let i=-2;i<=2;i++)if(i){
   const h=abs(i)===1?28:16;
   g.fillStyle='#bdd8c7';g.fillRect(i*12-2,-h,4,h);
   g.fillStyle='#e2ffe6';g.fillRect(i*12-4,-h,8,3);
 }
 glow(g,0,-13,28,'#3effbdcb');glint(g,0,-13,8,'#efffde');g.restore();
}
// Cache a lit sphere, shallow coastal water and clouds in one transparent texture.
function sphere(own,sea,hex,soil,n){
 const g=buffer(n),pic=g.createImageData(n,n),p=pic.data;
 const earth=[1,3,5].map(i=>parseInt(soil.slice(i,i+2),16));
 const tint=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=(x+.5)/(n/2)-1,v=(y+.5)/(n/2)-1,r=u*u+v*v;
   if(r>1)continue;
   const z=sqrt(1-r),a=u/(z+1)*7,b=v/(z+1)*7;
   const n1=clouds(a+(own?47:0),b+6),haze=clouds(a*2+10,b*3+12);
   const land=sea?max(.25-Math.hypot(u+.38,v+.23),.19-Math.hypot(u-.12,v-.19),.115-Math.hypot(u+.24,v-.38))+.12*n1:n1-.035;
   const rgb=land>0?(land<.038?[237,211,144]:own&&soil!==grass?earth.map(k=>k*(.91+.48*n1)):[63+97*n1,164+55*n1,67+50*n1]):
     own?tint.map(k=>k*(.85+.45*n1)):sea?[5,103+70*n1+80*exp(land*12),193+75*n1+28*exp(land*12)]:[7,83+55*n1,91+68*n1];
   const cloud=unit((haze-(sea?.29:.16))*2)*.85;
   const light=max(0,(sea?-u:u)*.8+v*(own?.54:-.22)+z*.43),rim=pow(1-z,3)*(.26+light);
   const offset=(y*n+x)*4;
   for(let j=0;j<3;j++)p[offset+j]=(rgb[j]*(1-cloud)+cloud*240)*(.09+1.16*light)+rim*[102,230,212][j]+[1,6,9][j];
   p[offset+3]=255;
 }
 g.putImageData(pic,0,0);
 return g;
}
function paint(id,hex=fallback,soil=grass){
 const el=byId(id).querySelector('canvas'),own=id==='home',sea=id==='ocean';
 const g=sphere(own,sea,hex,soil,256);
 el.width=el.height=486;
 const ctx=el.getContext('2d');ctx.translate(243,243);
 glow(ctx,0,0,204,own?hex+'99':sea?'#56caff99':'#63ffbb88');
 function ring(start){
   ctx.save();ctx.rotate(-.29);
   for(let i=160;i<222;i+=2){
    ctx.strokeStyle='rgba(255,215,155,'+(.18+.4*cos(i)**2)+')';
    ctx.lineWidth=i<197?2:1;
    ctx.beginPath();ctx.ellipse(0,0,i,i*.24,0,start,start+Math.PI);ctx.stroke();
   }
   ctx.restore();
 }
 if(own)ring(Math.PI);
 ctx.drawImage(g.canvas,-128,-128);
 if(own)ring(0);
 if(id==='spark'){sparkBase=buffer(486).canvas;sparkBase.getContext('2d').drawImage(el,0,0)}
}
let sparkBase;
function floatIslands(t){
 const ctx=byId('spark').querySelector('canvas').getContext('2d');
 ctx.clearRect(-243,-243,486,486);ctx.drawImage(sparkBase,-243,-243);
 island(ctx,-144,-99+10*sin(t*1.25),1.31);
 island(ctx,158,-56+12*sin(t+2),1.13);
 island(ctx,141,83+9*sin(t*1.4),.84);
}
function copyPlanet(el){
 portrait.width=portrait.height=486;
 portrait.getContext('2d').drawImage(el,0,0);
}
function refreshHome(){
 const data=profile.load(),home=byId('home');
 const label=home.querySelector('span');
 label.textContent=data.name||'Мой мир';
 const hint=document.createElement('small');hint.textContent='Мой профиль';label.prepend(hint);
 home.setAttribute('aria-label','Моя планета, '+(data.name||'Мой мир'));
 paint('home',data.water||fallback,data.land||grass);
}
paint('spark');paint('ocean');refreshHome();
function inspect(id){
 const own=id==='home',el=byId(id).querySelector('canvas');
 portrait.hidden=!el; portrait.style.display=el?'block':'none';
 editor.hidden=!own;lore.hidden=own;
 if(own){
   const data=profile.load();
   byId('worldTitle').textContent='Моя планета';
   byId('nickname').value=data.nick;byId('planetName').value=data.name||'';
   ground.value=data.land||grass;water.value=data.water||fallback;byId('note').value=data.note||'';
   byId('awards').textContent='Награды · '+profile.progress();
   byId('status').textContent='Сохраняется только в этом браузере.';
 }else{
   const [name,story,game,article]=info[id];
   byId('worldTitle').textContent=name;
   lore.querySelector('p').textContent=story;
   lore.querySelector('div').hidden=!game;
   if(game){
     const links=lore.querySelectorAll('a');
     links[0].href=game;links[1].href='wiki.html#'+article;
     profile.visit(id);
   }
 }
 if(el)copyPlanet(el);
 detail.showModal();detail.scrollTop=0;
}
byId('closeWorld').onclick=()=>detail.close();
detail.addEventListener('close',()=>{if(!editor.hidden)refreshHome()});
byId('awards').onclick=()=>{initialNick=profile.load().nick;byId('passportBtn').click()};
byId('passport').addEventListener('close',()=>{
 if(detail.open&& !editor.hidden && profile.load().nick!==initialNick)byId('nickname').value=profile.load().nick;
});
let initialNick='';

let preview;
ground.oninput=water.oninput=()=>{
 cancelAnimationFrame(preview);
 preview=requestAnimationFrame(()=>{
  if(!detail.open||editor.hidden)return;
  paint('home',water.value,ground.value);copyPlanet(byId('home').querySelector('canvas'));
 });
};
editor.onsubmit=e=>{
 e.preventDefault();
 const saved=profile.save({nick:byId('nickname').value.trim(),water:water.value,land:ground.value,name:byId('planetName').value.trim(),note:byId('note').value.trim()});
 if(saved)detail.close();
 else byId('status').textContent='Браузер заблокировал сохранение. Изменения видны только на этой странице.';
};
const objects=['spark','ocean','home','dark1','dark2'].map((id,i)=>{
 const el=byId(id);el.onclick=()=>inspect(id);
 return {el,i};
});
function watcher(t,w,h){
 // The iris follows the worlds, drops to the core and finally faces the viewer.
 const sec=(t+35)%43;
 if(sec<0||sec>4)return;
 const alpha=ease(sec,0,.65)*(1-ease(sec,3.3,4));
 const dx=-.37+.74*ease(sec,.6,1.55)-.37*ease(sec,1.7,2.25);
 const dy=.09-.07*ease(sec,.6,1.55)+.095*ease(sec,1.7,2.25)-.115*ease(sec,2.25,2.9);
 const scale=min(w*.121,h*.115)/100;
 c.save();c.translate(w*.5,h*.128);c.scale(scale,scale*ease(sec,0,.46));
 c.globalAlpha=alpha;glow(c,0,0,113,'#1554428a');
 c.globalCompositeOperation='lighter';
 for(const s of constellation){
   const x=(s.x+(s.iris?dx:0))*100,y=(s.y+(s.iris?dy:0))*100;
   c.globalAlpha=alpha*(.73+.27*sin(s.phase+t*3.1))*(s.r>2?.9:.58);
   if(s.r>2)glint(c,x,y,s.r,s.color);
   else{c.fillStyle=s.color;c.fillRect(x,y,s.r,s.r)}
 }
 c.restore();
}

const titleButton=byId('history'), story=byId('chronicle'), hint=byId('beyond');
let pinned=false,hideTimer,questionTimer,exitTimer;
function dismiss(){
 clearTimeout(hideTimer);clearTimeout(questionTimer);clearTimeout(exitTimer);
 story.hidden=hint.hidden=true;pinned=false;
 titleButton.setAttribute('aria-expanded','false');
}
function readStory(stick){
 if(!story.hidden){clearTimeout(hideTimer);pinned=stick;return}
 dismiss();pinned=stick;story.hidden=false;story.scrollTop=0;
 titleButton.setAttribute('aria-expanded','true');
}
titleButton.onpointerenter=e=>{if(e.pointerType==='mouse')readStory(false)};
titleButton.onclick=()=>pinned?dismiss():readStory(true);
for(const el of [story,titleButton]){
 el.addEventListener('pointerleave',()=>{if(!pinned&&!story.hidden)hideTimer=setTimeout(dismiss,350)});
 el.addEventListener('pointerenter',()=>clearTimeout(hideTimer));
}
byId('shut').onclick=()=>{dismiss();titleButton.focus({preventScroll:true})};
document.addEventListener('pointerdown',e=>{if(!story.contains(e.target)&&!titleButton.contains(e.target))dismiss()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss()});
document.addEventListener('focusin',e=>{if(!story.contains(e.target)&&!titleButton.contains(e.target))dismiss()});
for(const button of map.querySelectorAll('.arrow'))button.onclick=()=>{
 dismiss();hint.hidden=false;
 const question=hint.querySelector('em');question.hidden=true;
 questionTimer=setTimeout(()=>question.hidden=false,1450);
 exitTimer=setTimeout(dismiss,4800);
};
const core=byId('core');
window.bindMelltPortal?.(core,()=>{
 const time=t, radius=D, tilt=portraitMode?.71:.48;
 return (ctx,width,height,p,push,x,y)=>{
   background(ctx,width,height,time+p*1.5,(push-1)*.84);
   ctx.translate(x,y);ctx.rotate(.19*p*p);
   galaxy(ctx,radius*push,time+p*1.5,false,tilt-.04*p,0);
 };
});
function place(el,x,y,size){
 el.style.left=x+'px';el.style.top=y+'px';el.style.width=size+'px';
}
let w,h,d,D,portraitMode;
function resize(){
 w=map.clientWidth;h=map.clientHeight;
 d=min(devicePixelRatio,lite?1.2:1.65,(lite?1040:1680)/max(w,h));
 sky.width=Math.round(w*d);sky.height=Math.round(h*d);
 c.setTransform(d,0,0,d,0,0);
 portraitMode=w/h<.96;
 D=min(w*(portraitMode?.77:.62),h*.84);
 place(core,w/2,h*.442,D*.273);
 draw();
}
const wide=[[.303,.591,.172],[.692,.174,.157],[.364,.152,.137],[.56,.655,.082],[.793,.508,.074]];
const tall=[[.235,.594,.22],[.77,.215,.204],[.265,.17,.19],[.585,.663,.108],[.849,.479,.091]];
let t=0,last=0,paused=motion.matches,frame=0;
function draw(){
 background(c,w,h,t,0);
 floatIslands(t);
 c.save();c.translate(w/2,h*.442);
 galaxy(c,D,t,false,portraitMode?.71:.48,0);c.restore();
 watcher(t,w,h);
 for(const {el,i} of objects){
   if(el.matches(':hover,:focus-visible')&&el.style.width&&!paused&&el.dataset.width===String(w)+'/'+h)continue;
   const [x,y,s]=(portraitMode?tall:wide)[i],a=t*(.136+i*.011)+i*2;
   const r=.015;
   place(el,w/2+min(w,h*1.85)*(x-.5+r*sin(a)),h*(y+.017*cos(a)),max(i<3?54:44,D*s*(1+.045*cos(a))));
   el.dataset.width=String(w)+'/'+h;
 }
}
function loop(now){
 if(document.hidden||paused||document.querySelector('dialog[open]')){last=0;frame=0;return}
 if(now-last>32){
   if(last)t+=min(.1,(now-last)/1000);
   last=now;draw();
 }
 frame=requestAnimationFrame(loop);
}
function resume(){if(!frame&&!paused)frame=requestAnimationFrame(loop)}
const pause=byId('pause'),expand=byId('expand');
function label(){
 pause.textContent=paused?'▶':'Ⅱ';
 pause.title=paused?'Продолжить движение':'Пауза';pause.setAttribute('aria-label',pause.title);
}
pause.onclick=()=>{paused=!paused;label();resume()};
label();
expand.hidden=!document.fullscreenEnabled;
if(expand.hidden)expand.style.display='none';
expand.onclick=async()=>{
 if(document.fullscreenElement)await document.exitFullscreen();
 else await map.requestFullscreen();
};
document.addEventListener('fullscreenchange',()=>{
 expand.title=document.fullscreenElement?'Выйти из полноэкранного режима':'На весь экран';
 expand.setAttribute('aria-label',expand.title);
});
async function startMap(){
 const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 largeArms=makeSpiral(lite?560:1024);
 await frame();hole ||= makeHole();
 await frame();disc ||= accretion();
 await frame();
new ResizeObserver(resize).observe(map);
document.addEventListener('visibilitychange',resume);
document.addEventListener('close',resume,true);
window.addEventListener('pageshow',()=>{refreshHome();resume()});
resize();resume();
window.melltChapterOne?.({
 map,background,galaxy,glint,glow,dot,stars,constellation,ease,motion,dismiss,
 planet: n=>sphere(false,false,fallback,grass,n).canvas,
 lite,position:()=>({time:t,tilt:portraitMode?.71:.48,radius:D}),
 resume
});
}
if(window.melltWaitFor){
 const paint=new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 window.melltWaitFor(paint.then(startMap));
}else startMap();
})();

