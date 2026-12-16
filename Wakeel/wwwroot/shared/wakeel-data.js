(() => {
"use strict";
const A=WakeelAccount,C=WakeelCatalogue;
const empty={people:[],requests:[],offers:[],methods:[],payments:[],notifications:[],agentTickets:[],tickets:[],reviews:[],activity:[],supportTickets:[],supportAudit:[],categories:[],profiles:{},preferences:{}};
let snapshot={...empty,...JSON.parse(document.getElementById("wakeel-workspace")?.textContent || "{}")};
const state=()=>snapshot,lookup=(s,list,key)=>s[list].find(x=>x.id===String(key));
const today=()=>new Date().toISOString().slice(0,10);
const issueTypes={requests:{name:"مشاكل في المعاملات",reasons:[["delay","تأخر إنجاز معاملة"],["progress","عدم تحديث حالة المعاملة"],["agent","مشكلة في متابعة الوكيل"],["documents","مشكلة في المستندات"]]},payments:{name:"مشاكل في الدفع",reasons:[["failed","تعذر إكمال الدفع"],["duplicate","تكرار عملية الدفع"],["receipt","عدم ظهور الإيصال"],["amount","مشكلة في مبلغ المطالبة"]]},technical:{name:"مشاكل تقنية",reasons:[["page","تعذر فتح صفحة"],["form","مشكلة في تعبئة نموذج"],["account","مشكلة في الحساب"],["notification","مشكلة في الإشعارات"]]},other:{name:"مشاكل أخرى",reasons:[["general","استفسار عام"],["suggestion","اقتراح تحسين"],["other","سبب آخر"]]}};
const serviceTypes=[["transaction","خلّص معاملتك","FYT"],["daleel","دليلك","Ygu"],["car-marketing","سوّق سيارتك","MYgu"],["property-marketing","سوّق عقارك","MYpro"]].map(([id,name,code])=>({id,name,code}));
const serviceType=r=>serviceTypes.some(t=>t.id===r?.type)?r.type:"transaction";
const serviceName=r=>serviceTypes.find(t=>t.id===serviceType(r)).name;
const requestNumber=value=>{const r=typeof value==="object"?value:lookup(state(),"requests",value);return r?.displayNumber||r?.id||String(value||"");};
const matchesRequest=(r,service,city,query="")=>(!service||service==="all"||serviceType(r)===service)&&(!city||city==="all"||A.cityId(r.city)===A.cityId(city))&&C.searchText(r.title+" "+requestNumber(r)).includes(C.searchText(query));
function offerProvinces(offer){return [...new Set((Array.isArray(offer?.provinces)?offer.provinces:[offer?.province]).map(A.cityId).filter(Boolean))];}
function offerProvinceNames(offer){return offerProvinces(offer).map(A.cityName).join("، ")||"لم تحدد";}
function agentRating(agentId){const rows=state().reviews.filter(x=>x.agent===agentId&&x.visibility!=="hidden");return {count:rows.length,average:rows.length?rows.reduce((n,x)=>n+x.rating,0)/rows.length:null};}
async function refresh(){
 const response=await fetch("/workflow/state",{cache:"no-store"});
 if(!response.ok)throw Error("تعذر تحديث البيانات.");
 const next={...empty,...await response.json()};
 if(JSON.stringify(snapshot)===JSON.stringify(next))return;
 snapshot=next;
 window.dispatchEvent(new CustomEvent("wakeel:change"));
}
async function change(path,body,update=true){
 try{
  const token=await (await fetch("/account/token",{cache:"no-store"})).json();
  const response=await fetch("/workflow/"+path,{method:"POST",headers:{"Content-Type":"application/json",RequestVerificationToken:token.token},body:JSON.stringify(body??{})});
  if(response.status===403)return {ok:false,error:"الحساب غير مخول لهذا الإجراء."};
  const result=await response.json();
  if(result.ok && update)await refresh();
  return result;
 }catch{return {ok:false,error:"تعذر تأكيد العملية. حدّث الصفحة للتحقق من حالتها."};}
}
function save(type){return (input,status="published",draft=null)=>{
 const data={...input};
 for(const field of ["targetDays","year","mileage","askingPrice","budget","size"])if(data[field]==="")data[field]=null;
 return change("requests/"+type+"/"+status+(draft?"?draft="+encodeURIComponent(draft):""),data);
};}
function decisionData(decision){
 const raw=decision.afterJson??decision.AfterJson;
 if(!raw)return null;
 try{return JSON.parse(raw);}catch{return null;}
}
function cancellationDetails(r,escape){
 if(r.cancellationPending)return '<p><strong>طلب الإلغاء قيد المراجعة</strong></p><p class="long-text">'+escape(r.cancellationReason)+'</p>';
 if(r.cancellationDecision){
  const decision=r.cancellationDecision,approved=decisionData(decision)?.approved;
  const title=approved===true?"تم الإلغاء وتسجيل الاسترداد الكامل":approved===false?"رُفض طلب الإلغاء":"تم تسجيل قرار الإلغاء";
  return '<p><strong>'+title+'</strong></p><p class="long-text">'+escape(decision.reason??decision.Reason)+'</p>';
 }
 return r.cancelledBeforePayment?'<p>أُلغيت المعاملة قبل الدفع.</p>':"";
}
function disputeDetails(r,escape){
 const decision=r.deliveryDecision;
 const title=decision?(decisionData(decision)?.title||"تم تسجيل قرار الاعتراض"):"";
 return (r.deliveryObjection?'<p><strong>الاعتراض قيد المراجعة</strong></p><p class="long-text">'+escape(r.deliveryObjection)+'</p>':'')+
  (r.deliveryReply?'<p><strong>ردّ الوكيل</strong></p><p class="long-text">'+escape(r.deliveryReply)+'</p>':'')+
  (decision?'<p><strong>'+escape(title)+'</strong></p><p class="long-text">'+escape(decision.reason??decision.Reason)+'</p>':'');
}
const unavailable=()=>({ok:false,error:"هذه العملية غير متاحة حالياً."});
const api={get uid(){return snapshot.uid;},get state(){return snapshot;},get storageAvailable(){return true;},refresh,change,
 serviceTypes,serviceType,serviceName,requestNumber,matchesRequest,issueTypes,agentRating,offerProvinces,offerProvinceNames,today,
 person:key=>snapshot.people.find(p=>p.id===key)??{id:key,fullName:"—"},profile:role=>snapshot.profiles[role]??{},
 request:key=>lookup(snapshot,"requests",key),offer:key=>lookup(snapshot,"offers",key),payment:key=>lookup(snapshot,"payments",key),
 offersFor:key=>snapshot.offers.filter(o=>o.request===String(key)),ownOffer:key=>snapshot.offers.filter(o=>o.request===String(key)&&o.agent===snapshot.uid).sort((a,b)=>Number(b.id)-Number(a.id))[0],
 paymentForRequest:key=>lookup(snapshot,"payments",lookup(snapshot,"requests",key)?.payment),
 canEdit:r=>!!r&&r.owner===snapshot.uid&&r.visibility!=="hidden"&&["draft","published","awaiting-payment"].includes(r.status),
 create:save("transaction"),createCar:save("car-marketing"),createProperty:save("property-marketing"),createDaleel:save("daleel"),
 submitOffer:(id,data)=>change("requests/"+id+"/offer",data),withdrawOffer:id=>change("offers/"+id+"/withdraw"),acceptOffer:(id,offer)=>change("requests/"+id+"/accept/"+offer),
 platformRevenue:()=>snapshot.payments.filter(p=>p.status==="paid"&&lookup(snapshot,"requests",p.request)?.status==="completed").reduce((sum,p)=>sum+p.serviceFee,0)};
for(const name of "sessionDue meetingEvent deleteRequest addDocuments carAction importAdminData adminAction ticketCreate ticketReply ticketClose sendMessage readMessages recordSession createTicket clientTicketReply clientTicketClose supportAction cardInfo rate saveProfile savePreferences progress addMethod defaultMethod removeMethod beginPayment finishPayment updateNotices updateAgentTickets notice".split(" "))api[name]=unavailable;
Object.assign(api,{
 cancellationDetails,requestCancellation:(id,reason)=>change("requests/"+id+"/cancellation",{reason}),
 disputeDetails,deliveryReply:(id,reason)=>change('requests/'+id+'/delivery/reply',{reason}),
 meetingEvent:(id,role,operation,data={})=>change('requests/'+id+'/meeting/'+operation,{room:api.request(id)?.roomId,...data},operation!=="heartbeat"),
 editSession:(id,room,sessionAt)=>change('requests/'+id+'/offer/session',{room,sessionAt}),
 deleteRequest:id=>change("requests/"+id+"/delete"),receipt:(id,operation,reason)=>change("requests/"+id+"/delivery/"+operation,{reason}),progress:(id,stage,text)=>change("requests/"+id+"/progress",{stage,text}),
 carAction:(id,role,operation,input)=>change("requests/"+id+"/buyer/"+operation,input),addDocuments:(id,files)=>change("requests/"+id+"/documents",files),
 saveProfile:(_,input)=>change("profile",input),savePreferences:(_,input)=>change("preferences",input),
 ticketCreate:(_,input)=>change("tickets",input),createTicket:input=>change("tickets",input),
 ticketReply:(_,id,text)=>change("tickets/"+id+"/reply",{text}),clientTicketReply:(id,text)=>change("tickets/"+id+"/reply",{text}),
 ticketClose:(_,id)=>change("tickets/"+id+"/close"),clientTicketClose:id=>change("tickets/"+id+"/close"),
 sendMessage:(id,role,text,replyTo)=>change("requests/"+id+"/messages",{text,replyTo}),
 readMessages:(id,role,ids)=>change("requests/"+id+"/read",ids.map(Number)),
 rate:(id,score,details)=>change("requests/"+id+"/review",{score,...details}),
 updateNotices:(role,update)=>{const current=snapshot.notifications;const next=update(structuredClone(current));return change("notifications",{read:next.filter(n=>n.read).map(n=>Number(n.id)),remove:current.filter(n=>!next.some(v=>v.id===n.id)).map(n=>Number(n.id))});}
});
window.WakeelData=api;
})();
