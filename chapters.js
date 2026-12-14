(()=>{
 const all=(s,root=document)=>[...root.querySelectorAll(s)];
 const one=s=>document.querySelector(s);
 const rtl=document.documentElement.dir==='rtl';
 function keys(group){
  group.forEach((button,i)=>button.addEventListener('keydown',e=>{
   const delta={ArrowDown:1,ArrowUp:-1,ArrowRight:rtl?-1:1,ArrowLeft:rtl?1:-1}[e.key];
   if(!delta)return;
   e.preventDefault();
   const next=group[(i+delta+group.length)%group.length];
   next.focus();next.click();
  }));
 }
 if(one('.climate')){
  const list=all('.choices button'),dots=all('.climate figure button');
  function choose(i){
   [...list,...dots].forEach(p=>p.setAttribute('aria-pressed',p.dataset.pin===i));
   one('#feature').textContent=list[i].querySelector('b').textContent;
  }
  for(const p of [...list,...dots])p.onclick=()=>choose(p.dataset.pin);
  choose('0');keys(list);keys(dots);
 }
 const dlg=one('#inspect');
 if(dlg){
  const title=one('#insTitle'),initial=title.textContent,viewport=one('.viewport'),surface=one('.surface'),note=one('#inspect .mapmsg');
  const source=one('#masterplan'),desc=one('.mapbar .mapmsg'),bar=one('.magnify');
  let level=0;
  function zoom(n){
   const cx=(viewport.scrollLeft+viewport.clientWidth/2)/viewport.scrollWidth;
   const cy=(viewport.scrollTop+viewport.clientHeight/2)/viewport.scrollHeight;
   level=Math.max(0,Math.min(5,n));
   const pct=100+level*50;
   const picture=surface.querySelector('img');
   const ratio=dlg.classList.contains('is-comparison')?Number(picture.dataset.ratio):0;
   const fit=ratio?Math.min(viewport.clientWidth,viewport.clientHeight*ratio):viewport.clientWidth;
   surface.style.width=ratio?(fit*pct/100)+'px':pct+'%';
   one('#inspect output').value=pct+'%';
   one('[data-scale="-1"]').disabled=level===0;
   one('[data-scale="1"]').disabled=level===5;
   viewport.scrollLeft=cx*viewport.scrollWidth-viewport.clientWidth/2;
   viewport.scrollTop=cy*viewport.scrollHeight-viewport.clientHeight/2;
  }
  function show(content,heading,plan){
   title.textContent=heading;
   note.hidden=!plan;note.textContent=desc.textContent;
   dlg.classList.toggle('is-plan',plan);
   surface.replaceChildren(content);
   surface.style.width='100%';
   dlg.showModal();zoom(0);
   viewport.scrollLeft=viewport.scrollTop=0;
  }
  one('.expand').onclick=()=>{
   const map=source.cloneNode(true);map.removeAttribute('id');
   map.querySelector('img').loading='eager';
   show(map,initial,true);keys(all('.zone',map));
  };
  document.addEventListener('click',e=>{
   const b=e.target.closest('[data-zone]');if(!b)return;
   const z=b.dataset.zone;
   all('[data-zone]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.zone===z));
   const mark=one('.zone[data-zone="'+z+'"]');
   desc.textContent=note.textContent=mark.getAttribute('aria-label')+' · '+mark.dataset.message;
  });
  // Keep the printed summary available without scripting.
  one('.plan-summary').hidden=true;
  one('#masterplan .zone').click();
  keys(all('.zone'));keys(all('.legend button'));
  for(const b of all('[data-door]'))b.onclick=()=>{
   const thumb=one('.details [data-door="'+b.dataset.door+'"] img');
   const photo=new Image();photo.alt=thumb.alt;photo.src=thumb.src;
   show(photo,b.getAttribute('aria-label'),false);
  };
  for(const b of all('.photo-zoom'))b.onclick=()=>{
   const thumb=b.querySelector('img'),photo=new Image();
   photo.alt=thumb.alt;photo.src=thumb.src;
   photo.dataset.ratio=Number(thumb.getAttribute('width'))/Number(thumb.getAttribute('height'));
   dlg.classList.add('is-comparison');
   show(photo,b.closest('figure').querySelector('figcaption').textContent,false);
  };
  all('[data-scale]').forEach(b=>b.onclick=()=>zoom(level+Number(b.dataset.scale)));
  window.addEventListener('resize',()=>{if(dlg.open&&dlg.classList.contains('is-comparison'))zoom(level)});
  dlg.onkeydown=e=>{
   if(['+','=','-','0'].includes(e.key)){e.preventDefault();zoom(e.key==='0'?0:level+(e.key==='-'?-1:1))}
  };
  one('[data-close]').onclick=()=>dlg.close();
  dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
  dlg.onclose=()=>{surface.replaceChildren();dlg.classList.remove('is-comparison')};
 }
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!window.IntersectionObserver)return;
 const observer=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting,boundingClientRect} of entries){
 if(!isIntersecting)continue;
 observer.unobserve(target);
   if(target.matches(".archrow .details"))target.querySelector(".drafting")?.classList.add("draw");
 if(boundingClientRect.top>innerHeight*.64)
 target.animate([{transform:'translateY(16px)'},{transform:'none'}],{duration:740,easing:'cubic-bezier(.2,.7,.2,1)'});
 }
 },{threshold:.05});
 document.querySelectorAll('.chapters h2,.compare,.roundtop,.amen article,.included,.siteplan,.archrow .details,.carving').forEach(el=>observer.observe(el));
})();
