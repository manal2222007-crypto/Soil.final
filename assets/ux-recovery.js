(()=>{'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>\"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[ch]));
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
 if(reader&&!document.body.dataset.mobReaderOpenedThisLoad){reader.classList.remove('open');reader.style.display='none';document.body.style.overflow='';}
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
#mobReader .reader-main{display:flex!important;flex-direction:column!important;flex:1 1 auto!important;min-height:0!important;width:100%!important}
#mobReader .reader-stage{display:flex!important;flex:1 1 auto!important;min-height:0!important;height:auto!important;width:100%!important;overflow:auto!important;justify-content:center!important;align-items:flex-start!important;padding:8px!important;touch-action:pan-x pan-y}
#mobReader .reader-page{margin:0 auto!important;max-width:100%!important;flex:0 0 auto}
#mobReader .reader-side{position:static!important;z-index:auto!important;width:100%!important;max-height:30vh!important;flex:0 0 auto!important;box-shadow:none!important;border-radius:0!important}
#mobReader .reader-side.collapsed{display:none!important}
#mobReader.open{display:flex!important}
@media(max-width:760px){#mobReader .reader-stage{height:auto!important;min-height:0!important}}
`;
document.head.append(style);
let seen=new Set(),busy=false,lastRows=[];
function getIdentity(){return{uid:localStorage.getItem('mob_uid')||'',authKey:localStorage.getItem('mob_uid_secret')||'',name:localStorage.getItem('mob_name')||'مذاكر'}}
async function call(action,extra={}){const identity=getIdentity();const r=await fetch('/api/social',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({...identity,action,...extra})});const data=await r.json().catch(()=>({}));if(!r.ok)throw new Error(data.error||'تعذر تحديث الطلبات');return data}
function addInbox(){
 const bar=$('#mobCommunityBar')||$('.topbar');if(bar&&!$('#mobInboxButton')){
  const b=document.createElement('button');b.id='mobInboxButton';b.className='mob-action';b.type='button';b.innerHTML='🔔 الطلبات <span id="mobInboxBadge">0</span>';
  b.onclick=()=>{if(typeof window.navigate==='function')window.navigate('friends');$('#mobRequestsPanel')?.scrollIntoView({behavior:'smooth',block:'start'})};bar.append(b);
 }
 const head=$('.top-actions');if(head&&!$('#mobProfileChip')){
  const chip=document.createElement('span');chip.id='mobProfileChip';chip.innerHTML='<span style="font-size:18px">'+avatar+'</span><span></span>';chip.querySelector('span:last-child').textContent=localStorage.getItem('mob_name')||'مذاكر';head.prepend(chip);
 }
 const page=$('#view-friends');if(page&&!$('#mobRequestsPanel')){
  const panel=document.createElement('section');panel.id='mobRequestsPanel';panel.innerHTML='<h3>🔔 طلبات الصداقة والتحديات</h3><div id="mobInboxRows"><p class="empty">جاري تحميل الطلبات…</p></div><div style="margin-top:12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="mob-action" id="mobEnableNotifications">تفعيل إشعارات الجهاز</button><small style="color:#907f8d">الإشعارات تحتاج سماحًا منك من المتصفح.</small></div>';
  const sub=page.querySelector('.page-sub');if(sub)sub.insertAdjacentElement('afterend',panel);else page.prepend(panel);
  panel.addEventListener('click',async e=>{
   const btn=e.target.closest('[data-inbox-action]');if(!btn)return;
   const action=btn.dataset.inboxAction,id=btn.dataset.id,type=btn.dataset.type;btn.disabled=true;
   try{await call(type==='friend'?'friend-resolve':'challenge-resolve',{id,status:action==='accept'?'accepted':'declined'});
    if(type==='friend'&&action==='accept'){
     const rows=JSON.parse(localStorage.getItem('mob_code_friends_v1')||'[]'),event=lastRows.find(x=>x.id===id);
     if(event&&event.from){const old=rows.find(x=>x.uid===event.from);const row={uid:event.from,name:event.fromName||'صديقة',status:'accepted',updatedAt:Date.now()};if(old)Object.assign(old,row);else rows.push(row);localStorage.setItem('mob_code_friends_v1',JSON.stringify(rows))}
    }
    await refresh();if(action==='accept'&&type==='challenge')setTimeout(refresh,1500);
   }catch(err){btn.disabled=false;const out=$('#mobFriendCodeStatus');if(out)out.textContent=err.message}
  });
  $('#mobEnableNotifications').onclick=async()=>{if(!('Notification'in window)){alert('المتصفح لا يدعم إشعارات الجهاز.');return}const p=await Notification.requestPermission();$('#mobEnableNotifications').textContent=p==='granted'?'الإشعارات مفعّلة ✓':'لم يتم السماح بالإشعارات'};
 }
}
function render(events){
 lastRows=events;
 const incoming=events.filter(x=>(x.to===getIdentity().uid&&x.type==='friend-request'&&x.status==='pending')||(x.target===getIdentity().uid&&x.type==='challenge'&&x.status==='pending'));
 const badge=$('#mobInboxBadge');if(badge)badge.textContent=String(incoming.length);
 const box=$('#mobInboxRows');if(!box)return;
 box.innerHTML=incoming.length?incoming.map(x=>{
  const friend=x.type==='friend-request',kind=friend?'friend':'challenge',from=x.fromName||'مذاكر',label=friend?'طلب إضافة صداقة':'دعوة تحدي مذاكرة 🏆';
  return '<div class="mob-inbox-row"><div><b>'+catFor(x.from)+' '+esc(from)+'</b><small>'+esc(label)+'</small></div><div class="mob-inbox-actions"><button class="mob-action primary" data-inbox-action="accept" data-id="'+x.id+'" data-type="'+kind+'">موافقة</button><button class="mob-action" data-inbox-action="decline" data-id="'+x.id+'" data-type="'+kind+'">رفض</button></div></div>'
 }).join(''):'<p class="empty">مفيش طلبات جديدة حاليًا. أول ما حد يبعتلك طلب أو يتحداكي هيظهر هنا 💗</p>';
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