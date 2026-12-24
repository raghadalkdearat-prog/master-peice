/* Independent service views. Existing role controllers own actions and permissions. */
(() => {
  'use strict';
  const esc=v=>String(v??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fields=items=>'<dl class="detail-meta">'+items.map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(value===''?'لم يحدد':value)+'</dd></div>').join('')+'</dl>';
  const description=r=>'<p class="service-description"'+(r.description?' translate="no"':'')+'>'+esc(r.description||'لم تُضف تفاصيل إضافية.')+'</p>';
  function days(value){
    if(value==null||value===''||!Number.isFinite(Number(value)))
      return document.documentElement.lang==='en'?'Unspecified':'لم يحدد';
    return new Intl.NumberFormat(document.documentElement.lang==='en'?'en-JO':'ar-JO',
      {style:'unit',unit:'day',unitDisplay:'long'}).format(Number(value));
  }
  const duration=r=>days(r.durationFromCreationDays??r.targetDays);
  function identity(r,role){
    const D=WakeelData,selected=D.offer(r.selected),items=[['رقم الطلب',D.requestNumber(r)]];
    if(role!=='client')items.push(['العميل',D.person(r.owner)?.fullName||window.AdminData?.userName(r.client)||'—']);
    if(role==='admin')items.push(['الوكيل المختار',selected?D.person(selected.agent)?.fullName:'لم يتم الاختيار']);
    return fields(items);
  }
  const shell=(type,title,body,role)=>'<section class="service-details service-'+type+'" data-service="'+type+'" data-role="'+esc(role)+'">'+(role==='agent'?'':'<h2>'+title+'</h2>')+body+'</section>';
  function renderTransactionDetails(r,role){
    const U=WakeelFlow;
    return shell('transaction','خلّص معاملتك',identity(r,role)+fields([
      ['الوزارة',r.ministry||r.category],['المحافظة',WakeelAccount.cityName(r.city)],['المديرية',r.department],
      ['الميزانية المقترحة',r.budget!=null?U.money(r.budget):'لم تحدد'],['المدة من تاريخ إنشاء الطلب',duration(r)],
      ...(role==='admin'?[['المستندات المرفقة',(r.documents||[]).map(f=>f.name).join('، ')||'لا توجد مستندات']]:[])
    ])+description(r),role);
  }
  function renderDaleelDetails(r,role){
    return shell('daleel','دليلك · المساعدة في تقديم الطلب',identity(r,role)+fields([
      ['المدة من تاريخ إنشاء الطلب',duration(r)]
    ])+description(r)+WakeelDaleel.panel(r,role),role);
  }
  function renderCarDetails(r,role){
    return shell('car-marketing','سوّق سيارتك',identity(r,role)+(r.car?WakeelCar.panel(r,role):'<p>لم تُستكمل بيانات السيارة.</p>'+description(r)),role);
  }
  function renderPropertyDetails(r,role){
    return shell('property-marketing','سوّق عقارك',identity(r,role)+(r.property?WakeelCar.panel(r,role):'<p>لم تُستكمل بيانات العقار.</p>'),role);
  }
  const renderers={'transaction':renderTransactionDetails,'daleel':renderDaleelDetails,'car-marketing':renderCarDetails,'property-marketing':renderPropertyDetails};
  const stages={transaction:['طرح المعاملة','استلام العروض','اختيار الوكيل','إكمال الدفع','تنفيذ الإجراءات','إتمام المعاملة'],daleel:['طرح طلب دليلك','استلام مواعيد الجلسات','اختيار الموعد والوكيل','تأكيد الدفع','الجلسة والمتابعة','إتمام الجلسة'],'car-marketing':['طرح السيارة للتسويق','استلام عروض التسويق','اختيار الوكيل','دفع أتعاب التسويق','البحث عن مشترٍ','مراجعة المشتري','تم بيع السيارة'],'property-marketing':['طرح العقار للتسويق','استلام عروض التسويق','اختيار الوكيل','دفع أتعاب التسويق','البحث عن مشترٍ','مراجعة المشتري','تم بيع العقار']};
  function stageIcon(name){const paths={file:'M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h6',video:'M3 6h12v12H3z M15 10l6-4v12l-6-4',car:'M3 12l2-7h14l2 7v7H3z M3 12h18 M6 15h2 M16 15h2 M5 19v2 M19 19v2',home:'M3 11l9-8 9 8 M5 10v11h14V10 M10 21v-7h4v7',offers:'M4 5h16v14H4z M8 2v6 M16 2v6 M4 10h16 M8 14h3',user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-3a8 8 0 0 1 16 0v3',users:'M14 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M3 21v-4a7 7 0 0 1 14 0v4 M17 4a3 3 0 0 1 0 6 M20 21v-5a5 5 0 0 0-2-4',card:'M3 5h18v14H3z M3 10h18 M6 15h4',search:'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0 M15 15l6 6',check:'M4 12l5 5L20 6',flag:'M5 22V3 M5 4c5-4 9 4 15 0v11c-6 4-10-4-15 0'};return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';}
  function timeline(request,role){
    const r=request,marketing=['car-marketing','property-marketing'].includes(r.type);
    const labels=(stages[r.type]||stages.transaction).slice();
    if(!marketing)labels.splice(4,1,r.type==='daleel'?'بدء الجلسة':'بدء التنفيذ',r.type==='daleel'?'الجلسة جارية':'متابعة الإجراءات');
    const keys=['published','offers','selected','paid',...(marketing?['search','buyer','complete']:['start','followup','complete'])];
    const status=r.status==='suspended'?r.previousStatus:r.status;
    let active=status==='completed'?7:status==='active'?(marketing?(r.saleStage==='buyer-found'?5:4):(r.type==='daleel'?(r.meeting?.startedAt?5:4):(r.stage>=2?5:4))):status==='awaiting-payment'?3:status==='published'?(WakeelData.offersFor(r.id).length?2:1):0;
    if(r.type==='transaction' && status==='active' && r.deliveredAt){active=6;labels[6]=r.deliveryObjection?'الاعتراض قيد المراجعة':'بانتظار تأكيد الاستلام';}
    if(['cancelled','blocked'].includes(status)){const paid=WakeelData.paymentForRequest(r.id)?.status==='paid';active=paid?(r.stage>=2?5:4):r.selected?3:1;}
    const noteKey=n=>n.timelineStage||(marketing?(n.stage===3?'complete':'search'):n.stage===3?'complete':n.stage===2?'followup':'start');
    return '<ol class="service-timeline" aria-label="مراحل الطلب">'+labels.map((label,i)=>{
      const done=i<active,current=status!=='draft'&&i===active,notes=(r.updates||[]).filter(n=>noteKey(n)===keys[i]);
      const unread=notes.filter(n=>!n.readBy?.client),target=unread[0]||notes.at(-1);
      const title=role==='client'&&target?'<button type="button" class="stage-title-button" data-stage-note="'+esc(target.id)+'" aria-label="'+esc(label)+(unread.length?'، '+unread.length+' تحديثات غير مقروءة':'، عرض تحديثات المرحلة')+'"><strong>'+esc(label)+'</strong>'+(unread.length?'<span class="stage-alert" aria-hidden="true">!</span>':'')+'</button>':'<strong>'+esc(label)+'</strong>';
      const icons={published:r.type==='daleel'?'video':r.type==='car-marketing'?'car':r.type==='property-marketing'?'home':'file',offers:'offers',selected:'user',paid:'card',start:r.type==='daleel'?'video':'file',followup:r.type==='daleel'?'users':'check',search:'search',buyer:'users',complete:'flag'};
      return '<li class="track-step '+(done?'done':current?'now':'upcoming')+'" data-stage="'+keys[i]+'"'+(current?' aria-current="step"':'')+'><span class="stage-marker" aria-hidden="true">'+(done?'✓':i+1)+'</span><div class="stage-content"><span class="stage-icon" aria-hidden="true">'+stageIcon(icons[keys[i]])+'</span>'+title+(current?'<small class="stage-current-label">'+(r.status==='suspended'?'موقوفة مؤقتًا':r.status==='cancelled'?'ملغاة':r.status==='blocked'?'محظورة':'المرحلة الحالية')+'</small>':'')+'</div></li>';
    }).join('')+'</ol>';
  }
  function render(request,role){const r=WakeelData.request(request.id)||request;return (renderers[r.type]||renderTransactionDetails)(r,role);}
  window.WakeelServiceDetails={render,timeline,renderTransactionDetails,renderDaleelDetails,renderCarDetails,renderPropertyDetails,days,duration};
})();
