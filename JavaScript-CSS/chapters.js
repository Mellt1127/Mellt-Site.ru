// История Вселенной 1127. Продолжение после катастрофы.
// Строка сцены содержит рисунок, подпись, реплику, звук и при необходимости план [x, y, масштаб].
window.melltStory=(()=>{
 const numerals=['','I','II','III','IV','V','VI','VII','VIII'];
 const titles=['','Возвращение в прошлое','Человек, мечтавший стать ангелом','Появление Зелёного Ангела',
   'Забытая Искра','Раса Наблюдателей','Наблюдение за Ангелом','Контракт','Перерождение Вселенной'];
 const angel='Зелёный Ангел',eye='Наблюдатель',youth='Молодой Наблюдатель';
 const chapters={
   4:[
     ['waste','Искра','Ангелы улетели. Меллт остался один.',null,[.5,.4,1.42]],
     ['drift','Вселенная 1127','Он покинул Искру и отправился к другим мирам.'],
     ['drift',angel,'И здесь тоже...',null,[.66,.35,1.69]],
     ['study','Искра','Вернувшись, он попытался понять, откуда в нём столько силы.','spark'],
     ['aura',angel,'Значит, в тех преданиях говорилось обо мне?'],
     ['journal',angel,'Выходит, я могу и отнять жизнь, и дать её.'],
     ['journal',angel,'Иногда перечитываю, что написал вчера. Будто кто-то оставил мне записку.',null,[.49,.37,1.45]],
     ['waste','Забытая Искра','Эти книги Меллт писал для себя. Их можно найти в игре «Приключения Искры».'],
     ['journal',angel,'Я нашёл способ. На ритуал уйдёт много сил. И я ничего не буду помнить.'],
     ['drift',angel,'Я должен восстановить хотя бы часть того, что разрушил.']
   ],
   5:[
     ['kin','В момент катастрофы','На другой планете Наблюдатели тоже увидели, как рушится Вселенная.'],
     ['nest','Задолго до катастрофы','Один из Наблюдателей с детства хотел стать творцом.'],
     ['young',youth,'А почему мы можем только смотреть? Почему мы сами ничего не можем изменить?',null,[.32,.48,2.85]],
     ['young','Сородич','Мы Наблюдатели. Мы смотрим, а потом рассказываем другим, что видели. Ангелам, например.',null,[.66,.37,2.36]],
     ['young',youth,'А я хочу сам что-нибудь создать.'],
     ['young','Сородич','Так устроена Мультивселенная. Другого нам не дано.',null,[.66,.37,2.36]],
     ['young',youth,'А я всё равно стану творцом.',null,[.34,.48,3.2]],
     ['kin','В момент катастрофы','Большинство Наблюдателей решили покинуть Вселенную 1127.'],
     ['kin','Сородич','Похоже, дело в чёрной дыре. Такое уже бывало. Нам пора.',null,[.63,.45,2.6]],
     ['alone',eye,'Я останусь.']
   ],
   6:[
     ['drift',eye,'Откуда столько энергии?'],
     ['watching','Искра','В поисках её источника Наблюдатель добрался до Искры.'],
     ['aura',eye,'Этот свет... Так это он? Тот самый ангел из предания?'],
     ['watching','Искра','Он не стал показываться Ангелу. Просто наблюдал.'],
     ['journal',eye,'Опять пишет. Интересно, для кого?'],
     ['reflection',eye,'Для себя?..'],
     ['journal',angel,'Когда я восстановлю Вселенную, я ведь даже не вспомню, кто я. А кто тогда будет её оберегать?'],
     ['watching',eye,'Я мог бы за ней присмотреть. А если он поделится со мной силой...',null,[.21,.38,2.2]]
   ],
   7:[
     ['stranger',eye,'Я знаю, что ты собираешься сделать. После ритуала ты даже не вспомнишь, кто ты такой.'],
     ['stranger',eye,'Я могу остаться и оберегать Вселенную, когда ты её восстановишь.',null,[.66,.35,1.54]],
     ['stranger',eye,'Дай мне часть своей силы. Я хочу сам творить. Взамен я защищу эту Вселенную от подобных катастроф.'],
     ['stranger',angel,'Хорошо. Надеюсь, я могу тебе доверять.',null,[.32,.36,1.55]],
     ['stranger',angel,'Только у меня ещё одна просьба. Когда я стану другим, не рассказывай мне о прошлом.'],
     ['journal',angel,'Пусть эта история останется во Вселенной, но не в моей памяти.'],
     ['stranger',eye,'Так и быть, Зелёный Ангел. Твоя последняя просьба, и мы в расчёте.',null,[.69,.36,1.61]],
     ['gift','Контракт','Ангел передал ему часть своей силы. Так Наблюдатель стал Зелёным Глазом.','spark'],
     ['gift','Зелёный Глаз','Теперь я тоже могу творить.',null,[.51,.39,1.44]]
   ],
   8:[
     ['aura','Ритуал','Зелёный Ангел отдал значительную часть своей силы и свои воспоминания.'],
     ['rite','Вселенная 1127','Среди обломков прежней Вселенной вновь появились миры.','spark'],
     ['rebirth','Вселенная 1127','Теперь она была зелёной.'],
     ['seed','Забытая Искра','На Искре, среди травы, замерцал крошечный огонёк.','spark'],
     ['gaze','Зелёный Глаз','Теперь ты знаешь чуть больше об этой истории.'],
     ['infinity','Эпилог','Вселенная 1127']
   ]
 };
 const covers={4:'waste',5:'arcades',6:'watching',7:'stranger',8:'rite'};
 for(const id of Object.keys(chapters))chapters[id].unshift([covers[id],'Глава '+numerals[id],titles[id]]);
 return {numerals,titles,chapters};
})();

