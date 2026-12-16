/* Adapted from the supplied meetingZoom/script.js: same domain, external API,
   roomName/options and parentNode embedding; Wakeel owns lifecycle and styling. */
(() => {"use strict";
const DOMAIN="meet.jit.si",SCRIPT="https://meet.jit.si/external_api.js",B=WakeelMeetingBooking;
let library=null,current=null,dialog=null;
const $=id=>document.getElementById(id);
function loadLibrary(){
 if(window.JitsiMeetExternalAPI)return Promise.resolve();
 if(library)return library;
 library=new Promise((resolve,reject)=>{
  const script=document.createElement("script");script.src=SCRIPT;script.async=true;
  const timer=setTimeout(()=>done(Error("استغرق تحميل خدمة الفيديو وقتًا طويلًا. تحقق من الاتصال ثم أعد المحاولة.")),20000);
  function done(error){clearTimeout(timer);script.onload=script.onerror=null;if(error){script.remove();library=null;reject(error);}else resolve();}
  script.onload=()=>done(window.JitsiMeetExternalAPI?null:Error("لم تكتمل تهيئة خدمة الفيديو."));
  script.onerror=()=>done(Error("تعذر تحميل Jitsi. تحقق من الإنترنت أو حظر الموارد الخارجية."));document.head.append(script);
 });return library;
}
function shell(){if(dialog)return;dialog=document.createElement("dialog");dialog.id="wakeelMeeting";dialog.className="wakeel-meeting";dialog.setAttribute("aria-labelledby","meetingTitle");
 dialog.innerHTML='<header class="meeting-header"><div><span class="meeting-eyebrow">دليلك · جلسة مباشرة</span><h2 id="meetingTitle">اجتماع الفيديو</h2><p id="meetingContext"></p></div><button type="button" id="meetingClose" class="meeting-button">مغادرة وإغلاق</button></header><div class="meeting-notice"><p id="meetingStatus" role="status" aria-live="polite"></p><p id="meetingMedia" role="status" aria-live="polite"></p><button type="button" id="meetingRetry" class="meeting-button" hidden>إعادة المحاولة في نفس الغرفة</button></div><div id="meetingFrame" class="meeting-frame"></div><footer class="meeting-footer">استخدم أزرار Jitsi للكاميرا والميكروفون ومشاركة الشاشة. قد يُطلب من أول مشارك تسجيل الدخول إلى Jitsi لبدء الغرفة. العميل يؤكد انتهاء الجلسة من صفحة المعاملة.</footer>';
 document.body.append(dialog);$("meetingClose").addEventListener("click",()=>{finish(current);stop();dialog.close();});dialog.addEventListener("cancel",()=>{finish(current);stop();});dialog.addEventListener("close",stop);
 $("meetingRetry").addEventListener("click",()=>{if(!current)return;const {id,role}=current;stop();join(id,role);});
}
async function finish(c){
 if(!c?.joined||c.ended)return;
 c.ended=true;
 const joined=await c.registration;
 if(!joined.ok)return;
 const result=await WakeelData.meetingEvent(c.id,c.role,"ended",{room:c.key});
 if(!result.ok)WakeelFlow.toast(result.error);
}
function release(c){clearTimeout(c.timer);clearInterval(c.heartbeat);const api=c.api;c.api=null;try{api?.dispose();}catch{}c.unlock?.();c.unlock=null;}
function stop(){const c=current;current=null;if(c){c.cancelled=true;try{c.api?.executeCommand("hangup");}catch{}release(c);}if($("meetingFrame"))$("meetingFrame").replaceChildren();}
function status(message){$("meetingStatus").textContent=message;}
function fail(c,message){if(current!==c||c.cancelled)return;c.cancelled=true;release(c);$("meetingFrame").replaceChildren();status(message);$("meetingRetry").hidden=false;}
async function lock(c){
 if(!navigator.locks)return true;
 return new Promise((resolve,reject)=>{navigator.locks.request("wakeel-meeting:"+c.room+":"+c.role,{ifAvailable:true},async held=>{if(!held){resolve(false);return;}if(current!==c||c.cancelled){resolve(false);return;}await new Promise(done=>{c.unlock=done;resolve(true);});}).catch(reject);});
}
async function join(id,role){
 shell();if(current&&!current.cancelled){if(!dialog.open)dialog.showModal();status(current.id===id?"الجلسة مفتوحة بالفعل في هذه النافذة.":"أغلق الجلسة الحالية قبل فتح حجز آخر.");return;}
 stop();if(!dialog.open)dialog.showModal();$("meetingRetry").hidden=true;$("meetingMedia").textContent="";
 const c={id,role,cancelled:false,api:null,timer:null,unlock:null};current=c;
 const booking=B.inspect(id,role);if(!booking.ok){fail(c,booking.message);return;}
 $("meetingTitle").textContent=booking.request.title;$("meetingContext").textContent=WakeelData.requestNumber(booking.request)+" · "+WakeelDaleel.date(booking.request.sessionAt);
 c.key=booking.key;
 if(!window.isSecureContext){fail(c,"الكاميرا والميكروفون يحتاجان HTTPS أو localhost. افتح المشروع عبر Live Server على localhost.");return;}
 if(navigator.onLine===false){fail(c,"الاتصال بالإنترنت غير متاح. أعد المحاولة بعد عودة الاتصال.");return;}
 status("جارٍ تحميل غرفة الحجز…");
 try{
  c.room=await B.roomName(booking);if(current!==c||c.cancelled)return;
  if(!await lock(c)){fail(c,"الجلسة مفتوحة لهذا الحساب في تبويب آخر. أغلقها هناك قبل الانضمام من هنا.");return;}
  await loadLibrary();if(current!==c||c.cancelled)return;
  const fresh=B.inspect(id,role);if(!fresh.ok||fresh.key!==booking.key){fail(c,fresh.message||"تغير الحجز؛ أغلق النافذة وأعد فتح الجلسة.");return;}
  // This is the constructor from the supplied archive, with per-booking options.
  const api=new JitsiMeetExternalAPI(DOMAIN,{roomName:c.room,width:"100%",height:"100%",parentNode:$("meetingFrame"),lang:"ar",userInfo:{displayName:booking.displayName},configOverwrite:{startWithAudioMuted:true,startWithVideoMuted:true,prejoinConfig:{enabled:true},disableDeepLinking:true,toolbarButtons:["microphone","camera","desktop","fullscreen","fodeviceselection","hangup","chat","settings","raisehand","tileview","participants-pane","videoquality"]}});
  c.api=api;const frame=api.getIFrame();frame.setAttribute("title","جلسة دليلك عبر Jitsi");
  status("تحقق من الكاميرا والميكروفون داخل Jitsi، ثم انضم. قد تنتظر بدء الاجتماع من أول مشارك.");
  c.timer=setTimeout(()=>{if(current===c&&!c.cancelled){status("لم يكتمل الانضمام بعد. تحقق من شاشة Jitsi وتسجيل الدخول أو انتظار المضيف، أو أعد المحاولة.");$("meetingRetry").hidden=false;}},90000);
  const on=(event,fn)=>api.addListener(event,value=>{if(current===c&&!c.cancelled)fn(value);});
  on("videoConferenceJoined",async ()=>{
   if(c.joined)return;
   c.joined=true;clearTimeout(c.timer);
   c.registration=WakeelData.meetingEvent(c.id,c.role,"joined",{room:c.key});
   const result=await c.registration;
   if(current!==c||c.cancelled||c.ended)return;
   if(!result.ok){fail(c,result.error);return;}
   c.heartbeat=setInterval(async ()=>{
    if(c.ended || c.pinging)return;
    c.pinging=true;
    try{
     const result=await WakeelData.meetingEvent(c.id,c.role,"heartbeat",{room:c.key});
     if(!result.ok && current===c && !c.ended)fail(c,result.error);
    }finally{c.pinging=false;}
   },12000);
   status("أنت داخل جلسة دليلك. يمكنك تشغيل الكاميرا والميكروفون ومشاركة الشاشة.");
   $("meetingRetry").hidden=true;
  });
  const left=()=>{
   if(!c.joined){fail(c,"لم تبدأ الجلسة. يمكنك إعادة المحاولة.");return;}
   finish(c);dialog.close();stop();
  };
  on("videoConferenceLeft",left);on("readyToClose",left);
  on("cameraError",()=>{$("meetingMedia").textContent="تعذر تشغيل الكاميرا. اسمح باستخدامها من إعدادات المتصفح وتأكد من أنها ليست مستخدمة في تطبيق آخر. يمكنك متابعة الجلسة صوتيًا.";});
  on("micError",()=>{$("meetingMedia").textContent="تعذر تشغيل الميكروفون. راجع إذن الميكروفون والجهاز المختار في إعدادات Jitsi.";});
  on("screenSharingStatusChanged",e=>{$("meetingMedia").textContent=e.on?"مشاركة الشاشة مفعّلة. يمكنك إيقافها من شريط الاجتماع.":"توقفت مشاركة الشاشة.";});
  on("browserSupport",e=>{if(!e.supported)fail(c,"هذا المتصفح لا يدعم جلسة الفيديو. استخدم نسخة حديثة من Chrome أو Edge أو Firefox.");});
  on("errorOccurred",e=>{if(e?.isFatal||e?.type==="CONNECTION"||e?.type==="CONFIG")fail(c,"واجه Jitsi مشكلة في الاتصال. تحقق من الشبكة ومتطلبات تسجيل الدخول، ثم أعد المحاولة في نفس الغرفة.");else {$("meetingMedia").textContent="تعذر تنفيذ إحدى وظائف Jitsi. راجع رسالة الاجتماع والأذونات؛ يمكنك متابعة الاتصال أو إعادة المحاولة.";$("meetingRetry").hidden=false;}});
 }catch(error){fail(c,error.message||"تعذر بدء الجلسة. أعد المحاولة.");}
}
function refresh(){
 document.querySelectorAll("[data-meeting-join]").forEach(button=>{const check=B.inspect(button.dataset.meetingJoin,button.dataset.meetingRole);button.disabled=!check.ok;button.title=check.ok?"الانضمام إلى غرفة الحجز":check.message;const hint=button.parentElement.querySelector("[data-meeting-hint]");if(hint)hint.textContent=check.ok?"الغرفة نفسها للعميل والوكيل؛ افتح الجلسة عند استعدادك.":check.message;});
 if(current&&!current.cancelled){const check=B.inspect(current.id,current.role);if(!check.ok || check.key!==current.key)fail(current,check.message||"تم تحديث موعد الجلسة.");}
}
document.addEventListener("click",e=>{const button=e.target.closest("[data-meeting-join]");if(button&&!button.disabled)join(button.dataset.meetingJoin,button.dataset.meetingRole);});
window.addEventListener("wakeel:change",refresh);window.addEventListener("offline",()=>{if(current)fail(current,"انقطع الاتصال بالإنترنت. أعد المحاولة عند عودته.");});window.addEventListener("pagehide",()=>{finish(current);stop();});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});setInterval(refresh,1000);
window.WakeelMeeting={join,stop,refresh};
})();
