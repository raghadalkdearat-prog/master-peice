
(() => {
const D=AdminData,U=AdminUI;if(!U.guard("payments.view"))return;
U.$("serviceFilter").innerHTML='<option value="all">كل الخدمات</option>'+WakeelData.serviceTypes.map(t=>'<option value="'+t.id+'">'+t.name+'</option>').join('');U.$("provinceFilter").innerHTML='<option value="all">كل المحافظات</option>'+WakeelAccount.provinces.map(t=>'<option value="'+t.id+'">'+t.name+'</option>').join('');["serviceFilter","provinceFilter"].forEach(id=>U.$(id).addEventListener("change",render));
function requestMatches(p){const r=WakeelData.request(p.request);return r&&WakeelData.matchesRequest(r,U.$("serviceFilter").value,U.$("provinceFilter").value);}
function paymentState(p){
  if(["held","completed","refunded"].includes(p.status))return {key:"paid",label:"دُفعت"};
  const labels={pending:"بانتظار الدفع",processing:"قيد المعالجة",failed:"تعذّر الدفع",cancelled:"مطالبة ملغاة",legacy:"دفعة قديمة"};
  return {key:p.status,label:labels[p.status]??"غير محددة"};
}

function reviewReason(p,r){
  if(p.status!=="held")return "";
  if(r?.payment===p.id){
    if(r.cancellationPending)return "طلب إلغاء قيد المراجعة";
    if(r.deliveryObjection)return "اعتراض على التسليم";
    if(r.type==="daleel" && WakeelDaleel.issue(r))return "جلسة دليلك تحتاج قرارًا";
  }
  return p.needsDecision?"مراجعة مالية مطلوبة":"";
}

function refundState(p,r){
  if(p.status==="refunded")return {key:"refunded",label:"استرداد مسجّل"};
  const reason=reviewReason(p,r);
  return reason?{key:"review",label:reason}:{key:"none",label:"لا يوجد استرداد"};
}

function transferState(p,r){
  if(p.transferRecorded)return {key:"recorded",tone:"settled",label:"تم تسجيل التحويل"};
  if(p.entitlement==="settled")return {key:"settled",tone:"settled",label:"تمت التسوية"};
  if(p.entitlement==="cancelled")return {key:"cancelled",tone:"cancelled",label:"مستحق ملغى"};
  if(p.settlementHold || reviewReason(p,r))return {key:"held-review",tone:"held",label:"التحويل معلّق"};
  if(p.transferReady)return {key:"ready",tone:"paid",label:"جاهزة للتحويل"};
  if(p.entitlement==="held")return {key:"held",tone:"held",label:"أتعاب محجوزة"};
  return {key:"awaiting-payment",tone:"pending",label:"بانتظار الدفع"};
}

function paymentButton(p,label){
  return '<button type="button" class="button secondary" data-payment="'+U.esc(p.id)+'">'+U.esc(label)+'</button>';
}

function render(){
  const state=D.state,requests=new Map(state.requests.map(r=>[r.id,r]));
  const entries=state.payments.map(p=>({p,r:requests.get(p.request)}));
  const sum=(rows,amount)=>rows.reduce((total,p)=>total+(amount(p)??0),0);
  const held=state.payments.filter(p=>p.entitlement==="held" && p.status==="held");
  U.metrics([
    ["أتعاب محجوزة",U.money(sum(held,p=>p.agentAmount)),"wallet"],
    ["تحويلات مسجّلة",U.money(sum(state.payments.filter(p=>p.transferRecorded),p=>p.agentAmount)),"check"],
    ["استردادات مسجّلة",U.money(sum(state.payments.filter(p=>p.status==="refunded"),p=>p.amount)),"wallet"]
  ]);

  const search=U.$("search").value.trim().toLowerCase(),filter=U.$("status").value;
  const rows=entries.filter(({p,r})=>{
    const keys=["payment:"+paymentState(p).key,"refund:"+refundState(p,r).key,"transfer:"+transferState(p,r).key];
    return requestMatches(p)&&(filter==="all"||keys.includes(filter))&&
      [p.id,WakeelData.requestNumber(p.request),r?.title,p.receipt].join(" ").toLowerCase().includes(search);
  });
  U.$("paymentsTable").innerHTML=U.table(
    ["المعاملة","دفع العميل","الاسترداد","تحويل أتعاب الوكيل","الإجراء"],
    rows.map(({p,r})=>{
      const pay=paymentState(p),refund=refundState(p,r),transfer=transferState(p,r);
      return [
        '<strong>'+U.esc(r?.title)+'</strong><small>'+U.esc(WakeelData.requestNumber(p.request)+" · "+p.id)+'</small>',
        '<strong>'+U.money(p.amount)+'</strong>'+U.badge(pay.key,pay.label)+
          (p.paidAt?'<small>'+U.date(p.paidAt)+'</small>':"")+
          (p.receipt?'<small><bdi>'+U.esc(p.receipt)+'</bdi></small>':""),
        (refund.key==="none"?'<span class="muted">'+refund.label+'</span>':U.badge(refund.key,refund.label))+
          (p.refundedAt?'<small>'+U.money(p.amount)+' · '+U.date(p.refundedAt)+'</small>':""),
        '<strong>'+U.money(p.agentAmount)+'</strong>'+U.badge(transfer.tone,transfer.label),
        paymentButton(p,"مراجعة العملية")
      ];
    })
  );
}
const methods={bank:"تحويل بنكي",cliq:"CliQ",cash:"تسليم نقدي"};
function transferDetails(p){
  if(!p.transfer)return "";
  const transfer=JSON.parse(p.transfer);
  const row=(label,value)=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>';
  return '<dl class="finance-transfer-details">'+row("المبلغ المسجّل",U.money(transfer.amount))+
    row("طريقة التحويل",U.esc(methods[transfer.method]))+row("تاريخ التحويل",U.date(transfer.date))+
    row("الرقم المرجعي",'<bdi>'+U.esc(transfer.reference)+'</bdi>')+'</dl>';
}
function recordTransfer(p,done){
  U.openDialog("تسجيل تحويل أتعاب الوكيل",
    '<form class="dialog-form" id="transferForm"><p>سجّل التحويل بعد إجرائه خارج المنصة. أتعاب الوكيل: <strong>'+U.money(p.agentAmount)+'</strong></p>'+
    '<label>طريقة التحويل<select name="method" required><option value="">اختر الطريقة</option>'+
    Object.entries(methods).map(([key,label])=>'<option value="'+key+'">'+label+'</option>').join("")+'</select></label>'+
    '<label>تاريخ التحويل<input type="date" name="date" required></label>'+
    '<label>رقم مرجع التحويل<input name="reference" maxlength="100" required></label>'+
    '<div class="action-row"><button class="button primary" type="submit">حفظ التحويل</button></div></form>');
  U.$("transferForm").onsubmit=async event=>{
    event.preventDefault();
    const form=event.currentTarget, fields=new FormData(form), button=form.querySelector("button");
    button.disabled=true;
    try{
      if(await U.run("payment.settle",{id:p.id,transferMethod:fields.get("method"),transferDate:fields.get("date"),transferReference:fields.get("reference")})){
        U.toast("تم تسجيل تحويل أتعاب الوكيل.");
        done();
      }
    }finally{button.disabled=false;}
  };
}
function show(id){
const p=D.get("payments",id);
if(!p)return;
const r=D.get("requests",p.request);
if(!r)return;
const refund=refundState(p,r),transfer=transferState(p,r);
const daleelReview=r.payment===p.id && r.type==="daleel" && WakeelDaleel.issue(r);
const canManage=D.can("payments.manage") && p.status==="held";
const transferActions=canManage?'<div class="finance-actions">'+
  (transfer.key==="ready"?'<button class="button primary" type="button" data-action="settle">تسجيل تحويل الأتعاب</button>':"")+
  '<button class="button secondary" type="button" data-action="hold">'+(p.settlementHold?"رفع تعليق التسوية":"تعليق التسوية")+'</button></div>':"";
let refundActions="";
if(canManage){
  const reviewLabel=r.cancellationPending?"مراجعة طلب الإلغاء":r.deliveryObjection?"مراجعة اعتراض التسليم":daleelReview?"مراجعة جلسة دليلك":"";
  refundActions=reviewLabel?'<a class="button secondary" href="'+U.href("request-details",p.request)+'">'+reviewLabel+'</a>':
    p.canRefund?'<button class="button danger" type="button" data-action="refund">تسجيل استرداد</button>':"";
}
const refundHistory=p.adjustments.map(x=>'<div class="event-item"><strong>'+U.money(x.amount)+'</strong>'+
  '<p class="long-text">'+U.esc(x.reason)+'</p><small>'+U.date(x.date)+'</small></div>').join("");
U.openDialog("مراجعة العملية المالية",
  '<div class="agent-stack finance-review">'+
  U.panel("الاسترداد",U.badge(refund.key,refund.label)+refundHistory+(refundActions?'<div class="finance-actions">'+refundActions+'</div>':""))+
  U.panel("تحويل أتعاب الوكيل",U.badge(transfer.tone,transfer.label)+
    (p.transfer?transferDetails(p):'<p class="finance-amount">الأتعاب المستحقة <strong>'+U.money(p.agentAmount)+'</strong></p>')+transferActions)+
  '<div class="finance-actions finance-footer"><a class="button secondary" href="'+U.href("request-details",p.request)+'">تفاصيل المعاملة</a></div></div>');
U.$("adminDialogBody").querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>{
const done=()=>{render();show(id);};
if(b.dataset.action==="hold")U.reasonDialog("تعليق أو رفع تعليق التسوية","payment.hold",{id,hold:!p.settlementHold},"رفع التعليق يحتاج معالجة الشكوى أو إيقاف المعاملة أولًا.",done);
if(b.dataset.action==="settle")recordTransfer(p,done);
if(b.dataset.action==="refund")U.reasonDialog("تسجيل استرداد","payment.refund",{id},"حدّد مصير الطلب وسجّل سبب استرداد كامل الدفعة.",done,'<label>بعد الاسترداد<select id="refundDisposition" required><option value="">اختر إجراءً</option><option value="cancel">إلغاء الطلب</option><option value="republish">إعادة نشر الطلب</option></select></label>',()=>({status:U.$("refundDisposition").value}));
}));
}
U.bindFilters(["search","status","serviceFilter","provinceFilter"],render);window.addEventListener("wakeel:change",render);U.$("paymentsTable").addEventListener("click",e=>{const b=e.target.closest("[data-payment]");if(b)show(b.dataset.payment);});render();
const id=new URLSearchParams(location.search).get("id");if(D.get("payments",id))show(id);
})();
