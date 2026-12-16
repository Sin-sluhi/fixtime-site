(() => {
 const dialog=document.getElementById('service-form');
 const form=dialog.querySelector('form');
 const field=id=>document.getElementById(id);
 const area=field('area'),story=field('case');
 const output=form.querySelector('output'),fallback=form.querySelector('.fallback-text');
 const dial=form.querySelector('a.tel').getAttribute('href').slice(4);
 const options={
  visit:{
   tag:'Выездной ремонт',title:'Вызвать мастера',scope:'Куда приехать?',
   labels:['На дом','В организацию'],which:['на дом','в организацию'],
   area:'Город или район',place:'Например, Симферополь, Центр',
   case:'Что сломалось и когда удобно принять мастера?',
   example:'Например, компьютер не включается. Удобно завтра после 15:00.',
   note:'Точный адрес, время и стоимость выезда согласуем при разговоре.',
   message:(choice,area,story)=>'Здравствуйте! Нужен выезд мастера '+choice+'.\nРайон выезда: '+area+'\n'+story
  },
  charity:{
   tag:'Благотворительность',title:'Заявка на помощь',scope:'Какая техника нужна?',
   labels:['Сборка ПК','Ноутбук'],which:['сборка ПК','ноутбук'],
   area:'Город или посёлок',place:'Населённый пункт получателя',
   case:'Кому и для чего нужна техника?',
   example:'Например, нужен ноутбук для занятий и видеосвязи с преподавателем.',
   note:'Заявки рассматриваем индивидуально. Не указывайте данные документов, точный адрес или медицинские сведения.',
   message:(choice,area,story)=>'Здравствуйте! Заявка на благотворительную помощь.\nТехника: '+choice+'\nГород или посёлок: '+area+'\n'+story
  }
 };
 let context;
 function resetFeedback(){
  output.textContent='';fallback.hidden=true;fallback.value='';
  area.setCustomValidity('');story.setCustomValidity('');
 }
 form.oninput=resetFeedback;
 dialog.addEventListener('close',()=>{form.reset();resetFeedback()});
 document.querySelectorAll('[data-service]').forEach(button=>button.onclick=()=>{
  context=options[button.dataset.service];
  for(const [id,k] of [['service-tag','tag'],['service-title','title'],['scope','scope'],['area-label','area'],['case-label','case'],['service-note','note']])field(id).textContent=context[k];
  form.querySelectorAll('.modes span').forEach((el,i)=>el.textContent=context.labels[i]);
  area.placeholder=context.place;story.placeholder=context.example;
  dialog.showModal();dialog.scrollTop=0;
 });
 form.onsubmit=async e=>{
  e.preventDefault();resetFeedback();
  for(const input of [area,story]){
   if(!input.value.trim()){input.setCustomValidity('Заполните поле.');input.reportValidity();return}
  }
  const text=context.message(context.which[form.elements.choice.value],area.value.trim(),story.value.trim());
  if(e.submitter?.value==='copy'){
   if(await copy(text)){output.textContent='Заявка скопирована.'}
   else{fallback.hidden=false;fallback.value=text;fallback.focus();fallback.select();output.textContent='Выделили текст заявки. Выберите «Копировать».'}
   return
  }
  const separator=/iPhone|iPad|iPod/.test(navigator.userAgent)?'&':'?';
  location.href='sms:'+dial+separator+'body='+encodeURIComponent(text);
 };
})();
document.querySelectorAll('#menu a[href*="#"]').forEach(link=>link.addEventListener('click',()=>link.closest('dialog').close()));
