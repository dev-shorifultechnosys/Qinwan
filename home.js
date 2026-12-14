(()=>{
const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s);
all('.btn,.link,.arrows button').forEach(a=>a.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><use href="#arr"/></svg>'));
function menu(open){$('#nav').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',open)}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'));$('#nav').onclick=e=>{const a=e.target.closest('a');if(!a||a.pathname===location.pathname||a.hasAttribute('download'))menu(false)};addEventListener('pageshow',()=>menu(false));document.onkeydown=e=>{if(e.key==='Escape')menu(false)};
const rtl=document.documentElement.dir==='rtl',tr=(en,ar)=>rtl?ar:en;
const titles=tr([
['A Place in Madinah.','A Legacy for Generations.'],['There are places','your soul longs for.'],['Leave the World Outside.','Find Yourself Within.'],['Deep Roots.','Lasting Bonds.']
],[['مكان لك في المدينة.','إرث للأجيال.'],['أماكن','تشتاق إليها روحك.'],['اترك صخب العالم خلفك.','واكتشف السكينة في داخلك.'],['جذور عميقة.','روابط باقية.']]);
const head=$('h1');
titles[0]=[head.firstChild.textContent.trim(),head.querySelector('i').textContent.trim()];
const assets=document.body.dataset.assets||'media/';
function headline(i){
 const it=document.createElement('i');it.textContent=titles[i][1];head.replaceChildren(titles[i][0],document.createElement('br'),it);

}
$('.language').onclick=()=>{try{sessionStorage.setItem('qinwan-lang',tr('ar','en'))}catch{}};
try{if(!location.hash&&!performance.getEntriesByType('navigation')[0]?.type.includes('back')&&sessionStorage.getItem('qinwan-lang')==='ar'&&!rtl&&!document.referrer&&location.pathname.endsWith('/'))location.replace($('.language').href)}catch{}
function activate(list,node){
 all(list).forEach(el=>el.setAttribute('aria-pressed',el===node))
}
all('#list details').forEach(el=>el.ontoggle=()=>{if(el.open){$('#amenity').src=assets+el.dataset.img+'.webp';$('#amenity').alt=el.querySelector('summary').textContent}});
all('#tabs button').forEach((b,i)=>b.onclick=()=>{
 activate('#tabs button',b);$('#type').textContent=b.textContent;
 $('#size').textContent=Number(b.dataset.size).toLocaleString(tr('en','ar-EG'))+tr(' m²',' م²');
 $('#rooms').textContent=b.dataset.rooms;$('#plan').src=b.dataset.src;$('#plan').alt=b.textContent;$('#ask').href=tr('contact.html','contact-ar.html')+'#unit-'+i;
});
all('#tabs button')[2].click();
all('#swatches button').forEach(b=>b.onclick=()=>{
 activate('#swatches button',b);$('#texture').src=assets+b.dataset.img+'.webp';$('#texture').alt=b.textContent;
});
all('.map button').forEach((b,i)=>b.onclick=()=>{
 activate('.map button',b);const fig=all('.three figure')[i];
 $('.route h3').textContent=b.getAttribute('aria-label');$('.route p').textContent=fig.querySelector('small').textContent;
 all('.three figure').forEach(el=>{el.classList.toggle('selected',el===fig);el.setAttribute('aria-pressed',String(el===fig))});
});
$('.route').setAttribute('aria-live','polite');$('.map button').click();
all('.three figure').forEach((fig,i)=>{
 const btn=all('.map button')[i];
 fig.tabIndex=0;fig.setAttribute('role','button');fig.setAttribute('aria-label',btn.getAttribute('aria-label'));
 fig.onclick=()=>{btn.click();$('.mapbox').scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'})};
 fig.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();fig.click()}};
});
const reserve=$('#reserve');
all('a[href="#reserve"]').forEach(a=>a.onclick=e=>{e.preventDefault();menu(false);reserve.showModal();schedule()});
reserve.querySelector('.close').onclick=()=>reserve.close();
reserve.onclose=()=>schedule();
reserve.querySelector('form').onsubmit=e=>{
 e.preventDefault();const data=[...e.target.querySelectorAll('input,select,textarea')].map(el=>el.parentElement.firstChild.textContent+' — '+el.value);
 location.href='mailto:sales@qinwan.sa?subject='+encodeURIComponent(tr('Qinwan reservation enquiry','طلب حجز في قنوان'))+'&body='+encodeURIComponent(data.join('\n'));
};
const motion=matchMedia('(prefers-reduced-motion: reduce)'),hero=$('.hero'),pause=$('#pause');
const viewer=$('#photoDialog'),original=$('.scene img');
let ready=false;
original.decode().catch(()=>{if(!original.naturalWidth)original.style.visibility='hidden'}).finally(()=>{ready=true;schedule()});
$('#fullPhoto').onclick=()=>{
 const source=all('.scene img')[Number(hero.dataset.slide)];
 const img=new Image();img.alt=source.alt;img.src=source.naturalWidth?source.src:source.currentSrc;
 img.onerror=()=>{img.onerror=null;img.src=source.currentSrc};
 viewer.querySelector('img')?.remove();viewer.append(img);viewer.showModal();schedule();
};
viewer.querySelector('button').onclick=()=>viewer.close();
viewer.onclose=()=>schedule();
let slide=0,paused=motion.matches,timer,visible=true;
function schedule(){
 clearTimeout(timer);
 hero.classList.toggle('paused',paused);pause.textContent=paused?'':'Ⅱ';pause.classList.toggle('play',paused);
 pause.setAttribute('aria-label',paused?tr('Play slideshow','تشغيل الشرائح'):tr('Pause slideshow','إيقاف الشرائح'));
 if(ready&&!viewer.open&&!busy&&!paused&&visible&&!document.hidden&&!reserve.open)timer=setTimeout(()=>move(1),6800);
}
const scenes=[...all('.scene')],intro=$('.intro');
function hydrate(scene){
 const img=scene.querySelector('img');
 if(img.dataset.photo&&!img.hasAttribute('src')){
  img.srcset=img.dataset.set;img.src=img.dataset.photo;
 }
 return img;
}
window.addEventListener('load',()=>setTimeout(()=>{if(!paused&&visible)hydrate(scenes[1])},1800));
let busy=false,queued=0;
function showCopy(i){
 hero.dataset.slide=i;headline(i);
 $('#num').textContent='0'+(i+1);
 $('.track div').style.transform='translateX('+i*100+'%)';
}
async function move(dir){
 if(busy){queued=dir;return}
 const next=(slide+dir+scenes.length)%scenes.length;
 const from=scenes[slide],to=scenes[next];
 if(!dir){showCopy(0);schedule();return}
 busy=true;clearTimeout(timer);
 const photo=hydrate(to);
 try{await photo.decode()}catch{
  if(!photo.naturalWidth){busy=false;schedule();return}
 }
 const animate=!motion.matches&&!document.hidden;
 // Keep the departing layer opaque and moving until its replacement covers it.
 to.classList.add('entering');
 to.setAttribute('aria-hidden','false');from.setAttribute('aria-hidden','true');
 if(animate){
  const fade=to.animate([{opacity:0},{opacity:1}],{duration:1650,easing:'cubic-bezier(.42,0,.32,1)',fill:'both'});
  const hide=intro.animate([{opacity:1},{opacity:0}],{duration:465,easing:'ease-in',fill:'both'});
  await hide.finished.catch(()=>{});
  showCopy(next);
  hide.cancel();
  intro.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:860,delay:235,easing:'ease-out',fill:'backwards'});
  await fade.finished.catch(()=>{});
  fade.cancel();
 }else showCopy(next);
 from.classList.remove('active');to.classList.replace('entering','active');
 slide=next;busy=false;schedule();
 if(queued){const d=queued;queued=0;move(d)}
}
pause.onclick=()=>{paused=!paused;schedule()};
all('.arrows button').forEach((b,i)=>b.onclick=()=>move(i?1:-1));
let start,startY;
hero.ontouchstart=e=>{if(viewer.open)return;start=e.touches[0].clientX;startY=e.touches[0].clientY};
hero.ontouchend=e=>{if(viewer.open)return;let d=start-e.changedTouches[0].clientX;if(Math.abs(d)>60&&Math.abs(d)>Math.abs(startY-e.changedTouches[0].clientY))move(Math.sign(d)*(rtl?-1:1))};
hero.onfocusin=e=>{if(e.target.matches(':focus-visible')&&e.target!==pause){paused=true;schedule()}};
motion.onchange=()=>{paused=motion.matches;schedule()};
document.addEventListener('visibilitychange',schedule);
new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()}).observe(hero);
move(0);
const path=$('.map svg path');
function syncPins(){
 const box=$('.map').getBoundingClientRect();
 path.setAttribute('d',[...all('.map button')].map((el,i)=>{
 const r=el.getBoundingClientRect();
 return (i?'L':'M')+((r.x+r.width/2-box.x)/box.width*100)+' '+((r.y+r.height/2-box.y)/box.height*74)
 }).join('')+'Z');
}
new ResizeObserver(syncPins).observe($('.map'));

