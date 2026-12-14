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

const services=[
 ['Лечение зубов','Терапия, лечение кариеса и каналов, восстановление зубов пломбами.',[['Фотополимерная пломба','от 5 300 ₽'],['Лечение каналов','от 6 500 ₽'],['Временная пломба','650 ₽']]],
 ['Имплантация','Восстановление утраченных зубов. Врач обсудит с вами этапы установки импланта и последующего протезирования.',[['Установка импланта','от 36 000 ₽'],['Формирователь десны','от 6 000 ₽']]],
 ['Ортодонтия','Исправление прикуса с помощью брекетов и ортодонтических пластинок.',[['Консультация ортодонта','2 000 ₽'],['Ортодонтическая пластинка','от 18 000 ₽'],['Брекеты','от 85 000 ₽']]],
 ['Детская стоматология','Принимаем детей с трёх лет. Проводим осмотры, чистку, лечим молочные и постоянные зубы.',[['Удаление молочного зуба','от 2 300 ₽']]],
 ['Протезирование','Стоматолог-ортопед подберёт вариант восстановления зубов с помощью коронок или протезов.',[['Консультация ортопеда','1 500 ₽'],['Металлокерамическая коронка','от 13 500 ₽'],['Съёмный протез','от 23 500 ₽']]],
 ['Хирургия','Консультация хирурга и удаление зубов.',[['Простое удаление зуба','от 2 900 ₽'],['Сложное удаление зуба','от 4 000 ₽']]],
 ['Гигиена и профилактика','Профессиональная чистка зубов и подбор средств для домашнего ухода.',[['Ультразвуковая чистка обеих челюстей','5 000 ₽']]],
 ['Отбеливание','Консультация и профессиональное отбеливание зубов в клинике.',[['Отбеливание ZOOM 4','35 000 ₽']]]
];
const people=[
 ['Абсеттарова Алие Ибрагимовна','Стоматолог'],
 ['Денисов Михаил Николаевич','Стоматолог'],
 ['Воробьева Алена Алексеевна','Стоматолог-гигиенист, эндодонтист'],
 ['Новосельский Евгений Александрович','Хирург, имплантолог'],
 ['Новосельская Мария Викторовна','Ортодонт'],
 ['Скандер Рустем Исмаилович','Стоматолог'],
 ['Бабамуратова Зарема Рустемовна','Стоматолог'],
 ['Гафуров Мамед Асанович','Стоматолог'],
 ['Цикуришвили Вахтанг Давидович','Стоматолог-ортопед'],
 ['Рахматова Хадидже Рамазоновна','Стоматолог'],
 ['Шавкунов Дмитрий Павлович','Стоматолог'],
 ['Аджиева Севиля Бахтияровна','Детский стоматолог']
];
const icon=$('.team-tile svg').outerHTML;
const prices=i=>services[i][2].map(([label,price])=>`<div class="price"><span>${label}</span><b>${price}</b></div>`).join('');
const booking=(choice,c="cta")=>`<button class="${c}" data-act="book" data-choice="${choice}">Записаться на приём ${icon}</button>`;
$('#services-list').innerHTML=services.slice(0,4).map(([name],i)=>`<button class="card" data-act="service:${i}"><span>${name}</span><span class="art"></span><span class="round">${icon}</span></button>`).join('');
$('#price-list').innerHTML=services.map(([name],i)=>`<details><summary>${name}</summary>${prices(i)}${booking(name,'link')}</details>`).join('');
const rail=$('#team');
rail.innerHTML=[0,3,4,11,2,1,5,6,7,8,9,10].map(i=>`<button class="person" data-act="doctor:${i}"><span class="photo"><img src="doctor${i}.webp" loading="lazy" alt=""></span><b>${people[i][0].replace(' ','<br>')}</b><small>${people[i][1]}</small></button>`).join('');
function results(term='',all=false){
 const normalize=t=>t.toLowerCase().replaceAll('ё','е').trim();
 const matches=s=>normalize(term).split(/\s+/).every(word=>normalize(s).includes(word));
 const list=services.map(([n,d,p],i)=>matches(n+' '+d+' '+p.flat().join(' '))?`<button class="result" data-act="service:${i}">${n}</button>`:'');
 if(!all)people.forEach(([n,d],i)=>{if(matches(n+' '+d))list.push(`<button class="result" data-act="doctor:${i}"><img alt="" src="doctor${i}.webp"><span>${n}<small>${d}</small></span></button>`)});
 $('#results').innerHTML=list.join('')||'<p>Совпадений нет. Попробуйте другое название услуги или фамилию врача.</p><button class="link" data-act="all">Все услуги</button>';
}
function action(key,i){
 if(key==='next'||key==='prev'){
   const end=rail.scrollWidth-rail.clientWidth,step=rail.children[1].offsetLeft-rail.children[0].offsetLeft;
   rail.scrollTo({left:key==='next'?(rail.scrollLeft>=end-2?0:rail.scrollLeft+step):(rail.scrollLeft<2?end:rail.scrollLeft-step)});
 }else if(key==='search'||key==='all'){
  modal(`<h2 id="modal-title">${key==='all'?'Все услуги':'Поиск по сайту'}</h2>${key==='all'?'':'<input type="search" aria-label="Услуга или врач" placeholder="Услуга или фамилия врача">'}<div id="results"></div>`);
  results('',key==='all');
  if(key==='search'){const field=$('input');field.focus();field.oninput=()=>results(field.value)}
 }else if(key==='doctor'){
   const [name,role]=people[i];
   modal(`<img alt="" class="portrait" src="doctor${i}.webp"><h2 id="modal-title">${name}</h2><p>${role}</p>${booking(name)}`);
 }else if(key==='service'){
   const [name,desc]=services[i];
   modal(`<h2 id="modal-title">${name}</h2><p>${desc}</p>${prices(i)}${booking(name)}<br><button class="link" data-act="all">Все услуги</button>`);
 }
}
