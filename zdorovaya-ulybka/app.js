const $=s=>document.querySelector(s), dialog=$('dialog'), body=$('#body'), hamburger=$('.hamburger');
function menu(on=false){
 hamburger.setAttribute('aria-expanded',String(on));
 $('#nav').classList.toggle('open',on);
}
function modal(content){
 menu();
 body.innerHTML=content;
 if(!dialog.open) dialog.showModal();
 dialog.scrollTop=0;
}
function book(choice=''){
 modal($('#booking').innerHTML);
 $('#choice').textContent=choice;
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu()});
document.addEventListener('click',e=>{
 const item=e.target.closest('[data-act]');
 if(e.target.closest('.hamburger'))return menu(!$('#nav').classList.contains('open'));
 menu();
 if(e.target===dialog && !e.target.closest('#body')){
   const r=dialog.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
 }
 if(!item)return;
 const [key,id]=item.dataset.act.split(':');
 if(key==='close')dialog.close();
 else if(key==='book')book(item.dataset.choice||'');
 else action(key,Number(id),item);
});

const tooth='M24 9C10 1 4 14 9 23c3 6 3 19 8 19 4 0 2-14 7-14s3 14 7 14c5 0 5-13 8-19C44 14 38 1 24 9Zm-6-2q3 4 10 5';
const list=[
 ['Терапия','Лечение кариеса и восстановление формы зубов. На приёме можно обсудить состояние зуба и варианты реставрации.',tooth],
 ['Ортопедия','Восстановление повреждённых или отсутствующих зубов. На консультации врач расскажет о подходящих вариантах протезирования.','M6 22Q1 2 17 6l7 2 7-2q16-4 11 16ZM11 21v7q0 3 3 3h20q3 0 3-3v-7M15 31l2 11h14l2-11M12 16q0-5 5-5'],
 ['Ортодонтия','Консультация по вопросам прикуса и положения зубов. Обсудите с ортодонтом, какого результата вы бы хотели добиться.','M3 31Q0 8 7 9h6q3 0 3 6 0-9 5-9h6q5 0 5 9 0-6 3-6h6q7-1 4 22l-13 4-2 4H18l-2-4ZM16 15v20m16-20v20M1 22l6 1m5 1 9 1m6 0 9-1m5-1 6-1M7 20h5v7H7zm14 1h6v8h-6zm15-1h5v7h-5z'],
 ['Гигиена','Профессиональная чистка зубов. Спросите у врача, как подобрать щётку и средства для ежедневного ухода.','M22 14C8 5 3 17 8 26c2 4 3 17 7 17s3-13 7-13 3 13 7 13c4 0 5-13 7-17M35 2q1 11 11 12-10 1-11 12-1-11-11-12Q34 13 35 2ZM7 3v8M3 7h8'],
 ['Диагностика','Первичный осмотр и обсуждение вашего запроса. Врач объяснит, какие обследования могут понадобиться для планирования лечения.'],
 ['Хирургия','Консультация стоматолога-хирурга. Обсудите с врачом предстоящую процедуру, её этапы и восстановление.'],
 ['Профилактический осмотр','Плановое посещение стоматолога, чтобы проверить состояние зубов и дёсен и задать вопросы о ежедневном уходе.'],
 ['Лечение травм','Для записи после травмы зуба позвоните в клинику и уточните время срочного приёма.']
];
const di=$('.top-book svg').outerHTML;
const options=[
 ['Проверить зубы',[['Плановый осмотр',6],['Первая консультация',4],['Профессиональная чистка',3]]],
 ['Восстановить зубы',[['Обсудить пломбу',0],['Узнать о протезировании',1],['Записаться после травмы',7]]],
 ['Исправить прикус',[['Обсудить положение зубов',2],['Уточнить варианты коррекции прикуса',2]]],
 ['Другое',[['Консультация хирурга',5],['Пока не знаю, с чего начать',4]]]
];
const steps=$('#steps');
const choose=(s,key,i)=>`<button data-act="${key}:${i}">${s}</button>`;
const call=i=>`<button class="cta" data-act="book" data-choice="${list[i][0]}">Записаться на приём ${di}</button>`;
function start(){
 steps.innerHTML='<h2>Что вы хотите <em>обсудить с врачом?</em></h2><p>Ответьте на два вопроса, чтобы найти нужный раздел.</p><div class="answers">'+options.map(([label],i)=>choose(label,'stage',i)).join('')+'</div>';
}
start();
const photos=[$('.team-photo img'),...document.querySelectorAll('.headshot img, .gallery-img img')];
let current=0;
function showTeam(index){
 current=(index+photos.length)%photos.length;
 const photo=photos[current];
 if(!dialog.open)modal('<img class="large" id="photo"><div class="caption" aria-live="polite"><strong id="modal-title"></strong><small id="role"></small></div>'+$('#gallery-tools').innerHTML);
 $('#photo').src=photo.src;
 $('#photo').alt=photo.alt;
 $('#modal-title').textContent=photo.alt;
 $('#role').textContent=photo.parentElement.dataset.role||'';
 $('#counter').textContent=String(current+1).padStart(2,'0')+' / '+String(photos.length).padStart(2,'0');
}
let touch;
dialog.addEventListener('touchstart',e=>{
 touch=dialog.open&&e.target.id==='photo'&&e.touches.length===1?e.touches[0]:null;
},{passive:true});
dialog.addEventListener('touchend',e=>{
 if(!touch||!dialog.open||!$('#photo'))return;
 const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)showTeam(current+(dx<0?1:-1));
 touch=null;
},{passive:true});
dialog.addEventListener('keydown',e=>{
 if(!dialog.open||!$('#photo'))return;
 if(e.key==='ArrowRight')showTeam(current+1);
 if(e.key==='ArrowLeft')showTeam(current-1);
});
function action(key,i){
 switch(key){
  case 'all':
   modal('<h2 id="modal-title">Все направления</h2>'+list.map(([name],j)=>`<button class="item" data-act="detail:${j}">${name}${di}</button>`).join(''));break;
  case 'detail':
   modal(`<h2 id="modal-title">${list[i][0]}</h2><p>${list[i][1]}</p>${call(i)}<br><button data-act="all" class="link">Все направления</button>`);break;
  case 'quiz':
   start();$('#guide').scrollIntoView({block:'center'});break;
  case 'stage':
   steps.innerHTML='<h2>Уточните <em>цель визита</em></h2><div class="answers">'+options[i][1].map(([label,j])=>choose(label,'answer',j)).join('')+'</div><button class="link stepback" data-act="restart">Назад</button>';break;
  case 'answer':
   steps.innerHTML=`<h2>Ваш раздел — <em>${list[i][0].toLowerCase()}</em></h2><p>${list[i][1]}</p><div class="actions">${call(i)}<button class="link" data-act="restart">Начать заново</button></div>`;break;
  case 'restart':start();break;
  case 'next':showTeam(current+1);break;
  case 'back':showTeam(current-1);break;
  case 'zoom':showTeam(i);break;
 }
}