// Keep each film and its controls inside the original card.
const gallery=$('.screen');
function sizeFilm(card,enlarge){
 const btn=card.querySelector('.resize');
 const label=enlarge?tr('Restore size','تصغير الفيديو'):tr('Expand video','توسيع الفيديو');
 card.classList.toggle('expanded',enlarge);
 gallery.classList.toggle('theatre',enlarge);
 btn.setAttribute('aria-pressed',String(enlarge));
 btn.title=label;btn.setAttribute('aria-label',label);
 btn.querySelector('path').setAttribute('d',enlarge?'M10 3v7H3M14 3v7h7M21 14h-7v7M3 14h7v7':'M3 10V3h7M14 3h7v7M21 14v7h-7M10 21H3v-7');
}
function centerFilm(card){
 card.scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});
}
all('.reel').forEach(card=>{
 const player=card.querySelector('video'),cover=card.querySelector('.film');
 const resize=card.querySelector('.resize'),msg=card.querySelector('.notice');
 function restore(){
  if(card.classList.contains('expanded'))sizeFilm(card,false);
  player.hidden=true;cover.hidden=false;resize.hidden=true;
 }
 function start(){
  all('.reel video').forEach(other=>{if(other!==player)other.pause()});
  msg.textContent='';cover.hidden=true;player.hidden=false;resize.hidden=false;
  if(player.error)player.load();
  player.play().catch(err=>{
   if(err.name==='AbortError')return;
   if(err.name==='NotAllowedError')return player.focus({preventScroll:true});
   restore();msg.textContent=tr('Could not play. Check the media folder and try again.','تعذر التشغيل. تحقق من ملفات الفيديو وحاول مجددًا.');
  });
  player.focus({preventScroll:true});
 }
 cover.onclick=start;
 player.onplay=()=>all('.reel video').forEach(other=>{if(other!==player)other.pause()});
 player.onended=()=>{if(!document.fullscreenElement)restore()};
 player.onfullscreenchange=()=>{if(player.ended&&!document.fullscreenElement)restore()};
 resize.onclick=()=>{sizeFilm(card,!card.classList.contains('expanded'));centerFilm(card)};
});
$('.watch').onclick=()=>{
 const target=$('.reel');
 const large=$('.reel.expanded');if(large)sizeFilm(large,false);
 target.querySelector('.film').click();centerFilm(target);
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!document.fullscreenElement&&$('.reel.expanded'))$('.reel.expanded .resize').click()
});
all('.twin img,.three img,#amenity').forEach(im=>{
 const frame=document.createElement('div');frame.className='frame';im.before(frame);frame.append(im)
});
const reveal=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{
 if(!isIntersecting)return;
 if(!motion.matches){
 const photo=target.matches('.frame,.pair,.family>img,.dark>img');
 target.animate(photo?[{clipPath:'inset(0 0 18% 0)',opacity:.65},{clipPath:'inset(0)',opacity:1}]:[{transform:'translateY(30px)',opacity:.25},{transform:'none',opacity:1}],{duration:photo?1250:850,easing:'cubic-bezier(.2,.7,.25,1)'})
 }
 reveal.unobserve(target)
}),{threshold:.05});
all('article,.frame,.pair,.row,.film,.footgrid,.family>img,.dark>img').forEach(el=>reveal.observe(el));
for(const el of [$("#texture"),$('#amenity'),$('#plan')])el.onload=()=>{if(!motion.matches)el.animate([{opacity:.4,scale:'.98'},{opacity:1,scale:'1'}],{duration:500})};
const panel=$('#panel'),chat=$('#chat'),textBox=$('#compose textarea'),feed=$('#messages');
let token=Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join(''),live=false,loop;
function mode(on){
 live=on;$('#status').textContent=on?tr('Live chat · A member of our team is online.','أحد أعضاء فريقنا متصل الآن.'):tr('Live chat is offline. Open your email app to reach sales@qinwan.sa.','المحادثة غير متاحة الآن. تواصل معنا عبر sales@qinwan.sa.');
 $('#compose button').textContent=on?tr('Send message','إرسال'):tr('Continue to email','متابعة بالبريد الإلكتروني')
}
async function poll(message){
 if(location.protocol==='file:'||location.hostname!=='127.0.0.1'||location.port!=='8765')return mode(false);
 try{
 const response=await fetch('/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,message}),signal:AbortSignal.timeout(4000)});
 if(!response.ok)throw Error();
 const data=await response.json();mode(data.live);
 if(message&&data.sent)textBox.value='';
 if(data.history.length!==feed.childElementCount){
 feed.replaceChildren(...data.history.map(m=>{const p=document.createElement('p');p.textContent=(m.agent?tr('Qinwan','قنوان'):tr('You','أنت'))+' · '+m.body;return p}));
 feed.scrollTop=feed.scrollHeight
 }
 }catch{mode(false)}
}
function toggle(open){
 panel.hidden=!open;chat.setAttribute('aria-expanded',open);clearInterval(loop);
 if(open){mode(false);poll();loop=setInterval(()=>poll(),2500);textBox.focus()}else chat.focus()
}
chat.onclick=()=>toggle(panel.hidden);$('#panel .close').onclick=()=>toggle(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)toggle(false)});
$('#compose').onsubmit=e=>{
 e.preventDefault();const body=textBox.value.trim();if(!body)return;
 if(live)poll(body);else location.href='mailto:sales@qinwan.sa?subject='+encodeURIComponent(tr('Qinwan enquiry','استفسار عن قنوان'))+'&body='+encodeURIComponent(body)
};

const ribbon=$('.ribbon'),stopStrip=$('#stop'),group=$('.group');
const copy=group.cloneNode(true);
copy.setAttribute('aria-hidden','true');copy.querySelectorAll('a').forEach(a=>a.tabIndex=-1);
ribbon.append(copy);
function stripState(stopped){
 $('.services').classList.toggle('stopped',stopped);
 stopStrip.textContent=stopped?'▷':'Ⅱ';
 stopStrip.setAttribute('aria-label',stopped?tr('Play highlights','تشغيل الحركة'):tr('Pause highlights','إيقاف الحركة'));
}
stripState(motion.matches);
motion.addEventListener('change',()=>stripState(motion.matches));
stopStrip.onclick=()=>stripState(!$('.services').classList.contains('stopped'));
ribbon.onfocusin=e=>{if(e.target.matches(':focus-visible')){stripState(true);e.target.scrollIntoView({inline:'nearest',block:'nearest'})}};
ribbon.onclick=e=>{const link=e.target.closest('a');if(link&&link.dataset.detail==='-1')all('.map button')[2].click();if(link&&+link.dataset.detail>=0)all('#list details')[+link.dataset.detail].open=true};

})();