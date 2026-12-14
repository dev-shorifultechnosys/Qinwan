(()=>{
 const all=s=>Array.from(document.querySelectorAll(s)),one=s=>document.querySelector(s);
 const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const language=one('.language'),alternate=language.getAttribute('href');
 const params=new URLSearchParams(location.search);
 const update=()=>{language.href=alternate+(params.size?'?'+params:'')+location.hash};
 function save(key,i){
  if(i===null)params.delete(key);else params.set(key,i+1);
  try{history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+'#'+({place:'nearby',gate:'triangle',view:'walk'})[key])}catch{}
  update();
 }
 addEventListener('hashchange',update);update();
 language.addEventListener('click',()=>{
  const current=all('.geo section[id]').filter(el=>{const r=el.getBoundingClientRect();return r.top<innerHeight*.55&&r.bottom>innerHeight*.45})[0];
  language.hash=current?current.id:location.hash;
 });
 function pair(a,b,key){
  const markers=all(a),labels=all(b);
  function select(i){
   for(const list of [markers,labels])list.forEach((el,k)=>el.setAttribute('aria-pressed',k===i));
   if(key==="view")one(".aercap output").textContent=markers[i].getAttribute("aria-label");
   if(motion)markers[i].animate([{scale:1.14},{scale:1}],{duration:350});
  }
  for(const list of [markers,labels])list.forEach((el,i)=>el.onclick=()=>{select(i);save(key,i)});
  const i=Number(params.get(key))-1;
  if(markers[i])select(i);
 }
 pair('.gdot','.gates button','gate');pair('.adot','.key button','view');
 const map=one('.window figure'),places=all('.place'),pins=all('.mark'),label=one('.readout output'),initial=label.textContent;
 function locate(i,scroll){
  places.forEach((el,k)=>{el.setAttribute('aria-pressed',k===i);pins[k].classList.toggle('active',i===k)});
  map.classList.toggle('focused',i!==null);
  if(i===null){map.style.transform='none';label.textContent=initial;return}
  const button=places[i],pin=pins[i];
  button.closest('details').open=true;
  label.textContent=Array.from(button.children,x=>x.textContent).join(' · ');
  const scale=innerWidth<761?3.5:2.25;
  const shift=v=>Math.max(100-100*scale,Math.min(0,50-parseFloat(v)*scale));
  map.style.transform='translate('+shift(pin.dataset.x)+'%,'+shift(pin.dataset.y)+'%) scale('+scale+')';
  if(scroll&&!one("#geoZoom").open&&innerWidth<=760)one('.locator').scrollIntoView({block:'center',behavior:motion?'smooth':'instant'});
 }
 places.forEach((el,i)=>el.onclick=()=>{locate(i,true);save('place',i)});
 one('#resetMap').onclick=()=>{locate(null);save('place',null)};
 pins.forEach(pin=>{
  pin.style.setProperty('--px',pin.dataset.x);
  pin.style.setProperty('--py',pin.dataset.y);
 });
 const selected=Number(params.get('place'))-1;
 if(places[selected])locate(selected,false);
 function filter(mode){
  if(!['walk','car','all'].includes(mode))mode='all';
  all('.modes button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.mode===mode));
  places.forEach((el,i)=>{
   el.hidden=mode!=='all'&&mode!==el.dataset.trip;
   pins[i].hidden=el.hidden;
   all('.leaders g')[i].style.display=el.hidden?'none':'';
  });
  const groups=all('.directory details');
  groups.forEach(g=>g.hidden=!g.querySelector('.place:not([hidden])'));
  const active=one('.place[aria-pressed=true]');
  if(active?.hidden){locate(null);params.delete('place')}
  const group=one('.place[aria-pressed=true]')?.closest('details')||groups.find(g=>!g.hidden);
  group.open=true;
  if(mode==='all')params.delete('mode');else params.set('mode',mode);
  update();
 }
 filter(params.get('mode'));
 all('.modes button').forEach(el=>el.onclick=()=>{
  filter(el.dataset.mode);
  const i=places.findIndex(el=>el.getAttribute('aria-pressed')==='true');
  save('place',i<0?null:i);
 });
 const track=one('.steps'),nav=all('.stepNav button');
 const paint=i=>nav.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 nav.forEach((el,i)=>el.onclick=()=>{
  const step=track.children[1].offsetLeft-track.children[0].offsetLeft;
  track.scrollTo({left:step*i,behavior:motion?'smooth':'instant'});
  paint(i);
 });
 track.onscroll=()=>{
  const step=Math.abs(track.children[1].offsetLeft-track.children[0].offsetLeft);
  if(step)paint(Math.round(Math.abs(track.scrollLeft)/step));
 };
 track.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  const delta=(e.key==='ArrowRight'?1:-1)*(document.dir==='rtl'?-1:1);
  nav[nav.findIndex(el=>el.getAttribute('aria-pressed')==='true')+delta]?.click();
 };
 if(motion&&'IntersectionObserver'  in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
   if(!isIntersecting)return;observer.unobserve(target);
   target.animate([{transform:'translateY(15px)'},{transform:'none'}],{duration:640,easing:'ease-out'});
  }));
  all('.geo h2,.steps figure,.bird,.brt>img').forEach(el=>observer.observe(el));
 }
})();
(()=>{
 const $=s=>document.querySelector(s),dialog=$('#geoZoom'),area=$('.pan'),canvas=$('.surface');
 const ar=document.dir==='rtl';
 let level=1,ratio;
 function zoom(next){
  const cx=(area.scrollLeft+area.clientWidth/2)/area.scrollWidth;
  const cy=(area.scrollTop+area.clientHeight/2)/area.scrollHeight;
  level=Math.max(1,Math.min(4,next));
  canvas.style.width=Math.min(area.clientWidth,area.clientHeight*ratio)*level+'px';
  area.scrollLeft=cx*area.scrollWidth-area.clientWidth/2;
  area.scrollTop=cy*area.scrollHeight-area.clientHeight/2;
  $('#actual').textContent=Math.round(level*100)+'%';
  $('[data-by="-1"]').disabled=level===1;
  $('[data-by="1"]').disabled=level===4;
 }
 document.querySelectorAll('.expandGeo').forEach(b=>b.onclick=()=>{
  const name=b.dataset.figure,src=$('.'+name),copy=src.cloneNode(true);
  copy.querySelector('img').sizes='1600px';
  copy.querySelector('img').loading='eager';
  const out=$('.mapInfo output');
  const text=btn=>name==='atlas'?document.querySelectorAll('.gates button')[Array.from(copy.querySelectorAll('button')).indexOf(btn)].innerText.replaceAll('\n',' · '):btn.getAttribute('aria-label');
  if(name==='window'){
   copy.querySelector('figure').style.transform='none';
   copy.querySelector('figure').classList.remove('focused');
   out.textContent=document.querySelector('.place[aria-pressed=true]')?$('.readout output').textContent:(ar?'اختر رقمًا لعرض الوجهة':'Select a number to see the destination');
   copy.querySelectorAll('.mark').forEach((el,i)=>{
    const btn=document.createElement('button');
    btn.className=el.className;btn.style.cssText=el.style.cssText;
    btn.textContent=el.textContent;btn.hidden=el.hidden;
    const place=document.querySelectorAll('.place')[i];
    btn.setAttribute('aria-label',Array.from(place.children,c=>c.textContent).join(' · '));
    btn.onclick=()=>{
     copy.querySelector('.active')?.classList.remove('active');
     btn.classList.add('active');out.textContent=btn.getAttribute('aria-label');
     place.click();
    };
    el.replaceWith(btn);
   });
  }else{
   out.textContent=text(copy.querySelector('[aria-pressed=true]'));
   copy.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>{
    copy.querySelectorAll('button').forEach(other=>other.setAttribute('aria-pressed',other===el));
    src.querySelectorAll('button')[i].click();out.textContent=text(el);
   });
  }
  $('.mapInfo div').textContent=name==='bird'?(ar?'منظر جوي توضيحي':'Illustrative aerial view'):'© OpenStreetMap contributors, Esri';
  $('#geoTitle').textContent=b.dataset.title;
  canvas.replaceChildren(copy);dialog.showModal();
  ratio=src.offsetWidth/src.offsetHeight;
  zoom(1);if(area.clientWidth<580)zoom(1.5);
 });
 $('#dismiss').onclick=()=>dialog.close();
 $('#actual').onclick=()=>zoom(1);
 dialog.querySelectorAll('[data-by]').forEach(b=>b.onclick=()=>zoom(level+Number(b.dataset.by)*.5));
 dialog.onkeydown=e=>{
  if(['+','=','-','0'].includes(e.key)){e.preventDefault();zoom(e.key==='0'?1:level+(e.key==='-'?-.5:.5))}
 };
 dialog.onclose=()=>canvas.replaceChildren();
 addEventListener('resize',()=>{if(dialog.open)zoom(level)});
})();
(()=>{
 const pan=document.querySelector('.pan');
 pan.onpointerdown=e=>{
  if(e.pointerType!=='mouse'||e.button||e.target.closest('button'))return;
  e.preventDefault();pan.setPointerCapture(e.pointerId);pan.classList.add('moving');
  const x=pan.scrollLeft+e.clientX,y=pan.scrollTop+e.clientY;
  pan.onpointermove=m=>pan.scrollTo(x-m.clientX,y-m.clientY);
 };
 pan.onlostpointercapture=()=>{pan.onpointermove=null;pan.classList.remove('moving')};
})();
