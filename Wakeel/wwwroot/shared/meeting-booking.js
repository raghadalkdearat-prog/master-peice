/* Booking adapter only: does not write requests, offers, payments or meeting records. */
(() => {"use strict";
function inspect(requestId,role){
 const D=WakeelData,r=D.request(requestId),o=r?D.offer(r.selected):null,p=r?D.paymentForRequest(r.id):null;
 const reject=message=>({ok:false,message});
 if(!r||r.type!=="daleel")return reject("هذه المعاملة ليست جلسة دليلك.");
 if(!["client","agent"].includes(role))return reject("الانضمام متاح للعميل والوكيل المرتبطين بالحجز فقط.");
 if(role==="client"?r.owner!==D.profile("client").id:o?.agent!==D.profile("agent").id)return reject("هذه الجلسة غير مرتبطة بحسابك.");
 if(r.status!=="active")return reject(r.status==="completed"?"انتهت هذه الجلسة.":["suspended","cancelled"].includes(r.status)?"الانضمام غير متاح لأن المعاملة موقوفة أو ملغاة.":"أكمل اختيار العرض والدفع لتأكيد الجلسة.");
 if(!o||o.status!=="accepted"||!p||p.status!=="paid"||p.request!==r.id||p.offer!==o.id)return reject("الانضمام يتطلب دفعًا ناجحًا مرتبطًا بالعرض المختار.");
 if(r.cancellationPending)return reject("طلب الإلغاء قيد المراجعة.");
 if(["no-show","interrupted"].includes(r.meeting?.state))return reject("انتهت مهلة الانضمام. نسّقوا موعدًا آخر عبر المحادثة.");
 const starts=Date.parse(r.sessionAt);
 if(!r.roomId || !Number.isFinite(starts)||r.sessionAt!==o.sessionAt)return reject("تعذر التحقق من موعد الجلسة المتفق عليه.");
 if(Date.now()<starts)return reject("الجلسة مؤكدة؛ يتفعّل الانضمام عند حلول الموعد بتوقيت الأردن.");
 return {ok:true,request:r,offer:o,payment:p,role,displayName:D.profile(role).fullName,key:r.roomId};
}
async function roomName(booking){
 if(!booking?.ok)throw Error("الحجز غير متاح.");
 if(!globalThis.crypto?.subtle)throw Error("افتح الموقع عبر HTTPS أو localhost لتشغيل الجلسة.");
 const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(booking.key));
 return "WakeelDaleel"+Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
}
window.WakeelMeetingBooking={inspect,roomName};
})();
