(()=>{
const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s);
all('.btn,.link,.arrows button').forEach(a=>a.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><use href="#arr"/></svg>'));
function menu(open){$('#nav').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',open)}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'));$('#nav').onclick=e=>{const a=e.target.closest('a');if(!a||a.pathname===location.pathname||a.hasAttribute('download'))menu(false)};addEventListener('pageshow',()=>menu(false));document.onkeydown=e=>{if(e.key==='Escape')menu(false)};
const rtl=document.documentElement.dir==='rtl',tr=(en,ar)=>rtl?ar:en;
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

const gallery=[...all('.destinations button')];
if(gallery.length){
 const track=$('.destinations');
 let idx=0,origin;
 function show(n){
  idx=(n+gallery.length)%gallery.length;
  gallery.forEach((b,i)=>{
   b.setAttribute('aria-pressed',i===idx);
   let delta=(i-idx+7)%5-2;
   b.style.setProperty('--offset',delta*(rtl?-1:1));
   b.dataset.distance=Math.abs(delta);
  });
  const item=gallery[idx];
  $('.pager strong').textContent=item.textContent;
  $('.pager span').textContent=item.dataset.note;
  $('.count').textContent=tr('0'+(idx+1)+' / 05','٠'+(idx+1).toLocaleString('ar-EG')+' / ٠٥');
 }
 gallery.forEach((b,i)=>{
  b.onclick=()=>show(i);
  b.onfocus=()=>{if(b.matches(':focus-visible'))show(i)};
 });
 all('.pager button').forEach((b,i)=>b.onclick=()=>show(idx+(i?1:-1)));
 track.onkeydown=e=>{
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
   e.preventDefault();show(idx+(e.key==='ArrowRight'?1:-1)*(rtl?-1:1));gallery[idx].focus({preventScroll:true})
  }
 };
 track.addEventListener('touchstart',e=>origin=e.touches[0],{passive:true});
 track.addEventListener('touchend',e=>{
  if(!origin)return;
  const dx=e.changedTouches[0].clientX-origin.clientX,dy=e.changedTouches[0].clientY-origin.clientY;
  origin=null;
  if(Math.abs(dx)>34&&Math.abs(dx)>Math.abs(dy)*1.3){if(e.cancelable)e.preventDefault();show(idx+(dx<0?1:-1)*(rtl?-1:1))}
 },{passive:false});
 show(0);
}
const f=$('#request');
if(f){
 const {purpose,reply,phone,date,unit}=f.elements,draft=$('#draft'),box=$('#draft textarea');
 const today=new Date();
 date.min=new Date(today-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
 function sync(){
  date.required=purpose.selectedIndex===1;
  date.disabled=date.parentElement.hidden=!date.required;
  phone.required=reply.selectedIndex===1;
  phone.placeholder=phone.required?'+966 …':tr('Optional','اختياري');
  const num=phone.value.trim().replace(/[\s().-]/g,'');
  phone.setCustomValidity(phone.value&&!/^\+?[0-9٠-٩۰-۹]{7,15}$/.test(num)?tr('Enter 7 to 15 digits including the country code.','أدخل من ٧ إلى ١٥ رقمًا مع رمز الدولة.'):'');
  draft.hidden=true;box.value='';$('#copied').textContent='';
  f.querySelectorAll('input').forEach(x=>x.parentElement.classList.toggle('needed',x.required));
  f.querySelectorAll('[aria-invalid=true]').forEach(x=>{if(x.validity.valid){x.removeAttribute('aria-invalid');x.parentElement.querySelector('.error')?.remove()}});
 }
 f.addEventListener('invalid',e=>{
  const el=e.target;el.setAttribute('aria-invalid','true');
  let error=el.parentElement.querySelector('.error');
  if(!error){error=document.createElement('span');error.className='error';error.id=el.name+'-error';el.setAttribute('aria-describedby',error.id);error.setAttribute('role','alert');el.after(error)}
  error.textContent=el.validity.customError?el.validationMessage:el.type==='email'?tr('Enter a valid email address.','أدخل بريدًا إلكترونيًا صحيحًا.'):el.type==='date'?tr('Choose today or a future date.','اختر تاريخ اليوم أو تاريخًا لاحقًا.'):tr('Please complete this field.','يرجى إكمال هذا الحقل.');
 },true);
 f.oninput=sync;f.onchange=sync;sync();
 const switchLink=$('.language');
 if(new URLSearchParams(location.search).get('topic')==='payment'){purpose.selectedIndex=2;sync()}
 purpose.addEventListener('change',syncUnitLink);
 function syncUnitLink(){
  if(switchLink)switchLink.search=purpose.selectedIndex===2?'?topic=payment':'';
  if(switchLink)switchLink.hash=unit.selectedIndex?'unit-'+(unit.selectedIndex-1):location.hash.startsWith('#unit-')?'enquiry':purpose.selectedIndex===2?'enquiry':'';
 }
 unit.addEventListener('change',syncUnitLink);
 function fromPlan(){
  const match=location.hash.match(/^#unit-([0-4])$/);
  if(match){unit.selectedIndex=1+Number(match[1]);$('#enquiry').scrollIntoView({behavior:'instant'});sync()}
 }
 fromPlan();syncUnitLink();addEventListener('hashchange',()=>{fromPlan();syncUnitLink()});
 $('#visit').onclick=()=>{purpose.selectedIndex=1;sync();syncUnitLink()};
 $('#copyDraft').onclick=async()=>{
  try{await navigator.clipboard.writeText(box.value)}
  catch{box.select();if(!document.execCommand('copy')){$('#copied').textContent=tr('Select and copy the text.','حدّد النص وانسخه.');return}}
  $('#copied').textContent=tr('Copied','تم النسخ');
 };
 f.onsubmit=e=>{
  e.preventDefault();
  const text=[...f.elements].filter(el=>el.name&&!el.disabled&&el.value.trim()).map(el=>el.parentElement.firstChild.textContent+' — '+el.value.trim()).join('\n');
  box.value=text;draft.hidden=false;
  location.href='mailto:sales@qinwan.sa?subject='+encodeURIComponent('Qinwan · '+purpose.value)+'&body='+encodeURIComponent(text);
 };
}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const io=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting,boundingClientRect:r})=>{
 if(!isIntersecting)return;
 if(r.top>innerHeight*.74)target.animate([{transform:'translateY(13px)'},{transform:'none'}],{duration:680,easing:'cubic-bezier(.16,.75,.26,1)'});
 io.unobserve(target);
 }),{threshold:.02});
 all('.paper h2,.verse blockquote,.oasis>div,.help>div,.welcome h2').forEach(el=>io.observe(el))
}
})();
