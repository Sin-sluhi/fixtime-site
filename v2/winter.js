(() => {
 const root=document.documentElement;
 const toggle=document.querySelector('.season-switch');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const strings=['header','footer'].map(selector=>{
  const strip=document.createElement('div');
  strip.className='festoon';strip.setAttribute('aria-hidden','true');
  document.querySelector(selector).append(strip);return strip
 });
 const flakes=document.createElement('canvas');
 flakes.setAttribute('aria-hidden','true');flakes.id='snowfield';
 document.body.append(flakes);
 const context=flakes.getContext('2d');
 const shades=[['#ff3e59','#ff9f91'],['#155aff','#55c3ff'],['#ff9a05','#ffdf61'],['#02ac95','#59ffcc'],['#8d4aff','#d6b3ff'],['#ffab03','#fff199']];
 let frame=0,previous=0,w=0,h=0,cloud=[],enabled=false;
 function strand(node){
  const W=node.clientWidth,H=node.clientHeight,mobile=W<741;
  if(!W||!H)return;
  const count=Math.max(2,Math.round(W/(mobile?195:290)));
  const span=W/count,dip=mobile?10:17;
  const per=Math.max(4,Math.round(span/(mobile?26:36)));
  let wire='M0 1',bulbs='';
  for(let i=0;i<count;i++){
   wire+=' q'+span/2+' '+(dip*2)+' '+span+' 0';
   for(let j=0;j<per;j++){
    const n=i*per+j,t=(j+.5)/per;
    const x=(i+t)*span,y=1+4*dip*t*(1-t);
    const [hue,light]=shades[n%shades.length];
    const tilt=(.5-t)*34+Math.sin(n*2.7)*7;
    bulbs+='<i style="left:'+(x-tilt*.06)+'px;top:'+(y+(mobile?3:4))+'px;--hue:'+hue+';--light:'+light+';--angle:'+tilt+'deg;--lag:-'+((n*.71)%3.8)+'s"></i>';
   }
  }
  node.innerHTML='<svg aria-hidden="true" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none"><path d="'+wire+'"/></svg>'+bulbs;
 }
 function sprite(star,light){
  const s=document.createElement('canvas');s.width=s.height=60;
  const c=s.getContext('2d');c.translate(30,30);
  c.fillStyle=c.strokeStyle=light?'#f8fdff':'#87b6ff';
  c.shadowColor=light?'#a7dfff':'#ffffff';c.shadowBlur=star?4:0;
  if(star){
   c.lineWidth=3.1;c.lineCap='round';c.beginPath();
   for(let i=0;i<6;i++){
    c.rotate(Math.PI/3);c.moveTo(0,0);c.lineTo(0,24);
    c.moveTo(-6,18);c.lineTo(0,12);c.lineTo(6,18)
   }
   c.stroke()
  }else{
   const gradient=c.createRadialGradient(0,0,0,0,0,29);
   gradient.addColorStop(0,light?'white':'#73baff');gradient.addColorStop(.35,light?'#fff':'#aed6ff');gradient.addColorStop(1,light?'#ffffff00':'#bbdcff00');
   c.fillStyle=gradient;c.beginPath();c.arc(0,0,29,0,2*Math.PI);c.fill();
  }
  return s
 }
 const sprites=[sprite(false,true),sprite(false,false),sprite(true,true),sprite(true,false)];
 const textAreas=document.querySelectorAll('main h1,main p,main h2,main h3,main .actions,main button,main .switcher,main .hardware,main summary,main .location,main .crumb,main .tag,main .btn,footer button');
 let quiet=[],dirty=true;
 function refreshQuietAreas(){
  dirty=true;
  if(reduce.matches)resume()
 }
 window.addEventListener('scroll',refreshQuietAreas,{passive:true});
 document.addEventListener('toggle',refreshQuietAreas,true);
 document.fonts.ready.then(refreshQuietAreas);
 new ResizeObserver(refreshQuietAreas).observe(document.body);
 function render(t){
  frame=0;
  if(!enabled||!context||document.hidden||document.querySelector('dialog[open]'))return;
  if(!reduce.matches)frame=requestAnimationFrame(render);
  const elapsed=t-previous;
  if(elapsed<32&&previous&&!reduce.matches)return;
  const dt=reduce.matches?0:Math.min(elapsed/1000,.065);previous=t;
  const dark=root.dataset.theme==='dark';
  if(dirty){
   quiet=Array.from(textAreas,el=>el.getBoundingClientRect()).filter(r=>r.height>0&&r.top<h+20&&r.bottom>-20);
   dirty=false;
  }
  context.clearRect(0,0,w,h);
  for(const p of cloud){
   p.y+=dt*p.speed;
   if(p.y>h+p.r){p.y=-p.r;p.x=Math.random()*w}
   const x=p.x+Math.sin(t*.00067+p.offset)*p.breeze+Math.sin(t*.00025)*16;
   let fade=1;
   for(const box of quiet){
    const gap=Math.max(box.left-x,x-box.right,box.top-p.y,p.y-box.bottom);
    if(gap<16)fade=Math.min(fade,Math.max(.09,gap/16));
   }
   context.globalAlpha=p.opacity*fade;
   context.setTransform(wRatio,0,0,wRatio,x*wRatio,p.y*wRatio);
   if(p.star)context.rotate(p.offset+t*.00027);
   context.drawImage(sprites[(p.star?2:0)+(dark||p.light?0:1)],-p.r,-p.r,2*p.r,2*p.r);
  }
  context.setTransform(wRatio,0,0,wRatio,0,0);
 }
 function resume(){
  cancelAnimationFrame(frame);previous=0;
  if(enabled)frame=requestAnimationFrame(render)
 }
 let wRatio=1,resizeTimer;
 function resize(){
  if(!enabled)return;
  w=flakes.clientWidth;h=flakes.clientHeight;dirty=true;
  wRatio=Math.min(devicePixelRatio||1,1.6,2200/Math.max(1,w));
  flakes.width=Math.round(w*wRatio);flakes.height=Math.round(h*wRatio);
  context?.setTransform(wRatio,0,0,wRatio,0,0);
  cloud=Array.from({length:Math.min(190,Math.max(36,Math.floor(w*h/6900)))},(_,i)=>{
   const d=Math.random(),star=i%4===0;
   return {x:w*Math.random(),y:h*Math.random(),r:star?6+d*5:1.55+d*2.75,star,light:i%3===0,
    speed:16+26*d,breeze:8+Math.random()*23,offset:Math.random()*Math.PI*2,opacity:star?.41+d*.23:.38+d*.32}
  });
  strings.forEach(strand);resume()
 }
 function apply(on){
  enabled=on;
  toggle.setAttribute('aria-checked',String(on));
  root.dataset.winter=on?'on':'off';
  [flakes,...strings].forEach(el=>el.style.display=on?'block':'none');
  if(on)resize();
  else{cancelAnimationFrame(frame);cloud=[];flakes.width=flakes.height=0;strings.forEach(s=>s.replaceChildren())}
 }
 toggle.onclick=()=>{
  apply(!enabled);
  try{localStorage.setItem('ftWinter',JSON.stringify({on:enabled,season:root.dataset.season}))}catch{}
 };
 apply(root.dataset.winter==='on');
 window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(resize,160)});
 document.addEventListener('visibilitychange',resume);
 reduce.addEventListener('change',resume);
 document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',resume));
 window.addEventListener('pageshow',e=>{
  if(!e.persisted)return;
  try{const p=JSON.parse(localStorage.getItem('ftWinter'));if(p?.season===root.dataset.season)apply(p.on)}catch{}
  resume();
 });
})();