// Разные масштабы одного и того же неба. Фон рисуется отдельно от текста.
window.melltFinale=function({galaxy,glow,glint,stars,lite}){
 let green,violet;
 const covers=id=>['rebirth','infinity'].includes(id);
 const step=n=>Math.min(1,Math.max(0,n));
 function prepare(){
   if(green)return;
   const n=lite?560:940;
   function canvas(){
     const el=document.createElement('canvas');
     el.width=el.height=n;return el;
   }
   green=canvas();violet=canvas();
   const disk=green.getContext('2d');disk.translate(n/2,n/2);
   galaxy(disk,n*.49,6,false,.57,0);
   const other=violet.getContext('2d');other.drawImage(green,0,0);
   const pixels=other.getImageData(0,0,n,n),d=pixels.data;
   for(let i=0;i<d.length;i+=4){
     const g=d[i+1];d[i+1]=d[i];d[i]=d[i+2];d[i+2]=g;
   }
   other.putImageData(pixels,0,0);
 }
 function sky(ctx,w,h){
   ctx.save();ctx.fillStyle='#060514';ctx.fillRect(0,0,w,h);
   glow(ctx,.5*w,.4*h,Math.max(w,h)*.56,'#4519658a');
   for(let i=0;i<(lite?450:1250);i++){
     const {x,y,z}=stars[i];
     ctx.globalAlpha=.25+.68*z;
     ctx.fillStyle=i%4?'#fff5ff':'#ccbaff';
     ctx.fillRect((x+.5)*w,(y+.5)*h,1.4*z+.36,1.4*z+.36);
   }
   ctx.restore();
 }
 function draw(ctx,w,h,id,t){
   const end=id==='infinity';
   const f=step(t/(end?6:3)),p=f*f*(3-2*f);
   const unit=Math.min(w,h),r=unit*(w<h?.69:.85);
   ctx.save();ctx.translate(w/2,h*.39);
   if(end){
     const scale=Math.exp(-p*2.85);
     // По мере отдаления всё больше вселенных попадает в поле зрения.
     for(let i=1;i<=(lite?140:265);i++){
       const s=stars[i],a=i*2.399963;
       const distance=Math.sqrt(i)*1.71*r*scale;
       const x=Math.cos(a)*distance,y=Math.sin(a)*distance;
       const size=r*scale*(.52+s.z*.9);
       if(Math.abs(x)>w/2+size||Math.abs(y)>h*.65+size)continue;
       ctx.save();ctx.translate(x,y);ctx.rotate(s.phase);
       ctx.globalAlpha=.34+.65*s.z;
       ctx.drawImage(violet,-size,-size,2*size,2*size);ctx.restore();
     }
     ctx.drawImage(green,-r*scale,-r*scale,r*scale*2,r*scale*2);
   }else{
     ctx.drawImage(violet,-r,-r,r*2,r*2);
     ctx.save();ctx.beginPath();ctx.arc(0,0,r*p,0,Math.PI*2);ctx.clip();
     ctx.fillStyle='#031510';ctx.fillRect(-r,-r,2*r,2*r);
     ctx.drawImage(green,-r,-r,r*2,r*2);ctx.restore();
     for(let i=0;i<90;i++){
       const s=stars[i],a=s.phase+f*.42;
       ctx.globalAlpha=Math.sin(f*Math.PI);
       glint(ctx,Math.cos(a)*p*r,Math.sin(a)*p*r,2+4*s.z,'#c9ffb9');
     }
   }
   ctx.restore();
 }
 return {covers,prepare,sky,draw};
};
