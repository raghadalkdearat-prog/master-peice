(() => {"use strict";const D=WakeelData,U=WakeelFlow,A=WakeelAccount,id=new URLSearchParams(location.search).get("id")||"10231";
const offerPrice=o=>U.money(o.price+(o.officialFees??0));
const feeDetails=o=>o.officialFees==null?'':'<small>الرسوم الرسمية المقدّرة: '+U.money(o.officialFees)+' · أتعاب الوكيل: '+U.money(o.price)+'</small>';
function render(){const r=D.request(id);if(!r||r.owner!==window.WakeelData.uid){U.$("reqTitle").textContent="المعاملة غير موجودة";U.$("statusHint").textContent="ارجع إلى قائمة معاملاتك أو المعاملات المطروحة.";document.querySelector(".detail-grid").hidden=true;return;}document.querySelector(".detail-grid").hidden=false;
U.$("serviceDetails").innerHTML=WakeelServiceDetails.render(r,"client");WakeelCar.bind(r,"client",render);
document.title=r.title+" | وكيل";const offers=D.offersFor(r.id),selected=D.offer(r.selected),agent=selected?D.person(selected.agent):null,p=D.paymentForRequest(id),available=offers.filter(o=>["pending","accepted"].includes(o.status)).length;
const values={reqTitle:r.title,reqId:WakeelData.requestNumber(r),reqDate:U.date(r.date),reqCategory:r.ministry||r.category,reqCity:A.cityName(r.city),reqDepartment:r.department,reqPriority:({normal:"عادي",high:"مهم",urgent:"مستعجل"})[r.priority]||r.priority,reqBudget:r.budget?U.money(r.budget):"دون تحديد",reqDeadline:WakeelServiceDetails.duration(r),reqDescription:r.description,statusTitle:U.requestLabel(r),statusBadge:U.requestLabel(r),sideStatus:U.requestLabel(r),offersCount:available+" عروض",sideOffers:String(available),selectedAgent:agent?.fullName||"لم يتم الاختيار",agreedPrice:selected?offerPrice(selected):"—"};
Object.entries(values).forEach(([key,value])=>{if(U.$(key))U.$(key).textContent=value??"—";});
U.$("statusHint").textContent=({draft:"مسودة محفوظة ويمكنك استكمالها.",published:available?"راجع العروض واختر الأنسب.":"طلبك بانتظار عروض الوكلاء.","awaiting-payment":"تم اختيار الوكيل. أكمل الدفع لبدء التنفيذ.",active:"المعاملة قيد التنفيذ؛ تابع تحديثات الوكيل.",completed:"تم تسجيل اكتمال المعاملة."})[r.status]||"";
if(r.type==="daleel"&&r.status==="active")U.$("statusHint").textContent="تابع حالة جلسة دليلك من تفاصيل الموعد.";
if(["car-marketing","property-marketing"].includes(r.type)&&["active","completed"].includes(r.status))U.$("statusHint").textContent=WakeelCar.label(r);
U.$("statusHint").hidden=Boolean(r.adminNotice)||["blocked","suspended","cancelled"].includes(U.requestStatus(r));if(U.$("statusHint").hidden)U.$("statusHint").textContent="";
U.$("statusBadge").className="request-badge status-"+U.requestStatus(r);
U.$("offersSubtitle").textContent=r.status==="published"?"قارن السعر والمدة واختر العرض المناسب":"سجل العروض المرتبطة بالمعاملة";
U.$("offersList").innerHTML=offers.length?offers.map(off=>{const person=D.person(off.agent),rating=D.agentRating(off.agent);return '<article class="offer-row"><div class="offer-avatar" aria-hidden="true">'+U.esc(person.fullName[0]||"و")+'</div><div class="offer-info"><div class="offer-name">'+U.esc(person.fullName)+(rating.count?'<span class="wk-offer-rating"><b>★ '+rating.average.toFixed(1)+' / 5</b><small>متوسط التقييم · '+rating.count+' تقييم</small></span>':"")+(off.id===r.selected?'<span class="selected-pill">العرض المختار</span>':"")+'</div><p translate="no">'+U.esc(off.notes)+'</p>'+(["car-marketing","property-marketing"].includes(r.type)?'<p>محافظات العمل: '+U.esc(D.offerProvinceNames(off))+' · مدة البحث: '+U.esc(WakeelServiceDetails.days(off.days))+'</p>':"")+U.badge(off.status,off.status==="pending"?"عرض متاح":null)+'</div><div class="offer-side"><strong>'+offerPrice(off)+'</strong>'+feeDetails(off)+'<small>خلال '+(r.type==="daleel"?U.esc(WakeelDaleel.date(off.sessionAt)):WakeelServiceDetails.days(off.days)+' تقديريًا')+'</small>'+(r.status==="published"&&r.visibility!=="hidden"&&off.status==="pending"?'<button class="accept-offer" data-offer="'+U.esc(off.id)+'" type="button">اختيار العرض</button>':"")+'</div></article>';}).join(""):'<p class="aside-paragraph">لا توجد عروض بعد.</p>';
U.$("timeline").innerHTML=WakeelServiceDetails.timeline(r,"client");
U.$("paymentText").textContent=p&&p.status!=="legacy"?U.money(p.amount)+" · "+(U.labels[p.status]||p.status):"لا توجد مطالبة دفع قبل اختيار عرض.";
const actions=[];if(D.canEdit(r)){const route=({daleel:"master-daleel/daleel", "car-marketing":"master-car/car", "property-marketing":"master-property/property"})[r.type]||"master-creat-request/creat-request";actions.push('<a class="secondary-action" href="../'+route+'.html?draft='+encodeURIComponent(r.id)+'">تعديل الطلب</a>');if(p?.status!=="processing")actions.push('<button class="secondary-action" id="deleteRequest" type="button">'+(r.status==="draft"?"حذف المسودة":"إلغاء المعاملة")+'</button>');}if(r.status==="draft")actions.push('<a class="primary-action" href="../'+(["car-marketing","property-marketing"].includes(r.type)?(r.type==="property-marketing"?"master-property/property.html":"master-car/car.html"):r.type==="daleel"?"master-daleel/daleel.html":"master-creat-request/creat-request.html")+'?draft='+encodeURIComponent(r.id)+'">استكمال المسودة</a>');
if(r.status==="cancelled")document.querySelector(".detail-grid").classList.add("cancelled-detail-layout");
else document.querySelector(".detail-grid").classList.remove("cancelled-detail-layout");
if(r.canRequestCancellation)actions.push('<button class="secondary-action" id="requestCancellation" type="button">طلب إلغاء</button>');
if(p?.status==="processing" && r.status==="awaiting-payment")actions.push('<p>يمكن الإلغاء بعد ظهور نتيجة محاولة الدفع.</p>');

if(r.deliveredAt && r.status==="active"){
U.$("statusHint").textContent=r.deliveryObjection?"اعتراضك قيد مراجعة الإدارة":"بانتظار تأكيدك";

if(!r.deliveryObjection)actions.push('<button class="primary-action" id="deliveryConfirm">تأكيد الاستلام</button><button class="secondary-action" id="deliveryObject">اعتراض</button>');
}
if(r.status==="published")actions.push('<a class="primary-action" href="#offers">مراجعة العروض</a>');
if(r.type==="daleel"&&r.meeting?.canConfirm)actions.push('<button class="primary-action" type="button" id="confirmSession">تأكيد انتهاء الجلسة</button>');
if(p && r.visibility!=="hidden")actions.push('<button type="button" class="'+(r.status==="awaiting-payment"?"primary-action":"secondary-action")+'" id="requestCheckout">'+(r.status==="awaiting-payment"?"ادفع الآن":"تفاصيل الدفع")+'</button>');
if(r.status==="active" || (r.type==="transaction" && r.status==="completed" && p?.status==="paid"))actions.push('<button class="primary-action" type="button" id="wfOpenMessages">التواصل مع الوكيل</button>');
if(r.status==="completed")actions.push('<button class="primary-action" type="button" id="rateAction">تقييم مقدم الخدمة</button>');
if(r.rating)actions.push('<p>تقييمك: '+U.esc(r.rating)+' من 5 ★</p>');
actions.push('<a class="secondary-action" href="../master-posted-requests/posted-requests.html">المعاملات المطروحة</a>');U.$("dynamicActions").innerHTML=actions.join("");
U.$("deliveryConfirm")?.addEventListener("click",async()=>U.check(await D.receipt(id,"confirm"),"تم تأكيد الاستلام"));
U.$("confirmSession")?.addEventListener("click",async event=>{
 const button=event.currentTarget;button.disabled=true;
 try{U.check(await D.meetingEvent(id,"client","confirm",{room:r.roomId}),"تم تأكيد انتهاء الجلسة.");}
 finally{button.disabled=false;}
});
U.$("deliveryObject")?.addEventListener("click",()=>{U.open("اعتراض على التسليم",'<form id="objectionForm" class="wf-form"><label for="objectionReason">سبب الاعتراض<textarea id="objectionReason" required maxlength="2000" rows="4" placeholder="وضّح سبب اعتراضك على التسليم"></textarea></label><button type="submit" class="wf-button primary">إرسال الاعتراض</button></form>');U.$("objectionForm").onsubmit=async e=>{e.preventDefault();if(U.check(await D.receipt(id,"object",U.$("objectionReason").value),"وصل اعتراضك للإدارة"))U.close();};});
U.$("requestCheckout")?.addEventListener("click",()=>U.checkout(id));
U.$("deleteRequest")?.addEventListener("click",()=>{
 const draft=r.status==="draft", title=draft?"حذف المسودة":"إلغاء المعاملة";
 U.open(title,'<p>'+(draft?"ستُحذف المسودة.":"ستُلغى المعاملة وعروضها المفتوحة وأي مطالبة دفع غير مدفوعة.")+'</p><button class="wf-button primary" id="confirmDeleteRequest">'+title+'</button>');
 U.$("confirmDeleteRequest").onclick=async event=>{
  const button=event.currentTarget;button.disabled=true;
  try{if(U.check(await D.deleteRequest(id),draft?"تم حذف المسودة":"تم إلغاء المعاملة")){U.close();if(draft)location.href="../master-posted-requests/posted-requests.html";else render();}}
  finally{button.disabled=false;}
 };
});
U.$("requestCancellation")?.addEventListener("click",()=>{
 U.open("طلب إلغاء المعاملة",'<form class="wf-form" id="cancellationForm"><label>سبب الإلغاء<textarea name="reason" required minlength="5" maxlength="500"></textarea></label><button class="wf-button primary" type="submit">إرسال الطلب للإدارة</button></form>');
 U.$("cancellationForm").onsubmit=async event=>{
  event.preventDefault();
  const form=event.currentTarget,button=form.querySelector("button");button.disabled=true;
  try{if(U.check(await D.requestCancellation(id,new FormData(form).get("reason")),"تم إرسال طلب الإلغاء")){U.close();render();}}
  finally{button.disabled=false;}
 };
});
WakeelChat.bind(r,"client");if(r.type!=="car-marketing")window.WakeelDocuments?.render();
U.$("rateAction")?.addEventListener("click",()=>U.reviewEditor(id,render));
document.querySelectorAll("[data-offer]").forEach(button=>button.addEventListener("click",()=>{
 const off=D.offer(button.dataset.offer);
 const row=(label,value)=>'<div><dt>'+label+'</dt><dd>'+U.esc(value)+'</dd></div>';
 const duration=r.type==="daleel"?WakeelDaleel.date(off.sessionAt):WakeelServiceDetails.days(off.days);
 const scope=["car-marketing","property-marketing"].includes(r.type)?row("محافظات العمل",D.offerProvinceNames(off)):"";
 const total=off.price+(off.officialFees??0)+1;
 U.open("تأكيد اختيار الوكيل",'<div class="offer-confirmation"><dl>'+
  row("الوكيل",D.person(off.agent).fullName)+row(r.type==="daleel"?"موعد الجلسة":"المدة",duration)+scope+
  row("أتعاب الوكيل",U.money(off.price))+(off.officialFees==null?"":row("الرسوم الرسمية المقدّرة",U.money(off.officialFees)))+
  row("رسوم المنصة",U.money(1))+row("إجمالي الدفع",U.money(total))+
  '</dl><p>تنتقل المعاملة إلى بانتظار الدفع بعد قبول العرض.</p><div class="wf-row"><button class="wf-button primary" type="button" id="wfAcceptOffer">قبول العرض</button><button class="wf-button" type="button" id="wfCancelOffer">رجوع</button></div></div>');
 U.$("wfCancelOffer").onclick=()=>U.close();
 U.$("wfAcceptOffer").onclick=async event=>{
  const submit=event.currentTarget;
  submit.disabled=true;
  try{if(U.check(await D.acceptOffer(id,off.id),"تم اختيار العرض. أكمل الدفع لبدء التنفيذ.")){U.close();render();}}
  finally{submit.disabled=false;}
 };
}));
}
window.addEventListener("wakeel:change",render);render();if(location.hash==="#messages")WakeelChat.open(id,"client");
})();

