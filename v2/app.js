'use strict';
const $=(s,el=document)=>el.querySelector(s),all=(s,el=document)=>Array.from(el.querySelectorAll(s));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fmt=n=>n.toLocaleString('ru-RU')+' ₽';
function enter(el,delay=0,x=0,tilt=0){
 if(!el||reduced.matches)return;
 el.animate([{opacity:0,translate:x+'px 17px',rotate:tilt+'deg'}, {opacity:1,translate:'0px 0px',rotate:'0deg'}],{duration:570,delay,easing:'cubic-bezier(.16,.76,.18,1)',fill:'backwards'});
}
if('IntersectionObserver' in window&&!reduced.matches){
 const io=new IntersectionObserver(list=>list.forEach(item=>{
  if(!item.isIntersecting)return;
  const block=item.target;io.unobserve(block);
  Array.from(block.children).forEach((el,i)=>enter(el,Math.min(i*73,360)));
 }),{rootMargin:'0px 0px -3% 0px'});
 all('.tiles,.cards,.steps,.picker,.links,.heading,.reach,.accordion').forEach(el=>io.observe(el));
}
const menu=$('#menu');
$('.menu').onclick=()=>{menu.showModal();all('nav a',menu).forEach((a,i)=>enter(a,60+24*i,12))};
all('dialog').forEach(d=>{
 $('.close',d).onclick=()=>d.close();
 d.onclick=e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)d.close()};
});
all('.theme').forEach(btn=>btn.onclick=()=>{
 const root=document.documentElement;
 const switchTheme=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.ftTheme=root.dataset.theme}catch{}};
 if(!document.startViewTransition||reduced.matches)return switchTheme();
 const r=btn.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
 const tr=document.startViewTransition(switchTheme);
 tr.ready.then(()=>{root.animate({clipPath:['circle(0% at '+x+'px '+y+'px)','circle(150% at '+x+'px '+y+'px)']},{duration:550,easing:'ease-out',pseudoElement:'::view-transition-new(root)'})}).catch(()=>{});
});
const showcase=$('.showcase');
if(showcase){
 const rig=$('.rig',showcase),switcher=$('.switcher',showcase),photo=$('.computer',rig);
 let selected=1,swipe;
 function change(n){
  selected=(selected+n+models.length)%models.length;
  const p=models[selected];
  all('[data-choice]',switcher).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===selected)));
  photo.src='assets/'+p[0]+'.webp';photo.alt=p[1]+' — 3D-визуализация';
  $('.view3',rig).dataset.pc=selected;
  $('.view3',rig).setAttribute('aria-label','Смотреть в 3D — '+p[1]);
  $('.hardware span',rig).textContent=p[5].split(' ').slice(0,2).join(' ');
  $('strong',switcher).textContent=p[1];$('small',switcher).textContent='0'+(selected+1)+' / 03';$('a',switcher).href=p[0]+'.html';
  enter($('.float',rig),0,n*47,n*6);enter($('.hardware',rig),120);enter($('a',switcher),0,n*12);
  all('.slashes i',rig).forEach((el,i)=>enter(el,i*55,30*n));
 }
 all('[data-choice]',switcher).forEach((button,index)=>{
  button.onclick=()=>{if(index!==selected)change(index-selected)};
  button.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();change(e.key==='ArrowRight'?1:-1);
   all('[data-choice]',switcher)[selected].focus();
  };
 });
 rig.addEventListener('touchstart',e=>swipe=e.touches[0],{passive:true});
 rig.addEventListener('touchend',e=>{
  if(!swipe)return;const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;
  if(Math.abs(dx)>50&&Math.abs(dx)>2*Math.abs(dy))change(dx<0?1:-1);swipe=null
 },{passive:true});
 rig.onpointermove=e=>{
  if(e.pointerType!=='mouse'||reduced.matches)return;
  const box=rig.getBoundingClientRect(),x=(e.clientX-box.x)/box.width-.5,y=(e.clientY-box.y)/box.height-.5;
  $('.float',rig).style.transform='translate('+x*14+'px,'+y*12+'px) rotate('+x*4+'deg)';
 };
 rig.onpointerleave=()=>$('.float',rig).style.transform='';
}
function choose(button){all('button',button.parentElement).forEach(b=>b.setAttribute('aria-pressed',String(b===button)))}
all('[data-kind]').forEach(btn=>btn.onclick=()=>{
 choose(btn);let i=0;
 all('[data-cat]').forEach(line=>{line.hidden=btn.dataset.kind!=='Все'&&line.dataset.cat!==btn.dataset.kind;if(!line.hidden)enter(line,Math.min(42*i++,240))});
});
const budget=$('#budget');
if(budget){
 let purpose=0,prev;
 const match=$('.match');
 function pick(){
  const sum=Number(budget.value);
  $('#sum').value=fmt(sum);budget.setAttribute('aria-valuetext',fmt(sum));
  let i=models.findLastIndex(p=>p[8]<=sum);
  if(purpose===1)i=Math.min(0,i);
  const p=models[i],task=$('[data-use="'+purpose+'"]').textContent;
  const desc=['Играем в '+(p?.[2]||'Full HD'),'Для занятий и повседневных задач','Для работы с видео','Для трансляций и игр'][purpose];
  $('img',match).src='assets/'+(p?p[0]:'chip')+'.webp';
  $('h3',match).textContent=p?p[1]:'Свой вариант';
  $('p',match).textContent=p?desc+' · '+p[5]+' · '+p[6]+'. Пример от '+fmt(p[8])+'.':'Готовых примеров в этот бюджет нет. Обсудим индивидуальный подбор или апгрейд.';
  $('button',match).dataset.topic='Сборка ПК · '+task+' · до '+fmt(sum)+(p?' · ориентир «'+p[1]+'»':'');
  if(prev!==i){enter($('img',match),0,30,7);enter($('h3',match),90)}prev=i;
 }
 all('[data-use]').forEach(btn=>btn.onclick=()=>{purpose=Number(btn.dataset.use);choose(btn);pick();enter($('p',match))});
 budget.oninput=pick;pick()
}
const req=$('#request'),msg=$('textarea',req),sms=$('#sms'),phone='+79782873104';
function prepare(){
 const body=msg.value.trim();
 sms.href='sms:'+phone+(/iPhone|iPad|iPod/.test(navigator.userAgent)?'&':'?')+'body='+encodeURIComponent(body);
 $('output',req).textContent='';
}
msg.oninput=prepare;
all('[data-topic]').forEach(btn=>btn.onclick=()=>{
 const topic=btn.dataset.topic;
 $('#reqtitle').textContent=topic.startsWith('Сборка ПК ·')?'Сборка ПК':topic;
 $('#reqhint').textContent=topic.includes('Сборка')?'Укажите игры или программы и пожелания по сборке.':'Добавьте модель устройства и детали задачи.';
 msg.value='Здравствуйте! '+topic+'. ';prepare();req.showModal();req.scrollTop=0;
});
async function copy(value){
 try{await navigator.clipboard.writeText(value);return true}catch{
 const area=document.createElement('textarea');area.value=value;area.style.cssText='position:fixed;top:0;left:0;opacity:0';
 ($('dialog[open]')||document.body).append(area);area.select();let ok=false;
 try{ok=document.execCommand('copy')}catch{}area.remove();return ok
 }}