const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches;
function applyMotion(){
 root.classList.toggle('still',paused);
 document.querySelectorAll('.motion').forEach(button=>{
  button.title=paused?'Включить анимацию':'Приостановить анимацию';
  button.setAttribute('aria-label',button.title);
 });
 document.dispatchEvent(new Event('motionmode'));
}
document.querySelectorAll('.motion').forEach(button=>button.onclick=()=>{paused=!paused;applyMotion()});
reduced.addEventListener('change',()=>{paused=reduced.matches;applyMotion()});
applyMotion();
function observe(el,fn,margin='0px'){
 if(!('IntersectionObserver' in window)){fn(true);return}
 const io=new IntersectionObserver(entries=>fn(entries[0].isIntersecting),{rootMargin:margin});
 io.observe(el);
}
document.querySelectorAll('.block,.band').forEach(el=>{
 el.classList.add('reveal');
 observe(el,visible=>{if(visible)el.classList.add('entered')},'0px 0px 10px');
});

document.addEventListener('motionmode',()=>root.classList.add('resumed'));

(()=>{
 const petals=document.querySelectorAll('.bud'), picks=document.querySelectorAll('[data-pick]'), info=$('.flower-info');
 function setFlower(index){
  petals.forEach((g,i)=>g.classList.toggle('selected',i===index));
  picks.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  const [name,description]=list[index];
  info.innerHTML=`<article><h3>${name}</h3><p>${description}</p>${call(index)}</article>`;
 }
 petals.forEach((g,i)=>{
  g.querySelector('.hit').addEventListener('click',()=>setFlower(i));
  picks[i].onclick=()=>setFlower(i);
  for(const el of [picks[i],g]){
   el.onpointerenter=()=>g.classList.add('hover');
   el.onpointerleave=()=>g.classList.remove('hover');
  }
 });
 setFlower(0);
 let af=0;
 function scrollSeal(){
  af=0;
  if(scrollY<innerHeight*1.6&&!paused)$('.visual a').style.transform='rotate('+(-18+scrollY*.27)+'deg)';
 }
 addEventListener('scroll',()=>{if(!af)af=requestAnimationFrame(scrollSeal)},{passive:true});
 observe($('.blossom'),on=>{if(on)$('#services').classList.add('open-flower')},'0px 0px -5%');
 observe($('.visits'),on=>{if(on)$('.visits').classList.add('go')});
})();