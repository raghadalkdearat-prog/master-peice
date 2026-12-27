
(() => {
const D=AdminData,U=AdminUI;if(!U.guard("requests.view"))return;const id=new URLSearchParams(location.search).get("id");
function render(){if(window.WakeelDocuments)queueMicrotask(()=>window.WakeelDocuments.render());
const r=D.get("requests",id);if(!r){U.$("detailContent").innerHTML=U.empty("المعاملة غير موجودة","اختر معاملة من قائمة الإدارة.")+'<a class="button secondary" href="'+U.href("requests")+'">عرض المعاملات</a>';return;}
U.$("pageTitle").textContent=r.title;document.title=r.title+" | مساحة الإدارة — وكيل";
const s=D.state,offers=s.offers.filter(o=>o.request===id),payment=s.payments.find(p=>p.id===r.payment)||s.payments.find(p=>p.request===id),ticket=s.tickets.find(t=>t.request===id);
const meta=WakeelServiceDetails.render(r,"admin");
const offerRows=offers.map(o=>'<article class="review-card wk-admin-offer"><div class="card-heading"><strong>'+U.esc(D.userName(o.agent))+'</strong>'+U.badge(o.status)+'</div><dl class="wk-offer-facts"><div><dt>أتعاب الوكيل</dt><dd>'+U.money(o.price)+'</dd></div><div><dt>'+(r.type==="daleel"?"موعد الجلسة":"المدة")+'</dt><dd>'+(r.type==="daleel"?U.esc(WakeelDaleel.date(o.sessionAt)):o.days+" يوم")+'</dd></div></dl><p class="long-text" translate="no">'+U.esc(o.notes)+'</p>'+( ["car-marketing","property-marketing"].includes(r.type)?'<p>محافظات العمل: '+U.esc(WakeelData.offerProvinceNames(o))+'</p>':"")+(o.id===r.selected?'<span class="count-pill">العرض المختار من العميل</span>':"")+(o.status==="pending"?U.button("إيقاف العرض المخالف","offer.block","offers.moderate",'data-id="'+U.esc(o.id)+'"'):"")+'</article>').join("")||U.empty("لا توجد عروض","العروض تظهر هنا عند توفرها في النظام.");
const actions=(r.status==="open"||r.visibility==="hidden")?U.button(r.visibility==="visible"?"إخفاء الطلب":"إظهار الطلب","visibility","requests.moderate"):"";
let statusActions="";
if(WakeelDaleel.issue(r))statusActions=U.button("معالجة جلسة دليلك","daleel-decision","requests.status");
else if(r.cancellationPending)statusActions=U.button("البتّ في طلب الإلغاء","cancellation-decision","requests.status");
else if(r.deliveryObjection && r.status==="active")statusActions=U.button("البتّ في الاعتراض","delivery-decision","requests.status");
else if(!["completed","cancelled"].includes(r.status))statusActions=U.button("معالجة حالة المعاملة","status","requests.status");
const notes=(r.notes||[]).map(n=>'<div class="event-item"><strong>'+U.esc(D.userName(n.by))+'</strong><p class="long-text">'+U.esc(n.text)+'</p><small>'+U.date(n.date)+'</small></div>').join("")||'<p>لا توجد ملاحظات إدارية.</p>';
const timeline=WakeelServiceDetails.timeline(r);
const cancellation=WakeelData.cancellationDetails(r,U.esc);
const dispute=WakeelData.disputeDetails(r,U.esc);
const financial=D.can("payments.view")?(payment?'<p>إجمالي دفع العميل: '+U.money(payment.amount)+'</p><p>أتعاب الوكيل: '+U.money(payment.agentAmount??payment.amount)+'</p><p>رسوم خدمة وكيل: '+U.money(payment.serviceFee||0)+'</p>'+U.badge(payment.status)+'<p>مستحق الوكيل: '+U.esc(U.labels[payment.entitlement])+'</p><a class="button secondary" href="'+U.href("payments",payment.id)+'">مراجعة العملية المالية</a>':'<p>لا توجد عملية مالية مرتبطة.</p>'):'<p>عرض البيانات المالية غير متاح لهذا الحساب.</p>';
const decisionActions={"request.cancellation-decision":"request.cancel-decided","request.delivery-decision":"delivery.decision"};
const audit=D.can("audit.view")?D.auditEntries.filter(a=>a.entity==="request"&&a.target===id)
 .filter((entry,index,entries)=>{
  // Older decisions recorded a generic entry immediately after the detailed entry.
  const decision=entries[index+1];
  return !decision || decisionActions[entry.action]!==decision.action || entry.actor!==decision.actor || entry.reason!==decision.reason;
 })
 .slice(0,5).map(a=>'<div class="event-item"><strong>'+U.esc(a.reason)+'</strong><p>'+U.esc(a.actorName)+' · '+U.date(a.date)+'</p></div>').join("")||'<p>لا توجد إجراءات إدارية مسجلة بعد.</p>':'<p>راجع صلاحية عرض السجل.</p>';
U.$("detailContent").innerHTML='<div class="agent-columns'+(r.status==="cancelled"?' cancelled-detail-layout':'')+'"><div class="agent-stack">'+U.panel("معلومات المعاملة",meta)+U.panel("العروض",' <div class="agent-stack">'+offerRows+'</div>')+U.panel("مراحل التنفيذ",timeline)+(cancellation?U.panel("إلغاء المعاملة",cancellation):"")+(dispute?U.panel("اعتراض التسليم",dispute):"")+U.panel("الملاحظات الإدارية",notes+U.button("إضافة ملاحظة","note","requests.status"))+(r.type==="car-marketing"?"":U.panel("المستندات",'<div id="documentList"></div>'))+'</div><aside class="agent-stack">'+U.panel("الحالة والإجراءات",'<div class="action-row">'+U.badge(r.status,["car-marketing","property-marketing"].includes(r.type)&&WakeelCar.label(r)?WakeelCar.label(r):r.status==="active"?"قيد التنفيذ":null)+U.badge(r.visibility)+'</div><div class="action-row form-actions">'+actions+statusActions+'</div><p>اختيار العرض يبقى قرار العميل. إلغاء المعاملة أو إيقافها لا ينفذ استردادًا ماليًا تلقائيًا.</p><a class="text-action" href="'+U.href("requests")+'">العودة إلى المعاملات</a>')+U.panel("المدفوعات والمستحقات",financial)+U.panel("الدعم المرتبط",ticket?'<p>'+U.esc(ticket.subject)+'</p>'+(D.can("support.view")?'<a class="text-action" href="'+U.href("support",ticket.id)+'">فتح التذكرة</a>':""):'<p>لا توجد تذكرة مرتبطة.</p>')+U.panel("آخر إجراءات المعاملة",audit)+'</aside></div>';

U.$("detailContent").querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>{
const action=b.dataset.action;
if(action==="visibility")U.reasonDialog("تغيير ظهور الطلب","request.visibility",{id,visibility:r.visibility==="visible"?"hidden":"visible"},"إخفاء الطلب يحافظ على بياناته والمعاملات المرتبطة به.",render);
if(action==="offer.block")U.reasonDialog("إيقاف عرض مخالف","offer.block",{id:b.dataset.id},"لا يتم اختيار عرض بديل نيابة عن العميل.",render);
if(action==="daleel-decision"){
 const canRefund=payment?.canRefund && D.can("payments.manage");
 U.reasonDialog("معالجة جلسة دليلك","request.daleel-decision",{id},"ثبّت موعداً اتفق عليه الطرفان، أو سجّل الاسترداد إذا تعذّر تقديم الجلسة.",render,
 '<label>القرار<select id="daleelDecision"><option value="reschedule">تثبيت موعد بديل</option>'+
 (canRefund?'<option value="refund">إلغاء واسترداد كامل الدفعة · '+U.money(payment.amount)+'</option>':"")+
 '</select></label><label id="daleelDateField">الموعد البديل بتوقيت الأردن<input id="daleelDate" type="datetime-local" required></label>',
 ()=>({status:U.$("daleelDecision").value,appointment:U.$("daleelDate").value?U.$("daleelDate").value+":00+03:00":null}));
 U.$("daleelDecision").onchange=()=>{
  const needsDate=U.$("daleelDecision").value==="reschedule";
  U.$("daleelDateField").hidden=!needsDate;
  U.$("daleelDate").required=needsDate;
 };
}
if(action==="cancellation-decision"){
 const approve=payment?.canRefund && D.can("payments.manage")?'<option value="approve">الموافقة واسترداد كامل الدفعة · '+U.money(payment.amount)+'</option>':"";
 U.reasonDialog("البتّ في طلب الإلغاء","request.cancellation-decision",{id},"سيصل القرار وسببه للعميل والوكيل.",render,
 '<label>القرار<select id="cancellationDecision" required><option value="">اختر القرار</option>'+approve+'<option value="reject">رفض الإلغاء واستمرار المعاملة</option></select></label>',
 ()=>({status:U.$("cancellationDecision").value}));
}
if(action==="delivery-decision"){
 const refund=payment?.canRefund && D.can("payments.manage")?'<option value="refund">استرداد كامل وإلغاء المعاملة · '+U.money(payment.amount)+'</option>':"";
 U.reasonDialog("البتّ في اعتراض التسليم","request.delivery-decision",{id},"سيصل القرار وسببه للعميل والوكيل.",render,
 '<label>القرار<select id="deliveryDecision" required><option value="">اختر القرار</option><option value="accept">اعتماد التسليم</option><option value="rework">إرجاع المعاملة للوكيل</option>'+refund+'</select></label>',
 ()=>({status:U.$("deliveryDecision").value}));
}
if(action==="status"){
let choices=r.status==="suspended"?'<option value="resume">استئناف الحالة السابقة</option>':'<option value="suspended">إيقاف المعاملة للمراجعة</option>';choices+='<option value="cancelled">إلغاء المعاملة</option>';if(r.type==="transaction" && r.status==="active" && r.deliveredAt)choices+='<option value="completed">تسجيل اكتمال المعاملة</option>';
U.reasonDialog("معالجة حالة المعاملة","request.status",{id},"سجّل سبب المعالجة. الإجراءات المالية تحتاج مراجعة منفصلة.",render,'<label>الإجراء<select id="requestStatus">'+choices+'</select></label>',()=>({status:U.$("requestStatus").value}));
}
if(action==="note")U.reasonDialog("إضافة ملاحظة إدارية","request.note",{id},"الملاحظة تحفظ في سجل المعاملة.",render,"",()=>({text:U.$("actionReason").value.trim()}));
}));
}
window.addEventListener("wakeel:change",render);render();
})();