$('#copy').onclick=async()=>{
 if(!msg.value.trim()){msg.focus();return}
 const ok=await copy(msg.value);
 $('output',req).textContent=ok?'Текст скопирован':'Текст выделен. Выберите «Копировать».';
 if(!ok)msg.select();
};
if($('#copytel'))$('#copytel').onclick=async e=>{
 const btn=e.currentTarget,old=btn.innerHTML;
 if(await copy(phone)){btn.textContent='Номер скопирован';setTimeout(()=>btn.innerHTML=old,2100)}
 else{const r=document.createRange();r.selectNodeContents($('.intro .btn'));getSelection().removeAllRanges();getSelection().addRange(r);btn.textContent='Номер выделен'}
};
// Models load on demand, including when opening a local HTML file directly.
const viewer=$('#viewer'),canvas=$('.canvas'),status3=$('.viewfoot span');
let token=0,live=null,rotate=()=>{};
const loaded=new Map();
function script(path){
 if(!loaded.has(path))loaded.set(path,new Promise((resolve,reject)=>{
  const el=document.createElement('script');el.src=path;el.onload=resolve;el.onerror=()=>{loaded.delete(path);reject(new Error(path))};document.head.append(el);
 }));
 return loaded.get(path);
}
all('[data-pc]').forEach(button=>button.onclick=async()=>{
 const printer=button.dataset.pc==='centauri';
 const p=printer?['centauri','ELEGOO Centauri Carbon 2 Combo']:models[Number(button.dataset.pc)],ticket=++token;
 $('.viewtitle .tag',viewer).textContent=printer?'3D-принтер':'Обзор сборки';
 $('.prev',viewer).textContent='Влево';$('.next',viewer).textContent='Вправо';
 $('#vname').textContent=p[1];
 const photo=new Image();photo.src='assets/'+p[0]+'.webp';photo.alt=p[1];canvas.replaceChildren(photo);
 status3.textContent='Загружаем 3D…';viewer.showModal();
 function fallback(){
  if(token!==ticket)return;
  live?.dispose();live=null;canvas.replaceChildren(photo);let angle=0;
  $('.prev',viewer).textContent='Назад';$('.next',viewer).textContent='Далее';
  rotate=dir=>{angle=(angle+dir+3)%3;photo.src='assets/'+p[0]+['','-side','-top'][angle]+'.webp';enter(photo,0,dir*22);status3.textContent=['Общий вид',printer?'Вид спереди':'Вид сбоку',printer?'Вид справа':'Вид сверху'][angle]+' · '+(angle+1)+' / 3'};
  rotate(0)
 }
 try{
  if(!window.WebGL2RenderingContext)return fallback();
  await Promise.all([script('viewer.min.js'),script('assets/'+p[0]+'.model.js')]);
  if(ticket!==token)return;
  const tmp=await window.openModel(canvas,window.FTmesh[p[0]],reduced,fallback);
  if(ticket!==token){tmp.dispose();return}
  live=tmp;rotate=live.rotate;status3.textContent='Вращайте модель';
 }catch{fallback()}
});
$('.prev',viewer).onclick=()=>rotate(-1);$('.next',viewer).onclick=()=>rotate(1);
viewer.onkeydown=e=>{if(e.key==='ArrowRight')rotate(1);if(e.key==='ArrowLeft')rotate(-1)};
viewer.onclose=()=>{token++;live?.dispose();live=null;rotate=()=>{};canvas.replaceChildren()};

