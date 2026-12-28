(()=>{
'use strict';
const melltKnowledge = {
  "привет":"Привет! Рад тебя видеть на моем сайте.",
  "как дела":"У меня все отлично, особенно когда ты тут. Чем могу помочь?",
  "как дела?":"У меня все отлично, особенно когда ты тут. Чем могу помочь?",
  "что делаешь":"Я пишу код, чтобы тебе было интереснее тут находиться!",
  "что делаешь?":"Я пишу код, чтобы тебе было интереснее тут находиться!",
  "кто ты такой?":"Я - Меллт, создатель этого мира, хранитель лора и твой помощник. Моя история находится на странице (Wiki) - отдел: 'Меллт и его сюжет'.",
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
const seen=new Set();
const prompts={
  site:'Уже успел тут осмотреться? Ну как тебе мой сайт?',
  spark:'О, ты заглянул в «Приключения Искры»! Как тебе игра?',
  ocean:'Вижу, ты заглянул в «Океанию». Ну как тебе там?',
  eye:'Подожди… Где ты был? Только не говори, что у Зелёного Глаза. Он тебе что-нибудь сказал?'
};
const names={spark:'Искра',ocean:'Океания',site:'Сайт'};
let open=false, topic='', askedNumber=false;
function message(text,user=false){
  const p=document.createElement('p');
  p.className=user?'user-message':'mellt-message';
  p.textContent=text;
  box.append(p);
  box.scrollTop=box.scrollHeight;
  return p;
}
function sync(){
  const pending=Object.keys(prompts).filter(id=>!seen.has(id)&&read(prefix+id)==='new');
  const count=open?0:pending.length;
  badge.hidden=!count;
  badge.textContent=count||'';
  launcher.setAttribute('aria-label',count?'Ассистент Меллт. Непрочитанных сообщений: '+count:'Ассистент Меллт');
  if(!open || !pending.length)return;
  box.querySelector('.chat-greeting')?.remove();
  for(const id of pending){
    topic=id;
    seen.add(id);
    try{localStorage.setItem(prefix+id,'read')}catch{}
    const p=message(prompts[id]);
    if(id==='eye')continue;
    const row=document.createElement('div');
    row.className='mellt-feedback';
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
function toggle(){
  open=!open;
  panel.style.display=open?'flex':'none';
  launcher.setAttribute('aria-expanded',String(open));
  sync();
  if(!open)launcher.focus({preventScroll:true});
  else if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
}
const clean=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]+/g,' ').trim();
const answers=new Map(Object.entries(melltKnowledge).map(([k,v])=>[clean(k),v]));
function reply(t){
  const eye=read(prefix+'eye')||read('mellt.profile.v1.eye');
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
    if(/выгнал|прогнал|хватит/.test(t))return 'Он и тебе крикнул «Хватит»? Лучше пока туда не возвращаться.';
    if(/ничего|молчал|^нет$/.test(t))return 'Просто смотрел? Вот это меня и пугает.';
    if(/шеп|сказал|^да$/.test(t))return 'Что именно он прошептал? Попробуй вспомнить хоть одно слово.';
  }
  if(answers.has(t))return answers.get(t);
  if(/^привет|^здравств|^хай/.test(t))return answers.get('привет');
  if(/кто ты/.test(t))return answers.get('кто ты такой');
  if(/хуйня|херня|говно|отстой/.test(t))return 'Ой… Я не совсем понял. Что именно тебе не зашло?';
  if(/не (очень |особо |сильно )?(понрав|нрав|заш|очень|мое)|скучн|плох|ужас|^нет$/.test(t))
    return 'Эх, жаль. А что бы ты поменял в первую очередь?';
  if(/понрав|нравит|зашл|зашел|класс|крут|имба|супер|кайф|отличн|здорово|^да$/.test(t))
    return 'Я очень рад! '+({spark:'А ты уже видел парящие острова?',ocean:'А какое место на Энитусе тебе запомнилось?',site:'Где тебе больше всего понравилось?'}[topic]||'Спасибо, что рассказал!');
  if(/норм|так себе|сойдет/.test(t))return 'А чего тебе не хватило?';
  if(topic==='spark')return 'На Забытой Искре остались колонны ангелов. Всё думаю, куда они сами делись…';
  if(topic==='ocean')return 'На Энитусе есть камень с изображением Ока. Вот бы узнать, кто его высек.';
  return 'Я пока не понял. Спроси меня про игры, сайт или Зелёный Глаз.';
}
function respond(text,id){
  if(id){topic=id;askedNumber=false}
  message(id?names[id]+' · '+text:text,true);
  message(reply(clean(text)));
}
function send(){
  const text=input.value.trim();
  if(!text)return;
  input.value='';
  respond(text);
}
launcher.onclick=toggle;
panel.querySelector('.close-chat').onclick=toggle;
byId('send-button').onclick=send;
input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)send()};
byId('popular-commands').onclick=e=>{if(e.target.dataset.command)respond(e.target.dataset.command)};
document.addEventListener('keydown',e=>{if(open&&e.key==='Escape')toggle()});
window.addEventListener('pageshow',sync);
window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(prefix))sync()});
sync();
})();
