(() => {const D=WakeelData,U=WakeelFlow,A=WakeelAccount;
function render(){const all=D.state.requests.filter(r=>r.owner===window.WakeelData.uid&&!r.deletedAt),posted=all.filter(r=>["published","awaiting-payment"].includes(r.status));const h=document.querySelector(".welcome-row h1");if(h)h.textContent="مرحبًا بعودتك، "+D.profile("client").fullName+" ✦";
const counts=[all.length,all.filter(r=>r.status==="active").length,all.filter(r=>r.status==="completed").length,posted.length];document.querySelectorAll(".metric-number").forEach((el,i)=>el.textContent=counts[i]||0);const last=document.querySelector(".metrics .metric:last-child");if(last){last.querySelector(".metric-bottom strong").textContent="المعاملات المطروحة";last.querySelector(".metric-bottom span").textContent="بانتظار عروض أو دفع";}
const tbody=document.querySelector(".recent-panel tbody");if(tbody)tbody.innerHTML=all.filter(r=>r.status!=="draft").slice(0,4).map(r=>{const off=D.offer(r.selected);return '<tr><td><div class="request-info"><div><strong>'+U.esc(r.title)+'</strong><small>'+U.esc(WakeelData.requestNumber(r))+" · "+U.esc(A.cityName(r.city))+'</small></div></div></td><td>'+U.esc(off?D.person(off.agent).fullName:"بانتظار الاختيار")+'</td><td>'+U.date(r.date)+'</td><td>'+U.requestBadge(r)+'</td><td><a class="text-action" href="../master-request-details/request-details.html?id='+encodeURIComponent(r.id)+'">التفاصيل</a></td></tr>';}).join("");

const recentTime=r=>Math.max(...[r.updatedAt,r.date,D.paymentForRequest(r.id)?.paidAt,...(r.updates||[]).map(x=>x.date)].map(v=>Date.parse(v)||0));
const current=all.filter(r=>r.status==="active").sort((a,b)=>recentTime(b)-recentTime(a))[0],tracking=document.getElementById('tracking');
if(tracking){
  tracking.classList.add("wk-tracking","wk-tracking-v2");
  if(!current){
    tracking.innerHTML='<div class="panel-heading"><div><h2>معاملة قيد المتابعة</h2><p>آخر معاملة نشطة في حسابك.</p></div></div><p class="wf-empty">لا توجد معاملة قيد التنفيذ حاليًا.</p>';
  }else{
    const offer=D.offer(current.selected),agent=offer?D.person(offer.agent):null;
    const stage=Math.max(0,Math.min(3,Number(current.stage)||0)),percentage=Math.round(stage/3*100);
    const latest=(current.updates||[]).slice().sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))[0];
    const initials=(agent?.fullName||"و").trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase();
    const arrow='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M19 12H5m7-7-7 7 7 7"/></svg>';
    tracking.innerHTML='<div class="wk-track-top"><span class="wk-track-status"><i></i>قيد التنفيذ</span><bdi>#'+U.esc(D.requestNumber(current))+'</bdi></div>'+
      '<h2 class="wk-track-title">'+U.esc(current.title)+'</h2>'+
      (agent?'<div class="wk-track-agent"><span class="wk-track-avatar" aria-hidden="true">'+U.esc(initials)+'</span><div><strong>'+U.esc(agent.fullName)+'</strong><small>الوكيل</small></div></div>':"")+
      '<div class="wk-track-progress"><div><strong>تقدم المعاملة</strong><span>'+percentage+'%</span></div><div class="wk-track-bar" role="progressbar" aria-label="تقدم المعاملة" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+percentage+'"><i style="width:'+percentage+'%"></i></div></div>'+
      '<div class="wk-track-update"><span aria-hidden="true">◷</span><p>'+U.esc(latest?.text||"تم الدفع وبدأ التنفيذ. بانتظار تحديث الوكيل.")+'</p></div>'+
      '<a class="wk-track-link" href="/ClientPages/RequestDetails?id='+encodeURIComponent(current.id)+'">متابعة التفاصيل'+arrow+'</a>';
  }
}
const updates=document.getElementById('updates');if(updates){const news=D.state.notifications.filter(n=>n.role==='client').map(n=>({title:n.title,custom:n.type==="admin",text:n.body,date:n.date,request:n.request}));for(const r of all)for(const update of r.updates||[])news.push({title:r.title,custom:true,text:update.text,date:update.date,request:r.id});const latest=news.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,2);updates.innerHTML='<div class="panel-heading"><div><h2>آخر التحديثات</h2><p>أحدث النشاطات المرتبطة بحسابك.</p></div></div>'+ (latest.length?latest.map(n=>'<div class="update"><span class="update-icon blue"><svg><use href="#i-bell"></use></svg></span><div><strong'+(n.custom?' translate="no"':"")+'>'+U.esc(n.title)+'</strong><p translate="no">'+U.esc(n.text)+'</p><small>'+U.date(n.date)+'</small>'+(n.request?'<a class="text-action" href="../master-request-details/request-details.html?id='+encodeURIComponent(n.request)+'">عرض المعاملة</a>':'')+'</div></div>').join(''):'<p class="wf-empty">لا توجد تحديثات بعد.</p>');}

}
window.addEventListener("wakeel:change",render);render();
})();