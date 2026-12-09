/* A3-3C — opt-in ordinary transaction creation via WakeelAPI.
   Only active for creat-request.html?a3demo=1. No production or legacy write.
   Existing create-request.js is a no-op in that mode. */
(() => {
  'use strict';
  if (new URLSearchParams(location.search).get('a3demo') !== '1') return;

  const U = window.WakeelFlow;
  const C = window.WakeelCatalogue;
  const A = window.WakeelAccount;
  const form = document.getElementById('createRequestForm');
  const $ = id => document.getElementById(id);
  const paths = [
    '../../shared/data/mock-data.js',
    '../../shared/services/demo-policy.js',
    '../../a3-3-preview/preview-storage.js',
    '../../shared/services/api.js'
  ];
  const script = path => new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = path;
    el.onload = resolve;
    el.onerror = () => reject(new Error('تعذر تحميل ' + path));
    document.head.appendChild(el);
  });
  const info = document.createElement('p');
  info.className = 'wf-help';
  info.setAttribute('role', 'status');
  info.textContent = 'وضع A3-3 التجريبي: الحفظ في sessionStorage عبر WakeelAPI. تفاصيل المعاملة وعروض الوكلاء والدفع المحاكى متاحة للمعاملات الجديدة ضمن وضع التجربة فقط.';
  form.prepend(info);

  const min = $('ministry'), province = $('governorate'), dept = $('department'), service = $('transactionType');
  const selectControls = [min,province,dept,service,$('priority')];
  U.fillSelect(min,C.ministries,'ابحث واختر الوزارة');
  U.fillSelect(province,A.provinces,'ابحث واختر المحافظة');
  selectControls.forEach(U.enhance);
  function resetService() {
    U.fillSelect(service,[],'اختر المديرية أولًا',true);
    $('exactTitleField').hidden = true;
    $('exactTitle').required = false;
    $('exactTitle').value = '';
    $('departmentScope').textContent = '';
  }
  function departments() {
    const list = min.value && province.value ? C.departmentsFor(min.value,province.value) : [];
    U.fillSelect(dept,list.map(d=>({id:d.id,name:d.name+(d.scope==='central'?' — خدمة مركزية':'')})),list.length?'ابحث واختر المديرية':'اختر الوزارة والمحافظة أولًا',!list.length);
    resetService();
  }
  function services() {
    const d=C.get('departments',dept.value);
    if(!d){resetService();return;}
    U.fillSelect(service,[...C.servicesFor(dept.value),{id:'other',name:'أخرى'}],'ابحث واختر نوع المعاملة');
    $('departmentScope').textContent=d.scope==='central'?'الجهة مركزية؛ المحافظة تحدد مكان متابعة طلبك.':'فرع مرتبط بالمحافظة المختارة.';
    $('exactTitleField').hidden=true;
    $('exactTitle').required=false;
    $('exactTitle').value='';
  }
  min.addEventListener('change',departments);
  province.addEventListener('change',departments);
  dept.addEventListener('change',services);
  service.addEventListener('change',()=>{
    const other=service.value==='other';
    $('exactTitleField').hidden=!other;
    $('exactTitle').required=other;
    if(!other)$('exactTitle').value='';
  });
  const query = new URLSearchParams(location.search);
  if(query.has('draft')) {
    form.hidden=true;
    info.textContent='تعديل المسودات الحالية غير مدعوم في وضع API التجريبي بعد. احذف ?a3demo=1 للعودة إلى تعديل المسودة المعتاد.';
    return;
  }
  let busy=false;
  let apiReady=false;
  const ready=(async()=>{
    try {
      for(const path of paths) await script(path);
      if(!window.WakeelAPI)throw new Error('WakeelAPI غير متاح');
      apiReady=true;
    }catch(error){info.textContent='تعذر تفعيل وضع A3-3: '+error.message;}
  })();
  function input() {
    return {
      ministryId:min.value,city:province.value,departmentId:dept.value,
      serviceId:service.value,exactTitle:$('exactTitle').value.trim(),
      description:$('description').value.trim(),priority:$('priority').value,
      budget:Number($('budget').value),targetDays:Number($('targetDays').value),documents:[]
    };
  }
  const destination='../master-posted-requests/posted-requests.html?a3demo=1';
  async function create(status){
    if(busy)return;
    await ready;
    if(!apiReady){U.toast('تعذر تحميل بيانات الديمو التجريبية.');return;}
    if(status==='published' && !form.reportValidity())return;
    busy=true;
    try {
      const v=input();
      const srv=C.get('services',v.serviceId);
      const title=v.serviceId==='other'?v.exactTitle:srv?.name;
      if(status==='published' && (!C.get('ministries',v.ministryId)||!C.get('departments',v.departmentId)||!title||!v.city||v.description.length<20)){
        U.toast('يرجى استكمال بيانات المعاملة الصحيحة.');return;
      }
      // This is an isolated demo record, not a legacy record, payment or agent assignment.
      const result=await window.WakeelAPI.transactions.create({
        type:'transaction',status,title:title||'مسودة معاملة',
        ministryId:v.ministryId,city:v.city,departmentId:v.departmentId,
        serviceId:v.serviceId,description:v.description,priority:v.priority,
        budget:v.budget,targetDays:v.targetDays,documents:[],
        previewOnly:true,owner:'client-1'
      },'client');
      if(!result.success){U.toast(result.error?.message||'تعذر حفظ المعاملة التجريبية.');return;}
      location.href=destination;
    }catch(error){U.toast('تعذر حفظ المعاملة التجريبية: '+error.message);}
    finally{busy=false;}
  }
  const draftButton=form.querySelector('.btn-draft');
  draftButton.addEventListener('click',()=>create('draft'));
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!form.reportValidity())return;
    const v=input(),m=C.get('ministries',v.ministryId),dep=C.get('departments',v.departmentId),srv=C.get('services',v.serviceId);
    const title=v.serviceId==='other'?v.exactTitle:srv?.name;
    U.open('مراجعة المعاملة التجريبية قبل طرحها',
      '<dl class="wf-details">'+[
        ['الجهة',m?.name],['المحافظة',A.cityName(v.city)],['المديرية',dep?.name],
        ['نوع المعاملة',title],['الميزانية',v.budget?U.money(v.budget):'دون تحديد'],
        ['المدة',v.targetDays?v.targetDays+' أيام':'دون تحديد']
      ].map(([k,x])=>'<div><dt>'+U.esc(k)+'</dt><dd>'+U.esc(x)+'</dd></div>').join('')+'</dl><p class="wf-long">'+U.esc(v.description)+'</p>'+ 
      '<p class="wf-help">هذه معاملة في بيانات المعاينة فقط، وليست مرتبطة حاليًا بملفك الشخصي أو المدفوعات.</p>'+ 
      '<div class="wf-row"><button class="wf-button primary" type="button" id="wfPublish">متابعة وطرح المعاملة</button><button class="wf-button" type="button" id="wfEditRequest">العودة للتعديل</button></div>');
    $('wfEditRequest').addEventListener('click',U.close);
    $('wfPublish').addEventListener('click',()=>create('published'));
  });
})();
