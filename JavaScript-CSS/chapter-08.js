// Глава VIII и эпилог. Все события зависят от позиции на общей шкале времени.
window.melltFinale=function({galaxy,glow,glint,stars,lite,planet,motion,battle}){
 const duration=42;
 const lines=[
   [.35,3.55,'Глава VIII','Перерождение Вселенной'],
   [3.7,9.3,'Ритуал','Зелёный Ангел отдал значительную часть своей силы и свои воспоминания.'],
   [9.5,12.7,'Вселенная 1127','Теперь она была зелёной.'],
   [15.2,20.6,'Вселенная 1127','Среди обломков прежней Вселенной вновь появились миры.'],
   [22.9,27.7,'Искра','Среди травы замерцал крошечный огонёк.'],
   [28.8,34.2,'Зелёный Глаз','Теперь ты знаешь чуть больше об этой истории.']
 ];
 const {min,max,sin,cos,PI}=Math,tau=2*PI;
 const smooth=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
 const cues=[[2.7,'spark'],[6.15,'wave'],[10.8,'spark'],[18.4,'wave'],[20,'spark'],[24,'spark'],[29,'spark'],[39.1,'spark']];
 let heard=0;
 function sound(t,playing,reset){
   if(!playing||reset)battle.stop();
   else for(const [at,key] of cues)if(heard<at&&t>=at)battle.cue(key);
   heard=t;
 }
 let art={},green,violet,far,world,shade,parts;
 async function load(progress){
   let count=0;
   const files=['green-angel','green-eye','seed','dusk','terrace'];
   const frame=art;
   await Promise.all(files.map(async id=>{
     const image=frame[id] ||= new Image();
     if(!image.src||image.complete&&!image.naturalWidth)image.src='texture/Universe/'+id+'.webp'+(id==='green-angel'?'?v=spirit1':'');
     try{await image.decode()}
     catch(error){
       if(id!=='dusk'&&id!=='terrace')throw error;
       delete frame[id];
     }
     progress(++count/files.length);
   }));
 }
 function release(){
   art={};green=violet=far=world=shade=parts=null;
 }
 function buffer(n,h=n){
   const el=document.createElement('canvas');el.width=n;el.height=h;return el;
 }
 function prepare(){
   if(green)return;
   const n=lite?650:1180;
   const disk=buffer(n),ctx=disk.getContext('2d');
   ctx.translate(n/2,n/2);galaxy(ctx,n*.496,6,false,.61,0);
   violet=buffer(n);
   const v=violet.getContext('2d');v.drawImage(disk,0,0);
   const pixels=v.getImageData(0,0,n,n),d=pixels.data;
   for(let i=0;i<d.length;i+=4){
     const g=d[i+1];d[i+1]=d[i];d[i]=d[i+2];d[i+2]=g;
   }
   v.putImageData(pixels,0,0);
   far=buffer(196);far.getContext('2d').drawImage(violet,0,0,196,196);
   world=planet(lite?428:834);
   parts=fractures();
   const angel=art['green-angel'];
   shade=buffer(angel.width,angel.height);
   const pen=shade.getContext('2d');
   pen.drawImage(angel,0,0);pen.globalCompositeOperation='source-in';
   pen.fillStyle='#061319';pen.fillRect(0,0,shade.width,shade.height);
   green=disk;
 }
 // Соседние обломки имеют общую ломаную границу. При соединении она исчезает.
 function fractures(){
   const count=9;
   const cuts=Array.from({length:count},(_,i)=>{
     const a=tau*(i+.22*stars[i].z)/count;
     const points=[[.055,-.065]];
     for(let j=1;j<=12;j++){
       const r=j/11,b=a+.16*stars[24+i*12+j].x;
       points.push([r*cos(b),r*sin(b)]);
     }
     return points;
   });
   return cuts.map((cut,i)=>{
     const path=new Path2D(),next=cuts[(i+1)%count],a=(i+.55)*tau/count;
     path.moveTo(...cut[0]);
     for(const p of cut.slice(1))path.lineTo(...p);
     const angle=([x,y])=>Math.atan2(y,x);
     path.arc(0,0,1.1,angle(cut.at(-1)),angle(next.at(-1)));
     for(let j=next.length-1;j>=0;j--)path.lineTo(...next[j]);
     path.closePath();
     return {path,a,depth:stars[i+50].z};
   });
 }
 function draw(ctx,w,h,time){
   // При ограничении движения оставляем ключевые планы и те же субтитры.
   const still=motion.matches;
   let t=time;
   if(still){
     const shots=[[0,2],[3.7,5.4],[7,8.2],[9.5,10.6],[11.5,13],[15.2,16.9],[19,20.6],[22,25],[28,31],[34.5,38.9],[39,39.6],[40.1,42]];
     for(const [at,key] of shots)if(time>=at)t=key;
   }
   const phase=(a,b)=>smooth((t-a)/(b-a));
   const span=(a,b,c,d)=>phase(a,b)*(1-phase(c,d));
   const unit=min(w,h),cx=w*.5,cy=h*.425;
   const pull=phase(34.15,41.25),scale=Math.exp(-pull*2.97);
   const horizon=cy+.063*h*pull;
   const size=min(w*.76,h*.84)*scale;
   const wave=phase(6.1,10.9);
   ctx.save();
   ctx.fillStyle='#040510';ctx.fillRect(0,0,w,h);
   glow(ctx,cx,horizon,max(w,h)*.69,'#331959b8');
   ctx.globalAlpha=wave*(1-pull);
   glow(ctx,cx,horizon,max(w,h)*.75,'#003927ed');
   // Звёзды ближнего и дальнего планов расходятся с разной скоростью.
   for(let i=0;i<(lite?390:980);i++){
     const s=stars[i],z=s.z**3,parallax=1.1+.14*z*(1-pull)+.022*sin(s.phase+t*.24);
     const x=cx+s.x*w*parallax,y=h*(.5+s.y*parallax);
     ctx.globalAlpha=.52+.19*sin(s.phase+t)+.24*z;
     if(i%79===0)glint(ctx,x,y,1.4+3*z,'#f8f2ff');
     else{ctx.fillStyle=i%3?'#fbf2ff':'#cee0ff';ctx.fillRect(x,y,.5+z*1.35,.5+z*1.35)}
   }
   ctx.restore();
   function sprite(img,x,y,width,alpha){
     if(alpha<=0)return;
     const height=width*img.height/img.width;
     ctx.save();ctx.globalAlpha=min(1,alpha);
     ctx.drawImage(img,x-width/2,y-height/2,width,height);ctx.restore();
   }
   function flash(x,y,r,alpha,color='#e8ffba'){
     if(alpha<=0)return;
     ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=min(1,alpha);
     glow(ctx,x,y,r*3.6,'#80ff8978');glint(ctx,x,y,r,color);ctx.restore();
   }
   if(t>34.15){
     multiverse();
     ctx.save();ctx.globalAlpha=pull;
     glow(ctx,cx,horizon,2.1*size,'#21f59d58');ctx.restore();
   }
   // Кольцо силы проходит от центра диска до последних рукавов.
   const brightness=(.58+.42*wave)*(1-.68*span(11.25,12.8,33,35.6));
   if(wave<1)sprite(violet,cx,horizon,2*size,brightness);
   if(wave>0){
     ctx.save();
     if(wave<1){ctx.beginPath();ctx.arc(cx,horizon,size*wave,0,tau);ctx.clip();
       ctx.globalAlpha=1-phase(9,10.8);ctx.fillStyle='#031510';ctx.fillRect(0,0,w,h)}
     sprite(green,cx,horizon,size*2,brightness);ctx.restore();
   }
   if(t<11)ritual();
   if(t>6.55&&t<11.65)memories();
   if(t>11&&t<34.95){
     const arrival=span(11,12.8,20.5,21.8),last=span(27.5,29.3,34.1,34.95);
     const side=span(13.45,16,20.7,21.9);
     const ew=min(w*.84,h*.88)*(1-.63*side);
     const ex=cx-.27*w*side,ey=cy-.14*h*side;
     if(arrival+last>0)glow(ctx,ex,ey,ew*.62,'#167a4525');
     if(arrival+last>0)currents(ex,ey,ew,arrival+last);
     sprite(art['green-eye'],ex,ey,ew,arrival+last);
     flash(ex-ew*.075,ey-ew*.07,unit*.024,(arrival+last)*(.45+.35*sin(t*2)));
   }
   if(t>=14.4&&t<29)iskra();
   // Свет идёт от груди Ангела. У каждого следа своя скорость и длина.
   function burst(x,y,start,end,reach){
     const k=(t-start)/(end-start);
     if(k<=0||k>=1)return;
     ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter';
     const count=lite?64:152;
     for(let i=0;i<count;i++){
       const s=stars[510+i],p=(k-.16*s.z)*1.22;
       if(p<=0||p>=1)continue;
       const a=i*2.39996+s.x*.15,r=reach*(.62+s.z*.7);
       const head=r*(1-(1-p)**2),tail=head*(.18+p*.74);
       const bend=s.y*head*.17;
       ctx.save();ctx.rotate(a);
       ctx.globalAlpha=sin(PI*p)**.7*(.35+.55*s.z);
       ctx.beginPath();ctx.moveTo(tail,bend*p);
       ctx.quadraticCurveTo((tail+head)*.5,bend*.2,head,bend);
       ctx.strokeStyle=i%3?'#61ffc438':'#eaff9666';
       ctx.lineWidth=.55+s.z*1.35;ctx.stroke();
       ctx.strokeStyle='#edffbd';ctx.beginPath();ctx.moveTo(head,bend);
       ctx.lineTo(head*.959,bend*.94);ctx.stroke();
       if(i%9===0)glint(ctx,head,bend,unit*.009,'#fffada');
       ctx.restore();
     }
     ctx.restore();
   }
   // Кадры из глав II и III. Координаты обрезки заданы в долях исходного листа.
   function memories(){
     const narrow=w<h;
     function shard(img,crop,start,finish,x,y,width,tilt){
       if(!img||t<=start||t>=finish)return;
       const p=(t-start)/(finish-start),alpha=span(start,start+.65,finish-.77,finish);
       const travel=.72+.28*smooth(p*1.8)+.12*p;
       const W=width*(.87+.2*p),H=W*.69;
       const X=max(W*.54,min(w-W*.54,cx+(w*x-cx)*travel)),Y=cy+(h*y-cy)*travel;
       const [sx,sy,sw,sh]=crop;
       ctx.save();ctx.translate(X,Y);ctx.rotate(tilt*(1.55-p));
       const path=new Path2D();
       path.moveTo(-.5*W,(-.24+tilt)*H);path.lineTo(.18*W,-.5*H);
       path.lineTo(.5*W,(-.18-tilt)*H);path.lineTo((.34+tilt*.6)*W,.37*H);
       path.lineTo(-.22*W,.5*H);path.closePath();
       ctx.globalAlpha=alpha*.94;
       ctx.save();ctx.clip(path);
       ctx.drawImage(img,sx*img.width,sy*img.height,sw*img.width,sh*img.height,-W/2,-H/2,W,H);
       const shine=ctx.createLinearGradient(-W/2,0,W/2,H*.23);
       shine.addColorStop(0,'#b4fffcaa');shine.addColorStop(.37,'#ece5ff00');
       shine.addColorStop(.78,'#b9ffdf11');shine.addColorStop(1,'#93ffdcc9');
       ctx.fillStyle=shine;ctx.fillRect(-W/2,-H/2,W,H);ctx.restore();
       ctx.globalCompositeOperation='lighter';
       ctx.strokeStyle='#75ffce24';ctx.lineWidth=5;ctx.stroke(path);
       ctx.strokeStyle='#fff5cdcc';ctx.lineWidth=1.1;ctx.stroke(path);
       glint(ctx,W*.18,-H*.5,W*.044,'#fffbea');
       glint(ctx,-W*.22,H*.5,W*.023,'#97ffea');
       // Мелкие грани откалываются по краям воспоминания.
       for(let i=0;i<9;i++){
         const s=stars[68+i],a=s.phase+tilt*7;
         const d=.5+p*(.09+.35*s.z),r=W*(.012+.033*s.z);
         ctx.save();ctx.translate(W*d*cos(a),H*d*sin(a));ctx.rotate(a+p*4);
         ctx.fillStyle=i%2?'#beffda85':'#ffc5ff73';
         ctx.beginPath();ctx.moveTo(-r,0);ctx.lineTo(r*.7,-r*.45);
         ctx.lineTo(r*.26,r*.26);ctx.closePath();ctx.fill();ctx.restore();
       }
       ctx.restore();
     }
     const width=narrow?min(w*.59,h*.32):min(w*.33,h*.52);
     shard(art.dusk,[.605,.005,.375,.46],6.55,9.95,narrow?.35:.24,narrow?.258:.34,width,-.14);
     shard(art.terrace,[.43,.01,.565,.69],7.25,10.8,narrow?.7:.765,narrow?.47:.406,width*.95,.17);
     shard(art.dusk,[.52,.503,.392,.48],7.94,11.65,narrow?.32:.41,narrow?.615:.593,width*.73,-.08);
   }
   // Световые нити позади Глаза. Рисунок самого Глаза остаётся неподвижным.
   function currents(x,y,width,opacity){
     ctx.save();ctx.translate(x,y-width*.025);ctx.globalCompositeOperation='lighter';
     for(let i=0;i<(lite?3:5);i++){
       const a=i*2.4+t*(.58+i*.09),r=width*(.51+i*.037);
       ctx.save();ctx.rotate(.33*sin(i*2+t*.44));
       const squash=.38+.05*sin(i+t);
       ctx.scale(1,squash);
       for(let j=0;j<12;j++){
         ctx.beginPath();ctx.arc(0,0,r,a-(12-j)*.16,a-(11-j)*.16);
         ctx.globalAlpha=opacity*(j+1)*.039;
         ctx.strokeStyle=i%2?'#b8ff6a':'#6dffcc';
         ctx.lineWidth=width*.003;ctx.stroke();
       }
       ctx.globalAlpha=opacity;ctx.scale(1,1/squash);
       glint(ctx,r*cos(a),r*sin(a)*squash,width*.012,'#efff99');
       ctx.restore();
     }
     ctx.globalAlpha=opacity*(.18+.09*sin(t*2.25));
     glow(ctx,0,0,width*.56,'#9bff41');
     ctx.restore();
   }
   function ritual(){
     const alpha=1-phase(6.1,7.85);
     const power=phase(2.4,6.35);
     const width=min(w*.95,h*1.13),y=cy+.056*width;
     // Центр вспышки совпадает с Искрой на груди.
     const x0=cx+.027*width*alpha,y0=cy;
     ctx.save();ctx.globalAlpha=alpha;
     glow(ctx,cx,y0,width*.56,'#b1b5ffd6');ctx.restore();
     sprite(shade,cx,y,width,alpha);
     sprite(art['green-angel'],cx,y,width,alpha*(.12+.88*power));
     ctx.save();ctx.translate(x0,y0);
     ctx.globalCompositeOperation='lighter';
     const peak=span(1.45,5.9,7.3,10.6);
     for(let i=0;i<(lite?96:250);i++){
       const s=stars[200+i],a=s.phase+t*(.3+s.z*.35);
       const r=size*(wave+.34*s.z*(1-power)+.075*s.x*wave);
       const x=cos(a)*r,y=sin(a)*r*(.58+.42*power);
       ctx.globalAlpha=peak*(.34+.65*s.z);
       ctx.strokeStyle=i%4?'#b9ff91':'#fffad3';ctx.lineWidth=.6+s.z;
       ctx.beginPath();ctx.moveTo(x,y);
       ctx.lineTo(x*(1+.11*wave)+sin(a)*4,y*(1+.11*wave)-cos(a)*4);ctx.stroke();
     }
     if(wave>0&&wave<1){
       ctx.globalAlpha=.8*sin(wave*PI);
       const r=size*wave,band=ctx.createRadialGradient(0,0,0,0,0,r*1.16);
       for(const [p,c] of [[0,'#1cf67700'],[.7,'#17f47516'],[.855,'#b3ffafd9'],[.87,'#78ff8c56'],[1,'#23ff8700']])band.addColorStop(p,c);
       ctx.fillStyle=band;ctx.fillRect(-2*r,-2*r,4*r,4*r);
     }
     ctx.restore();
     burst(x0,y0,6.12,8.65,Math.hypot(w,h)*.61);
     flash(x0,y0,unit*(.018+.12*power),peak);
     flash(x0,y0,unit*.52,span(6,6.55,6.67,7.65)*.78);
   }
   function iskra(){
     const arrival=phase(14.4,16.3),join=phase(16.45,20.05);
     const dive=phase(20.3,22.95),retreat=phase(26.55,28.95);
     const x=cx+w*.096*(1-join),y=cy+.034*h*(1-join);
     const r=unit*(.143+.126*join)*(1-.94*retreat)/(1-.93*dive*(1-retreat));
     if(t<22.85||t>26.6){
       ctx.save();ctx.translate(x,y);
       ctx.globalAlpha=arrival*(1-phase(27.5,28.7));
       glow(ctx,0,0,r*1.52,'#63ffbb84');
       // Нити между обломками стягиваются к ядру перед второй вспышкой.
       if(join<1){
         ctx.save();ctx.globalCompositeOperation='lighter';
         ctx.globalAlpha=span(15.1,16.75,19,19.96);
         for(const {a,depth} of parts){
           const angle=a+.32*sin(t+depth*4);
           const reach=r*(1.6-.58*join);
           ctx.save();ctx.rotate(angle);
           ctx.strokeStyle='#c6ffa780';ctx.lineWidth=1;
           ctx.beginPath();ctx.moveTo(0,0);
           ctx.quadraticCurveTo(reach*.36,reach*.45,reach,0);ctx.stroke();
           const p=1-((t*.84+depth)%1);
           glint(ctx,reach*p*(.72+.28*p),reach*.9*p*(1-p),unit*.013*sin(p*PI),'#fffbba');
           ctx.restore();
         }
         ctx.restore();
       }
       ctx.rotate(-.27*(1-join));
       ctx.scale(r,r);
       if(join<1){
         glow(ctx,0,0,1.3,'#f9ff9ab3');
         for(const {path,a,depth} of parts){
           const gap=(1-smooth((t-16.05-depth*.8)/3.2))*(.44+depth*.51);
           ctx.save();ctx.translate(gap*cos(a),gap*sin(a));ctx.rotate(gap*sin(a)*.35);
           ctx.save();ctx.clip(path);ctx.drawImage(world,-1,-1,2,2);ctx.restore();
           ctx.beginPath();ctx.arc(0,0,1,0,tau);ctx.clip();
           ctx.lineWidth=.014;ctx.strokeStyle='#c9ff9d';ctx.stroke(path);ctx.restore();
         }
       }else ctx.drawImage(world,-1,-1,2,2);
       if(join>.72&&t<21){
         ctx.globalAlpha=span(18.9,19.92,20.06,20.98);
         ctx.strokeStyle='#bbffb3';ctx.lineWidth=.015;
         ctx.beginPath();ctx.arc(0,0,1.002,0,tau);ctx.stroke();
       }
       ctx.restore();
       burst(x,y,19.5,21.45,unit*.68);
       flash(x+r*.75,y-r*.63,unit*.087,span(19.2,20,20.2,21));
     }
     const field=span(21.54,22.78,26.6,27.7);
     if(field>0){
       const width=max(w,h*art.seed.width/art.seed.height);
       sprite(art.seed,cx,h*.5,width,field);
       const fy=h*.5-.076*width*art.seed.height/art.seed.width;
       flash(cx,fy,unit*(.042+.025*sin(4*t)),field);
       for(let i=0;i<42;i++){
         const s=stars[i],k=(s.z+t*.17)%1;
         flash(cx+s.x*unit*(.32+k*.66),fy+(.27-k*.56)*unit,.003*unit,field*sin(PI*k));
       }
     }
     flash(cx,cy,unit*.65,span(21.25,22.04,22.14,22.86)*.68);
   }
   function multiverse(){
     // Разная глубина и наклон дисков делают отъезд камеры заметным даже на телефоне.
     const reach=Math.hypot(w,h)/size;
     const count=min(lite?360:680,Math.ceil(reach*reach*.48));
     const focus=12;
     for(let i=count;i>=1;i--){
       const s=stars[i+72];
       const radius=(Math.sqrt(i)+.5*s.x)*1.67;
       const angle=i*2.399963+.095*s.y;
       const depth=.68+.52*s.z;
       const x=cx+cos(angle)*radius*size,y=horizon+sin(angle)*radius*size;
       const r=size*depth*(.67+.49*s.z);
       if(x<-r||y<-r||x>w+r||y>h+r)continue;
       const light=i===focus?span(39.05,39.58,39.66,40.46):0;
       ctx.save();ctx.translate(x,y);ctx.rotate(s.phase);
       ctx.scale(1,.68+s.z*.46);
       glow(ctx,0,0,r*1.35,'#9045fc42');
       sprite(r<110?far:violet,0,0,r*2,(.61+.39*s.z)*phase(34.15,35.65));
       if(light>0){
         ctx.globalAlpha=light;ctx.globalCompositeOperation='lighter';
         glow(ctx,0,0,r*2.6,'#a345ffc2');glint(ctx,0,0,r*1.23,'#fff0ff');
       }
       ctx.restore();
     }
   }
 }
 return {duration,lines,load,prepare,draw,sound,release};
};
