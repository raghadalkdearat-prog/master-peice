
(() => {
const D=AdminData,U=AdminUI;if(!U.guard("payments.view"))return;
U.$("serviceFilter").innerHTML='<option value="all">كل الخدمات</option>'+WakeelData.serviceTypes.map(t=>'<option value="'+t.id+'">'+t.name+'</option>').join('');U.$("provinceFilter").innerHTML='<option value="all">كل المحافظات</option>'+WakeelAccount.provinces.map(t=>'<option value="'+t.id+'">'+t.name+'</option>').join('');["serviceFilter","provinceFilter"].forEach(id=>U.$(id).addEventListener("change",render));
function requestMatches(p){const r=WakeelData.request(p.request);return r&&WakeelData.matchesRequest(r,U.$("serviceFilter").value,U.$("provinceFilter").value);}
function render(){const s=D.state,q=U.$("search").value.trim().toLowerCase(),status=U.$("status").value,sum=rows=>rows.reduce((n,p)=>n+(p.agentAmount??p.amount),0);
U.metrics([["مبالغ محجوزة",U.money(sum(s.payments.filter(p=>p.status==="held"))),"wallet"],["تمت التسوية",U.money(WakeelData.platformRevenue()),"check","إيراد رسوم خدمة وكيل · دينار لكل معاملة مدفوعة ومكتملة"],["مبالغ مستردة",U.money(s.payments.filter(p=>p.status==="refunded").reduce((n,p)=>n+p.amount,0)),"wallet"],["عمليات عليها تعليق",s.payments.filter(p=>p.settlementHold&&p.status==="held").length,"shield"]]);
const rows=s.payments.filter(p=>requestMatches(p)&&(status==="all"||p.status===status)&&(p.id+" "+WakeelData.requestNumber(p.request)+" "+D.get("requests",p.request)?.title).toLowerCase().includes(q));
U.$("paymentsTable").innerHTML=U.table(["العملية والمعاملة","المبلغ","دفع العميل","مستحق الوكيل","إجراء"],rows.map(p=>['<strong>'+U.esc(D.get("requests",p.request)?.title)+'</strong><small>'+U.esc(p.id+" · "+WakeelData.requestNumber(p.request))+'</small>',U.money(p.amount)+'<small>رسوم خدمة وكيل: '+U.money(p.serviceFee||0)+'</small>',U.badge(p.status,p.status==="completed"?"تمت التسوية":null),'<strong>'+U.money(p.agentAmount??p.amount)+'</strong>'+U.badge(p.entitlement,p.entitlement==="pending"?"بانتظار التسوية":null)+(p.settlementHold&&p.status==="held"?'<small>التسوية معلقة</small>':""),'<button class="button secondary" type="button" data-payment="'+U.esc(p.id)+'">مراجعة العملية</button>']));
}
function show(id){
const p=D.get("payments",id),r=D.get("requests",p.request);
const actions=D.can("payments.manage")?'<div class="action-row">'+(p.status==="held"?'<button class="button secondary" type="button" data-action="hold">'+(p.settlementHold?"رفع تعليق التسوية":"تعليق التسوية")+'</button>'+(r.status==="completed"?'<button class="button primary" type="button" data-action="settle">تسوية مستحقات الوكيل</button>':"")+(["cancelled","suspended"].includes(r.status)?'<button class="button danger" type="button" data-action="refund">تسجيل استرداد</button>':""):"")+'</div>':"";
U.openDialog("مراجعة العملية المالية",'<h3>'+U.esc(r.title)+'</h3><p>إجمالي دفع العميل: <strong>'+U.money(p.amount)+'</strong></p><p>أتعاب الوكيل: '+U.money(p.agentAmount??p.amount)+'</p><p>رسوم خدمة وكيل: '+U.money(p.serviceFee||0)+'</p><div class="action-row">'+U.badge(p.status)+U.badge(p.entitlement)+'</div><p class="muted">لا توجد حركة أموال فعلية. المبلغ الأصلي وقيمة العرض المقبول محفوظان.</p>'+actions+'<h3 style="margin-top:22px">عمليات الاسترداد</h3>'+(p.adjustments.length?p.adjustments.map(x=>'<div class="event-item"><strong>'+"استرداد"+' · '+U.money(x.amount)+'</strong><p>'+U.esc(x.reason)+'</p><small>'+U.date(x.date)+'</small></div>').join(""):'<p>لا توجد معالجات مسجلة.</p>')+'<a class="text-action" href="'+U.href("request-details",p.request)+'">تفاصيل المعاملة</a>');
U.$("adminDialogBody").querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>{
const done=()=>{render();show(id);};
if(b.dataset.action==="hold")U.reasonDialog("تعليق أو رفع تعليق التسوية","payment.hold",{id,hold:!p.settlementHold},"رفع التعليق يحتاج معالجة الشكوى أو إيقاف المعاملة أولًا.",done);
if(b.dataset.action==="settle")U.reasonDialog("تسوية مستحقات الوكيل","payment.settle",{id},"التسوية متاحة لمعاملة مكتملة دون شكوى مفتوحة أو تعليق على المستحق.",done);
if(b.dataset.action==="refund")U.reasonDialog("تسجيل استرداد","payment.refund",{id},"سيُسجّل الاسترداد في بيانات الإدارة ويُلغى المستحق المرتبط، دون حركة أموال فعلية.",done);
}));
}
U.bindFilters(["search","status","serviceFilter","provinceFilter"],render);window.addEventListener("wakeel:change",render);U.$("paymentsTable").addEventListener("click",e=>{const b=e.target.closest("[data-payment]");if(b)show(b.dataset.payment);});render();
const id=new URLSearchParams(location.search).get("id");if(D.get("payments",id))show(id);
})();
