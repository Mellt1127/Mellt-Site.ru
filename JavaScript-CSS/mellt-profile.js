(()=>{
'use strict';
const file=location.pathname.split('/').pop()||'index.html',demo=document.body.hasAttribute('data-preview');
const key=demo?'mellt.preview.':'mellt.profile.v1.';
const mem=new Map();
let local=true;
function get(k){try{return localStorage.getItem(k)??mem.get(k)}catch{local=false;return mem.get(k)}}
function put(k,v){mem.set(k,v);try{localStorage.setItem(k,v)}catch{local=false}}
function json(k){try{return JSON.parse(get(k))||{}}catch{return {}}}
const now=new Date(),winter=now.getFullYear()===2026&&now.getMonth()===11;
if(!demo){
  const inbox='mellt.inbox.v1.';
  const visit=({'AoS.html':'spark','oceania.html':'ocean','secret.html':'eye',
    'wiki.html':'wiki','universe.html':'map','thinks.html':'notes',
    'games_index.html':'games','old_index.html':'past'})[file];
  function remember(){
    if(!visit||visit==='eye'&&Number(get('mellt.eye.until'))>Date.now())return;
    const visited=json(inbox+'sections');
    visited[visit]=true;
    put(inbox+'sections',JSON.stringify(visited));
    // По пути из игры на главную часто заходят в каталог.
    if(visit==='games'&&get(inbox+'recent'))return;
    put(inbox+'recent',visit);
  }
  remember();
  if(visit==='wiki')addEventListener('mellt-article',remember);
}

const awards=[
 ['hello','Первый шаг','Зайти на сайт.','icon_logo'],
 ['winter','Первый снег','Заглянуть на сайт в декабре 2026 года.','snow_logo'],
 ['wiki','Знаток','Дойти до конца каждой статьи Вики.','wiki'],
 ['storyWiki','По следам 1127','Включить «Читать по сюжету» и дочитать все статьи Вики в этом порядке.','universe'],
 ['authorNotes','Мысли безумца','Прочитать все карточки на карте автора.','thinks'],
 ['melltNotes','Мысли второго безумца','Прочитать все записки на доске Меллта.','mellt_icon'],
 ['past','Вернуться в прошлое','Заглянуть на главную страницу старого сайта.','old'],
 ['eye','Тайный взгляд','Найти тайную страницу с Зелёным Глазом.','eye_open'],
 ['rage','Незваный гость','Добиться, чтобы Зелёный Глаз тебя выгнал.','eye_close'],
 ['seven','Семь шёпотов','Услышать все семь шёпотов Зелёного Глаза.','green_eye'],
 ['ocean','Прибывший','Завершить первую главу \'Океании\'.','oceania'],
 ['book','Чужие записи','Прочитать первую книгу в \'Приключениях Искры\'.','spar'],
 ['library','Память ангелов','Прочитать шесть основных книг в \'Приключениях Искры\'.','spark'],
 ['history1127','От начала до конца','Посмотреть все восемь глав истории Вселенной 1127.','angel'],
 ['orbit','На орбите','Открыть карту Вселенной 1127.','universe'],
 ['atlas','Два берега','Изучить Забытую Искру и Океанию на карте.','altar'],
 ['creator','Мой уголок','Дать имя своей планете.','soul-mellt']
];
const sparkAwards=[
 ['aos.home','Свой угол','Поставить кровать.','bed'],
 ['aos.chest','Всё по местам','Поставить сундук.','chest'],
 ['aos.steel','Кузнец','Сделать железную кирку.','steel'],
 ['aos.eye','Взгляд в ответ','Увидеть Зелёный Глаз ночью.','lens'],
 ['aos.garden','Подземное лето','Найти потайную теплицу.','moon_flower'],
 ['aos.city','Первый звон','Прочитать письмо под колоколом с камертоном в рюкзаке.','bell'],
 ['aos.flight','Выше облаков','Взлететь на крыльях высоко над землёй.','wings'],
 ['aos.read','Читатель','Прочитать шесть основных писем в одном мире.','book'],
 ['aos.letters','Письмо в будущее','Найти все семь писем в одном мире, включая записку в теплице.','flower']
];
const visibleAward=([id])=>id!=='winter'||!!have(id);
const totals=()=>awards.concat(sparkAwards).filter(visibleAward);
const defaults=['lore','angel','eye','universe','soul','spark','oceania','site'];
const currentIds=Array.from(document.querySelectorAll('#wiki-article > section'),el=>el.id);
const articles=currentIds.length?currentIds:defaults;
const have=id=>get(key+id);
function earn(id){
 if(have(id))return;
 put(key+id,new Date().toISOString());
 const entry=awards.find(row=>row[0]===id);
 if(!entry||demo)return;
 const notify=()=>window.MelltMix?.award(entry[1]);
 const dialog=document.querySelector('#thoughtLetter[open],#filmI[open]');
 if(dialog)dialog.addEventListener('close',notify,{once:true});
 else if(file==='old_index.html' && id==='past'){
  const toast=document.createElement('div');
  toast.setAttribute('role','status');
  toast.style.cssText='position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:99999;background:#102619;color:#ffe4a3;padding:10px 18px;border:1px solid #977d45;border-radius:12px;pointer-events:none;text-align:center';
  toast.textContent='✦ Достижение получено · '+entry[1];
  document.body.append(toast);
  setTimeout(()=>toast.remove(),3000);
 }else notify();
}
function best(id,n){
 if(n>Number(have(id)||0))put(key+id,String(n));
 return Number(have(id)||0)
}
function books(n){
 const count=best('books',n);
 if(count)earn('book');if(count>=6)earn('library')
}
function whispers(n){
 if(best('heard',n)>=7)earn('seven');
 if(n>0)earn('eye')
}
function syncSpark({read,badges}={}){
 if(Array.isArray(read)){
  const main=[0,1,2,3,4,5].filter(n=>read.includes(n)).length;
  books(main);
  if(read.includes(6))earn('book');
  if(main===6){
   earn('aos.read');
   if(read.includes(6))earn('aos.letters');
  }
 }
 if(Array.isArray(badges)){
  for(const [id] of sparkAwards)if(badges.includes(id.slice(4)))earn(id);
 }
}
function chaptersDone(){
 return [1,2,3,4,5,6,7,8].filter(n=>have('chapter.'+n)).length;
}
function sync(){
 earn('hello');if(winter)earn('winter');
 if(demo){earn('eye');earn('ocean');whispers(3);books(2);articles.slice(0,3).forEach(id=>earn('read.'+id));return}
 whispers(Number(get('secret_heard'))||0);
 if(Number(get('mellt.eye.until'))>0){earn('eye');earn('rage')}
 if(json('oceania_save_v3').done===true)earn('ocean');
 for(let i=1;i<=3;i++){
  syncSpark(json('mellt.spark.v2.'+i))
 }
}
if(!demo){
 earn('hello');if(winter)earn('winter');
 if(file==='secret.html')earn('eye');
 if(file==='old_index.html')earn('past');
 if(file==='thinks.html'){
  let reader;
  window.trackMelltNote=(group,ids,id,paragraph)=>{
   reader?.disconnect();
   const prefix='note.'+group+'.';
   const count=()=>ids.filter(item=>have(prefix+item)).length;
   const update=()=>put(key+group+'.count',count()+' / '+ids.length);
   if(!paragraph){update();return}
   const end=document.createElement('span');
   end.style.cssText='display:block;height:1px';
   paragraph.append(end);
   reader=new IntersectionObserver(([entry],observer)=>{
    if(!entry.isIntersecting||!end.isConnected||observer!==reader)return;
    observer.disconnect();
    earn(prefix+id);
    update();
    if(ids.length && count()===ids.length)earn(group);
   });
   reader.observe(end);
  };
 }
 if(file==='universe.html'){
  window.complete1127Chapter=n=>{
   earn('chapter.'+n);
   if(chaptersDone()===8)earn('history1127');
  };
 }
 addEventListener('mellt-event',e=>{
  const d=e.detail;
  if(d==='rage'||d==='ocean')earn(d);
  else if(d?.spark)syncSpark(d.spark);
  else if(d?.books)books(d.books);
  else if(d?.heard)whispers(d.heard)
 });
 if(file==='wiki.html'){
  const order=articles.slice().filter(id=>+document.getElementById(id).dataset.story>0)
   .sort((a,b)=>document.getElementById(a).dataset.story-document.getElementById(b).dataset.story);
  const mode=document.getElementById('storyMode');
  const observer=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting&&e.target.parentElement.classList.contains('show')){
    const id=e.target.parentElement.id;
    earn('read.'+id);
    const step=Number(have('storyStep')||0);
    if(mode.getAttribute('aria-pressed')==='true' && order[step]===id){
     put(key+'storyStep',String(step+1));
     if(step+1===order.length)earn('storyWiki');
    }
    if(articles.every(id=>have('read.'+id)))earn('wiki')
   }
  });
  for(const id of articles){
   const el=document.getElementById(id);if(!el)continue;
   const end=document.createElement('div');end.style.height='1px';el.append(end);observer.observe(end)
  }
 }
}
if(file==='universe.html'&&!demo){
  earn('orbit');
  window.MelltWorld={
    load:()=>({nick:have('nick')||'',...json(key+'world')}),
    visit(id){
      if(!['spark','ocean'].includes(id))return;
      put(key+'map.'+id,'1');
      if(have('map.spark')&&have('map.ocean'))earn('atlas');
    },
    save({nick,name,water,land,note}){
      put(key+'nick',nick);
      put(key+'world',JSON.stringify({name,water,land,note}));
      if(name)earn('creator');
      return local;
    },
    progress:()=>{const list=totals();return list.filter(([id])=>have(id)).length+' из '+list.length}
  };
}
const header=document.querySelector('header.top .top-actions')||document.querySelector('header.top');
if(!demo&&!['index.html','wiki.html','games_index.html','thinks.html','universe.html'].includes(file))return;
if(!header)return;
sync();
const style=document.createElement('style');
style.textContent=`
#passportBtn{display:grid;place-items:center;cursor:pointer;background:var(--panel,#10241b);border:1px solid var(--line,#34503d);border-radius:50%;width:40px;height:40px;padding:0;color:var(--accent,#c5efaf)}

header.top :is(#siteAudio,#passportBtn,[aria-label="Информация"]){
 width:40px;height:40px;flex:none;padding:0;display:grid;place-items:center;
 color:var(--accent,#a7dcaa);background:transparent;border:1px solid var(--line,#34503d);
 border-radius:50%;transition:background .18s,border-color .18s,box-shadow .18s;
}
header.top [aria-label="Информация"]{font:bold 17px/1 Georgia,serif}
header.top :is(#siteAudio,#passportBtn,[aria-label="Информация"]):is(:hover,:focus-visible){
 border-color:currentColor;background:#84e69d10;box-shadow:0 0 14px color-mix(in srgb,currentColor 55%,transparent)
}
@media(max-width:900px){header.top :is(#siteAudio,#passportBtn,[aria-label="Информация"]){width:38px;height:38px}}
@media(max-width:370px){header.top :is(#siteAudio,#passportBtn,[aria-label="Информация"]){width:32px;height:32px}}
#passport{box-sizing:border-box;background:radial-gradient(ellipse at top right,#18432e,transparent 58%),#08150f;color:#eaf7eb;width:min(720px,94vw);max-height:90dvh;border:1px solid #396549;border-radius:22px;margin:auto;padding:clamp(16px,4vw,32px);font:16px/1.4 Georgia,serif;color-scheme:dark;text-align:left;box-shadow:0 20px 70px #0008}
#passport::backdrop{background:#010a06cc;backdrop-filter:blur(5px)}
#passport *{box-sizing:border-box;margin:0}
#passport button{color:#d5f9cd;background:#193426;border:1px solid #395e44;border-radius:10px;padding:8px 12px;cursor:pointer;font:inherit}
#passport small{display:block;color:#a6c4b1;font:14px/1.4 system-ui}
#passport h2{color:#ecffdf;font: bold clamp(24px,5vw,36px)/1.3 Georgia;overflow-wrap:anywhere}
#passport .ppTop{display:flex;align-items:center;gap:12px}
#passport .ppTop div{flex:1;min-width:0}
#passport .ppGrid{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,185px),1fr));margin:15px 0}
#passport .ppSections{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 15px}
#passport .ppSections button{font-size:16px;padding:7px 12px}
#passport .ppSections button[aria-pressed=true]{background:#c9e6ba;color:#102619}
#passport .ppGrid.list{grid-template-columns:1fr}
#passport .list .ppCard{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:3px 12px}
#passport .list .ppCard img{grid-area:1/1/3/2;image-rendering:pixelated}
#passport .list .ppCard b{grid-area:1/2;margin:0}
#passport .list .ppCard small{grid-area:2/2/3/4}
#passport .list .ppCard .ppState{grid-area:1/3;text-align:right}
#passport .ppCard{border-radius:14px;border:1px solid #243b30;padding:14px;background:#07110dcc}
#passport .ppCard.got{background:linear-gradient(130deg,#203f2b,#102316);border-color:#47754a}
#passport .ppCard.firstSnow{background:radial-gradient(ellipse at top left,#335567,#132434 68%);border-color:#bca36b}
#passport .ppCard.firstSnow b,#passport .firstSnow .ppState{color:#ffe09a}
#passport .firstSnow small{color:#d1e8fa}
#passport .ppCard img{width:37px;height:37px;object-fit:contain;filter:grayscale(1);opacity:.55}
#passport .got img{opacity:1;filter:drop-shadow(0 0 7px #8ff64344)}
#passport b{display:block;font: bold 18px Georgia;color:#e0e9da;margin:6px 0}
#passport .got b{color:#cdf3ac}
#passport .ppState{float:right;color:#b5c5b9;font:12px system-ui}
#passport .got .ppState{color:#e6d88c}
#passport progress{accent-color:#98d584;display:block;width:100%;height:9px;margin:9px 0 15px}
#passport input{background:#08160c;font:16px Georgia;color:white;border:1px solid #527d57;padding:8px;width:55%;border-radius:6px}
#passport form{margin:12px 0}
@media(max-width:900px){#passportBtn{width:36px;height:36px}header.top .top-actions{align-items:center}}
@media(max-width:370px){.side .brand span{font-size:14px}#passportBtn{width:32px;height:32px}}
`;
document.head.append(style);
function appendTitles(parent,text){
  for(const part of text.split(/('[^'\n]+')/g)){
    if(part.startsWith("'") && part.endsWith("'") && part.length>2){
      const name=document.createElement('strong');
      name.textContent=part;
      parent.append(name);
    }else parent.append(part);
  }
}
const btn=document.createElement('button');btn.id='passportBtn';btn.title='Профиль и достижения';btn.setAttribute('aria-label',btn.title);
btn.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/></svg>';
header.append(btn);
const box=document.createElement('dialog');box.id='passport';box.setAttribute('aria-label','Профиль');
box.innerHTML='<div class="ppTop"><div><small>'+(demo?'ПРИМЕР ПРОФИЛЯ':'МОЙ ПРОФИЛЬ')+'</small><h2></h2></div><button id="ppEdit">Ник</button><button aria-label="Закрыть" id="ppClose">×</button></div><form hidden><input aria-label="Псевдоним" placeholder="Путник" maxlength="24"> <button>Сохранить</button></form><br><small id="ppCount"></small><progress></progress><div class="ppGrid"></div><small id="ppInfo"></small>';
document.body.append(box);
const q=s=>box.querySelector(s);
const universeIds=['history1127','orbit','atlas','creator'];
const groups={
 'Сайт':awards.filter(([id])=>!universeIds.includes(id)),
 'Приключения Искры':sparkAwards,
 'Вселенная':awards.filter(([id])=>universeIds.includes(id))
};
let section='Сайт';
const sections=document.createElement('div');
sections.className='ppSections';
q('#ppCount').before(sections);
for(const name of Object.keys(groups)){
 const tab=document.createElement('button');
 tab.textContent=name;
 tab.onclick=()=>{section=name;draw()};
 sections.append(tab)
}
function draw(){
 sync();
 const list=groups[section].filter(visibleAward);
 for(const tab of sections.children)tab.setAttribute('aria-pressed',String(tab.textContent===section));
 q('.ppGrid').classList.add('list');
 q('h2').textContent=have('nick')||'Путник';
 const done=list.filter(([id])=>have(id)).length;
 q('#ppCount').textContent='Достижения · '+done+' из '+list.length;
 q('progress').max=list.length;q('progress').value=done;
 const grid=q('.ppGrid');grid.replaceChildren();
 const counts={
  storyWiki:(have('storyStep')||0)+' / '+articles.length,
  authorNotes:have('authorNotes.count')||'0 / 23',
  melltNotes:have('melltNotes.count')||'0 / 8',
  history1127:chaptersDone()+' / 8',
  wiki:articles.filter(id=>have('read.'+id)).length+' / '+articles.length,seven:(have('heard')||0)+' / 7',library:(have('books')||0)+' / 6'};
 for(const [id,title,desc,img] of list){
  const got=have(id),hidden=['eye','seven','rage'].includes(id)&&!have('eye');
  const el=document.createElement('div');el.className='ppCard'+(got?' got':'');
  el.innerHTML='<span class="ppState"></span><img alt=""><b></b><small></small>';
  el.querySelector('img').src=(id.startsWith('aos.')?'texture/AoS/':'texture/Site/')+(hidden?'thinks':img)+'.png';
  el.querySelector('span').textContent=got?'✓ Получено':hidden?'?':counts[id]||'Закрыто';
  el.querySelector('b').textContent=hidden?'Тайная награда':title;
  appendTitles(el.querySelector('small'),hidden?'На сайте за тобой кто-то наблюдает.':desc);
  if(id==='winter'){
    el.classList.add('firstSnow');
    el.querySelector('.ppState').textContent='❄ Редкое';
  }
  grid.append(el)
 }
 q('#ppInfo').textContent=demo?'Демо с примером прогресса. Игровые сохранения не затрагиваются.':local?'Ник и награды хранятся только в этом браузере.':'Хранилище недоступно. После закрытия страницы прогресс может исчезнуть.'
}
btn.onclick=()=>{draw();box.showModal()};
q('#ppClose').onclick=()=>box.close();
if('closedBy' in box){
 box.closedBy='any';
}else{
 // Older browsers report clicks on the backdrop as clicks on the dialog.
 const outside=e=>{
  const r=box.getBoundingClientRect();
  return e.target===box&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);
 };
 let startedOutside=false;
 box.addEventListener('pointerdown',e=>{startedOutside=outside(e)});
 box.addEventListener('click',e=>{
  if(startedOutside&&outside(e))box.close();
  startedOutside=false;
 });
}
q('#ppEdit').onclick=()=>{q('form').hidden=!q('form').hidden;q('input').value=have('nick')||'';q('input').focus()};
q('form').onsubmit=e=>{e.preventDefault();put(key+'nick',q('input').value.trim());q('form').hidden=true;draw()};
if(demo)btn.click()
})();