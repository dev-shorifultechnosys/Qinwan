(()=>{
 const page=document.documentElement;
 if(location.hash){
  page.classList.add('landing');
  addEventListener('load',()=>requestAnimationFrame(()=>page.classList.remove('landing')),{once:true});
 }
 // Leave navigation, history and scroll restoration to the browser.
 addEventListener('DOMContentLoaded',()=>{
  const language=document.querySelector('.language');
  language?.addEventListener('click',()=>{
   try{sessionStorage.setItem('qinwan-lang',language.lang)}catch{}
  });
  // Decode the next hero on intent, without holding up the link.
  if(navigator.connection?.saveData)return;
  const cache=new Map();
  function warm(e){
   const link=e.target.closest('a[href]');
   if(!link||link.hasAttribute('download'))return;
   const url=new URL(link.href);
   if(url.origin!==location.origin||url.pathname===location.pathname)return;
   const key=url.pathname.split('/').pop().replace('-ar.html','.html');
   const photo=({'ownership.html':'own365','location.html':'150','units.html':'p37-architectural-model','qinwan.html':'p12-date-clusters','serenity.html':'p26-palm-passage','index.html':'30','ar.html':'30','contact.html':'p27-heritage-door','madinah.html':'p02-madinah-dawn'})[key];
   if(!photo||cache.has(photo))return;
   const image=new Image();
   cache.set(photo,image);
   image.src='media/'+photo+(innerWidth*devicePixelRatio<=720&&!['own365','p27-heritage-door'].includes(photo)?(['30','150'].includes(photo)?'-sm':'-720'):'')+'.webp';
   image.decode().catch(()=>cache.delete(photo));
  }
  for(const event of ['pointerover','pointerdown','focusin'])document.addEventListener(event,warm,{passive:true});
 });
})();