// Pixel ribbon for inner pages. Stop drawing when offscreen or behind a dialog.
const signal=$('.signal');
if(signal){
 const ctx=signal.getContext('2d');
 let w,h,visible=false,raf=0,last=0;
 function wave(time){
  raf=0;if(!visible||!w||!h||document.hidden||$('dialog[open]'))return;
  if(!reduced.matches)raf=requestAnimationFrame(wave);
  if(time-last<41&&time)return;
  last=time;
  const phase=reduced.matches?1:time*.00066,cols=58,rows=21;
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--accent');
  for(let i=0;i<cols;i++){
   const x=i/cols,u=x*6.28+phase;
   for(let j=0;j<rows;j++){
    const v=j/(rows-1)-.5;
    const y=.5+.19*Math.sin(u+v*1.6)+v*(.35+.19*Math.cos(u*1.26-phase*.5));
    const a=1-Math.abs(2*v);
    const sz=w/154*(1+.44*Math.sin(u-v*2));
    ctx.globalAlpha=(.28+.65*a)*Math.pow(Math.sin(Math.PI*x),.68);
    ctx.fillRect(x*w,y*h,sz,sz)
   }
  }
 }
 function resume(){cancelAnimationFrame(raf);raf=requestAnimationFrame(wave)}
 const resizer=new ResizeObserver(()=>{
  const dpr=Math.min(devicePixelRatio,2);
  w=signal.width=Math.round(signal.clientWidth*dpr);h=signal.height=Math.round(signal.clientHeight*dpr);
  resume();
 });
 resizer.observe(signal);
 const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()});
 visibility.observe(signal);document.addEventListener('visibilitychange',resume);
 reduced.addEventListener('change',resume);all('dialog').forEach(el=>el.addEventListener('close',resume));
}
// Animate the recommendation and the estimate as a single unit on first entry.
if(budget&&!reduced.matches){
 const meter=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return;
  meter.disconnect();const t0=performance.now(),amount=Number(budget.value);
  const draw=t=>{
   if(Number(budget.value)!==amount)return;
   const k=Math.min(1,Math.max(0,(t-t0)/670));
   $('#sum').value=fmt(Math.round((40000+(amount-40000)*(1-(1-k)**3))/1000)*1000);
   if(k<1&&!reduced.matches)requestAnimationFrame(draw);else $('#sum').value=fmt(amount)
  };requestAnimationFrame(draw)
 });
 meter.observe(budget);
}

