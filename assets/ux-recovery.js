(()=>{'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function catFor(id){let n=0;for(const ch of String(id||''))n=(n*31+ch.charCodeAt(0))>>>0;return CAT[n%CAT.length]}
const CAT=['🐱','😺','😸','😻','😽','🙀','😹','😿'];
const uid=localStorage.getItem('mob_uid')||'';
const catKey='mob_cat_avatar_v1';
if(uid&&!localStorage.getItem(catKey)){
 let n=0;for(const ch of uid)n=(n*31+ch.charCodeAt(0))>>>0;
 localStorage.setItem(catKey,String(n%CAT.length));
}
const avatar=CAT[Math.max(0,Math.min(CAT.length-1,Number(localStorage.getItem(catKey)||0)))];
function ensureVisible(){
 const home=$('#view-home'),views=[...document.querySelectorAll('.view')];
 if(!home)return;
 const reader=$('#mobReader');
 // A PDF overlay must never survive a fresh page load and cover the whole platform.
 if(reader&&!document.body.dataset.mobReaderOpenedThisLoad){
  reader.classList.remove('open');
  reader.style.setProperty('display','none','important');
  reader.style.setProperty('visibility','hidden','important');
  reader.style.setProperty('pointer-events','none','important');
  document.body.style.overflow='';
  document.documentElement.style.overflow='';
 }
 const active=views.find(v=>v.classList.contains('active'));
 if(!active||getComputedStyle(active).display==='none'){
  views.forEach(v=>v.classList.toggle('active',v===home));
  const title=$('#topTitle');if(title)title.textContent='الرئيسية';
 }
 const main=$('.main'),content=$('.content');
 if(main){main.style.display='block';main.style.minWidth='0';main.style.visibility='visible'}
 if(content){content.style.display='block';content.style.visibility='visible';content.style.opacity='1'}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(ensureVisible,900));else setTimeout(ensureVisible,900);
window.addEventListener('pageshow',()=>setTimeout(ensureVisible,150));
window.addEventListener('error',()=>setTimeout(ensureVisible,100));
document.addEventListener('click',e=>{
 const card=e.target.closest('.lesson-card[data-lesson]');
 if(card&&typeof window.showLesson==='function'){e.preventDefault();window.showLesson(Number(card.dataset.lesson))}
},true);
const style=document.createElement('style');
style.textContent=`
#mobRequestsPanel{margin:14px 0;padding:16px;border:1px solid #efd8e5;border-radius:20px;background:#fff;box-shadow:0 10px 28px #9e668018}
#mobRequestsPanel h3{margin:0 0 10px;font-size:14px;color:#9d5279}
.mob-inbox-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 0;border-bottom:1px solid #f5e8ef;flex-wrap:wrap}
.mob-inbox-row:last-child{border:0}.mob-inbox-row small{display:block;color:#8d7b89;font-size:10px;margin-top:3px}
.mob-inbox-actions{display:flex;gap:7px}.mob-inbox-actions button{font-size:11px}
#mobInboxButton{position:relative}#mobInboxBadge{display:inline-grid;place-items:center;min-width:19px;height:19px;border-radius:50%;background:#e85f94;color:white;font-size:10px;margin-right:4px}
#mobProfileChip{display:inline-flex;align-items:center;gap:6px;border:1px solid #f0d8e5;background:#fff;border-radius:999px;padding:6px 10px;color:#8f5574;font-size:11px;font-weight:800}
/* Keep the reader shell as a vertical flex container, but its content area
   MUST remain a CSS grid. A flex-column override here collapses the PDF canvas. */
#mobReader:not(.open){display:none!important;visibility:hidden!important;pointer-events:none!important}
#mobReader.open{display:flex!important;flex-direction:column!important;visibility:visible!important;pointer-events:auto!important}
#mobReader .reader-main{display:grid!important;grid-template-columns:minmax(0,1fr) 245px;grid-template-rows:minmax(0,1fr);min-width:0;min-height:0;flex:1 1 0;overflow:hidden}
#mobReader .reader-stage{display:flex;min-width:0;min-height:0;width:auto;height:auto;overflow:auto;justify-content:center;align-items:flex-start}
#mobReader .reader-page{flex:0 0 auto;max-width:100%}
#mobReader .reader-side.collapsed{display:none!important}
@media(max-width:760px){
 #mobReader .reader-main{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr) auto!important}
 #mobReader .reader-side{max-height:34vh;min-height:0;overflow:auto;border-right:0;border-top:1px solid #eadce5}
}
@media(orientation:landscape) and (max-width:900px){
 #mobReader .reader-main{grid-template-columns:minmax(0,1fr) 245px!important;grid-template-rows:minmax(0,1fr)!important}
 #mobReader .reader-side{max-height:none;border-top:0;border-right:1px solid #eadce5}
}
`;
document.head.append(style);
const notifyStyle=document.createElement('style');notifyStyle.textContent=`
#mobInboxDropdown{position:fixed;z-index:100070;top:62px;right:12px;width:min(92vw,390px);max-height:70vh;overflow:auto;background:#fff;border:1px solid #efd8e5;border-radius:18px;box-shadow:0 14px 42px #55304430;padding:14px;display:none}
#mobInboxDropdown.open{display:block}#mobInboxDropdown h3{margin:0 0 10px;color:#a84e79;font-size:14px}
#mobChallengePopup{position:fixed;z-index:100090;bottom:18px;right:14px;left:14px;max-width:440px;margin:auto;background:#fff;border:2px solid #e9b3cc;border-radius:20px;box-shadow:0 14px 42px #55304435;padding:13px;display:none}
#mobChallengePopup.show{display:flex;gap:10px;align-items:center}
#mobChallengePopup .cat{font-size:42px;flex-shrink:0}#mobChallengePopup .copy{flex:1;min-width:0;font-size:12px;line-height:1.8}
`;document.head.append(notifyStyle);

let seen=new Set(),busy=false,lastRows=[];
function getIdentity(){return{uid:localStorage.getItem('mob_uid')||'',authKey:localStorage.getItem('mob_uid_secret')||'',name:localStorage.getItem('mob_name')||'مذاكر'}}
async function call(action,extra={}){const identity=getIdentity();const r=await fetch('/api/social',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({...identity,action,...extra})});const data=await r.json().catch(()=>({}));if(!r.ok)throw new Error(data.error||'تعذر تحديث الطلبات');return data}
function addInbox(){
 const bar=$('.topbar');if(bar&&!$('#mobInboxButton')){
  const b=document.createElement('button');b.id='mobInboxButton';b.className='mob-action';b.type='button';b.innerHTML='🔔 الإشعارات <span id="mobInboxBadge">0</span>';
  b.onclick=()=>$('#mobInboxDropdown')?.classList.toggle('open');bar.append(b);
 }
 if(!$('#mobInboxDropdown')){const d=document.createElement('section');d.id='mobInboxDropdown';d.innerHTML='<h3>🔔 طلبات الصداقة والتحديات</h3><div id="mobInboxRows"><p class="empty">جاري تحميل الطلبات…</p></div>';document.body.append(d)}
 if(!$('#mobChallengePopup')){const p=document.createElement('div');p.id='mobChallengePopup';p.innerHTML='<span class="cat">🐱</span><div class="copy"><b id="mobChallengeText">حد بيتحداكي!</b><div style="display:flex;gap:6px;margin-top:7px"><button class="mob-action primary" id="mobChallengeAccept">أوافق</button><button class="mob-action" id="mobChallengeDecline">مش دلوقتي</button></div></div>';document.body.append(p)}
 document.addEventListener('click',e=>{if(!e.target.closest('#mobInboxDropdown,#mobInboxButton'))$('#mobInboxDropdown')?.classList.remove('open')});
 document.body.addEventListener('click',async e=>{
  const b=e.target.closest('[data-inbox-action]');if(!b)return;
  const action=b.dataset.inboxAction,id=b.dataset.id,type=b.dataset.type;b.disabled=true;
  try{await call(type==='friend'?'friend-resolve':'challenge-resolve',{id,status:action==='accept'?'accepted':'declined'});$('#mobChallengePopup')?.classList.remove('show');await refresh()}catch(err){b.disabled=false;alert(err.message)}
 });
 const accept=$('#mobChallengeAccept'),decline=$('#mobChallengeDecline');
 if(accept)accept.onclick=()=>resolvePopup('accepted');if(decline)decline.onclick=()=>resolvePopup('declined');
}
let activePopupId=null;
async function resolvePopup(status){if(!activePopupId)return;try{await call('challenge-resolve',{id:activePopupId,status});activePopupId=null;$('#mobChallengePopup')?.classList.remove('show');await refresh()}catch(e){alert(e.message)}}
function render(events){
 lastRows=events;
 const uid=getIdentity().uid;
 const incoming=events.filter(x=>(x.to===uid&&x.type==='friend-request'&&x.status==='pending')||(x.target===uid&&x.type==='challenge'&&x.status==='pending'));
 const badge=$('#mobInboxBadge');if(badge)badge.textContent=String(incoming.length);
 const box=$('#mobInboxRows');if(box)box.innerHTML=incoming.length?incoming.map(x=>{
  const friend=x.type==='friend-request',kind=friend?'friend':'challenge',from=x.fromName||'مذاكر',label=friend?'بعتتلك طلب صداقة':'بيتحداكي في تحدي';
  return '<div class="mob-inbox-row"><div><b>'+catFor(x.from)+' '+esc(from)+'</b><small>'+label+'</small></div><div class="mob-inbox-actions"><button class="mob-action primary" data-inbox-action="accept" data-id="'+x.id+'" data-type="'+kind+'">موافقة</button><button class="mob-action" data-inbox-action="decline" data-id="'+x.id+'" data-type="'+kind+'">رفض</button></div></div>'
 }).join(''):'<p class="empty">مفيش طلبات جديدة حاليًا 💗</p>';
 const challenge=incoming.find(x=>x.type==='challenge');
 const popup=$('#mobChallengePopup');
 if(challenge&&popup){activePopupId=challenge.id;$('#mobChallengeText').textContent=(challenge.fromName||'صديقة')+' بتتحداكي! تقبلي التحدي؟';popup.classList.add('show')}
 else if(!challenge&&popup){activePopupId=null;popup.classList.remove('show')}
}
async function refresh(){
 if(busy||document.visibilityState==='hidden')return;busy=true;
 try{const data=await call('snapshot');const rows=[...(data.friendRequests||[]).map(x=>({...x,type:'friend-request'})),...(data.challenges||[])];render(rows);
  const uid=getIdentity().uid;for(const x of rows){if(x.target===uid&&x.status==='pending'&&!seen.has(x.id)){seen.add(x.id);if('Notification'in window&&Notification.permission==='granted'){try{new Notification(x.type==='friend-request'?'طلب صداقة جديد':'تحدي جديد 🏆',{body:(x.fromName||'حد')+(x.type==='friend-request'?' بعتلك طلب صداقة':' بيتحداكي'),tag:x.id})}catch{}}}}
 }catch{}finally{busy=false}
}
function init(){
 addInbox();refresh();setInterval(refresh,5000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(init,1300));else setTimeout(init,1300);
let pinchStart=null,lastPinchAt=0;
document.addEventListener('touchstart',e=>{if(e.touches.length===2&&$('#mobReader.open'))pinchStart=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)},{passive:true});
document.addEventListener('touchmove',e=>{if(!pinchStart||e.touches.length!==2||!$('#mobReader.open'))return;const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY),delta=d-pinchStart;if(Math.abs(delta)>38&&Date.now()-lastPinchAt>140){document.getElementById(delta>0?'readerZoomIn':'readerZoomOut')?.click();pinchStart=d;lastPinchAt=Date.now()}},{passive:true});
document.addEventListener('touchend',e=>{if(e.touches.length<2)pinchStart=null},{passive:true});
})();