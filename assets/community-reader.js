(()=>{'use strict';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stickers=window.MOB_STICKERS||{};
const sticker=k=>stickers[k]||stickers.happy||stickers.nerd||'';
const css="\n#mobCommunityBar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:10px 0}.mob-pill{border:1px solid #f0d8e5;background:linear-gradient(120deg,#fff2f8,#f4f0ff);color:#a94e78;border-radius:999px;padding:8px 12px;font-size:11px;font-weight:800}.mob-action{border:1px solid #efd9e6;background:#fff;border-radius:12px;padding:9px 12px;color:#8c5472;font-weight:800;cursor:pointer}.mob-action.primary{background:linear-gradient(120deg,#ed83b0,#b5a2e7);color:white;border:0}\n#mobReaction{position:fixed;z-index:99999;inset:auto 18px 90px auto;display:flex;align-items:center;gap:10px;padding:12px 16px;border-radius:22px;background:#fff;box-shadow:0 12px 40px #75415c30;border:1px solid #f2d6e5;opacity:0;transform:translateY(20px) scale(.94);pointer-events:none;transition:.25s;max-width:min(90vw,330px)}#mobReaction.show{opacity:1;transform:translateY(0) scale(1)}#mobReaction img{width:66px;height:66px;object-fit:contain}#mobReaction b{font-size:13px;color:#9c4d76}\n#mobThemeToggle,#mobLayoutToggle{position:fixed;z-index:1000;left:14px;bottom:88px;border-radius:50px;padding:10px 13px;background:#fff;border:1px solid #eed8e4;box-shadow:0 5px 20px #55304418;color:#9c5279;font-weight:900}#mobLayoutToggle{bottom:140px}\nbody.mob-dark{background:#17141d!important;color:#f6edf5!important}body.mob-dark .panel,body.mob-dark .lesson-card,body.mob-dark .file-card,body.mob-dark .mob-section,body.mob-dark .mob-essay,body.mob-dark .assistant-box,body.mob-dark .mob-player,body.mob-dark .mob-map-card,body.mob-dark .mob-review{background:#24202b!important;color:#f6edf5!important;border-color:#443847!important}body.mob-dark input,body.mob-dark textarea,body.mob-dark select{background:#2e2835!important;color:#f6edf5!important;border-color:#514254!important}body.mob-dark p,body.mob-dark .page-sub{color:#c6b7c8!important}body.mob-landscape .lesson-grid{grid-template-columns:repeat(3,minmax(0,1fr))}\n#mobReader{position:fixed;inset:0;z-index:99990;background:#f7f1f6;display:none;flex-direction:column;color:#514455}#mobReader.open{display:flex}#mobReader .reader-head{display:flex;gap:7px;align-items:center;flex-wrap:wrap;padding:9px;background:#fff;border-bottom:1px solid #e9dce5}#mobReader .reader-head button,#mobReader .reader-head select{border:1px solid #ead5e1;background:#fff;border-radius:9px;padding:7px 9px;color:#88516f;font-weight:700;font-size:12px}#mobReader .reader-main{display:grid;grid-template-columns:minmax(0,1fr) 290px;min-height:0;flex:1}#mobReader .reader-stage{overflow:auto;display:flex;justify-content:center;align-items:flex-start;padding:14px;background:#eee8ef}#mobReader .reader-page{position:relative;background:white;box-shadow:0 4px 22px #33223824;max-width:100%}#mobReader canvas{display:block;max-width:100%;height:auto}#mobReader #readerInk{position:absolute;inset:0;width:100%;height:100%;touch-action:none}#mobReader .reader-side{background:#fff;padding:12px;overflow:auto;border-right:1px solid #eadce5}#mobReader .reader-side textarea{width:100%;min-height:86px;border:1px solid #ead5e1;border-radius:10px;padding:9px;line-height:1.8}#mobReader .reader-status{font-size:11px;color:#876e81;line-height:1.8;margin:8px 0}\n@media(max-width:760px){#mobReader .reader-main{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto}#mobReader .reader-side{max-height:34vh;border-right:0;border-top:1px solid #eadce5}}@media(orientation:landscape) and (max-width:900px){#mobReader .reader-main{grid-template-columns:minmax(0,1fr) 245px;grid-template-rows:1fr}#mobReader .reader-side{max-height:none;border-top:0;border-right:1px solid #eadce5}}\n";
const st=document.createElement('style');st.textContent=css+"#mobReader .reader-side.collapsed{display:none!important}#readerAssistantToggle{border-radius:10px;background:#fff0f6!important;color:#a34e7a!important;font-size:16px!important;padding:7px 10px!important}"+"\n#mobThemeToggle,#mobLayoutToggle{position:static!important;bottom:auto!important;left:auto!important}\n.mob-settings-card,.mob-challenge-card{background:#fff;color:#594555;border:1px solid #f1dce6;border-radius:22px;padding:18px;width:min(100%,430px);max-height:85vh;overflow:auto;box-shadow:0 18px 55px #56344b30}\n.mob-settings-head,.mob-settings-row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}\n.mob-settings-head button{background:#fff1f7;border-radius:50%;padding:8px 12px;color:#9c5279}\n#mobSettings label{display:grid;gap:7px;font-size:12px;font-weight:800;margin:14px 0}\n#mobSettings input{border:1px solid #efd9e6;border-radius:12px;padding:11px;width:100%;background:#fff}\n.mob-settings-note{font-size:11px;color:#8e7b8a;line-height:1.8;margin:12px 0 0}\n.mob-challenge-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:15px 0}.mob-challenge-actions button{min-height:52px}\n.mob-challenge-progress{padding:11px;border-radius:13px;background:#fff0f6;color:#9c5279;font-weight:900;text-align:center;margin:12px 0}\n#mobChallengeDock{position:fixed;z-index:100005;left:14px;bottom:14px;border-radius:18px;padding:10px 14px;background:linear-gradient(120deg,#ed83b0,#aa99e2);color:#fff;box-shadow:0 8px 25px #9e668044;font-weight:900;display:flex;gap:7px;align-items:center}\n#mobChallengeDock span{font-size:12px}#mobDuelAI{display:grid;place-items:center}#mobDuelAI .mob-challenge-card{width:min(100%,620px);margin:auto}#mobDuelAI [data-a]{display:block;width:100%;margin:8px 0;text-align:right}\nbody.mob-dark .mob-settings-card,body.mob-dark .mob-challenge-card{background:#24202b;color:#f6edf5;border-color:#443847}body.mob-dark #mobSettings input{background:#2e2835;color:#f6edf5}\n@media(max-width:500px){.mob-challenge-actions{grid-template-columns:1fr}}\n";document.head.append(st);
function react(kind,msg){catSound(kind==='bad'?'sad':kind==='done'?'purr':'meow');let h=$('#mobReaction');if(!h){h=document.createElement('div');h.id='mobReaction';h.innerHTML='<img alt="ملصق"><b></b>';document.body.append(h)}h.querySelector('img').src=sticker(kind==='bad'?'cry':kind==='done'?'nerd':'happy');h.querySelector('b').textContent=msg;h.classList.add('show');clearTimeout(h._t);h._t=setTimeout(()=>h.classList.remove('show'),3200)}
function settingsPanel(){
 let m=$('#mobSettings');if(!m){m=document.createElement('div');m.id='mobSettings';m.innerHTML='<div class="mob-settings-card"><div class="mob-settings-head"><b>⚙️ إعدادات المبصمجتية</b><button id="mobSettingsClose">✕</button></div><label>اسمك الظاهر<input id="mobDisplayName" maxlength="24" placeholder="اكتبي اسمك من غير تسجيل"></label><button id="mobSaveName" class="mob-action primary">حفظ الاسم</button><div class="mob-settings-row"><span>🌙 الوضع الليلي</span><button id="mobThemeToggle" class="mob-action">تبديل</button></div><div class="mob-settings-row"><span>📱 اتجاه العرض</span><button id="mobLayoutToggle" class="mob-action">طولي / أفقي</button></div><div class="mob-settings-row"><span>🐱 أصوات القطط</span><button id="mobSoundToggle" class="mob-action">تشغيل / إيقاف</button></div><p class="mob-settings-note">الاسم والإعدادات محفوظة على جهازك فقط.</p></div>';m.style.cssText='position:fixed;inset:0;z-index:100010;background:#291b2a66;display:none;align-items:flex-start;justify-content:flex-end;padding:70px 12px 12px';document.body.append(m);
 $('#mobSettingsClose').onclick=()=>m.style.display='none';m.onclick=e=>{if(e.target===m)m.style.display='none'};}
 $('#mobDisplayName').value=localStorage.getItem('mob_name')||'';
 $('#mobSaveName').onclick=()=>{let n=$('#mobDisplayName').value.trim();if(!n)return;localStorage.setItem('mob_name',n);window.__mobSetDisplayName?.(n);react('good','أهلاً يا '+n+' 🐱');catSound('purr')};
 $('#mobThemeToggle').onclick=()=>{document.body.classList.toggle('mob-dark');localStorage.setItem('mob_dark',document.body.classList.contains('mob-dark')?'1':'0')};
 $('#mobLayoutToggle').onclick=()=>{document.body.classList.toggle('mob-landscape');localStorage.setItem('mob_landscape',document.body.classList.contains('mob-landscape')?'1':'0')};
 $('#mobSoundToggle').onclick=()=>{let off=localStorage.getItem('mob_sfx_enabled')==='false';localStorage.setItem('mob_sfx_enabled',off?'true':'false');$('#mobSoundToggle').textContent=off?'🔊 الأصوات شغالة':'🔇 الأصوات مغلقة';if(off)catSound('meow')};
 $('#mobThemeToggle').textContent=document.body.classList.contains('mob-dark')?'☀️ الوضع النهاري':'🌙 الوضع الليلي';$('#mobLayoutToggle').textContent=document.body.classList.contains('mob-landscape')?'↕️ رجوع للطولي':'↔️ عرض أفقي';$('#mobSoundToggle').textContent=localStorage.getItem('mob_sfx_enabled')==='false'?'🔇 الأصوات مغلقة':'🔊 الأصوات شغالة';
}
function challengePanel(){
 let m=$('#mobChallengePanel');if(!m){m=document.createElement('div');m.id='mobChallengePanel';m.innerHTML='<div class="mob-challenge-card"><div class="mob-settings-head"><div><small>المبصمجتية • تحديات المذاكرة</small><h2>اختاري منافسك 🏆</h2></div><button id="mobChallengeClose">✕</button></div><p id="mobChallengeOnline">اختاري غرفة أو منافس.</p><div class="mob-challenge-actions"><button id="mobCreateRoom" class="mob-action">🔐 إنشاء غرفة بكود</button><button id="mobJoinRoom" class="mob-action">🔑 دخول بكود</button><button id="mobRandomPeer" class="mob-action primary">🎲 شخص عشوائي متصل</button><button id="mobVsCat" class="mob-action">🐱 تحدي القطة الذكية</button><button id="mobOpenTimer" class="mob-action">⏱️ مؤقت جماعي</button></div><div id="mobChallengeProgress" class="mob-challenge-progress"></div><p class="mob-settings-note">تحدي الشخص العشوائي يرسل دعوة لمذاكر متصل. لو مفيش حد، تقدري تلعبي مع القطة بأسئلة بنك المنهج.</p></div>';m.style.cssText='position:fixed;inset:0;z-index:100008;background:#291b2a66;display:none;place-items:center;padding:12px';document.body.append(m);
 $('#mobChallengeClose').onclick=()=>m.style.display='none';m.onclick=e=>{if(e.target===m)m.style.display='none'};
 $('#mobCreateRoom').onclick=async()=>{let code=Math.random().toString(36).slice(2,8).toUpperCase();window.__mobChallengeAction?.('create',code);let link=location.origin+location.pathname+'?studyroom='+code,txt='كود الغرفة: '+code+'\nرابط الدخول: '+link;try{await navigator.clipboard.writeText(txt);react('good','اتنسخ كود الغرفة والرابط! 🐾')}catch(e){prompt('انسخي الكود والرابط وابعتيهم لصاحبتك:',txt)}m.style.display='none'};
 $('#mobJoinRoom').onclick=()=>{let code=prompt('اكتبي كود الغرفة:');if(code)window.__mobChallengeAction?.('join',code.trim().toUpperCase());m.style.display='none'};
 $('#mobRandomPeer').onclick=()=>{let ok=window.__mobChallengeAction?.('random');if(!ok){react('bad','مفيش حد متصل دلوقتي؛ جربي تحدي القطة 🐱');duelAI()}m.style.display='none'};
 $('#mobVsCat').onclick=()=>{duelAI();m.style.display='none'};
 $('#mobOpenTimer').onclick=()=>{$('#mobRoom')?.click();m.style.display='none'};
 }
 let stats=JSON.parse(localStorage.getItem('mob_duel_progress')||'{"wins":0,"played":0}');$('#mobChallengeProgress').textContent='تقدمك: '+stats.wins+' فوز من '+stats.played+' تحدي';
 m.style.display='grid';
}
function catSound(kind='meow'){try{if(localStorage.getItem('mob_sfx_enabled')==='false')return;let C=window.AudioContext||window.webkitAudioContext;if(!C)return;let c=window.__mobAudio||(window.__mobAudio=new C());if(c.state==='suspended')c.resume();let t=c.currentTime,o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type='sine';f.type='lowpass';f.frequency.value=1800;o.connect(f);f.connect(g);g.connect(c.destination);o.frequency.setValueAtTime(kind==='purr'?100:500,t);o.frequency.exponentialRampToValueAtTime(kind==='purr'?70:kind==='sad'?240:900,t+.16);o.frequency.exponentialRampToValueAtTime(kind==='purr'?95:420,t+.36);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.1,t+.04);g.gain.exponentialRampToValueAtTime(.001,t+.42);o.start(t);o.stop(t+.44)}catch{}}
function duelAI(){let qs=(typeof MCQS!=='undefined'?MCQS:[]).slice().sort(()=>Math.random()-.5).slice(0,10);if(!qs.length){react('bad','بنك الأسئلة غير متاح دلوقتي');return}let idx=0,me=0,cat=0,done=false,p=$('#mobDuelAI');if(!p){p=document.createElement('div');p.id='mobDuelAI';document.body.append(p)}p.style.cssText='position:fixed;inset:0;z-index:100012;background:#fff7fb;overflow:auto;padding:12px';function draw(){if(idx>=qs.length){let st=JSON.parse(localStorage.getItem('mob_duel_progress')||'{"wins":0,"played":0}');st.played++;if(me>cat)st.wins++;localStorage.setItem('mob_duel_progress',JSON.stringify(st));p.innerHTML='<div class="mob-challenge-card"><h2>🏆 '+(me>cat?'كسبتي القطة!':'القطة كسبت الجولة!')+'</h2><h3>إنتِ '+me+' — القطة '+cat+'</h3><p>تقدمك: '+st.wins+' فوز من '+st.played+' تحدي</p><button id="mobAIAgain" class="mob-action primary">تحدي جديد</button><button id="mobAIExit" class="mob-action">إغلاق</button></div>';$('#mobAIAgain').onclick=duelAI;$('#mobAIExit').onclick=()=>p.remove();return}let q=qs[idx],bot=Math.random()<.6?q[3]:Math.floor(Math.random()*q[2].length);p.innerHTML='<div class="mob-challenge-card"><button id="mobAIExit" class="mob-action">إغلاق ✕</button><small>🐱 سؤال '+(idx+1)+' من 10</small><h3>'+esc(q[1])+'</h3><div class="mob-challenge-progress">إنتِ '+me+' — القطة '+cat+'</div>'+q[2].map((x,i)=>'<button class="mob-action mob-ai-answer" data-a="'+i+'">'+esc(x)+'</button>').join('')+'<p id="mobAIExplain"></p><button id="mobAINext" class="mob-action primary" disabled>التالي</button></div>';$('#mobAIExit').onclick=()=>p.remove();p.querySelectorAll('[data-a]').forEach(btn=>btn.onclick=()=>{if(done)return;done=true;let good=+btn.dataset.a===q[3];if(good)me++;if(bot===q[3])cat++;p.querySelectorAll('[data-a]').forEach(x=>{x.disabled=true;if(+x.dataset.a===q[3])x.style.background='#d8f5e6'});$('#mobAIExplain').textContent=(good?'صح! عاش 🐾 ':'الإجابة الصحيحة اتحددت. ')+(q[4]||'')+' | القطة '+(bot===q[3]?'جاوبت صح':'غلطت');$('#mobAINext').disabled=false;catSound(good?'meow':'sad')});$('#mobAINext').onclick=()=>{idx++;done=false;draw()}}draw()}
function controls(){if(localStorage.getItem('mob_dark')==='1')document.body.classList.add('mob-dark');if(localStorage.getItem('mob_landscape')==='1')document.body.classList.add('mob-landscape');let h=$('.topbar')||$('header');if(h&&!$('#mobSettingsOpen')){let b=document.createElement('button');b.id='mobSettingsOpen';b.className='mob-action';b.textContent='⚙️ الإعدادات';b.onclick=()=>{settingsPanel();$('#mobSettings').style.display='flex'};h.querySelector('.top-actions')?.append(b)}if(!$('#mobChallengeDock')){let b=document.createElement('button');b.id='mobChallengeDock';b.innerHTML='🏆<span>التحدي</span>';b.onclick=challengePanel;document.body.append(b)}if(h&&!$('#mobCommunityBar')){let d=document.createElement('div');d.id='mobCommunityBar';d.innerHTML='<span class="mob-pill" id="mobOnlineCount">🟢 جاري الاتصال بالمذاكرين…</span><button class="mob-action" id="mobRoom">⏱️ مؤقت جماعي</button>';h.insertAdjacentElement('afterend',d)}}

let pdfDoc=null,pdfPage=1,pdfScale=1,pdfRotation=0,pdfKey='',pdfText='',pdfjs=null,inkCtx=null,activePdfUrl=null;
function readerShell(){if($('#mobReader'))return;let x=document.createElement('section');x.id='mobReader';x.innerHTML='<div class="reader-head"><b>📖 قارئ المبصمجتية</b><button id="readerClose">إغلاق ✕</button><button id="readerPrev">السابق</button><span id="readerPageNo">1 / 1</span><button id="readerNext">التالي</button><button id="readerZoomOut">−</button><span id="readerZoom">100%</span><button id="readerZoomIn">+</button><button id="readerRotate">⟳ تدوير</button><button id="readerAssistantToggle" title="اسألي المساعد عن الملف">🤖</button><select id="readerTool"><option value="pen">✏️ قلم</option><option value="highlighter">🖍️ هايلايتر</option><option value="eraser">🧽 استيكة</option><option value="hand">✋ تحريك</option></select><input id="readerColor" type="color" value="#ed4f91"><button id="readerClear">مسح الصفحة</button></div><div class="reader-main"><div class="reader-stage"><iframe id="readerNative" title="معاينة ملف PDF" style="display:none;width:100%;height:100%;min-height:65vh;flex:1;border:0;background:#fff"></iframe><div class="reader-page" id="readerPage"><canvas id="readerCanvas"></canvas><canvas id="readerInk"></canvas></div></div><aside class="reader-side collapsed"><h3>اسألي المساعد عن الصفحة 🤖</h3><p id="readerStatus" class="reader-status">افتحي PDF من جهازك.</p><textarea id="readerQuestion" placeholder="اشرحيلي الجزء ده ببساطة..."></textarea><button id="readerAsk" class="mob-action primary">اسألي عن الصفحة</button><div id="readerAnswer" class="reader-status"></div><hr><b>ملاحظاتك</b><textarea id="readerNotes" placeholder="ملاحظات الصفحة"></textarea><button id="readerSaveNotes" class="mob-action">حفظ الملاحظات</button></aside></div>';document.body.append(x)}
async function pdfLib(){if(window.pdfjsLib)return window.pdfjsLib;let urls=['https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js','https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js'];for(let url of urls){try{await new Promise((ok,no)=>{let s=document.createElement('script');s.src=url;s.onload=ok;s.onerror=no;document.head.append(s)});if(window.pdfjsLib)break}catch{}}if(!window.pdfjsLib)throw new Error('PDF.js library unavailable');pdfjs=window.pdfjsLib;pdfjs.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';return pdfjs}
function inkKey(){return 'mob_ink_'+pdfKey+'_'+pdfPage}
function saveInk(){try{localStorage.setItem(inkKey(),$('#readerInk').toDataURL('image/png'))}catch{}}
function restoreInk(){let c=$('#readerInk');inkCtx=c.getContext('2d');inkCtx.clearRect(0,0,c.width,c.height);let src=localStorage.getItem(inkKey());if(src){let im=new Image();im.onload=()=>inkCtx.drawImage(im,0,0,c.width,c.height);im.src=src}}
async function drawPage(){let page=await pdfDoc.getPage(pdfPage),v=page.getViewport({scale:pdfScale,rotation:pdfRotation}),c=$('#readerCanvas'),ink=$('#readerInk'),d=Math.min(2,devicePixelRatio||1);c.width=ink.width=v.width*d;c.height=ink.height=v.height*d;c.style.width=ink.style.width=v.width+'px';c.style.height=ink.style.height=v.height+'px';$('#readerPage').style.width=v.width+'px';$('#readerPage').style.height=v.height+'px';let ctx=c.getContext('2d');ctx.setTransform(d,0,0,d,0,0);await page.render({canvasContext:ctx,viewport:v}).promise;let tc=await page.getTextContent();pdfText=tc.items.map(x=>x.str).join(' ');$('#readerPageNo').textContent=pdfPage+' / '+pdfDoc.numPages;$('#readerZoom').textContent=Math.round(pdfScale*100)+'%';restoreInk();$('#readerNotes').value=localStorage.getItem('mob_notes_'+pdfKey+'_'+pdfPage)||''}
function bindReader(){let c=$('#readerInk'),drawing=false,last=null;const pos=e=>{let r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*c.width/r.width,y:(e.clientY-r.top)*c.height/r.height}};c.addEventListener('pointerdown',e=>{if($('#readerTool').value==='hand')return;drawing=true;last=pos(e);c.setPointerCapture(e.pointerId)});c.addEventListener('pointermove',e=>{if(!drawing)return;let p=pos(e),tool=$('#readerTool').value;inkCtx.lineCap='round';inkCtx.lineJoin='round';inkCtx.lineWidth=(tool==='highlighter'?22:tool==='eraser'?34:3.5)*(c.width/c.clientWidth);inkCtx.globalCompositeOperation=tool==='eraser'?'destination-out':'source-over';inkCtx.strokeStyle=tool==='highlighter'?'#ffe45b':$('#readerColor').value;inkCtx.globalAlpha=tool==='highlighter'?.3:1;inkCtx.beginPath();inkCtx.moveTo(last.x,last.y);inkCtx.lineTo(p.x,p.y);inkCtx.stroke();last=p});['pointerup','pointercancel','lostpointercapture'].forEach(n=>c.addEventListener(n,()=>{if(drawing){drawing=false;inkCtx.globalAlpha=1;saveInk()}}))}
function setupReader(){readerShell();if(!$('#readerInk').dataset.bound){bindReader();$('#readerInk').dataset.bound='1'}$('#readerClose').onclick=()=>{$('#mobReader').classList.remove('open');if(activePdfUrl){URL.revokeObjectURL(activePdfUrl);activePdfUrl=null}pdfDoc=null};$('#readerAssistantToggle').onclick=()=>{$('.reader-side').classList.toggle('collapsed')};document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#mobReader')?.classList.remove('open')});$('#readerPrev').onclick=()=>{if(pdfPage>1){pdfPage--;drawPage()}};$('#readerNext').onclick=()=>{if(pdfDoc&&pdfPage<pdfDoc.numPages){pdfPage++;drawPage()}};$('#readerZoomIn').onclick=()=>{pdfScale=Math.min(2.5,pdfScale+.15);drawPage()};$('#readerZoomOut').onclick=()=>{pdfScale=Math.max(.5,pdfScale-.15);drawPage()};$('#readerRotate').onclick=()=>{pdfRotation=(pdfRotation+90)%360;drawPage()};$('#readerClear').onclick=()=>{inkCtx.clearRect(0,0,$('#readerInk').width,$('#readerInk').height);saveInk()};$('#readerSaveNotes').onclick=()=>{localStorage.setItem('mob_notes_'+pdfKey+'_'+pdfPage,$('#readerNotes').value);react('good','ملاحظاتك اتحفظت!')};$('#readerAsk').onclick=async()=>{let q=$('#readerQuestion').value.trim();if(!q)return;$('#readerAnswer').textContent='براجع الصفحة…';try{let r=await fetch('/api/ask',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({question:q,context:'ملف '+pdfKey+' صفحة '+pdfPage+': '+pdfText.slice(0,9000)})});let d=await r.json();$('#readerAnswer').textContent=d.answer||pdfText.slice(0,1600)}catch{$('#readerAnswer').textContent='نص الصفحة: '+pdfText.slice(0,1600)}}}
async function openPdf(src,name,fallbackUrl){document.body.dataset.mobReaderOpenedThisLoad='1';setupReader();if(activePdfUrl){URL.revokeObjectURL(activePdfUrl);activePdfUrl=null}const file=src instanceof File?src:null;const url=file?URL.createObjectURL(file):String(src);activePdfUrl=String(url).startsWith('blob:')?url:null;$('#mobReader').classList.add('open');$('#readerStatus').textContent='جاري تحميل الملف…';pdfKey=name;const frame=$('#readerNative');const pageCanvas=$('#readerPage');if(frame){frame.src=fallbackUrl||url;frame.style.display='block'}if(pageCanvas)pageCanvas.style.display='none';try{const lib=await pdfLib();const data=file?new Uint8Array(await file.arrayBuffer()):url;const loading=file?lib.getDocument({data,disableWorker:true,isEvalSupported:false,useSystemFonts:true}):lib.getDocument({url,disableWorker:true,isEvalSupported:false,useSystemFonts:true});pdfDoc=await loading.promise;pdfPage=1;pdfScale=1;pdfRotation=0;await drawPage();if(frame)frame.style.display='none';if(pageCanvas)pageCanvas.style.display='block';$('#readerStatus').textContent='تم فتح صفحات PDF. القلم والهايلايتر والاستيكة والتكبير والمساعد جاهزين.'}catch(e){pdfDoc=null;if(pageCanvas)pageCanvas.style.display='none';if(frame){frame.src=fallbackUrl||url;frame.style.display='block'}$('#readerStatus').textContent='القارئ النصي غير متاح على هذا الملف؛ عرضته في عارض الجهاز. لو لم يظهر داخل الصفحة، استخدمي زر الفتح في تبويب جديد.'}}
function fileReader(){let v=$('#view-files');if(!v||$('#mobReaderLaunch'))return;let p=document.createElement('section');p.id='mobReaderLaunch';p.className='panel';p.style.margin='14px 0';p.innerHTML='<h3>📖 قارئ PDF الحقيقي</h3><p style="font-size:12px;line-height:1.8">افتحي ملف PDF من جهازك؛ هيظهر كصفحات PDF مرسومة مش كنص ملخبط. تقدري تكتبي بالقلم وتعملي هايلايت وتمسحي وتكبري وتصغري وتسألي المساعد عن الصفحة.</p><label id="mobPdfDrop" style="display:grid;place-items:center;gap:8px;border:2px dashed #e9b8d0;border-radius:16px;padding:18px;background:#fff7fb;cursor:pointer"><b>📄 اختاري ملف PDF أو اسحبيه هنا</b><small id="mobPdfName">لم يتم اختيار ملف بعد</small><input id="mobReaderFile" type="file" accept="application/pdf,.pdf" style="max-width:100%"></label><button id="mobReaderOpen" class="mob-action primary" style="margin-top:10px">فتح الـ PDF</button>';v.prepend(p);$('#mobReaderFile').onchange=()=>{$('#mobPdfName').textContent=$('#mobReaderFile').files[0]?.name||'لم يتم اختيار ملف بعد'};let drop=$('#mobPdfDrop');drop.ondragover=e=>{e.preventDefault();drop.style.background='#ffeaf3'};drop.ondragleave=()=>drop.style.background='#fff7fb';drop.ondrop=e=>{e.preventDefault();let f=e.dataTransfer.files[0];if(f&&(/pdf/i.test(f.type)||f.name.toLowerCase().endsWith('.pdf'))){let dt=new DataTransfer();dt.items.add(f);$('#mobReaderFile').files=dt.files;$('#mobPdfName').textContent=f.name}};$('#mobReaderOpen').onclick=()=>{let f=$('#mobReaderFile').files[0];if(!f){$('#mobReaderFile').click();return}if(!f.name.toLowerCase().endsWith('.pdf')&&f.type!=='application/pdf'){react('bad','اختاري ملف PDF بس');return}openPdf(f,f.name)}}
function quizDecor(){let area=$('#quizArea');if(area&&!area.dataset.mobDecor){area.dataset.mobDecor='1';new MutationObserver(()=>{let f=$('#quizFeedback');if(f&&f.textContent.trim()&&!f.dataset.cat){f.dataset.cat='1';let good=f.textContent.includes('إجابة صحيحة'),im=document.createElement('img');im.src=sticker(good?'happy':'crying');im.style.cssText='width:72px;height:72px;object-fit:contain;float:left;margin:4px 10px';f.prepend(im);react(good?'good':'bad',good?'إجابة صح! عاش يا بطلة 💗':'ولا يهمك، الغلط بيعلّم 🐱')}}).observe(area,{childList:true,subtree:true,characterData:true})}
 let filt=$('.mob-quiz-filter');if(filt&&!$('#mobFreshQuiz')){let b=document.createElement('button');b.id='mobFreshQuiz';b.className='mob-action';b.textContent='🔄 أسئلة جديدة';b.onclick=()=>{if(typeof MCQS!=='undefined'){let pool=MCQS.map((q,i)=>i).filter(i=>typeof quizLecture==='undefined'||quizLecture==='all'||String(MCQS[i][0])===String(quizLecture));quizPool=pool.sort(()=>Math.random()-.5);currentQuiz=0;score=0;renderQuiz();react('good','جهزتلك أسئلة جديدة!')}};filt.append(b)}
}
async function collab(){
 try{
  let ym,wm;
  try{[ym,wm]=await Promise.all([import('https://esm.sh/yjs@13.6.27'),import('https://esm.sh/y-webrtc@10.3.0?bundle')])}
  catch(loadError){throw new Error('تعذر تحميل الاتصال المباشر. افتحي المنصة مع اتصال إنترنت ثم أعيدي المحاولة.')}
  const Y=ym.default||ym,Provider=wm.WebrtcProvider||wm.default.WebrtcProvider;
  let uid=localStorage.getItem('mob_uid')||('u'+Math.random().toString(36).slice(2,11));
  localStorage.setItem('mob_uid',uid);
  let name=localStorage.getItem('mob_name')||'مذاكر '+uid.slice(-3);
  localStorage.setItem('mob_name',name);
  const doc=new Y.Doc();
  const SIGNALING_SERVERS=['wss://y-webrtc-signaling-eu.herokuapp.com','wss://y-webrtc-signaling-us.herokuapp.com','wss://y-webrtc-eu.fly.dev'];
  const provider=new Provider('mobasmagtya-open-lobby-v2',doc,{signaling:SIGNALING_SERVERS});
  const events=doc.getMap('events'),leaderboard=doc.getMap('leaderboard');
  const seen=new Set(),acceptedSeen=new Set(),friendRequestSeen=new Set(),acceptedFriendSeen=new Set();
  function peers(){
   const now=Date.now(),all=[...provider.awareness.getStates().values()].map(x=>x.profile).filter(p=>p&&p.uid&&p.active!==false);
   return [...new Map(all.map(p=>[p.uid,p])).values()];
  }
  function count(){
   const n=peers().length,e=$('#mobOnlineCount');
   if(e)e.textContent='🟢 '+n+' مذاكرين متصلين الآن';
   const c=$('#mobChallengeOnline');if(c)c.textContent=n>1?'متصل الآن '+(n-1)+' غيرك — تقدري تتحدي حد منهم.':'أنتِ متصلة الآن. مستنيين مذاكرين تانيين يدخلوا.';
  }
  function setProfile(){
   provider.awareness.setLocalStateField('profile',{uid,name,active:true,lastSeen:Date.now()});
  }
  setProfile();provider.awareness.on('change',count);count();
  document.addEventListener('visibilitychange',()=>{setProfile();count()});
  const heartbeat=setInterval(()=>{setProfile();count()},12000);
  window.__mobSetDisplayName=n=>{
   name=String(n||'').trim().slice(0,24)||('مذاكر '+uid.slice(-3));
   localStorage.setItem('mob_name',name);setProfile();
   if(roomPlayers&&roomPlayers.has(uid))roomPlayers.set(uid,name);
   react('good','أهلاً يا '+name+' 🐾');
  };
  function renderLeaderboard(){
   let box=$('#mobLeaderboard');
   if(!box){
    box=document.createElement('section');box.id='mobLeaderboard';
    box.style.cssText='position:fixed;z-index:100006;right:12px;bottom:76px;width:min(330px,calc(100vw - 24px));max-height:48vh;overflow:auto;background:#fff;border:1px solid #f0d8e5;border-radius:18px;box-shadow:0 12px 35px #65405a25;padding:13px;display:none;color:#65475a';
    document.body.append(box);
   }
   const rows=[...leaderboard.entries()].map(([id,v])=>({id,...v})).sort((a,b)=>(b.points||0)-(a.points||0)||(b.wins||0)-(a.wins||0)).slice(0,20);
   box.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center"><b>🏆 المتصدرون</b><button id="mobLeaderboardClose" class="mob-action">إغلاق</button></div>'+
    (rows.length?rows.map((r,i)=>'<div style="display:flex;justify-content:space-between;gap:8px;padding:8px;border-bottom:1px solid #f5e8ef"><span>'+(['🥇','🥈','🥉'][i]||((i+1)+'.'))+' '+esc(r.name||'مذاكر')+'</span><b>'+Number(r.points||0)+' نقطة • '+Number(r.wins||0)+' فوز</b></div>').join(''):'<p>لسه مفيش نتائج. ابدئي أول تحدي! 🐱');
   $('#mobLeaderboardClose').onclick=()=>box.style.display='none';
  }
  leaderboard.observe(renderLeaderboard);renderLeaderboard();
  if(!$('#mobLeaderboardOpen')){
   const bar=$('#mobCommunityBar');
   if(bar){const b=document.createElement('button');b.id='mobLeaderboardOpen';b.className='mob-action';b.textContent='🏆 المتصدرون';b.onclick=()=>{renderLeaderboard();$('#mobLeaderboard').style.display='block'};bar.append(b)}
  }

  const socialCss=document.createElement('style');
  socialCss.textContent='#mobFriendCodesV2{margin:14px 0;border-radius:22px}.mob-friend-code-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}.mob-friend-code-head h2{margin:0 0 6px;font-size:18px}.mob-friend-code-head p{margin:0;color:#8a7987;font-size:12px;line-height:1.9}.mob-my-code,.mob-add-code{margin-top:14px}.mob-my-code label,.mob-add-code label{display:block;font-size:12px;font-weight:800;margin-bottom:7px}.mob-my-code>div,.mob-add-code>div{display:flex;gap:8px}.mob-my-code input,.mob-add-code input{min-width:0;flex:1;border:1px solid #efd9e6;border-radius:12px;padding:11px;background:#fff;color:#594555}.mob-code-status{font-size:11px;line-height:1.8;color:#9a6882;background:#fff4f8;border-radius:12px;padding:10px;margin:12px 0}.mob-code-friends{display:grid;gap:9px;margin-top:12px}.mob-code-friend{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;border:1px solid #f1dce6;border-radius:14px;padding:11px;background:#fff}.mob-code-friend small{display:block;font-size:10px;color:#8b7a88;margin-top:3px;overflow-wrap:anywhere}.mob-code-actions{display:flex;gap:6px;flex-wrap:wrap}.mob-code-actions button{font-size:10px;padding:7px 9px}.mob-code-empty{font-size:12px;color:#8b7a88;line-height:1.8}.mob-social-modal{position:fixed;inset:0;z-index:100015;background:#24132299;display:grid;place-items:center;padding:16px}.mob-social-card{width:min(100%,380px);background:#fff;color:#594555;padding:22px;border-radius:22px;text-align:center;box-shadow:0 15px 45px #54304744}.mob-social-actions{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:16px}body.mob-dark .mob-code-friend,body.mob-dark .mob-social-card{background:#24202b;color:#f6edf5;border-color:#443847}body.mob-dark .mob-my-code input,body.mob-dark .mob-add-code input{background:#2e2835;color:#f6edf5;border-color:#514254}';
  document.head.append(socialCss);

  function invite(item){
   let m=document.createElement('div');m.style.cssText='position:fixed;z-index:100002;inset:0;background:#24132299;display:grid;place-items:center;padding:20px';
   m.innerHTML='<div style="background:white;color:#584354;padding:22px;border-radius:22px;max-width:360px;text-align:center"><div style="font-size:40px">🏆🐱</div><h3>'+esc(item.fromName)+' بتتحداكي في المذاكرة!</h3><p>تقبلي تحدي الأسئلة؟</p><button id="mobAccept" class="mob-action primary">أقبل التحدي 💪</button><button id="mobDecline" class="mob-action">مش دلوقتي</button></div>';
   document.body.append(m);
   $('#mobAccept').onclick=()=>{events.set(item.id,Object.assign({},item,{status:'accepted',targetName:name,acceptedAt:Date.now()}));m.remove();duel(item.room,item.fromName)};
   $('#mobDecline').onclick=()=>{events.set(item.id,Object.assign({},item,{status:'declined'}));m.remove()};
  }
  events.observe(ev=>{
   for(const [k] of ev.changes.keys){
    const x=events.get(k);if(!x)continue;
    if(x.target===uid&&x.type==='challenge'&&x.status==='pending'&&!seen.has(k)){seen.add(k);invite(x)}
    if(x.from===uid&&x.type==='challenge'&&x.status==='accepted'&&!acceptedSeen.has(k)){acceptedSeen.add(k);duel(x.room,x.targetName||'صديقتك')}
    if(x.target===uid&&x.type==='friend-request'&&x.status==='pending'&&!friendRequestSeen.has(k)){friendRequestSeen.add(k);showFriendRequest(x)}
    if(x.from===uid&&x.type==='friend-request'&&x.status==='accepted'&&!acceptedFriendSeen.has(k)){acceptedFriendSeen.add(k);saveCodeFriend(x.target,x.targetName||'صديقتك','accepted');renderCodeFriends();socialStatus('صديقتك قبلت طلب الإضافة 💗')}
    if(x.from===uid&&x.type==='friend-request'&&x.status==='declined'){socialStatus('طلب الصداقة اترفض؛ تقدري تبعتيه مرة تانية لاحقًا.')}
   }
  });
  let roomDoc=null,roomProvider=null,roomMap=null,roomPlayers=null,roomScores=null,roomAnswers=null,roomNext=null,roomTimer=null,activeRoomCode=null;
  function joinRoom(code,type){
   if(roomTimer){clearInterval(roomTimer);roomTimer=null}
   if(roomProvider){roomProvider.awareness.setLocalState(null);roomProvider.destroy()}
   roomDoc=new Y.Doc();
   roomProvider=new Provider('mobasmagtya-'+type+'-'+code,roomDoc,{signaling:SIGNALING_SERVERS});
   roomProvider.awareness.setLocalStateField('profile',{uid,name,active:true});
   roomMap=roomDoc.getMap('roomMeta');roomPlayers=roomDoc.getMap('players');roomScores=roomDoc.getMap('scores');
   roomAnswers=roomDoc.getMap('answers');roomNext=roomDoc.getMap('nextVotes');
   activeRoomCode=code;
   roomPlayers.set(uid,name);
   return roomMap;
  }
  function questionList(code){
   const qs=typeof MCQS!=='undefined'?MCQS:[];
   let seed=0;for(let i=0;i<code.length;i++)seed=(seed*31+code.charCodeAt(i))>>>0;
   let a=qs.map((q,i)=>i);
   for(let i=a.length-1;i>0;i--){seed=(seed*1664525+1013904223)>>>0;const k=seed%(i+1);[a[i],a[k]]=[a[k],a[i]]}
   return a.slice(0,Math.min(10,a.length)).map(i=>qs[i]).filter(q=>q&&Array.isArray(q[2])&&q[2].length);
  }
  function duel(code,other){
   code=String(code||'').trim().toUpperCase();if(!code)return;
   joinRoom(code,'duel');
   const qs=questionList(code);
   function draw(){
    const p=$('#mobDuel')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'mobDuel'}));
    p.style.cssText='position:fixed;inset:0;z-index:99995;background:#fff7fb;overflow:auto;padding:18px;color:#594555';
    const people=[...roomPlayers.entries()],names=people.map(x=>x[1]),opponents=people.filter(x=>x[0]!==uid);
    const idx=Number(roomMap.get('idx')||0),score=Number(roomScores.get(uid)||0),otherScore=opponents.reduce((n,x)=>n+Number(roomScores.get(x[0])||0),0);
    const opp=opponents[0],q=qs[idx],answerKey=idx+':'+uid,otherAnswer=opp?roomAnswers.get(idx+':'+opp[0]):undefined,myAnswer=roomAnswers.get(answerKey);
    const myVote=roomNext.get(idx+':'+uid),otherVote=opp?roomNext.get(idx+':'+opp[0]):undefined;
    if(idx>=qs.length){
     if(!roomMap.get('result-'+uid)){
      roomMap.set('result-'+uid,true);
      const old=leaderboard.get(uid)||{name,points:0,wins:0,played:0};
      const won=score>otherScore;
      leaderboard.set(uid,{name,points:Number(old.points||0)+score,wins:Number(old.wins||0)+(won?1:0),played:Number(old.played||0)+1});
      const stats=JSON.parse(localStorage.getItem('mob_duel_progress')||'{"wins":0,"played":0}');
      stats.played++;if(won)stats.wins++;localStorage.setItem('mob_duel_progress',JSON.stringify(stats));
     }
     p.innerHTML='<div style="max-width:650px;margin:35px auto;background:white;padding:25px;border-radius:24px;text-align:center"><div style="font-size:55px">🏆🐱</div><h2>'+(score===otherScore?'تعادل جامد! 🤝':score>otherScore?'كسبتي التحدي يا بطلة! 🏆':'المنافس كسب الجولة.. نعيدها؟ 💪')+'</h2><h3>'+esc(name)+' '+score+' — '+esc(opp?.[1]||other)+' '+otherScore+'</h3><p>الترتيب بيتحدث في قائمة المتصدرين.</p><button id="mobDuelExit" class="mob-action">إغلاق</button></div>';
     $('#mobDuelExit').onclick=()=>p.remove();return;
    }
    const ready=people.length>=2,options=q?.[2]||[];
    p.innerHTML='<div style="max-width:700px;margin:auto;background:#fff;border:1px solid #f0dce7;border-radius:22px;padding:18px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><button id="mobDuelExit" class="mob-action">خروج</button><b>🏆 تحدي المبصمجتية</b><span class="mob-pill">غرفة '+esc(code)+'</span></div><h3>'+esc(name)+' ضد '+esc(opp?.[1]||other)+'</h3><p>👥 اللاعبون: '+people.length+'/2 — '+names.map(esc).join(' • ')+'</p><h3>⭐ نقاطك: '+score+' — نقاط المنافس: '+otherScore+'</h3><div style="height:7px;background:#f6e5ee;border-radius:9px;overflow:hidden"><div style="height:100%;width:'+((idx/qs.length)*100)+'%;background:#e77cac"></div></div><p>السؤال '+(idx+1)+' من '+qs.length+'</p>'+
    (!ready?'<div class="mob-challenge-progress">الغرفة اتفتحت. ابعتي الكود لصاحبتك؛ أول ما تدخل هيظهر السؤال تلقائيًا.</div>':
     '<h3>'+esc(q?.[1]||'السؤال')+'</h3>'+options.map((x,i)=>'<button class="mob-action" data-da="'+i+'" '+(myAnswer!==undefined?'disabled':'')+' style="display:block;width:100%;margin:8px 0;text-align:right;'+(myAnswer===i?'background:#fff0f6;border-color:#e77cac':'')+'">'+esc(x)+'</button>').join('')+
     (myAnswer!==undefined?'<p class="mob-challenge-progress">'+(myAnswer===q[3]?'✅ إجابة صحيحة!':'💗 اتسجلت إجابتك. راجعي الإجابة الصحيحة: '+esc(options[q[3]]||''))+'</p>':'<p>اختاري إجابتك؛ تقدري تجاوبِي من غير انتظار الطرف التاني.</p>')+
     (myAnswer!==undefined&&otherAnswer!==undefined?'<div style="padding:12px;background:#f3f8f1;border-radius:12px"><b>التصحيح:</b> '+esc(options[q[3]]||'')+'<p>'+esc(q[4]||'راجعي شرح المحاضرة لتثبيت المعلومة.')+'</p></div>':'<p>'+(myAnswer!==undefined?'إجابتك اتسجلت؛ مستنيين المنافس يجاوب.':otherAnswer!==undefined?'المنافس جاوب؛ دورك تختاري.':'كل واحد يجاوب وقت ما يكون جاهز.')+'</p>')+
     '<button id="mobDuelNext" class="mob-action primary" '+(myAnswer===undefined||otherAnswer===undefined||myVote?'disabled':'')+'>'+(myVote?'مستنيين المنافس يدوس التالي':otherVote?'التالي — المنافس جاهز':'التالي بعد ما تجاوبوا')+'</button>')+
    '</div>';
    $('#mobDuelExit').onclick=()=>{p.remove()};
    p.querySelectorAll('[data-da]').forEach(btn=>btn.onclick=()=>{
     const key=idx+':'+uid;if(roomAnswers.has(key))return;
     const selected=Number(btn.dataset.da);roomAnswers.set(key,selected);
     if(selected===q[3])roomScores.set(uid,Number(roomScores.get(uid)||0)+1);
     draw();
    });
    $('#mobDuelNext')?.addEventListener('click',()=>{
     if(roomAnswers.get(idx+':'+uid)===undefined||!opp||roomAnswers.get(idx+':'+opp[0])===undefined)return;
     roomNext.set(idx+':'+uid,true);
     if(roomNext.get(idx+':'+opp[0])){
      roomMap.set('idx',idx+1);
     }
     draw();
    });
   }
   const refresh=()=>draw();
   roomMap.observe(refresh);roomPlayers.observe(refresh);roomScores.observe(refresh);roomAnswers.observe(refresh);roomNext.observe(refresh);
   roomProvider.awareness.on('change',refresh);
   draw();
  }

  const CODE_FRIENDS_KEY='mob_code_friends_v1';
  const getCodeFriends=()=>{try{return JSON.parse(localStorage.getItem(CODE_FRIENDS_KEY)||'[]')}catch{return []}};
  const setCodeFriends=items=>localStorage.setItem(CODE_FRIENDS_KEY,JSON.stringify(items));
  const socialStatus=message=>{const el=$('#mobFriendCodeStatus');if(el)el.textContent=message};
  function saveCodeFriend(code,friendName,status='accepted'){
   const id=String(code||'').trim();if(!id||id===uid)return;
   const rows=getCodeFriends(),at=rows.findIndex(x=>x.uid===id);
   const row={uid:id,name:String(friendName||'صديقة').slice(0,30),status,updatedAt:Date.now()};
   if(at>=0)rows[at]={...rows[at],...row};else rows.push(row);
   setCodeFriends(rows);
  }
  function renderCodeFriends(){
   const list=$('#mobFriendCodesList');if(!list)return;
   const online=peers(),friends=getCodeFriends();
   list.innerHTML=friends.length?friends.map(f=>{
    const p=online.find(x=>x.uid===f.uid),isOnline=!!p;
    const label=isOnline?'🟢 متصلة الآن':f.status==='pending'?'🕓 طلب الإضافة مُرسل':'⚪ غير متصلة';
    return '<div class="mob-code-friend"><div><b>'+esc(p?.name||f.name||'صديقة')+'</b><small>'+label+' • كود: '+esc(f.uid)+'</small></div><div class="mob-code-actions"><button class="mob-action primary" data-code-challenge="'+esc(f.uid)+'" '+(!isOnline?'disabled':'')+'>تحدي 🏆</button><button class="mob-action" data-code-remove="'+esc(f.uid)+'">حذف</button></div></div>';
   }).join(''):'<p class="mob-code-empty">لسه مفيش أصدقاء. خدي كود صديقتك وأضيفيه هنا، وهي هتستقبل طلب الإضافة.</p>';
   list.querySelectorAll('[data-code-challenge]').forEach(button=>button.onclick=()=>{
    const target=button.dataset.codeChallenge;
    if(!peers().some(p=>p.uid===target)){socialStatus('صديقتك مش متصلة الآن. جربي لما تدخل.');return}
    const id='c'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),room=Math.random().toString(36).slice(2,9).toUpperCase();
    events.set(id,{id,type:'challenge',target,from:uid,fromName:name,room,status:'pending',createdAt:Date.now()});
    socialStatus('اتبعث طلب التحدي لصديقتك. أول ما توافق، التحدي هيفتح عندكم تلقائيًا.');
   });
   list.querySelectorAll('[data-code-remove]').forEach(button=>button.onclick=()=>{
    setCodeFriends(getCodeFriends().filter(x=>x.uid!==button.dataset.codeRemove));renderCodeFriends();socialStatus('اتحذف الصديق من قائمتك على الجهاز ده.');
   });
  }
  function showFriendRequest(item){
   let modal=document.createElement('div');modal.className='mob-social-modal';
   modal.innerHTML='<div class="mob-social-card"><div style="font-size:38px">💌</div><h3>'+esc(item.fromName||'طالبة')+' بعتتلك طلب صداقة</h3><p>تضيفيها عندك وتظهروا لبعض في قائمة الأصدقاء؟</p><div class="mob-social-actions"><button id="mobFriendAccept" class="mob-action primary">قبول الطلب</button><button id="mobFriendDecline" class="mob-action">رفض</button></div></div>';
   document.body.append(modal);
   $('#mobFriendAccept').onclick=()=>{events.set(item.id,{...item,status:'accepted',targetName:name,acceptedAt:Date.now()});saveCodeFriend(item.from,item.fromName||'صديقة','accepted');renderCodeFriends();modal.remove();socialStatus('تم قبول طلب الصداقة. تقدري تبعتي تحدي دلوقتي 💗')};
   $('#mobFriendDecline').onclick=()=>{events.set(item.id,{...item,status:'declined'});modal.remove();socialStatus('تم رفض طلب الصداقة.')};
  }
  function sendFriendRequest(friend){
   if(friend.requestId||friend.status==='accepted')return;
   const id='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
   events.set(id,{id,type:'friend-request',target:friend.uid,from:uid,fromName:name,status:'pending',createdAt:Date.now()});
   const rows=getCodeFriends(),i=rows.findIndex(x=>x.uid===friend.uid);
   if(i>=0){rows[i].requestId=id;rows[i].status='pending';rows[i].updatedAt=Date.now();setCodeFriends(rows)}
   socialStatus('طلب الصداقة اتبعت. هيظهر عندك كصديق بعد ما توافق.');
  }
  function mountCodeFriends(){
   const page=$('#view-friends');if(!page||$('#mobFriendCodesV2'))return;
   ['friendCreateRoom','friendNameInput','friendStartQuiz','friendTimerStart'].forEach(id=>{const panel=$('#'+id)?.closest('.panel');if(panel)panel.style.display='none'});
   const section=document.createElement('section');section.id='mobFriendCodesV2';section.className='panel mob-friend-code-panel';
   section.innerHTML='<div class="mob-friend-code-head"><div><h2>أصحابك في المبصمجتية 💗</h2><p>ضيفي صاحبتك بكودها مرة واحدة، وبعدها تقدري تبعتي لها تحدي مباشر من غير ما تدخلوا غرفة يدويًا.</p></div><span class="mob-pill" id="mobFriendOnlineBadge">🟢 متصل</span></div><div class="mob-my-code"><label>كودك الدائم</label><div><input id="mobMyFriendCode" readonly><button id="mobCopyFriendCode" class="mob-action">نسخ الكود</button></div></div><div class="mob-add-code"><label for="mobFriendCodeInput">كود صديقتك</label><div><input id="mobFriendCodeInput" autocomplete="off" spellcheck="false" placeholder="الصقي كود صديقتك هنا"><button id="mobAddFriendByCode" class="mob-action primary">إرسال طلب الصداقة</button></div></div><p id="mobFriendCodeStatus" class="mob-code-status">كل واحدة تبعت كودها للتانية مرة واحدة، وبعد قبول الطلب هتظهروا في قائمة الأصدقاء.</p><div id="mobFriendCodesList" class="mob-code-friends"></div></section>';
   const sub=page.querySelector('.page-sub');if(sub)sub.insertAdjacentElement('afterend',section);else page.prepend(section);
   $('#mobMyFriendCode').value=uid;
   $('#mobCopyFriendCode').onclick=async()=>{try{await navigator.clipboard.writeText(uid);socialStatus('اتنسخ كودك. ابعتيه لصديقتك 🌸')}catch{prompt('انسخي كودك وابعتيه لصديقتك:',uid)}};
   $('#mobAddFriendByCode').onclick=()=>{
    const code=$('#mobFriendCodeInput').value.trim();
    if(!code){socialStatus('الصقي كود صديقتك الأول.');return}
    if(code===uid){socialStatus('ده كودك إنتِ؛ اكتبي كود صديقتك.');return}
    if(getCodeFriends().some(x=>x.uid===code)){socialStatus('الكود ده موجود عندك بالفعل.');return}
    const profile=peers().find(p=>p.uid===code);
    saveCodeFriend(code,profile?.name||'صديقة','waiting');
    $('#mobFriendCodeInput').value='';
    const friend=getCodeFriends().find(x=>x.uid===code);
    if(profile)sendFriendRequest(friend);
    else socialStatus('اتحفظ الكود. أول ما صديقتك تدخل أونلاين هيظهر عندك وتقدري تبعتي لها طلب الإضافة.');
    renderCodeFriends();
   };
   renderCodeFriends();
  }
  function refreshWaitingFriendRequests(){
   const online=peers(),rows=getCodeFriends();
   rows.forEach(friend=>{if(friend.status==='waiting'&&online.some(p=>p.uid===friend.uid))sendFriendRequest(friend)});
   renderCodeFriends();
  }
  provider.awareness.on('change',()=>{refreshWaitingFriendRequests()});
  setTimeout(mountCodeFriends,100);
  setTimeout(refreshWaitingFriendRequests,1200);

  window.__mobChallengeAction=(mode,code)=>{
   if(mode==='create'||mode==='join'){
    const c=String(code||'').trim().toUpperCase()||Math.random().toString(36).slice(2,8).toUpperCase();
    duel(c,'منافسك');return c;
   }
   const p=peers().filter(x=>x.uid!==uid);
   if(!p.length){react('bad','مش ظاهر عندي مذاكر تاني متصل دلوقتي. جربي تحديث الصفحة على الجهازين.');return false}
   const target=p[Math.floor(Math.random()*p.length)],room=Math.random().toString(36).slice(2,9).toUpperCase(),id='e'+Date.now()+uid;
   events.set(id,{id,type:'challenge',target:target.uid,from:uid,fromName:name,room,status:'pending'});
   react('good','بعتنا التحدي لـ '+target.name+' 🐾');return true;
  };
  $('#mobChallenge')?.addEventListener('click',()=>window.__mobChallengeAction('random'));
  $('#mobRoom')?.addEventListener('click',()=>{
   const code=prompt('اكتبي كود غرفة المؤقت أو اتركيه فارغًا لإنشاء غرفة:',window.__mobPendingRoom||'');
   window.__mobPendingRoom='';if(code===null)return;
   const c=code.trim()||Math.random().toString(36).slice(2,8).toUpperCase(),map=joinRoom(c,'timer');
   if(!map.get('timer'))map.set('timer',{remaining:1500,running:false,endAt:0});
   let p=document.createElement('div');p.id='mobSharedTimer';p.style.cssText='position:fixed;inset:0;z-index:99994;background:#fff7fb;padding:20px;overflow:auto';
   p.innerHTML='<div style="max-width:480px;margin:25px auto;background:white;padding:22px;border-radius:22px;text-align:center"><button id="mobTimerExit" class="mob-action">إغلاق</button><h2>⏱️ مؤقت جماعي</h2><p>كود الغرفة: <b id="mobTimerCode">'+esc(c)+'</b></p><button id="mobCopyRoom" class="mob-action">نسخ الكود والرابط</button><h1 id="mobSharedClock" style="font-size:56px;color:#d85f98">25:00</h1><button id="mobSharedStart" class="mob-action primary">ابدئي / إيقاف</button><button id="mobSharedReset" class="mob-action">إعادة 25 دقيقة</button></div>';
   document.body.append(p);
   $('#mobTimerExit').onclick=()=>p.remove();
   $('#mobCopyRoom').onclick=async()=>{const text='كود الغرفة: '+c+'\n'+location.origin+location.pathname+'?studyroom='+c;try{await navigator.clipboard.writeText(text);react('good','اتنسخ الكود والرابط!')}catch(e){prompt('انسخي الرابط والكود:',text)}};
   $('#mobSharedStart').onclick=()=>{let t=map.get('timer')||{},left=t.running?Math.max(0,Math.ceil((t.endAt-Date.now())/1000)):(t.remaining||1500);map.set('timer',{running:!t.running,remaining:left,endAt:!t.running?Date.now()+left*1000:0})};
   $('#mobSharedReset').onclick=()=>map.set('timer',{remaining:1500,running:false,endAt:0});
   if(roomTimer)clearInterval(roomTimer);
   roomTimer=setInterval(()=>{let t=map.get('timer')||{},n=t.running?Math.max(0,Math.ceil((t.endAt-Date.now())/1000)):(t.remaining||1500);$('#mobSharedClock')&&($('#mobSharedClock').textContent=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0'));if(t.running&&n===0)map.set('timer',{remaining:0,running:false,endAt:0})},500);
  });
  const url=new URLSearchParams(location.search),joinCode=url.get('duel')||url.get('studyroom');
  if(joinCode)setTimeout(()=>duel(joinCode,'منافسك'),1300);
 }catch(e){
  const x=$('#mobOnlineCount');if(x)x.textContent='⚠️ تعذر الاتصال المباشر؛ أعيدي تحميل الصفحة.';
  console.warn('Community connection failed',e);
 }
}


function platformFixes(){
 const style=document.createElement('style');
 style.textContent='#mobNotebook{margin:16px 0;border:1px solid #efdce6;border-radius:20px;padding:16px;background:#fff;box-shadow:0 10px 28px #9e668018}#mobNotebook textarea{display:block;width:100%;min-height:155px;resize:vertical;border:1px solid #edd8e4;border-radius:14px;padding:12px;font:inherit;font-size:13px;line-height:1.9;outline:none;background:#fffafd;color:#473b49}#mobNotebook .mob-notebook-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px}#mobNotebook small{color:#8e7c8a;font-size:10px}body.mob-dark #mobNotebook{background:#24202b;border-color:#443847}body.mob-dark #mobNotebook textarea{background:#2e2835;color:#f6edf5;border-color:#514254}';
 document.head.append(style);

 function renderHostedPdfCards(){
  const grid=$('#fileGrid');if(!grid||typeof FILES==='undefined')return;
  grid.replaceChildren();
  FILES.forEach(file=>{
   const article=document.createElement('article');article.className='file-card';
   const icon=document.createElement('div');icon.className='file-icon';icon.textContent=file[3]||'📄';
   const body=document.createElement('div');body.style.minWidth='0';body.style.flex='1';
   const title=document.createElement('h3');title.textContent=file[0];
   const subtitle=document.createElement('p');subtitle.textContent=file[1];
   const actions=document.createElement('div');actions.className='hero-actions';
   const open=document.createElement('button');open.type='button';open.className='btn';open.textContent='📖 فتح الملف بالقلم والملاحظات';
   open.addEventListener('click',()=>openPdf(file[2],file[0],file[4]));
   const external=document.createElement('a');external.className='btn secondary';external.href=file[4]||file[2];external.target='_blank';external.rel='noopener';external.textContent='فتح في Google Drive';
   actions.append(open,external);body.append(title,subtitle,actions);article.append(icon,body);grid.append(article);
  });
  window.renderFiles=renderHostedPdfCards;
 }
 function mountNotebook(){
  const view=$('#view-files');if(!view||$('#mobNotebook'))return;
  const box=document.createElement('section');box.id='mobNotebook';box.innerHTML='<div class="mob-notebook-top"><div><b>✏️ دفتر ملاحظات الأراضي</b><br><small>اكتبي أي ملاحظة أو تلخيص؛ الحفظ تلقائي على نفس الجهاز.</small></div><span id="mobNotebookState">محفوظ تلقائيًا</span></div><textarea id="mobNotebookText" placeholder="اكتبي ملاحظاتك هنا…"></textarea>';
  const fileGrid=$('#fileGrid');if(fileGrid)fileGrid.insertAdjacentElement('beforebegin',box);else view.append(box);
  const area=$('#mobNotebookText'),key='mob_general_notes_v1';area.value=localStorage.getItem(key)||'';
  let saveTimer=null;area.addEventListener('input',()=>{clearTimeout(saveTimer);$('#mobNotebookState').textContent='جاري الحفظ…';saveTimer=setTimeout(()=>{localStorage.setItem(key,area.value);$('#mobNotebookState').textContent='اتحفظت ملاحظاتك ✓'},180)});
 }
 let saveStateTimer=null;
 function saveAppState(){
  try{
   const active=document.querySelector('.view.active'),view=active?.id?.replace(/^view-/,'')||'home';
   const state={view,scrollY:window.scrollY,updatedAt:Date.now()};
   const videoState=window.__mobVideoController?.state();if(videoState){state.videoUnit=videoState.unit;state.scene=videoState.scene;}
   localStorage.setItem('mob_app_last_state_v1',JSON.stringify(state));
  }catch{}
 }
 const previousNavigate=window.navigate;
 if(typeof previousNavigate==='function'&&!window.__mobSafeNavigation){
  window.__mobSafeNavigation=true;
  window.navigate=function(view){let result;try{result=previousNavigate(view)}catch(error){console.warn('Navigation recovered from a screen renderer error:',error);result=undefined}setTimeout(saveAppState,50);return result};
 }
 document.addEventListener('click',event=>{
  const nav=event.target.closest('[data-view],[data-go]');
  if(!nav)return;
  const view=nav.dataset.view||nav.dataset.go;
  if(!view||typeof window.navigate!=='function')return;
  event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();window.navigate(view);
 },true);
 window.addEventListener('scroll',()=>{clearTimeout(saveStateTimer);saveStateTimer=setTimeout(saveAppState,240)},{passive:true});
 window.addEventListener('pagehide',saveAppState);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveAppState()});

 let audioRequest=0,activeAudioUrl=null;
 function clearPreparedAudio(){
  const audio=$('#mobNarratedAudio');if(audio){audio.pause();audio.removeAttribute('src');audio.load()}
  if(activeAudioUrl){URL.revokeObjectURL(activeAudioUrl);activeAudioUrl=null}
 }
 function showAudioStatus(message,isError=false){
  const status=$('#mobSpeechStatus');if(status){status.textContent=message;status.style.color=isError?'#c34b6a':'#9a6b83'}
 }
 function sceneText(item){return [item.title,item.body,...(item.points||[]),item.recall||''].filter(Boolean).join('. ')}
 function splitClientText(value,max=8200){
  const text=String(value||'').trim(),parts=[];let start=0;
  while(start<text.length){let end=Math.min(start+max,text.length);if(end<text.length){const cut=text.lastIndexOf(' ',end);if(cut>start+max*.6)end=cut}parts.push(text.slice(start,end));start=end}
  return parts;
 }
 async function prepareNarration(fullLecture=false){
  const token=++audioRequest;clearPreparedAudio();
  const audio=$('#mobNarratedAudio');if(!audio){showAudioStatus('مشغل الصوت مش ظاهر. افتحي تبويب الفيديوهات مرة تانية.',true);return}
  const controller=window.__mobVideoController;if(!controller){showAudioStatus('مشغل المحاضرات لم يجهز بعد. أعيدي تحميل الصفحة.',true);return}const text=controller.text(fullLecture);
  if(!text.trim()){showAudioStatus('مفيش نص صوتي متاح للمشهد ده.',true);return}
  showAudioStatus(fullLecture?'جاري تجهيز صوت المحاضرة كاملة…':'جاري تجهيز صوت المشهد…');
  try{
   const pieces=[];
   for(const part of splitClientText(text)){
    const response=await fetch('/api/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:part})});
    if(!response.ok){let message='خدمة الصوت لم تستجب.';try{message=(await response.json()).error||message}catch{}throw new Error(message)}
    pieces.push(await response.blob());if(token!==audioRequest)return;
   }
   const blob=new Blob(pieces,{type:'audio/mpeg'});if(!blob.size)throw new Error('خدمة الصوت رجعت ملفًا فارغًا.');
   activeAudioUrl=URL.createObjectURL(blob);audio.src=activeAudioUrl;audio.load();audio.hidden=false;
   audio.onended=()=>showAudioStatus('انتهى الصوت. تقدري تنتقلي للمشهد التالي أو تعيدي التشغيل.');
   showAudioStatus('الصوت جاهز ✅ اضغطي ▶ في مشغل الصوت لبدء التشغيل، واستخدمي الشريط للتقديم والتأخير.');
  }catch(error){if(token===audioRequest)showAudioStatus('تعذر تجهيز الصوت: '+String(error.message||error),true)}
 }
 function startVideo(unit){
  window.navigate('videos');const controller=window.__mobVideoController;
  if(!controller){showAudioStatus('مشغل المحاضرات لم يجهز بعد. أعيدي تحميل الصفحة.',true);return}
  controller.start(unit);$('#mobVideoPlayer')?.scrollIntoView({behavior:'smooth',block:'start'});prepareNarration(true);
 }
 function changeVideoScene(delta){
  audioRequest++;clearPreparedAudio();const controller=window.__mobVideoController;if(!controller)return;
  controller.move(delta);prepareNarration(false);
 }
 document.addEventListener('click',event=>{
  const start=event.target.closest('[data-play-unit]');
  if(start){event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();startVideo(start.dataset.playUnit);return}
  const notesButton=event.target.closest('[data-video-notes]');
  if(notesButton){event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();window.navigate('lessons');if(typeof showLesson==='function')showLesson(Number(notesButton.dataset.videoNotes));return}
  const downloadButton=event.target.closest('#mobDownloadScript');
  if(downloadButton){event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();const controller=window.__mobVideoController,txt=controller?controller.text(true):'تعذر الحصول على نص المحاضرة.';const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([txt],{type:'text/plain;charset=utf-8'}));link.download='المبصمجتية-نص-محاضرة-'+(controller?.state().unit||1)+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);return}
  const prev=event.target.closest('#mobScenePrev');
  if(prev){event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();changeVideoScene(-1);return}
  const next=event.target.closest('#mobSceneNext');
  if(next){event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();changeVideoScene(1);return}
  const speak=event.target.closest('#mobSceneSpeak');
  if(speak){event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();prepareNarration(false);return}
  const full=event.target.closest('#mobPlayFullAudio');
  if(full){event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();prepareNarration(true);return}
  const stop=event.target.closest('#mobSceneStop');
  if(stop){event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();audioRequest++;clearPreparedAudio();showAudioStatus('تم إيقاف الصوت.');return}
 },true);
 window.mobOpenVideo=startVideo;
 const oldRenderVideo=window.renderVideoLessons;
 if(typeof oldRenderVideo==='function'&&!window.__mobVideoRenderWrapped){
  window.__mobVideoRenderWrapped=true;
  window.renderVideoLessons=function(){let result;try{result=oldRenderVideo()}catch(error){console.warn('Video renderer recovered; delegated controls remain active:',error)}setTimeout(()=>{if($('#mobSpeechStatus'))showAudioStatus('اختاري «ابدئي الشرح» لتجهيز الصوت، وبعدها اضغطي ▶ في مشغل الصوت. الصوت لا يبدأ تلقائيًا حتى لا يمنعه متصفح الهاتف.')},0);return result};
 }
 renderHostedPdfCards();mountNotebook();
 setTimeout(()=>{
  try{
   const saved=JSON.parse(localStorage.getItem('mob_app_last_state_v1')||'null');
   // Restore the last section, but never restore an old page scroll offset:
   // the previous section may have been much taller than this one, which can
   // push the newly loaded screen past its content on mobile.
   if(saved?.view&&document.getElementById('view-'+saved.view)){
    if(typeof window.navigate==='function')window.navigate(saved.view);
    if(Number.isFinite(saved.videoUnit)&&window.__mobVideoController)window.__mobVideoController.restore(saved.videoUnit,saved.scene);
   }
   window.scrollTo(0,0);
  }catch{}
 },1250);
}


