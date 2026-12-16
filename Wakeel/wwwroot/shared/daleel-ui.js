/* Daleel booking presentation with the attached Jitsi meeting integration. */
(() => {"use strict";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const video='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="6" width="12" height="12" rx="2"/><path d="m15 10 6-4v12l-6-4"/></svg>';
const date=value=>{const d=new Date(value);return Number.isNaN(d.getTime())?"لم يحدد بعد":new Intl.DateTimeFormat("ar-JO",{timeZone:"Asia/Amman",dateStyle:"medium",timeStyle:"short"}).format(d)+" — بتوقيت الأردن";};
const issue=r=>["no-show","interrupted"].includes(r.meeting?.state)&&!r.cancellationPending;
function panel(r,role){if(r?.type!=="daleel")return "";let link="";try{const u=new URL(r.applicationUrl);if(["https:","http:"].includes(u.protocol))link='<a class="text-action" href="'+esc(u.href)+'" target="_blank" rel="noopener noreferrer">رابط التقديم ↗</a>';}catch{}
const check=window.WakeelMeetingBooking&&["client","agent"].includes(role)?WakeelMeetingBooking.inspect(r.id,role):null;
const meeting=check?'<button type="button" class="daleel-join-button" data-meeting-join="'+esc(r.id)+'" data-meeting-role="'+esc(role)+'"'+(check.ok?'':' disabled')+'>'+video+' الانضمام إلى الجلسة</button><p class="wf-help" data-meeting-hint>'+esc(check.ok?"الغرفة نفسها للعميل والوكيل؛ افتح الجلسة عند استعدادك.":check.message)+'</p>':'<p class="wf-help">اجتماع الفيديو متاح لطرفي الحجز من صفحة التفاصيل بعد الدفع وحلول الموعد.</p>';
const valid=r.sessionAt&&Number.isFinite(Date.parse(r.sessionAt)),format=options=>valid?new Intl.DateTimeFormat('ar-JO',{timeZone:'Asia/Amman',...options}).format(new Date(r.sessionAt)):'لم يحدد بعد';
return '<section class="daleel-session"><header class="session-heading"><span class="session-symbol" aria-hidden="true">'+video+'</span><div><h3>جلسة مساعدة مباشرة</h3><p>مع أحد مستشاري وكيل</p></div>'+link+'</header><div class="session-facts"><div><span>موعد الجلسة</span><strong>'+esc(format({weekday:'long',year:'numeric',month:'long',day:'numeric'}))+'</strong></div><div><span>وقت الجلسة</span><strong>'+esc(format({hour:'numeric',minute:'2-digit'}))+'</strong><small>بتوقيت الأردن</small></div><div><span>المدة المتوقعة</span><strong>'+(Number(r.durationMinutes)>0?esc(r.durationMinutes)+' دقيقة':'حسب نطاق الطلب')+'</strong></div></div><div data-daleel-zoom="'+esc(r.id)+'">'+meeting+'</div></section>';}

window.WakeelDaleel={date,panel,issue,canJoin:r=>r?.type==="daleel"&&r.status==="active"&&WakeelData.paymentForRequest(r.id)?.status==="paid"&&Date.now()>=Date.parse(r.sessionAt)};
})();
