(() => {"use strict";const D=WakeelData,U=WakeelFlow,AU=AgentUI,A=WakeelAccount,id=new URLSearchParams(location.search).get("id");
function render(){
const r=D.request(id);if(!r){AU.$("detailContent").innerHTML=AU.empty("المعاملة غير موجودة","اختر طلبًا من قائمة الطلبات.");return;}
const selected=D.offer(r.selected),assigned=selected?.agent===D.uid&&selected?.status==="accepted",own=assigned?selected:D.ownOffer(id),owner=D.person(r.owner);
AU.$("pageTitle").textContent=r.title;document.title=r.title+" | مساحة الوكيل — وكيل";
const serviceDetails=WakeelServiceDetails.render(r,"agent");
let offer='<p>لم تقدم عرضًا بعد.</p>';
if(own){
 const marketing=["car-marketing","property-marketing"].includes(r.type),daleel=r.type==="daleel";
 const facts=[
  ["أتعاب الوكيل",U.money(own.price)],
  [daleel?"موعد الجلسة":marketing?"مدة التسويق":"المدة",daleel?WakeelDaleel.date(own.sessionAt):WakeelServiceDetails.days(own.days)]
 ];
 if(own.officialFees!=null)facts.push(["الرسوم الرسمية المقدّرة",U.money(own.officialFees)]);
 if(marketing)facts.push(["محافظات العمل",D.offerProvinceNames(own)]);
 offer='<div class="agent-offer-summary">'+U.badge(own.status,own.status==="pending"?"بانتظار قرار العميل":null)+
  '<dl class="agent-offer-facts">'+facts.map(([label,value])=>'<div><dt>'+U.esc(label)+'</dt><dd>'+U.esc(value)+'</dd></div>').join("")+
  '</dl><div class="agent-offer-notes"><strong>تفاصيل العرض</strong><p class="long-text" translate="no">'+U.esc(own.notes)+'</p></div></div>';
}
if(r.status==="published"&&r.visibility!=="hidden")offer+='<div class="action-row"><button id="editOffer" class="button primary" type="button">'+(own?.status==="pending"?"تعديل العرض":"تقديم عرض")+'</button>'+(own?.status==="pending"?'<button id="withdrawOffer" class="button danger" type="button">سحب العرض</button>':"")+'</div>';
if(assigned&&r.meeting?.canEditAppointment)offer+='<div class="action-row"><button id="editSession" class="button primary" type="button">تعديل العرض</button></div>';
const payout=assigned?D.paymentForRequest(id):null;
let work=WakeelServiceDetails.timeline(r,"agent");
work+=D.disputeDetails(r,U.esc);
if(assigned && r.deliveredAt && r.status==="active"){
 if(r.deliveryObjection)work+='<form id="deliveryReplyForm" class="dialog-form"><label>ردّك على الاعتراض<textarea id="deliveryReply" required maxlength="500" rows="3"></textarea></label><button class="button primary" type="submit">إرسال الرد</button></form>';
 else work+='<p>بانتظار تأكيد العميل</p>';
}
if(assigned&&r.status==="active"&&!r.cancellationPending&&!r.deliveredAt&&r.type!=="daleel")work+='<form id="progressForm" class="dialog-form" style="margin-top:20px">'+(["car-marketing","property-marketing"].includes(r.type)?'<input id="stage" type="hidden" value="'+r.stage+'"><h3>إرسال تحديث للعميل</h3><p>اكتب ما أنجزته في البحث. عند العثور على مشترٍ، أدخل بياناته في نموذج المشتري أعلاه.</p>':'<label>مرحلة التنفيذ<select id="stage"><option value="1">بدء التنفيذ</option><option value="2">متابعة الإجراءات</option><option value="3">تسليم المعاملة للعميل</option></select></label>')+'<label>ملاحظة للعميل (اختيارية)<textarea id="progressNote" minlength="5" maxlength="1000" rows="3"></textarea></label><button class="button primary" type="submit">حفظ المرحلة والتحديث</button></form>';
work+=(r.updates||[]).slice().reverse().map(x=>'<div class="event-item"><p class="long-text" translate="no">'+U.esc(x.text)+'</p><small>'+U.date(x.date)+'</small></div>').join("");
const status=r.visibility==="hidden"&&!["suspended","cancelled","completed"].includes(r.status)?"blocked":["suspended","cancelled"].includes(r.status)?r.status:assigned?r.status:own?.status||"published";
AU.$("detailContent").innerHTML='<div class="agent-columns'+(r.status==="cancelled"?' cancelled-detail-layout':'')+'"><div class="agent-stack">'+AU.panel(WakeelData.serviceName(r),serviceDetails)+AU.panel("عرضي على المعاملة",offer)+AU.panel("تتبع مراحل المعاملة",work)+'</div><aside class="agent-stack">'+AU.panel("ملخص المعاملة",U.badge(status,["car-marketing","property-marketing"].includes(r.type)&&WakeelCar.label(r)?WakeelCar.label(r):status==="pending"?"بانتظار قرار العميل":status==="blocked"?"محظورة":null)+'<p>'+U.esc(owner.fullName+" · "+A.cityName(r.city))+'</p><p>قيمة العرض: '+(own?U.money(own.price):"—")+'</p><a class="button secondary" href="'+AU.href("my-requests")+'">العودة إلى معاملاتي</a>')+AU.panel("المستحقات",(payout?'<p>أتعابك: '+U.money(payout.agentAmount)+'</p>'+(payout.transferRecorded?'<p>تم تسجيل التحويل</p>':payout.transferReady?'<p>جاهز للتحويل</p>':''):'')+'<p>'+ (assigned&&r.status==="awaiting-payment"?"المعاملة بانتظار دفع العميل.":"المستحقات مرتبطة بتجربة الدفع ومراحل التنفيذ.")+'</p><a class="button secondary" href="'+AU.href("payments")+'">عرض المستحقات</a>')+'<section class="panel shared-safety-card"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 8 4v6c0 5-8 9-8 9s-8-4-8-9V7l8-4Z"/><path d="m8 12 3 3 5-5"/></svg><div><h2>التعامل الآمن</h2><p>حدد نطاق العمل والمدة بوضوح، وتابع بيانات المعاملة عند التواصل عبر واتساب أو الاتصال.</p><a class="text-action" href="'+AU.href("support")+'">المساعدة والدعم</a></div></section>'+'</aside></div>';
AU.$("deliveryReplyForm")?.addEventListener("submit",async event=>{
 event.preventDefault();
 const button=event.currentTarget.querySelector("button");
 button.disabled=true;
 try{if(U.check(await D.deliveryReply(id,AU.$("deliveryReply").value),"تم إرسال الرد"))render();}
 finally{button.disabled=false;}
});
window.WakeelDocuments?.render();WakeelChat.bind(r,"agent");WakeelCar.bind(r,"agent",render);
AU.$("editOffer")?.addEventListener("click",()=>edit(own?.status==="pending"?own:null));
AU.$("editSession")?.addEventListener("click",()=>editSession(r,selected));
AU.$("withdrawOffer")?.addEventListener("click",()=>{AU.confirmAction("سحب العرض","سيصبح عرضك مسحوبًا ولن يكون متاحًا لاختيار العميل.",async()=>{U.check(await D.withdrawOffer(own.id),"تم سحب العرض.");render();});});
if(AU.$("progressForm")){
AU.$("stage").value=String(["car-marketing","property-marketing"].includes(r.type)?r.stage:Math.max(1,r.stage));AU.$("stage").querySelectorAll("option").forEach(o=>o.disabled=Number(o.value)<r.stage || Number(o.value)>r.stage+1);
AU.$("progressForm").addEventListener("submit",e=>{e.preventDefault();const stage=Number(AU.$("stage").value),text=AU.$("progressNote").value.trim(),save=async()=>{if(U.check(await D.progress(id,stage,text),"تم حفظ تحديث التنفيذ."))render();};if(stage===3)AU.confirmAction("تسليم المعاملة","سيصل إشعار للعميل لتأكيد الاستلام. أرسل المستندات عبر المحادثة.",save);else save();});}
}
function edit(offer){const sessionParts=offer?.sessionAt?new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Amman",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date(offer.sessionAt)).split(" "):[];const request=D.request(id),daleel=request.type==="daleel",car=["car-marketing","property-marketing"].includes(request.type);AU.openDialog(offer?"تعديل العرض":"تقديم عرض",'<form id="offerForm" class="dialog-form"><label>'+(request.type==="transaction"?"أتعاب الوكيل":daleel?"الجلسة":"العرض")+' بالدينار<input id="offerPrice" type="number" min="1" max="100000" step="0.001" required value="'+(offer?.price||"")+'"></label>'+(request.type==="transaction"?'<label>رسوم المعاملة الرسمية المقدّرة بالدينار<input id="officialFees" type="number" min="0" max="100000" step="0.001" required value="'+(offer?.officialFees??"")+'"><small>أدخل صفرًا إذا لم توجد رسوم. أرسل الإيصال عبر المحادثة عند توفره.</small></label>':"")+(daleel?'<label>تاريخ الجلسة (بتوقيت الأردن)<input id="sessionDate" type="date" required min="'+new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Amman",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date())+'" max="'+U.esc(request.deadline)+'" value="'+U.esc(sessionParts[0]||"")+'"></label><label>وقت بداية الجلسة<input id="sessionTime" type="time" required value="'+U.esc(sessionParts[1]||"")+'"></label>':'<label>المدة بالأيام<input id="offerDays" type="number" min="1" max="365" step="1" required value="'+(offer?.days||"")+'"></label>')+(car?'<div class="offer-province-field"><span id="offerProvinceLabel">محافظات التسويق</span><details id="offerProvince" class="offer-province-picker"><summary aria-labelledby="offerProvinceLabel offerProvinceSummary"><span id="offerProvinceSummary">'+U.esc(offer?D.offerProvinceNames(offer):A.cityName(D.profile("agent").city)||"اختر المحافظات")+'</span><span aria-hidden="true">⌄</span></summary><div class="offer-province-options" role="group" aria-labelledby="offerProvinceLabel">'+A.provinces.map(p=>'<label class="offer-province-option"><input type="checkbox" name="marketingProvinces" value="'+p.id+'"'+((offer?D.offerProvinces(offer):[D.profile("agent").city]).includes(p.id)?' checked':'')+'><span>'+U.esc(p.name)+'</span></label>').join("")+'</div></details><small>اختر محافظة واحدة أو أكثر للتسويق والبحث عن مشترين.</small></div>':"")+'<label>تفاصيل العرض<textarea id="offerNotes" required minlength="10" maxlength="1500" rows="4">'+U.esc(offer?.notes||"")+'</textarea></label><button class="button primary" type="submit">حفظ العرض</button></form>');
if(car){const picker=AU.$("offerProvince");picker.addEventListener("change",()=>{const selected=Array.from(picker.querySelectorAll("input:checked"),o=>A.cityName(o.value));AU.$("offerProvinceSummary").textContent=selected.join("، ")||"اختر المحافظات";});picker.addEventListener("keydown",e=>{if(e.key==="Escape"){picker.open=false;picker.querySelector("summary").focus();}});}
AU.$("offerForm").addEventListener("submit",async e=>{e.preventDefault();if(daleel&&Date.parse(AU.$("sessionDate").value+"T"+AU.$("sessionTime").value+":00+03:00")<=Date.now()){AU.$("sessionTime").setCustomValidity("اختر موعد جلسة لاحقاً للوقت الحالي بتوقيت الأردن.");AU.$("sessionTime").reportValidity();AU.$("sessionTime").oninput=()=>AU.$("sessionTime").setCustomValidity("");return;}if(U.check(await D.submitOffer(id,{price:Number(AU.$("offerPrice").value),officialFees:AU.$("officialFees")?.valueAsNumber??null,provinces:car?Array.from(AU.$("offerProvince").querySelectorAll("input:checked"),o=>o.value):[],days:daleel?1:Number(AU.$("offerDays").value),sessionAt:daleel?AU.$("sessionDate").value+"T"+AU.$("sessionTime").value+":00+03:00":null,notes:AU.$("offerNotes").value.trim()}),"تم حفظ العرض وإظهاره للعميل.")){AU.closeDialog();render();}});
}
function editSession(request,offer){
 const parts=new Intl.DateTimeFormat("sv-SE",{
  timeZone:"Asia/Amman",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false
 }).format(new Date(offer.sessionAt)).split(" ");
 const today=new Intl.DateTimeFormat("en-CA",{
  timeZone:"Asia/Amman",year:"numeric",month:"2-digit",day:"2-digit"
 }).format(new Date());
 AU.openDialog("تعديل العرض",'<form id="sessionEditForm" class="dialog-form">'+
  '<p>حدّد الموعد اللي اتفقت عليه مع العميل في المحادثة.</p>'+
  '<label>تاريخ الجلسة (بتوقيت الأردن)<input name="day" type="date" required min="'+today+'" max="'+U.esc(request.deadline)+'" value="'+U.esc(parts[0])+'"></label>'+
  '<label>وقت بداية الجلسة<input name="time" type="time" required value="'+U.esc(parts[1])+'"></label>'+
  '<button class="button primary" type="submit">حفظ الموعد</button></form>');
 AU.$("sessionEditForm").addEventListener("submit",async event=>{
  event.preventDefault();
  const form=event.currentTarget,fields=new FormData(form),button=form.querySelector("button");
  button.disabled=true;
  try{
   const appointment=fields.get("day")+"T"+fields.get("time")+":00+03:00";
   if(U.check(await D.editSession(id,request.roomId,appointment),"تم حفظ الموعد وإشعار العميل.")){
    AU.closeDialog();render();
   }
  }finally{button.disabled=false;}
 });
}
window.addEventListener("wakeel:change",render);render();if(location.hash==="#messages")WakeelChat.open(id,"agent");
})();
