(() => {"use strict";const U=WakeelFlow,D=WakeelData,C=WakeelCatalogue,A=WakeelAccount,form=U.$("createRequestForm"),draftId=new URLSearchParams(location.search).get("draft");
const min=U.$("ministry"),province=U.$("governorate"),dept=U.$("department"),service=U.$("transactionType");
U.fillSelect(min,C.ministries,"ابحث واختر الوزارة");U.fillSelect(province,A.provinces,"ابحث واختر المحافظة");
[min,province,dept,service,U.$("priority")].forEach(U.enhance);
function resetService(){U.fillSelect(service,[],"اختر المديرية أولًا",true);U.$("exactTitleField").hidden=true;U.$("exactTitle").required=false;U.$("exactTitle").value="";U.$("departmentScope").textContent="";}
function departments(){const available=min.value&&province.value?C.departmentsFor(min.value,province.value):[];U.fillSelect(dept,available.map(d=>({id:d.id,name:d.name+(d.scope==="central"?" — خدمة مركزية":"")})),available.length?"ابحث واختر المديرية":"اختر الوزارة والمحافظة أولًا",!available.length);resetService();}
function services(){const d=C.get("departments",dept.value);if(!d){resetService();return;}const options=C.servicesFor(dept.value);U.fillSelect(service,[...options,{id:"other",name:"أخرى"}],"ابحث واختر نوع المعاملة");U.$("departmentScope").textContent=d.scope==="central"?"الجهة مركزية؛ المحافظة تحدد مكان متابعة طلبك.":"فرع مرتبط بالمحافظة المختارة.";U.$("exactTitleField").hidden=true;U.$("exactTitle").required=false;U.$("exactTitle").value="";}
min.addEventListener("change",departments);province.addEventListener("change",departments);dept.addEventListener("change",services);
service.addEventListener("change",()=>{const other=service.value==="other";U.$("exactTitleField").hidden=!other;U.$("exactTitle").required=other;if(!other)U.$("exactTitle").value="";});
if(draftId&&(!D.canEdit(D.request(draftId))||D.serviceType(D.request(draftId))!=="transaction")){form.hidden=true;U.toast("الطلب غير متاح للتعديل.");return;}
if(draftId){const draft=D.request(draftId);if(draft&&D.canEdit(draft)&&draft.owner===window.WakeelData.uid){min.value=draft.ministryId||"";province.value=A.cityId(draft.city);departments();dept.value=draft.departmentId||"";services();service.value=draft.serviceId||"";service.dispatchEvent(new Event("change"));U.$("exactTitle").value=draft.serviceId==="other"?draft.title:"";U.$("description").value=draft.description||"";U.$("priority").value=draft.priority||"normal";U.$("budget").value=draft.budget?String(draft.budget):"";U.$("targetDays").value=draft.targetDays?String(draft.targetDays):"";[min,province,dept,service,U.$("priority")].forEach(U.refreshSelect);}}
if(!draftId && location.hash==="#assistant-draft"){
    try{
        const d=JSON.parse(sessionStorage.getItem("wkAssistantDraft"));
        sessionStorage.removeItem("wkAssistantDraft");
        if(d){min.value=d.ministryId;province.value=d.province;departments();dept.value=d.departmentId;services();
            service.value=d.serviceId;service.dispatchEvent(new Event("change"));U.$("description").value=d.description;
            const priority=U.$("priority");
            priority.value=d.priority||"normal";
            U.$("budget").value=d.budget??"";
            U.$("targetDays").value=d.targetDays??"";
            [min,province,dept,service,priority].forEach(U.refreshSelect);}
    }catch{sessionStorage.removeItem("wkAssistantDraft");}
}
function input(){return{ministryId:min.value,city:province.value,departmentId:dept.value,serviceId:service.value,exactTitle:U.$("exactTitle").value.trim(),description:U.$("description").value.trim(),priority:U.$("priority").value,budget:U.$("budget").value===""?0:Number(U.$("budget").value),targetDays:U.$("targetDays").value===""?0:Number(U.$("targetDays").value),documents:[]};}
const editingId=draftId;if(editingId&&D.request(editingId)?.status!=="draft"){form.querySelector(".btn-draft").hidden=true;const heading=document.querySelector("h1");if(heading)heading.textContent="تعديل الطلب";const note=document.createElement("p");note.className="wf-help";note.textContent="حفظ التعديل يُلغي العروض السابقة واختيار الوكيل والمطالبة غير المدفوعة. سيحتاج الوكلاء لتقديم عروض جديدة.";form.prepend(note);}
form.querySelector(".btn-draft").addEventListener("click",async()=>{const result=await D.create(input(),"draft",draftId);if(U.check(result,"تم حفظ المسودة."))location.href="../master-my-requests/my-requests.html";});
form.addEventListener("submit",e=>{e.preventDefault();if(!form.reportValidity())return;const data=input(),m=C.get("ministries",data.ministryId),dep=C.get("departments",data.departmentId),srv=C.get("services",data.serviceId),title=data.serviceId==="other"?data.exactTitle:srv?.name;
U.open("مراجعة المعاملة قبل طرحها",'<dl class="wf-details">'+[["الجهة",m?.name],["المحافظة",A.cityName(data.city)],["المديرية",dep?.name],["نوع المعاملة",title],["الميزانية",data.budget?U.money(data.budget):"دون تحديد"],["المدة",data.targetDays?data.targetDays+" أيام":"دون تحديد"]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+U.esc(v)+'</dd></div>').join("")+'</dl><p class="wf-long">'+U.esc(data.description)+'</p><div class="wf-row"><button class="wf-button primary" type="button" id="wfPublish">متابعة وطرح المعاملة</button><button class="wf-button" type="button" id="wfEditRequest">العودة للتعديل</button></div>');
U.$("wfEditRequest").addEventListener("click",U.close);U.$("wfPublish").addEventListener("click",async()=>{U.$("wfPublish").disabled=true;const result=await D.create(data,"published",draftId);if(U.check(result))location.href="../master-posted-requests/posted-requests.html";else U.$("wfPublish").disabled=false;});
});
})();
