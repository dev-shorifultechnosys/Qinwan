(()=>{
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 const rtl=document.documentElement.dir==='rtl', reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const buttons=all('[data-unit]'),rows=all('[data-choice]'),plan=$('#unit-svg'),dialog=$('#unit-dialog'),title=$('#unit-title'),compare=title.textContent,language=$('.language');
 const lang=language.getAttribute('href'),contact=$('#unit-ask').getAttribute('href').split('#')[0];
 let current=2,level=0;
 const requested=new URLSearchParams(location.search).get('unit');
 let selected=/^[0-4]$/.test(requested);
 const otherLanguage=()=>lang+(selected?'?unit='+current:'')+location.hash;
 function select(i,animate=true){
  current=i;
  const row=rows[i], name=row.querySelector('b').textContent,area=row.lastElementChild.textContent;
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
  plan.src=row.querySelector('img').src;plan.alt=name+' · '+area;
  $('.u-description h3').textContent=plan.alt;
  $('.u-description p').textContent=row.querySelector('em').textContent;
  $('#unit-ask').href=contact+'#unit-'+i;
  if(animate)selected=true;
  for(const link of all('.reserve,.u-end .btn')){
   link.href=contact+(selected?'#unit-'+i:'#enquiry');
  }
  if(animate){
   try{history.replaceState(null,'','?unit='+i+'#plans')}catch{}
   if(!reduced.matches) plan.animate([{transform:'translateY(5px)'},{transform:'none'}],{duration:340,easing:'ease-out'});
  }
  language.href=otherLanguage();
 }
 select(selected?Number(requested):2,false);
 addEventListener('hashchange',()=>{language.href=otherLanguage()});
 buttons.forEach((button,i)=>{
  button.onclick=()=>select(i);
  button.onkeydown=e=>{
   const offset={ArrowRight:rtl?-1:1,ArrowLeft:rtl?1:-1,ArrowDown:1,ArrowUp:-1}[e.key];
   if(!offset)return;
   e.preventDefault();const next=buttons[(i+offset+5)%5];next.focus();next.click();
  };
 });
 const scroll=$('.u-scroll'),large=$('.u-large'),big=$('.u-large img');
 function resize(n){
  const x=(scroll.scrollLeft+scroll.clientWidth/2)/scroll.scrollWidth,y=(scroll.scrollTop+scroll.clientHeight/2)/scroll.scrollHeight;
  level=Math.max(0,Math.min(5,n));
  const pct=100+level*50;
  large.style.width=pct+'%';large.style.height=pct+'%';
  $('.u-level output').value=pct+'%';
  $('[data-zoom="-1"]').disabled=level===0;$('[data-zoom="1"]').disabled=level===5;
  scroll.scrollLeft=x*scroll.scrollWidth-scroll.clientWidth/2;scroll.scrollTop=y*scroll.scrollHeight-scroll.clientHeight/2;
 }
 function open(comparing){
  title.textContent=comparing?compare:plan.alt;
  $('.u-compare').hidden=!comparing;large.hidden=$('.u-level').hidden=comparing;
  scroll.dir=(!comparing||!rtl)?'ltr':'rtl';
  big.src=plan.src;big.alt=plan.alt;
  dialog.showModal();if(!comparing)resize(0);
  scroll.scrollTop=scroll.scrollLeft=0;
 }
 $('#compare').onclick=()=>open(true);$('.u-zoom').onclick=()=>open(false);
 $('#unit-close').onclick=()=>dialog.close();
 rows.forEach((r,i)=>r.onclick=()=>{dialog.close();select(i);buttons[i].focus({preventScroll:true});$('.u-explore').scrollIntoView({block:'start'})});
 all('[data-zoom]').forEach(b=>b.onclick=()=>resize(level+Number(b.dataset.zoom)));
 dialog.onkeydown=e=>{if(!large.hidden&&['+','=','-','0'].includes(e.key)){e.preventDefault();resize(e.key==='0'?0:level+(e.key==='-'?-1:1))}};
 const specs=all('.u-specs details');
 if(matchMedia('(max-width:760px)').matches)specs.forEach(d=>d.open=false);
 if(!reduced.matches && 'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting,boundingClientRect})=>{
   if(!isIntersecting)return;observer.unobserve(target);
   if(boundingClientRect.top>innerHeight*.58)target.animate([{transform:'translateY(14px)'},{transform:'none'}],{duration:660,easing:'cubic-bezier(.2,.72,.2,1)'});
  }));
  all('.residences h2,.u-suppliers,.u-mosaic,.u-partners').forEach(el=>observer.observe(el));
 }
})();
