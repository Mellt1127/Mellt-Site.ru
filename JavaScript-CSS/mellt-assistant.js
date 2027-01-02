(()=>{
'use strict';
const melltKnowledge = {
  "привет":"Привет! Рад тебя видеть на моем сайте.",
  "как дела":"У меня все отлично, особенно когда ты тут. Чем могу помочь?",
  "как дела?":"У меня все отлично, особенно когда ты тут. Чем могу помочь?",
  "что делаешь":"Пытаюсь разобрать свой почерк. Вчера ведь всё было понятно.",
  "что делаешь?":"Разбираю записки на доске.",
  "кто ты такой?":"Я Меллт. Могу подсказать, куда тут заглянуть. А вот как я сам здесь оказался, до сих пор не знаю.",
  "игры":"У меня есть 2 игры - 'Adventure of Spark' и 'Океания' ты можешь их найти на странице Games!",
  "расскажи о сайте":"Этот сайт - мой портал в мир, который я строю. Здесь ты найдешь мои игры, сюжеты и планы на будущее, читать подробнее ты можешь на странице Wiki в отделе 'Про сайт'!",
  "пока":"До встречи! Заходи ещё!","пока!":"До встречи! Заходи ещё!",
  "спасибо":"Не за что! Обращайся!","спасибо!":"Не за что! Обращайся!",
  "1127":"Оу.. Это моя любимая цифра как ты ее угадал?",
  "зеленый":"О! Это же мой любимый цвет!",  "зеленыи":"О! Это же мой любимый цвет!",
  "зеленыи глаз":"Зачем ты написал это...","зеленый глаз":"Зачем ты написал это...","зелёный глаз":"Зачем ты написал это...",
  "Mellt":"Да, это я! Меллт, через две л это важно!",  "Меллт":"Да, это я! Меллт, через две л это важно!",
};


const byId=id=>document.getElementById(id);
const launcher=byId('assistantLauncher'), badge=byId('melltUnread');
const panel=byId('mellt-chatbox'), box=byId('chat-messages'), input=byId('user-input');
const prefix='mellt.inbox.v1.';
const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
const prompts={
  site:['Ты уже чуть ли не весь сайт обошёл. Ну как тебе тут?','Куда бы ты ещё раз заглянул? Я бы на острова.'],
  spark:['О, ты с Забытой Искры! Ну как тебе там?','Опять на Искре был? Как тебе там одному?'],
  ocean:['Ну как тебе Энитус? Я там в первый раз чуть не заблудился.','Как тебе Океания? Я бы ещё побродил по берегу.'],
  eye:['Ты сейчас от Зелёного Глаза? Он что-нибудь про меня говорил?','Ты опять к нему ходил? И что он на этот раз сказал?'],
  map:['Ну как тебе наша Вселенная? Сверху она совсем по-другому выглядит.','Ты опять на карту смотрел? Как тебе там моя планета?'],
  notes:['Ты в «Мысли» заглянул? Ну как тебе там?','Я иногда возвращаюсь к одной и той же записке. Как тебе вообще эта доска?'],
  past:['Как тебе старый сайт? Я там всё по привычке ищу на старых местах.'],
  games:['Присмотрел что-нибудь в играх? Как тебе выбор?'],
  wiki:['Заглянул в Вики? Ну как тебе то, что там пишут?']
};
const articles={
  lore:'Ты про меня читал? Ну и как я тебе со стороны?',
  angel:'Как тебе статья про Зелёного Ангела? Я до сих пор не понял, чему из этих легенд верить.',
  eye:'Ну как тебе статья про Глаз? Интересно, он сам её читал?',
  universe:'Как тебе статья про нашу Вселенную? Я, кстати, всё ещё не знаю, откуда взялось это число.',
  soul:'Ты смотрел, как выглядит моя душа? Ну как тебе?',
  spark:'Как тебе статья про Искру? Мне теперь опять хочется туда слетать.',
  oceania:'Как тебе Энитус по описанию? Я бы показал тебе его с воды.',
  site:'Как тебе история сайта? Ты видел, с чего всё начиналось?'
};
const names={spark:'Искра',ocean:'Океания',site:'Сайт',wiki:'Вики',map:'Вселенная',notes:'Мысли',past:'Старый сайт',games:'Игры'};
function pendingMessage(){
  const recent=read(prefix+'recent');
  const legacy=['eye','spark','ocean','site'].find(id=>read(prefix+id)==='new');
  let id=Object.hasOwn(prompts,recent)?recent:legacy;
  if(!id)return;
  let sections=0;
  try{sections=Object.keys(JSON.parse(read(prefix+'sections')||'{}')).length}catch{}
  if(sections>3&&!read(prefix+'tour')&&id!=='eye')id='site';
  const page=id==='wiki'?read('wiki_last_section'):'';
  const custom=page&&Object.hasOwn(articles,page)?articles[page]:null;
  const key=prefix+'turn.'+(custom?page+'.wiki':id);
  const turn=Number(read(key))||0;
  return {id,key,turn,text:custom&&turn%2===0?custom:prompts[id][turn%prompts[id].length]};
}
let followUp='';
let open=false, topic='', askedNumber=false;
function appendTitles(parent,text){
  for(const part of text.split(/('[^'\n]+')/g)){
    if(part.startsWith("'") && part.endsWith("'") && part.length>2 && part!=="'Хватит'"){
      const name=document.createElement('strong');
      name.textContent=part;
      parent.append(name);
    }else parent.append(part);
  }
}
function message(text,user=false){
  const p=document.createElement('p');
  p.className=user?'user-message':'mellt-message';
  if(user)p.textContent=text;
  else appendTitles(p,text);
  box.append(p);
  box.scrollTop=box.scrollHeight;
  return p;
}

function sync(){
  if(panel.classList.contains('welcoming'))return;
  const pending=pendingMessage();
  const count=!open&&pending?1:0;
  badge.hidden=!count;
  launcher.setAttribute('aria-label',count?'Ассистент Меллт. Новое сообщение':'Ассистент Меллт');
  if(!open||!pending)return;
  box.querySelector('.chat-greeting')?.remove();
  const {id,key,turn,text}=pending;
  topic=id;followUp='';askedNumber=false;
  try{
    localStorage.removeItem(prefix+'recent');
    localStorage.setItem(key,String(turn+1));
    if(id==='site')localStorage.setItem(prefix+'tour','1');
    for(const old of ['eye','spark','ocean','site']){
      if(read(prefix+old)==='new')localStorage.setItem(prefix+old,'read');
    }
  }catch{}
  const p=message(text);
  if(id!=='eye'){
    const row=document.createElement('div');
    row.className='mellt-feedback';row.dataset.topic=id;
    for(const text of ['Понравилось','Не очень']){
      const button=document.createElement('button');
      button.textContent=text;
      button.onclick=()=>{row.remove();respond(text,id)};
      row.append(button);
    }
    p.append(row);
  }
  box.scrollTop=box.scrollHeight;
}
let dismissTimer;
function toggle(){
  clearTimeout(dismissTimer);
  panel.classList.remove('welcoming');
  open=!open;
  panel.style.display=open?'flex':'none';
  launcher.setAttribute('aria-expanded',String(open));
  sync();
  if(!open)launcher.focus({preventScroll:true});
  else if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
}
function guide(){
  topic=followUp='';
  askedNumber=false;
  box.querySelector('.guide')?.remove();
  const row=document.createElement('div');
  row.className='guide';
  row.innerHTML=`
    <a href="#news"><b>Как появился сайт</b>Начни с самой первой записи внизу и читай вверх.</a>
    <a href="wiki.html?order=story"><b>С чего началась моя история?</b>Давай сначала в Вики. Я уже расставил статьи по сюжету.</a>
    <a href="universe.html#history"><b>А потом загляни во «Вселенную»</b>Там восемь глав о том, что случилось с нашим миром.</a>`;
  row.querySelector('a').onclick=e=>{
    e.preventDefault();
    toggle();
    byId('news').lastElementChild?.scrollIntoView({block:'center'});
  };
  box.append(row);
  box.scrollTop=row.offsetTop-box.offsetTop;
  row.querySelector('a').focus({preventScroll:true});
}
function welcome(){
  panel.classList.add('welcoming');
  open=true;
  panel.style.display='flex';
  launcher.setAttribute('aria-expanded','true');
  badge.hidden=true;
  box.replaceChildren();
  message('Привет, я Меллт! Ты тут впервые? Хочешь, подскажу, с чего начать?');
  const row=document.createElement('div');
  row.className='guide';
  row.innerHTML='<button>Хочу узнать всю историю</button><button>Хочу просто поиграть</button><button>Я сам разберусь</button>';
  box.append(row);
  const [story,games,alone]=row.children;
  story.onclick=()=>{
    box.replaceChildren();
    message('Тут две истории. Одна про то, как делали сайт. А вторая про меня и Вселенную 1127.');
    guide();
    box.scrollTop=0;
  };
  games.onclick=()=>{toggle();location.href='games_index.html'};
  alone.onclick=()=>{
    box.replaceChildren();
    message('Ладно, не буду беспокоить. Если что, я тут.');
    dismissTimer=setTimeout(()=>toggle(),2400);
  };
  story.focus({preventScroll:true});
}
const clean=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]+/g,' ').trim();
const answers=new Map(Object.entries(melltKnowledge).map(([k,v])=>[clean(k),v]));
function reply(t){
  const eye=read(prefix+'turn.eye')||read(prefix+'eye')||read('mellt.profile.v1.eye');
  if(t.split(' ').includes('1127')){
    if(!eye)return '1127… Моё любимое число. А почему именно оно, я и сам не помню.';
    askedNumber=true;
    topic='eye';
    return 'Подожди… Это он тебе сказал? Откуда он знает про 1127?';
  }
  if(askedNumber){
    askedNumber=false;
    if(/^(да|ага|угу|он|точно)( |$)/.test(t))return 'Я так и знал. Он помнит, что тогда случилось. А я даже не помню, где впервые увидел это число.';
    if(/^(нет|неа|сам|сама)( |$)/.test(t))return 'Фух… А я уже подумал, что он и с тобой заговорил обо мне.';
  }
  if(/глаз|великое око|священное око/.test(t))return eye?'Ты тоже его видел? Мне он иногда снится. И каждый раз я просыпаюсь раньше, чем успеваю спросить, чего он хочет.':answers.get('зеленый глаз');
  if(/искр/.test(t))topic='spark';
  else if(/океани/.test(t))topic='ocean';
  else if(/сайт/.test(t))topic='site';
  if(topic==='eye'){
    if(/выгнал|прогнал|хватит/.test(t))return 'Он и тебе крикнул \'Хватит\'? Лучше пока туда не возвращаться.';
    if(/ничего|молчал|^нет$/.test(t))return 'Просто смотрел? Вот это меня и пугает.';
    if(/шеп|сказал|^да$/.test(t))return 'Что именно он прошептал? Попробуй вспомнить хоть одно слово.';
  }
  if(/милли/.test(t))return 'Вот и ты про Милли… Я пытаюсь вспомнить её лицо, а в голове только имя.';
  if(/осколк/.test(t))return 'Осколки чего? Подожди, ты там кого-то видел?';
  if(answers.has(t))return answers.get(t);
  if(/^привет|^здравств|^хай/.test(t))return answers.get('привет');
  if(/кто ты/.test(t))return answers.get('кто ты такой');
  if(/хуйня|херня|говно|отстой/.test(t))return 'Ой… Я не совсем понял. Что именно тебе не зашло?';
  if(/не (очень |особо |сильно )?(понрав|нрав|заш|очень|мое)|скучн|плох|ужас|^нет$/.test(t))
    return 'Эх, жаль. А что бы ты поменял в первую очередь?';
  if(/понрав|нравит|зашл|зашел|класс|крут|имба|супер|кайф|отличн|здорово|^да$/.test(t))
    return ({wiki:'А что тебе больше всего запомнилось из статьи?',notes:'Какая запись зацепила? Только не смейся над моим почерком.',map:'А куда бы ты полетел первым делом?',past:'Что бы ты оттуда вернул?',games:'С чего хочешь начать?',spark:'А ты уже видел парящие острова?',ocean:'А какое место на Энитусе тебе запомнилось?',site:'Где тебе больше всего понравилось?'}[topic]||'Спасибо, что рассказал!');
  if(/норм|так себе|сойдет/.test(t))return 'А чего тебе не хватило?';
  if(topic==='spark')return 'На Забытой Искре остались колонны ангелов. Всё думаю, куда они сами делись…';
  if(topic==='ocean')return 'На Энитусе есть камень с изображением Ока. Вот бы узнать, кто его высек.';
  return 'Я пока не понял. Спроси меня про игры или этот сайт!';
}
function offerNote(id,text=''){
 const row=document.createElement('div'),button=document.createElement('button');
 row.className='mellt-feedback';
 button.textContent=text?'Проверить и отправить автору':'Написать отзыв автору';
 button.onclick=()=>openMelltNote('Отзыв · '+(id==='spark'?'Приключения Искры':names[id]||'Сайт'),text);
 row.append(button);box.append(row);box.scrollTop=box.scrollHeight;
}
function respond(text,id){
  if(id){topic=id;askedNumber=false}
  message(id?names[id]+' · '+text:text,true);
  const t=clean(text);
  if(t==='с чего начать'||t==='хочу узнать всю историю'){guide();return}
  for(const row of box.querySelectorAll('p .mellt-feedback'))if(!id&&row.dataset.topic===topic)row.remove();
  if(t==='отзыв'){offerNote(topic);return}
  if(!id&&followUp&&!/^(нет|отмена|не хочу|передумал|привет|1127)$/.test(t)){
    const game=followUp;followUp='';
    message('Хочешь передать это автору? Перед отправкой можно поправить текст.');
    offerNote(game,text);
    return;
  }
  followUp='';
  const answer=reply(t);
  message(answer);
  if(Object.hasOwn(names,topic)){
    if(/поменял в первую|не хватило|не зашло/.test(answer))followUp=topic;
    if(id||followUp||/понравил|отзыв|предложени/.test(t))offerNote(topic);
  }
}
function send(){
  const text=input.value.trim();
  if(!text)return;
  input.value='';
  respond(text);
}
byId('siteNote').onclick=()=>openMelltNote('Отзыв · Сайт');
launcher.onclick=toggle;
panel.querySelector('.close-chat').onclick=toggle;
byId('send-button').onclick=send;
input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)send()};
byId('popular-commands').onclick=e=>{if(e.target.dataset.command)respond(e.target.dataset.command)};
document.addEventListener('keydown',e=>{if(open&&!document.querySelector('dialog[open]')&&e.key==='Escape')toggle()});
window.addEventListener('pageshow',sync);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(prefix))sync()});
sync();
if(document.documentElement.dataset.firstWelcome){
  delete document.documentElement.dataset.firstWelcome;
  const intro=byId('film1127');
  if(intro.open)intro.addEventListener('close',welcome,{once:true});
  else welcome();
}
})();
