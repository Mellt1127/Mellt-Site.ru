(()=>{
 const formUrl='https://docs.google.com/forms/d/e/1FAIpQLScjl6DFu2d8ckREYWt6mjXA8FSDRacE3TPe7sY_33O6mcvwqA/';
 const dialog=document.createElement('dialog');
 dialog.id='melltNote';
 dialog.setAttribute('aria-labelledby','noteTitle');
 dialog.innerHTML=`<style>
 #melltNote{width:min(440px,92vw);box-sizing:border-box;max-height:90dvh;padding:clamp(18px,4vw,28px);background:radial-gradient(ellipse at 92% 0,#183a29,transparent 58%),#091910;color:#e3f3e7;border:1px solid #41674e;border-radius:20px;box-shadow:0 20px 70px #0009;font:15px/1.45 system-ui}
 #melltNote::backdrop{background:#010a06bc;backdrop-filter:blur(5px)}
 #melltNote form{display:grid;gap:14px;margin:0}
 #noteTitle{font:bold 24px/1.2 Georgia;margin:0;color:#c3efbc;padding-right:24px}
 #melltNote textarea{box-sizing:border-box;width:100%;min-height:130px;resize:vertical;max-height:42vh;padding:13px;border-radius:12px;background:#05100a;color:#effff4;font:16px/1.45 system-ui;border:1px solid #355a44}
 #melltNote textarea:focus{outline:2px solid #92cfa0}
 #melltNote small{color:#abc6b4;font:13px/1.5 system-ui}
 #melltNote button,#melltNote a{cursor:pointer;color:#a8dcaa;background:none;border:0;padding:7px;font:14px system-ui}
 #melltNote button[type=submit]{background:#ade0b0;color:#071b11;padding:12px 18px;font-weight:bold;border-radius:10px}
 #melltNote button:disabled{opacity:.55}
 #melltNote footer{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap}
 #melltNote .dismiss{position:absolute;right:13px;top:10px;font-size:23px}
 #melltNote output{color:#ffdc95;font-size:14px}
 #melltNote output:empty{display:none}
 </style><form>
 <button class="dismiss" type="button" aria-label="Закрыть">×</button>
 <h2 id="noteTitle"></h2>
 <textarea required maxlength="2000" aria-label="Сообщение автору" placeholder="Напиши, что хочется изменить или добавить…" autofocus></textarea>
 <small>Автор получит тему и этот текст через Google Формы. Сайт не добавляет ник, почту и историю чата.</small>
 <output aria-live="polite"></output>
 <footer><a href="${formUrl}viewform" target="_blank" rel="noopener noreferrer">Открыть в Google ↗</a><button type="submit">Отправить автору</button></footer></form>`;
 document.body.append(dialog);
 const q=s=>dialog.querySelector(s),field=q('textarea'),status=q('output'),send=q('[type=submit]');
 let topic='',busy=false;
 const drafts=new Map();
 function reset(){send.disabled=busy||!field.value.trim();status.textContent=''}
 field.oninput=reset;
 q('.dismiss').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 dialog.onclose=()=>{if(!send.disabled||busy)drafts.set(topic,field.value);else drafts.delete(topic)};
 window.openMelltNote=(title,text='')=>{
   if(!busy){
     topic=title;
     q('h2').textContent=title;
     field.value=text||drafts.get(topic)||'';
     reset();
   }
   dialog.showModal();
 };
 q('form').onsubmit=async e=>{
   e.preventDefault();
   if(busy||!field.value.trim())return;
   field.readOnly=busy=send.disabled=true;
   status.textContent='Отправляю…';
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
   try{
     await fetch(formUrl+'formResponse',{method:'POST',mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal,
       body:new URLSearchParams({'entry.1304603200':'['+topic+'] '+field.value.trim()})});
     status.textContent='Запрос отправлен. Подтверждение записи от Google недоступно.';
     drafts.delete(topic);
   }catch{
     status.textContent='Не удалось подтвердить отправку. Скопируй текст или попробуй ещё раз.';
     send.disabled=false;
   }finally{clearTimeout(timer);field.readOnly=busy=false}
 };
})();