function socialApiLayer(){
 const FRIENDS_KEY='mob_code_friends_v1',AUTH_KEY='mob_uid_secret';
 let uid=localStorage.getItem('mob_uid')||('u'+makeRandom(10));
 localStorage.setItem('mob_uid',uid);
 let authKey=localStorage.getItem(AUTH_KEY);
 if(!authKey){authKey=makeRandom(48);localStorage.setItem(AUTH_KEY,authKey)}
 let name=localStorage.getItem('mob_name')||('مذاكر '+uid.slice(-3));
 let online=[],pollBusy=false,heartbeatBusy=false,activeChallenge=null,challengeTimer=null,lastChallengeState=null;
 const promptedFriends=new Set(),promptedChallenges=new Set(),startedChallenges=new Set(),completedChallenges=new Set();
 const readFriends=()=>{try{return JSON.parse(localStorage.getItem(FRIENDS_KEY)||'[]')}catch{return []}};
 const writeFriends=rows=>localStorage.setItem(FRIENDS_KEY,JSON.stringify(rows));
 function makeRandom(length){
  const bytes=new Uint8Array(Math.ceil(length*3/4));
  if(window.crypto?.getRandomValues)window.crypto.getRandomValues(bytes);else for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(Math.random()*256);
  return btoa(String.fromCharCode(...bytes)).replace(/[+/=]/g,'').slice(0,length);
 }
 function status(message,isError=false){const el=$('#mobFriendCodeStatus');if(el){el.textContent=message;el.style.color=isError?'#c34b6a':'#9a6882'}}
 async function api(action,extra){
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);
  let response;
  try{response=await fetch('/api/social',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',signal:controller.signal,body:JSON.stringify(Object.assign({action,uid,authKey,name},extra||{}))})}
  catch(error){throw new Error(error.name==='AbortError'?'انتهت مهلة الاتصال بخدمة الأصدقاء. حاولي مرة أخرى.':'تعذر الوصول لخدمة الأصدقاء. تحققي من الإنترنت.')}
  finally{clearTimeout(timeout)}
  let data={};try{data=await response.json()}catch{}
  if(!response.ok)throw new Error(data.error||'تعذر الاتصال بخدمة الأصدقاء.');
  return data;
 }
 function saveFriend(code,friendName,state){
  const id=String(code||'').trim();if(!id||id===uid)return;
  const rows=readFriends(),index=rows.findIndex(x=>x.uid===id);
  const row={uid:id,name:String(friendName||'صديقة').slice(0,28),status:state||'accepted',updatedAt:Date.now()};
  if(index>=0)rows[index]=Object.assign({},rows[index],row);else rows.push(row);
  writeFriends(rows);
 }
 function mountFriendsPanel(){
  const page=$('#view-friends');if(!page||$('#mobFriendCodesV2'))return;
  ['friendCreateRoom','friendNameInput','friendStartQuiz','friendTimerStart','friendJoinRoom'].forEach(id=>{const panel=$('#'+id)?.closest('.panel');if(panel)panel.style.display='none'});
  const section=document.createElement('section');section.id='mobFriendCodesV2';section.className='panel mob-friend-code-panel';
  section.innerHTML='<div class="mob-friend-code-head"><div><h2>أصحابك في المبصمجتية 💗</h2><p>ضيفوا الأكواد مرة واحدة، وبعد القبول تقدري تعملي تحديًا أو جلسة مذاكرة تضم كل أصدقائك المقبولين، من غير حد أقصى للأعضاء.</p></div><span class="mob-pill" id="mobFriendOnlineBadge">🟢 جاري الاتصال</span></div><div class="mob-my-code"><label>كودك الدائم</label><div><input id="mobMyFriendCode" readonly><button id="mobCopyFriendCode" class="mob-action">نسخ الكود</button></div></div><div class="mob-add-code"><label for="mobFriendCodeInput">كود صديقتك</label><div><input id="mobFriendCodeInput" autocomplete="off" spellcheck="false" placeholder="الصقي كود صديقتك هنا"><button id="mobAddFriendByCode" class="mob-action primary">إضافة بالكود</button></div></div><div class="mob-friend-group-actions"><button id="mobCreateFriendsChallenge" class="mob-action primary">🏆 تحدي أصدقائي</button><button id="mobCreateFriendsStudy" class="mob-action">📚 مذاكرة مع أصدقائي</button></div><p id="mobFriendCodeStatus" class="mob-code-status">كودك ثابت على جهازك. ابعتيه لصديقتك وهي تبعتلك كودها، وبعدها هتظهروا لبعض.</p><h3 style="font-size:14px;margin:18px 0 8px">أصدقائي</h3><div id="mobFriendCodesList" class="mob-code-friends"></div></section>';
  const sub=page.querySelector('.page-sub');if(sub)sub.insertAdjacentElement('afterend',section);else page.prepend(section);
  $('#mobMyFriendCode').value=uid;
  $('#mobCopyFriendCode').onclick=async()=>{try{await navigator.clipboard.writeText(uid);status('اتنسخ كودك. ابعتيه لصديقتك 🌸')}catch{prompt('انسخي كودك وابعتيه لصديقتك:',uid)}};
  $('#mobAddFriendByCode').onclick=addFriendByCode;
  $('#mobCreateFriendsChallenge').onclick=()=>createFriendsRoom('friend-group-create');
  $('#mobCreateFriendsStudy').onclick=()=>createFriendsRoom('friend-study-create');
  $('#mobFriendCodesList').addEventListener('click',event=>{
   const challenge=event.target.closest('[data-code-challenge]');
   if(challenge){sendChallenge(challenge.dataset.codeChallenge);return}
   const study=event.target.closest('[data-code-study]');
   if(study){sendFriendStudy(study.dataset.codeStudy);return}
   const remove=event.target.closest('[data-code-remove]');
   if(remove){writeFriends(readFriends().filter(x=>x.uid!==remove.dataset.codeRemove));renderFriends();status('اتحذفت الصديقة من قائمتك على الجهاز ده.')}
   const retry=event.target.closest('[data-code-retry]');
   if(retry){sendFriendRequest(retry.dataset.codeRetry)}
  });
  renderFriends();
 }
 async function addFriendByCode(){
  const input=$('#mobFriendCodeInput'),code=String(input?.value||'').trim();
  if(!code){status('الصقي كود صديقتك الأول.');return}
  if(code===uid){status('ده كودك إنتِ؛ اكتبي كود صديقتك.');return}
  if(readFriends().some(x=>x.uid===code&&x.status==='accepted')){status('الصديقة دي موجودة عندك بالفعل.');return}
  await sendFriendRequest(code);
  if(input)input.value='';
 }
 async function sendFriendRequest(code){
  try{
   const result=await api('friend-request',{target:code});
   saveFriend(code,online.find(x=>x.uid===code)?.name||'صديقة','pending');
   if(result.event?.id){const rows=readFriends(),row=rows.find(x=>x.uid===code);if(row){row.requestId=result.event.id;writeFriends(rows)}}
   renderFriends();status('طلب الإضافة اتبعت. أول ما صديقتك توافق هتظهر عندك كصديقة 💗');
  }catch(error){status(error.message,true)}
 }
 async function sendChallenge(code){
  const friend=readFriends().find(x=>x.uid===code);
  if(!friend||friend.status!=='accepted'){status('لازم صديقتك تقبل طلب الإضافة الأول.');return}
  
  try{const result=await api('challenge-create',{target:code});status('طلب التحدي اتبعت. هيظهر لصديقتك حتى لو مش متصلة، ولما توافق هيبدأ عندكم 🏆');}
  catch(error){status(error.message,true)}
 }
 async function sendFriendStudy(code){
  try{
   const result=await api('friend-study-create',{target:code,duration:25});
   status('بعتنا دعوة مذاكرة لصديقتك. هتظهر عندها في الإشعارات 💗');
   if(typeof window.mobOpenGroupRoom==='function')window.mobOpenGroupRoom(result.event);else window.__mobPendingGroupEvent=result.event;
  }catch(error){status(error.message,true)}
 }
 async function createFriendsRoom(action){
  const buttons=[$('#mobCreateFriendsChallenge'),$('#mobCreateFriendsStudy')].filter(Boolean);
  buttons.forEach(button=>button.disabled=true);
  try{
   const result=await api(action,{target:'all',duration:25,title:action==='friend-group-create'?'تحدي الأصدقاء':'مذاكرة مع الأصدقاء'});
   status('الغرفة اتعملت! بعتنا الدعوة لكل أصدقائك المقبولين ('+(result.invitedCount||0)+'). 💗');
   if(typeof window.mobOpenGroupRoom==='function')window.mobOpenGroupRoom(result.event);else window.__mobPendingGroupEvent=result.event;
  }catch(error){status(error.message,true)}
  finally{buttons.forEach(button=>button.disabled=false)}
 }
 function renderFriends(){
  const onlineCount=online.length, badge=$('#mobFriendOnlineBadge'),count=$('#mobOnlineCount');
  if(badge)badge.textContent='🟢 '+onlineCount+' متصلين';
  if(count)count.textContent='🟢 '+onlineCount+' مذاكرين متصلين الآن';
  const friends=readFriends(),list=$('#mobFriendCodesList'),other=$('#mobOtherOnlineList');
  if(list){
   list.innerHTML=friends.length?friends.map(friend=>{
    const person=online.find(x=>x.uid===friend.uid),isOnline=!!person,friendName=person?.name||friend.name||'صديقة';
    const label=friend.status==='accepted'?(isOnline?'🟢 متصلة الآن':'⚪ غير متصلة'):friend.status==='pending'?'🕓 طلب الإضافة مُرسل':'↻ طلب الإضافة لم يكتمل';
    const challengeButton=friend.status==='accepted'?'<button class="mob-action primary" data-code-challenge="'+esc(friend.uid)+'">تحدي أسئلة 🏆</button><button class="mob-action" data-code-study="'+esc(friend.uid)+'">مذاكرة سوا 📚</button>':friend.status==='declined'?'<button class="mob-action" data-code-retry="'+esc(friend.uid)+'">إعادة الطلب</button>':'';
    return '<div class="mob-code-friend"><div><b>'+esc(friendName)+'</b><small>'+label+' • كود: '+esc(friend.uid)+'</small></div><div class="mob-code-actions">'+challengeButton+'<button class="mob-action" data-code-remove="'+esc(friend.uid)+'">حذف</button></div></div>';
   }).join(''):'<p class="mob-code-empty">لسه مفيش أصدقاء. اكتبي كود صديقتك في الخانة اللي فوق.</p>';
  }
  if(other){
   const known=new Set(friends.map(x=>x.uid));
   const guests=online.filter(x=>x.uid!==uid&&!known.has(x.uid));
   other.innerHTML=guests.length?guests.map(person=>'<div class="mob-code-friend"><div><b>'+esc(person.name||'مذاكر')+'</b><small>🟢 متصل الآن • كود: '+esc(person.uid)+'</small></div><button class="mob-action" data-add-online="'+esc(person.uid)+'">إضافة</button></div>').join(''):'<p class="mob-code-empty">مفيش مذاكرين جدد متصلين دلوقتي.</p>';
  }
 }
 function showSocialModal(title,message,acceptText,declineText,onAccept,onDecline){
  const modal=document.createElement('div');modal.className='mob-social-modal';
  const card=document.createElement('div');card.className='mob-social-card';
  const icon=document.createElement('div');icon.style.fontSize='38px';icon.textContent='💌';
  const heading=document.createElement('h3');heading.textContent=title;
  const paragraph=document.createElement('p');paragraph.textContent=message;
  const actions=document.createElement('div');actions.className='mob-social-actions';
  const yes=document.createElement('button');yes.className='mob-action primary';yes.textContent=acceptText;
  const no=document.createElement('button');no.className='mob-action';no.textContent=declineText;
  actions.append(yes,no);card.append(icon,heading,paragraph,actions);modal.append(card);document.body.append(modal);
  yes.onclick=async()=>{yes.disabled=true;no.disabled=true;try{await onAccept();modal.remove()}catch(error){yes.disabled=false;no.disabled=false;status(error.message,true)}};
  no.onclick=async()=>{yes.disabled=true;no.disabled=true;try{await onDecline();modal.remove()}catch(error){yes.disabled=false;no.disabled=false;status(error.message,true)}};
 }
 function processFriendEvents(events){
  events.forEach(event=>{
   if(event.from===uid&&event.status==='accepted'){saveFriend(event.to,event.targetName||'صديقة','accepted');renderFriends();status('صديقتك قبلت طلب الإضافة 💗')}
   if(event.from===uid&&event.status==='declined'){saveFriend(event.to,event.targetName||'صديقة','declined');renderFriends();status('طلب الإضافة اترفض. تقدري تعيدي الطلب لاحقًا.')}
  });
 }
 function processChallengeEvents(events){
  events.forEach(event=>{
   if(event.status==='accepted'&&(event.from===uid||event.target===uid))startChallenge(event);
   if(event.status==='declined'&&event.from===uid)status((event.targetName||'صديقتك')+' اعتذرت عن التحدي.');
  });
 }
 let activeDuelState=null,activeDuelQuestions=[],duelRefreshBusy=false;
 function questionListForChallenge(id){
  let pool=Array.isArray(window.MOB_QUIZ_POOL)?window.MOB_QUIZ_POOL:[];
  if(!pool.length){try{pool=typeof MCQS!=='undefined'?MCQS:[]}catch{}}
  pool=pool.filter(q=>Array.isArray(q)&&Array.isArray(q[2])&&q[2].length>1&&Number.isInteger(Number(q[3])));
  let seed=0;for(let i=0;i<id.length;i++)seed=(Math.imul(seed,31)+id.charCodeAt(i))>>>0;
  const indices=pool.map((q,i)=>i);
  for(let i=indices.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[indices[i],indices[j]]=[indices[j],indices[i]]}
  return indices.slice(0,10).map(i=>pool[i]);
 }
 function closeChallenge(){
  if(challengeTimer){clearInterval(challengeTimer);challengeTimer=null}
  $('#mobDuelApi')?.remove();activeChallenge=null;activeDuelState=null;
 }
 function startChallenge(event){
  if(!event?.id||startedChallenges.has(event.id))return;
  startedChallenges.add(event.id);activeChallenge=event.id;activeDuelQuestions=questionListForChallenge(event.id);
  if(!activeDuelQuestions.length){status('بنك الأسئلة غير متاح حاليًا.',true);return}
  const panel=document.createElement('div');panel.id='mobDuelApi';panel.style.cssText='position:fixed;inset:0;z-index:100020;background:#fff7fb;overflow:auto;padding:14px;color:#594555';
  document.body.append(panel);
  panel.addEventListener('click',async eventClick=>{
   const answer=eventClick.target.closest('[data-duel-answer]');
   const next=eventClick.target.closest('#mobDuelApiNext');
   if(answer){
    if(answer.disabled||!activeDuelState||activeDuelState.mine)return;
    const q=activeDuelQuestions[activeDuelState.currentIndex],selected=Number(answer.dataset.duelAnswer);
    answer.disabled=true;
    try{await api('challenge-answer',{id:activeChallenge,questionIndex:activeDuelState.currentIndex,selected,correct:selected===Number(q[3])});await refreshChallenge()}
    catch(error){status(error.message,true);await refreshChallenge()}
   }
   if(next&&activeDuelState){
    if(!activeDuelState.bothAnswered||activeDuelState.nextMine)return;
    next.disabled=true;
    try{await api('challenge-next',{id:activeChallenge,questionIndex:activeDuelState.currentIndex});await refreshChallenge()}
    catch(error){status(error.message,true);await refreshChallenge()}
   }
   const close=eventClick.target.closest('#mobDuelApiClose');
   if(close)closeChallenge();
  });
  refreshChallenge();
  challengeTimer=setInterval(refreshChallenge,2800);
 }
 function renderChallengeState(state){
  activeDuelState=state;
  const panel=$('#mobDuelApi');if(!panel)return;
  const id=activeChallenge,q=activeDuelQuestions[state.currentIndex];
  const friend=readFriends().find(x=>x.uid===state.opponent),opponentName=friend?.name||state.event?.targetName||state.event?.fromName||'صديقتك';
  if(state.done){
   if(!completedChallenges.has(id)){
    completedChallenges.add(id);
    const progress=JSON.parse(localStorage.getItem('mob_duel_progress')||'{"wins":0,"played":0}');
    progress.played+=1;if(state.myScore>state.otherScore)progress.wins+=1;
    localStorage.setItem('mob_duel_progress',JSON.stringify(progress));
   }
   panel.innerHTML='<div class="mob-challenge-card" style="max-width:620px;margin:35px auto;text-align:center"><div style="font-size:52px">🏆🐱</div><h2>'+(state.myScore===state.otherScore?'تعادل جميل! 🤝':state.myScore>state.otherScore?'كسبتي التحدي! 🏆':'المنافسة كسبت الجولة 💪')+'</h2><h3>'+esc(name)+' '+state.myScore+' — '+esc(opponentName)+' '+state.otherScore+'</h3><p>تقدمك: '+progress.wins+' فوز من '+progress.played+' تحدي</p><button id="mobDuelApiClose" class="mob-action primary">إغلاق</button></div>';
   return;
  }
  if(!q){panel.innerHTML='<div class="mob-challenge-card"><p>مش لاقية أسئلة كفاية للتحدي. راجعي بنك الأسئلة.</p><button id="mobDuelApiClose" class="mob-action">إغلاق</button></div>';return}
  const options=q[2]||[],mine=state.mine,time=state.timeRemaining,progress=Math.round((state.currentIndex/10)*100),timerLabel=time===null?'':String(Math.floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0');
  const optionHtml=options.map((option,index)=>{
   const selected=mine&&Number(mine.selected)===index;
   const style=state.bothAnswered&&index===Number(q[3])?'background:#e7f7eb;border-color:#70b887':selected?'background:#fff0f6;border-color:#e77cac':'';
   return '<button class="mob-action" data-duel-answer="'+index+'" '+(mine?'disabled':'')+' style="display:block;width:100%;margin:8px 0;text-align:right;'+style+'">'+esc(option)+'</button>';
  }).join('');
  let feedback='';
  if(state.bothAnswered){
   feedback='<div class="mob-challenge-progress" style="background:#eff8f0;color:#34734d"><b>الإجابة الصحيحة:</b> '+esc(options[Number(q[3])]||'')+'<p>'+esc(q[4]||'راجعي شرح المحاضرة لتثبيت المعلومة.')+'</p></div>';
  }else if(mine){feedback='<p class="mob-challenge-progress">إجابتك اتسجلت. مستنيين '+esc(opponentName)+' يجاوب؛ تقدري تستني من غير ما تعيدي الإجابة.</p>'}
  else{feedback='<p>اختاري إجابتك في أي وقت. إجابتك مستقلة عن إجابة صديقتك.</p>'}
  const nextText=state.nextMine?'إجابتك اتسجلت — مستنيين صديقتك':state.nextTheirs?'صديقتك جاهزة — اضغطي التالي':'السؤال التالي بعد إجابة الطرفين';
  panel.innerHTML='<div class="mob-challenge-card" style="max-width:720px;margin:18px auto"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><button id="mobDuelApiClose" class="mob-action">خروج</button><b>🏆 تحدي المبصمجتية</b><span class="mob-pill">من غير غرفة</span></div><h3>'+esc(name)+' ضد '+esc(opponentName)+'</h3><div class="mob-challenge-progress">نقاطك '+state.myScore+' — نقاط صديقتك '+state.otherScore+'</div>'+(time===null?'':'<div class="mob-challenge-progress">⏱️ الوقت المتبقي: <b>'+timerLabel+'</b></div>')+'<div style="height:8px;background:#f5e6ee;border-radius:20px;overflow:hidden;margin:10px 0"><div style="height:100%;width:'+progress+'%;background:linear-gradient(90deg,#ed78a8,#a99be0)"></div></div><small>السؤال '+(state.currentIndex+1)+' من 10</small><h2 style="font-size:18px;line-height:1.8">'+esc(q[1])+'</h2>'+optionHtml+feedback+'<button id="mobDuelApiNext" class="mob-action primary" '+(!state.bothAnswered||state.nextMine?'disabled':'')+'>'+nextText+'</button></div>';
 }
 async function refreshChallenge(){
  if(!activeChallenge||duelRefreshBusy)return;
  duelRefreshBusy=true;
  try{const result=await api('challenge-state',{id:activeChallenge});renderChallengeState(result.state)}
  catch(error){status(error.message,true)}
  finally{duelRefreshBusy=false}
 }
 function mountNotificationBell(){
  const top=$('.top-actions');if(!top||$('#mobTopNotificationWrap'))return;
  const wrap=document.createElement('div');wrap.id='mobTopNotificationWrap';wrap.style.cssText='position:relative;display:inline-flex;align-items:center';
  wrap.innerHTML='<button id="mobTopNotificationBell" class="mob-action" type="button" aria-label="الإشعارات">🔔 <span id="mobTopNotificationCount" style="display:none;background:#e56b9d;color:white;border-radius:99px;padding:1px 6px;font-size:10px">0</span></button><div id="mobTopNotificationPanel" style="display:none;position:absolute;top:calc(100% + 10px);left:0;width:min(88vw,360px);max-height:65vh;overflow:auto;background:white;color:#594555;border:1px solid #efd9e6;border-radius:17px;box-shadow:0 14px 38px #65405a30;padding:12px;z-index:100120"><b>إشعاراتك 💌</b><div id="mobTopNotificationItems" style="display:grid;gap:8px;margin-top:10px"></div></div>';
  top.prepend(wrap);
  wrap.addEventListener('click',async event=>{
   const bell=event.target.closest('#mobTopNotificationBell');if(bell){const panel=$('#mobTopNotificationPanel');panel.style.display=panel.style.display==='none'?'block':'none';return}
   const acceptFriend=event.target.closest('[data-notice-friend-accept]'),declineFriend=event.target.closest('[data-notice-friend-decline]');
   const acceptChallenge=event.target.closest('[data-notice-challenge-accept]'),declineChallenge=event.target.closest('[data-notice-challenge-decline]');
   try{
    if(acceptFriend||declineFriend){
     const id=(acceptFriend||declineFriend).dataset.id,statusValue=acceptFriend?'accepted':'declined';
     const result=await api('friend-resolve',{id,status:statusValue});
     if(acceptFriend)saveFriend(result.event.from,result.event.fromName||'صديقة','accepted');
     await pollSnapshot();return;
    }
    if(acceptChallenge||declineChallenge){
     const id=(acceptChallenge||declineChallenge).dataset.id,statusValue=acceptChallenge?'accepted':'declined';
     const result=await api('challenge-resolve',{id,status:statusValue});
     if(acceptChallenge)startChallenge(result.event);
     await pollSnapshot();return;
    }
   }catch(error){status(error.message,true)}
  });
  document.addEventListener('click',event=>{if(!wrap.contains(event.target)){const panel=$('#mobTopNotificationPanel');if(panel)panel.style.display='none'}});
 }
 function renderNotificationBell(data){
  mountNotificationBell();
  const friends=(data.friendRequests||[]).filter(x=>x.to===uid&&x.status==='pending');
  const challenges=(data.challenges||[]).filter(x=>x.target===uid&&x.status==='pending');
  const count=friends.length+challenges.length,badge=$('#mobTopNotificationCount'),items=$('#mobTopNotificationItems');
  if(badge){badge.textContent=String(count);badge.style.display=count?'inline-block':'none'}
  if(items)items.innerHTML=count?friends.map(x=>'<div style="padding:10px;border:1px solid #f1dce6;border-radius:12px;background:#fff8fb"><b>💌 '+esc(x.fromName||'طالبة')+' بعتت طلب صداقة</b><div style="display:flex;gap:7px;margin-top:8px"><button class="mob-action primary" data-notice-friend-accept data-id="'+esc(x.id)+'">قبول</button><button class="mob-action" data-notice-friend-decline data-id="'+esc(x.id)+'">رفض</button></div></div>').join('')+challenges.map(x=>'<div style="padding:10px;border:1px solid #f1dce6;border-radius:12px;background:#fff8fb"><b>🏆 '+esc(x.fromName||'صديقتك')+' بعتت تحدي أسئلة</b><div style="display:flex;gap:7px;margin-top:8px"><button class="mob-action primary" data-notice-challenge-accept data-id="'+esc(x.id)+'">قبول التحدي</button><button class="mob-action" data-notice-challenge-decline data-id="'+esc(x.id)+'">رفض</button></div></div>').join(''):'<p style="font-size:12px;color:#8b7a88;margin:6px 0">مفيش إشعارات جديدة دلوقتي 🌸</p>';
 }
 function renderSnapshot(data){
  online=(data.online||[]).filter(x=>x.uid!==uid);
  (data.friends||[]).forEach(friend=>saveFriend(friend.uid,friend.name,'accepted'));
  renderFriends();
  renderNotificationBell(data);
  processFriendEvents(data.friendRequests||[]);
  processChallengeEvents(data.challenges||[]);
 }
 async function heartbeat(){
  if(heartbeatBusy||document.visibilityState==='hidden')return;
  heartbeatBusy=true;
  try{await api('heartbeat')}
  catch(error){const badge=$('#mobOnlineCount');if(badge)badge.textContent='⚠️ '+String(error.message||'الاتصال غير متاح').slice(0,92);console.warn('Social heartbeat:',error.message)}
  finally{heartbeatBusy=false}
 }
 async function pollSnapshot(){
  if(pollBusy||document.visibilityState==='hidden')return;
  pollBusy=true;
  try{const result=await api('snapshot');renderSnapshot(result)}
  catch(error){const badge=$('#mobOnlineCount');if(badge)badge.textContent='⚠️ '+String(error.message||'تعذر تحديث العدد').slice(0,92);console.warn('Social poll:',error.message)}
  finally{pollBusy=false}
 }
 function mountSocialBar(){
  if(!$('#mobCommunityBar')){const bar=document.createElement('div');bar.id='mobCommunityBar';bar.innerHTML='<span class="mob-pill" id="mobOnlineCount">👥 0 متصل</span>';const header=$('.topbar')||$('header');if(header)header.insertAdjacentElement('afterend',bar)}
  if(!$('#mobOnlineCount'))$('#mobCommunityBar')?.insertAdjacentHTML('afterbegin','<span class="mob-pill" id="mobOnlineCount">👥 0 متصل</span>');
  if($('#mobOnlineCount')?.textContent?.includes('جاري الاتصال'))$('#mobOnlineCount').textContent='👥 0 متصل';
  const bar=$('#mobCommunityBar');
  const quick=[['friends','💗 الأصدقاء'],['group','🏆 التحدي الجماعي'],['study','📚 ذاكروا سوا']];
  quick.forEach(([view,label])=>{
   if(!bar.querySelector('[data-mob-quick-view="'+view+'"]')){
    const button=document.createElement('button');button.type='button';button.className='mob-quick-link';button.dataset.mobQuickView=view;button.textContent=label;
    button.setAttribute('aria-label',label);button.addEventListener('click',()=>window.navigate?.(view));bar.append(button);
   }
  });
  $('#mobChallengeDock')?.remove();
  $('#mobRoom')?.setAttribute('hidden','hidden');
  if(!$('#mobQuickNavStyle')){
   const style=document.createElement('style');style.id='mobQuickNavStyle';
   style.textContent='#mobCommunityBar{position:sticky;top:72px;z-index:8;display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding:8px 14px;margin:0;background:#fff9fbf2;border-bottom:1px solid #f1dce6;backdrop-filter:blur(12px)}#mobCommunityBar .mob-quick-link{border:1px solid #f0d9e6;background:linear-gradient(120deg,#fff,#fff1f7);color:#a34d78;border-radius:13px;padding:8px 12px;min-height:40px;font:700 12px Cairo,system-ui,sans-serif;white-space:nowrap;cursor:pointer}#mobCommunityBar .mob-quick-link:active{transform:scale(.98)}.mob-friend-group-actions{display:flex;gap:9px;flex-wrap:wrap;margin:14px 0}.mob-friend-group-actions button{min-height:44px;flex:1 1 190px}@media(max-width:850px){#mobCommunityBar{top:64px;padding:7px 10px;gap:6px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}#mobCommunityBar::-webkit-scrollbar{display:none}#mobCommunityBar .mob-quick-link{font-size:11px;padding:8px 10px;flex:0 0 auto}}';
   document.head.append(style);
  }
 }
 window.__mobSetDisplayName=nextName=>{
  name=String(nextName||'').trim().slice(0,28)||('مذاكر '+uid.slice(-3));
  localStorage.setItem('mob_name',name);heartbeat();
 };
 mountSocialBar();mountFriendsPanel();mountNotificationBell();
 heartbeat().then(pollSnapshot);
 const heartbeatTimer=setInterval(heartbeat,60_000);
 const pollTimer=setInterval(pollSnapshot,30_000);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){heartbeat();pollSnapshot()}});
 window.addEventListener('pagehide',()=>{clearInterval(heartbeatTimer);clearInterval(pollTimer);if(challengeTimer)clearInterval(challengeTimer)});
}

function boot(){controls();/* Build the full-screen PDF reader only when a PDF is explicitly opened. */window.mobOpenPdf=openPdf;quizDecor();socialApiLayer();platformFixes();window.addEventListener('resize',()=>{if(pdfDoc&&$('#mobReader')?.classList.contains('open'))drawPage()});document.addEventListener('click',e=>{if(e.target.closest('#mobMarkDone'))setTimeout(()=>react('done','خلصتي المحاضرة! عاش يا بطلة 🎀'),100)},true)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,350));else setTimeout(boot,350);
})();