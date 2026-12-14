(()=>{
 const buttons=[...document.querySelectorAll('[data-total]')],bar=document.querySelector('.meter progress'),total=document.querySelector('.meter output');
 const language=document.querySelector('.language'),alternate=language.getAttribute('href');
 const saved=Number(new URLSearchParams(location.search).get('stage'))-1;
 let current=buttons[saved]?saved:0;
 function sync(){language.href=alternate+'?stage='+(current+1)+location.hash}
 function select(i,explicit){
  current=i;
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  bar.value=Number(buttons[i].dataset.total);
  total.textContent=buttons[i].lastElementChild.textContent;
  if(explicit){try{history.replaceState(null,'','?stage='+(i+1)+'#payments')}catch{}}
  sync();
 }
 buttons.forEach((b,i)=>{
  b.onclick=()=>select(i,true);
  b.onkeydown=e=>{
   const k={ArrowDown:Math.min(i+1,6),ArrowUp:Math.max(0,i-1),Home:0,End:6}[e.key];
   if(k!==undefined){e.preventDefault();buttons[k].focus();select(k,true)}
  };
 });
 select(current,false);
 addEventListener('hashchange',sync);
 if(matchMedia('(prefers-reduced-motion:no-preference)').matches && window.IntersectionObserver){
  const io=new IntersectionObserver(items=>items.forEach(item=>{
   if(!item.isIntersecting)return;
   io.unobserve(item.target);
   item.target.animate([{transform:'translateY(14px)'},{transform:'none'}],{duration:600,easing:'ease-out'});
  }));
  document.querySelectorAll('.owner h2,.reasons article,.years figure,.process li,.newEra figure img+img').forEach(el=>io.observe(el));
 }
})();
