(() => {
  const room = $('#melltRoom'), author = $('#authorSpace');
  const field = room.querySelector('.evidence'), grid = room.querySelector('.scraps');
  const thread = room.querySelector('.threads'), dialog = $('#thoughtLetter');
  const notes = [
    ['Что значит 1127?', 'Мне опять снилось это число. Проснулся и первым делом записал его, чтоб не забыть.\n\nСейчас посмотрел на доску. Я его уже несколько раз записал.\n\nПо-моему, Зелёный Глаз тоже знает эти цифры. Вот бы узнать откуда.', 'eye',
      '<path d="M23 14L30 7L28 31M37 14L44 6L42 31M51 12C52 2 69 5 61 16L49 30H63M69 7H83L70 32M67 18H79M14 37L89 34M18 40L68 38"/>'],
    ['Кто такой Зелёный Глаз?', 'Я с ним ни разу не разговаривал. А почему-то уверен, что он прекрасно понимает, когда я к нему обращаюсь.\n\nМожет, он просто Наблюдатель? Тогда за каким чёртом он всё время смотрит именно на меня?\n\nИнтересно, ему отсюда видно, что я пишу?', 'eye',
      '<path d="M6 22Q51 -13 94 21Q52 55 6 22ZM11 18Q51 -9 89 18"/><circle cx="50" cy="21" r="14"/><path fill="currentColor" d="M50 10Q44 21 50 32Q55 21 50 10"/><path d="M23 32Q48 48 77 32M36 3l-2 -2m31 3 3 -3"/>'],
    ['Кто такой Зелёный Ангел?', 'Похоже, книги на планете ангелов писал он. Думал, найду последнюю и хоть что-нибудь пойму.\n\nВ одной он пишет, как улетали ангелы. В другой про какую-то Милли. А потом спрашивает, до какой зарубки на двери я достаю. Он вообще в своём уме?\n\nХотя я ещё раз перечитал про Милли. Может, у него просто случилось что-то ужасное.', 'angel',
      '<path d="M47 22Q29 19 10 5Q12 17 26 21L15 19Q20 27 33 28L24 28Q33 35 44 31M53 22Q70 19 91 4Q89 16 75 21L85 19Q78 28 67 28L76 29Q68 35 56 31M46 24L41 40L50 35L58 40L54 24M35 21L18 13M65 21L81 12"/><ellipse cx="50" cy="5" rx="10" ry="3"/><circle cx="50" cy="16" r="5"/>'],
    ['Милли. Кто она?', '«Вспомнишь ли ты её…»\n\nПочему он решил, что я вообще знаю Милли? Я даже лица её представить не могу.\n\nХотел написать, что он меня с кем-то перепутал. Потом попробовал вспомнить хоть одно лицо из детства.\n\nНи одного.', 'angel',
      '<path d="M26 37Q27 31 39 29Q42 26 40 23L32 25Q36 21 34 15Q34 3 46 3Q60 3 58 16Q57 21 62 25L52 23Q51 27 55 29Q65 31 68 37Q48 42 26 37Z" fill="currentColor" opacity=".27"/><path d="M26 37Q27 31 39 29Q42 26 40 23L32 25Q36 21 34 15Q34 3 46 3Q60 3 58 16Q57 21 62 25L52 23Q51 27 55 29Q65 31 68 37M66 9C67 -1 82 4 75 11Q70 14 71 18M71 23v1"/>'],
    ['Вселенная была фиолетовой?', 'На планете ангелов я нашёл старые записи. Там про нашу Вселенную написано, что она фиолетовая.\n\nВышел, посмотрел ещё раз. Зелёная.\n\nЕсли она и правда поменяла цвет, как я мог такое пропустить?', 'world',
      '<g transform="rotate(-14 50 22)"><circle cx="50" cy="22" r="16"/><circle cx="50" cy="22" r="13" fill="currentColor" opacity=".68"/><path d="M34 19C-20 21 15 35 70 28C103 24 96 20 66 19M34 16C-6 14 0 34 75 26M38 12Q56 -5 68 18M17 7v8m-4 -4h8M78 32v7m-3 -3h6"/></g>'],
    ['Почему только три мира?', 'Планета ангелов. Та, где сплошная вода и острова. И вот это место.\n\nТам я всё время что-то ищу, куда-то лезу. Такое чувство, будто меня испытывают. А здесь мне уютно. Можно сесть и спокойно всё записать.\n\nА если всё это кто-то придумал? Вдруг я в какой-то симуляции? Тогда что я вообще должен сделать?', 'world',
      '<circle cx="19" cy="16" r="10"/><path d="M11 13l7 3 2 7 5 -10M39 28q8 -5 14 0t13 0M38 32q8 -4 14 0t13 0M74 14l9 -9 9 10M77 12v10h12V12M82 21v-5h3v5"/><circle cx="52" cy="27" r="14"/><circle cx="83" cy="14" r="13"/><path stroke-dasharray="2 4" d="M28 10Q53 -1 71 9M24 25L38 32M66 30L76 24"/>'],
    ['Куда все делись?', 'Я побывал на обеих планетах и пока ни с кем не поговорил.\n\nХотя нет. С жуками разговаривал. Не знаю, считаются ли они, если отвечал за них тоже я.\n\nТам же целые города остались. Где все?', 'world',
      '<path d="M8 36L92 34M21 35V6H42V35M26 34V23C26 12 37 12 37 23V35M18 5H45V9H18ZM58 34L64 17L74 20L68 35M61 17L62 13L78 18L76 21ZM8 32L18 28M74 32L89 27"/>'],
    ['Откуда я знаю дорогу домой?', 'Я знаю, где свернуть. Могу даже нарисовать тебе этот поворот.\n\nТолько вот если ты спросишь, откуда до него идти, я понятия не имею.\n\nИ ещё. С чего я вообще взял, что в конце этой дороги мой дом?', 'world',
      '<path d="M21 21L46 3L69 21M26 18V36H65V18M40 36V23H50V36M55 20h6v7h-6zM7 39Q32 33 51 37T94 36M77 36V10M71 20L77 8L84 21M68 29L77 15L86 29"/>']
  ];
  // Каждая нить работает в обе стороны.
  const pairs = [[0,1],[2,3],[4,5],[5,6],[6,7]];
  const nearby = i => pairs.flatMap(([a,b]) => a===i ? [b] : b===i ? [a] : []);
  const sketch = ink => '<svg viewBox="0 0 100 44" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ink+'</svg>';
  const chalk = document.createElement('div');
  chalk.className = 'chalk';
  chalk.setAttribute('aria-hidden','true');
  chalk.innerHTML = '<span>1127</span><span>опять 1127</span><span>1127</span><span>1127</span><span>1127?</span>'+
    [1,1,1].map(i=>sketch(notes[i][3])).join('');
  const flame = document.createElement('div');
  flame.className = 'wick';
  field.prepend(chalk,flame);
  const desk=document.createElement('div');
  desk.className='roomDesk';
  field.append(desk);
  const shelf=document.createElement('div');
  shelf.className='roomShelf';
  field.append(shelf);
  const thought=document.createElement('div');
  thought.className='roomThought';
  thought.hidden=true;
  thought.innerHTML='<span role="status" aria-live="polite"></span><button type="button" aria-label="Скрыть мысль">×</button>';
  field.append(thought);
  let currentItem;
  function dismiss(){
    thought.hidden=true;
    currentItem?.removeAttribute('aria-pressed');
    currentItem=null;
  }
  thought.querySelector('button').onclick=()=>{
    currentItem?.focus({preventScroll:true});
    dismiss();
  };
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && currentItem) dismiss();
  });
  document.addEventListener('click',e=>{
    if(!e.target.closest('.inspect:not(.candle),.roomThought,#windowZoom,.chalk')) dismiss();
  });
  function inspect(parent,name,title,body){
    const item=document.createElement('button');
    item.type='button';
    item.className='inspect '+name;
    item.setAttribute('aria-label',title);
    item.onclick=()=>{
      if(currentItem===item) return dismiss();
      dismiss();
      currentItem=item;
      item.setAttribute('aria-pressed','true');
      const box=field.getBoundingClientRect();
      const high=item.getBoundingClientRect().top>box.top+box.height*.52;
      thought.classList.toggle('above',high);
      thought.hidden=false;
      thought.querySelector('span').textContent=body;
    };
    parent.append(item);
  }
  inspect(desk,'hat','Шапка Меллта','Погоди. Если шапка здесь, в чём тогда Меллт ходит? У него их несколько? И откуда вообще взялась первая?');
  inspect(desk,'diary','Дневник','Похоже, Меллт хочет начать дневник, но что-то его останавливает. Может, дело в тех дневниках, которые он нашёл в «Приключениях Искры»?');
  inspect(desk,'books','Зелёная книга','Звезда на обложке… Точно такая же, как на шапке. Совпадение?');
  inspect(desk,'violetBook','Фиолетовая книга','Фиолетовая внизу, зелёная сверху. А если читать их в том порядке, в каком менялся цвет Вселенной?');
  inspect(desk,'quill','Зелёное перо','Погоди… Я где-то уже видел это перо. В какой из книг?');
  inspect(desk,'chart','Карта','Я бы первым делом отметил, где мы сейчас. А ты видишь здесь хоть один знакомый остров?');
  inspect(desk,'compass','Компас','Меллт не помнит, как сюда попал, зато всегда знает дорогу домой.\n\nТогда зачем ему компас?');
  const candle=document.createElement('button');
  candle.className='inspect candle';
  function light(on){
    field.classList.toggle('darkDesk',!on);
    candle.title=on?'Погасить свечу':'Зажечь свечу';
    candle.setAttribute('aria-label',candle.title);
  }
  candle.onclick=()=>light(field.classList.contains('darkDesk'));
  desk.append(candle);
  light(true);
  inspect(field,'moon','За окном','Сколько ни смотрю, всё зелёное. А в книге ведь было написано «фиолетовая»…');
  inspect(shelf,'history','История Вселенной','На зелёном корешке звезда. А внутри про фиолетовую Вселенную. Может, поэтому Меллт и поставил эту книгу так, чтобы её было видно от окна?');
  inspect(shelf,'legends','Легенды о Зелёном Ангеле','На корешке месяц. А я-то думал, легенды о Зелёном Ангеле надо искать в зелёной книге.');
  inspect(shelf,'lotus','Изумрудный лотос','Тот самый лотос из «Океании». На острове для алтаря нужны три таких цветка. А этот Меллт, похоже, решил оставить себе.');
  inspect(shelf,'flies','Светлячки','Светлячки с планеты ангелов. Интересно, Меллт и здесь с ними разговаривает? Хотя… я бы тоже разговаривал.');
  inspect(shelf,'fork','Камертон','Камертон из «Приключений Искры». Как думаешь, если ударить по нему здесь, колокол там отзовётся?');
  inspect(shelf,'sphere','Модель Вселенной','Попробуй мысленно повернуть кольца. Получится тот же рисунок, что на доске?');
  inspect(shelf,'crystal','Зелёный кристалл','Кристалл из «Приключений Искры». Даже при погасшей свече он зелёный. Интересно, он сам светится или это свет из окна?');
  inspect(shelf,'flowers','Лунный цветок','Лунный цветок с планеты ангелов. Меллт поставил его под стекло. А как сюда попадает лунный свет с другого конца комнаты?');
  inspect(field,'tally','Опять','Пять чёрточек, потом ещё две. Он считает, сколько раз появлялся Глаз? Или сколько раз ему снилось одно и то же?');
  inspect(field,'galaxy','Рисунок мелом','Стрелка ведёт к окну. Кажется, Меллт пытался срисовать всю Вселенную. А где на рисунке мы?');
  inspect(field,'drawing','Глаз на доске','Один Глаз, второй, третий… А рядом каждый раз 1127.\n\nПохоже, Меллт на этом зациклился. Или это всё, что он помнит?');
  $('#windowZoom').onclick=()=>field.querySelector('.moon').click();
  chalk.onclick=e=>{
    const target=e.target.closest('svg')?'drawing':'number';
    if(target==='drawing') field.querySelector('.drawing').click();
    else read(0);
  };
  $('#shelfZoom').onclick=()=>{
    const opened=field.classList.toggle('shelfView');
    $('#shelfZoom').textContent=opened?'К доске':'Осмотреть полки';
    connect();
  };
  $('#boardZoom').onclick=()=>{
    const close=field.classList.toggle('closeView');
    $('#boardZoom').textContent=close?'Вся комната':'Приблизить доску';
    connect();
  };
  const ids = ['number','eye','angel','milli','purple','worlds','empty','home'];
  window.trackMelltNote?.('melltNotes',ids);
  function read(i) {
    dismiss();
    const [title, body, , art] = notes[i];
    $('#paperTitle').textContent = title;
    dialog.querySelector('p').textContent = body;
    dialog.querySelector('.sketch').className='sketch';
    dialog.querySelector('.sketch').innerHTML = sketch(art);
    dialog.querySelector('.paperLinks').replaceChildren(...nearby(i).map(j => {
      const button = document.createElement('button');
      button.textContent = '↝ '+notes[j][0];
      button.onclick = () => read(j);
      return button;
    }));
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    window.trackMelltNote?.('melltNotes',ids,ids[i],dialog.querySelector('p'));
    dialog.querySelector('.paperClose').focus({preventScroll:true});
  }
  dialog.querySelector('.paperClose').onclick = () => dialog.close();
  dialog.onclick = e => { if(e.target === dialog) dialog.close(); };
  const pins = notes.map(([title,,kind,art],i) => {
    const note = document.createElement('button');
    note.className = 'scrap '+kind;
    note.setAttribute('aria-haspopup','dialog');
    note.innerHTML = '<i></i>'+sketch(art)+'<span>'+title+'</span>';
    note.onclick = () => read(i);
    grid.append(note);
    return note.firstChild;
  });
  function connect() {
    if(room.hidden) return;
    const rect = thread.getBoundingClientRect();
    const points = pins.map(pin => {
      const p = pin.getBoundingClientRect();
      return [p.x+p.width/2-rect.x,p.y+p.height/2-rect.y];
    });
    let paths = '';
    pairs.forEach(([i,j]) => {
      const [x,y]=points[i], [u,v]=points[j];
      paths += '<path d="M'+x+' '+y+' Q'+((x+u)/2+5)+' '+((y+v)/2+12)+' '+u+' '+v+'"/>';
    });
    thread.innerHTML=paths;
  }
  new ResizeObserver(connect).observe(field);
  let centered = false;
  function switchSpace(map) {
    room.hidden = map;
    author.hidden = !map;
    $('#toMellt').setAttribute('aria-pressed',String(!map));
    $('#toAuthor').setAttribute('aria-pressed',String(map));
    if(map && !centered) {
      centerMap();
      updateMap();
      centered = true;
    }
  }
  $('#toMellt').onclick = () => switchSpace(false);
  $('#toAuthor').onclick = () => switchSpace(true);
  switchSpace(location.hash!=='#mellt');
  window.melltWaitFor?.(thoughtsReady);
})();
