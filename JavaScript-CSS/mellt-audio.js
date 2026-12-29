(()=>{
'use strict';
const file=location.pathname.split('/').pop()||'index.html', key='mellt.mix.1';
const read=k=>{try{return localStorage.getItem(k)}catch{}};
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let mix={music:24,fx:36,muted:false};
try{Object.assign(mix,JSON.parse(read(key)))}catch{}
const gain=k=>mix.muted?0:Math.min(100,Math.max(0,+mix[k]||0))/100;
const mk=n=>new Audio((n==='spark'||n==='menu_music'?'sound/AoS/':'sound/Site/')+n+'.mp3');
const portal=mk('portal'),ding=mk('award'),game=file==='AoS.html',ocean=file==='oceania.html',eye=file==='secret.html';
let theme,film,epoch,busy=false,pending=false;
const host=document.createElement('div'),root=host.attachShadow({mode:'open'});
document.body.append(host);
root.innerHTML=`<style>
*{box-sizing:border-box}button,dialog,aside{font:15px system-ui;color:#e3f7ea}
button{border:1px solid #518369;border-radius:20px;padding:9px 14px;background:#102e24;cursor:pointer}
button:hover{background:#24533b}#mix{position:fixed;bottom:12px;left:12px;z-index:24;box-shadow:0 3px 20px #0005}
dialog{background:linear-gradient(145deg,#13372a,#051510);border:1px solid #447d60;width:min(360px,92vw);border-radius:20px;padding:22px;box-shadow:0 12px 50px #0009}
dialog::backdrop{background:#0009}header,footer,label{display:flex;align-items:center;justify-content:space-between}
header{font:bold 26px Georgia}label{margin-top:20px}input{width:100%;margin:12px 0;accent-color:#98e9b9}output{color:#a7eabb}
footer{margin-top:14px;gap:6px}aside{pointer-events:none;position:fixed;z-index:20000;top:15px;left:50%;transform:translateX(-50%);border:1px solid #bba570;padding:12px 24px;border-radius:14px;background:#09251bf5;color:#ffdf98;width:max-content;max-width:92vw;text-align:center}aside b{display:block;color:white;font-size:18px}
@media(min-width:901px){#mix{bottom:76px}}@media(max-width:900px){#mix{padding:7px 12px;font-size:13px}}
</style><button id="mix">♫ Звук</button><dialog aria-label="Звук"><header>Звук<button id="close" aria-label="Закрыть">✕</button></header>
${[['music','Музыка'],['fx','Эффекты']].map(([id,t])=>'<label for="'+id+'">'+t+'<output></output></label><input id="'+id+'" type="range" min="0" max="100">').join('')}
<footer><button id="mute"></button><button id="test">✦ Проверить</button></footer></dialog><aside hidden></aside>`;
const q=s=>root.querySelector(s),box=q('dialog'),badge=q('aside');
const speaker=document.getElementById('siteAudio');
if(speaker){speaker.onclick=open;q('#mix').remove()}else if(game||ocean||eye)q('#mix').hidden=true;
function apply(){
 for(const k of ['music','fx']){const el=q('#'+k);el.value=mix[k];el.previousSibling.querySelector('output').textContent=el.value}
 q('#mute').textContent=mix.muted?'Включить всё':'Выключить всё';
 if(speaker){const silent=!gain('music')&&!gain('fx');speaker.classList.toggle('silent',silent);speaker.title=silent?'Звук выключен':'Настройки звука'}else q('#mix').textContent=mix.muted?'♫ Выкл':'♫ Звук';
 ding.volume=portal.volume=gain('fx');
 if(theme){theme.volume=gain('music');if(!theme.volume)theme.pause()}
 window.dispatchEvent(new Event('mellt-volume'));
}
function resume(){
 if(theme&&theme.paused&&gain('music')&&!film&&!document.hidden)theme.play().catch(()=>{});
 if(pending&&!film&&!document.hidden){pending=false;ring()}
}
function music(name){
 if(theme?.dataset.track===name){resume();return}
 theme?.pause();theme=name==='ocean'?document.getElementById('backgroundMusic'):mk(name);theme.loop=true;theme.dataset.track=name;
 if(name==='orbit'){
 theme.addEventListener('loadedmetadata',()=>{if(theme.dataset.track===name)theme.currentTime=(Number(read('mellt.orbit.time'))||0)%theme.duration},{once:true});
 }
 apply();resume()
}
function ring(){
 if(!gain('fx')||eye&&document.querySelector('#sound')?.getAttribute('aria-pressed')==='false')return;
 ding.currentTime=0;ding.play().catch(e=>{if(e.name==='NotAllowedError')pending=true})
}
const queue=[];
function announce(){
 if(busy||film||!queue.length||document.hidden)return;
 busy=true;badge.hidden=false;badge.textContent='✦ Достижение получено';
 const b=document.createElement('b');b.textContent=queue.shift();badge.append(b);ring();
 setTimeout(()=>{badge.hidden=true;busy=false;pending=false;announce()},2900)
}
function update(){save(key,JSON.stringify(mix));apply();resume()}
for(const k of ['music','fx'])q('#'+k).oninput=e=>{mix[k]=+e.target.value;mix.muted=false;update()};
q('#mute').onclick=()=>{mix.muted=!mix.muted;update()};
q('#test').onclick=ring;
function open(){box.showModal();resume()}
if(!speaker)q('#mix').onclick=open;q('#close').onclick=()=>box.close();
box.onkeydown=e=>e.stopPropagation();
box.onclick=e=>{if(e.target===box)box.close()};
function intro(start){
 film=true;epoch=start;theme?.pause();
 const btn=document.createElement('button');btn.id='listen1127';btn.textContent='♫ Включить звук';
 btn.style.cssText='position:absolute;left:15px;bottom:15px;border-radius:25px;border:1px solid #aeccaa66;color:ivory;background:#041612bb;padding:11px 15px;cursor:pointer';
 document.querySelector('#film1127').append(btn);
 function sync(){
 const pos=Math.max(0,(performance.now()-epoch)/1000);
 if(!film||pos>=4.8)return;
 portal.currentTime=pos;
 portal.play().then(()=>{btn.hidden=true}).catch(()=>{btn.hidden=false});
 }
 btn.onclick=()=>{mix.muted=false;if(!mix.fx)mix.fx=30;update();sync()};
 btn.hidden=true;if(gain('fx'))sync();else btn.hidden=false
}
window.MelltMix={gain,open,music,intro,finish(){film=false;portal.pause();document.getElementById('listen1127')?.remove();resume();announce()},award(name){queue.push(name);announce()}};
apply();
if(!ocean&&!eye){film=!!document.documentElement.classList.contains('first1127');music(game?'menu_music':'orbit')}
function interact(){if(!film)resume()}
addEventListener('click',interact,true);addEventListener('pointerdown',interact,true);addEventListener('keydown',interact,true);
function pause(){if(theme?.dataset.track==='orbit')save('mellt.orbit.time',theme.currentTime);theme?.pause()}
addEventListener('pagehide',pause);addEventListener('pageshow',resume);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else{resume();announce()}});
addEventListener('storage',e=>{if(e.key===key&&e.newValue){try{mix=JSON.parse(e.newValue);apply();resume()}catch{}}});
})();

