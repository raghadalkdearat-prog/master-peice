/* A3-3D: opt-in API detail reading only. No legacy writes, payment or offer acceptance. */
(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  if (params.get('a3demo') !== '1') return;
  const $ = id => document.getElementById(id);
  const load = path => new Promise((resolve,reject)=>{
    const s=document.createElement('script');s.src=path;s.onload=resolve;
    s.onerror=()=>reject(new Error('تعذر تحميل '+path));document.head.appendChild(s);
  });
  const text=(id,value)=>{const el=$(id);if(el)el.textContent=String(value??'—');};
  const add=(parent,tag,value,cls)=>{
    const el=document.createElement(tag); if(cls)el.className=cls;
    el.textContent=String(value);parent.append(el);return el;
  };
  function renderOffers(offers){
    const box=$('offersList');box.replaceChildren();
    if(!offers.length){add(box,'p','لا توجد عروض على هذه المعاملة حتى الآن.','aside-paragraph');return;}
    for(const offer of offers){
      const row=document.createElement('article');row.className='offer-row';
      const info=document.createElement('div');info.className='offer-info';
      add(info,'strong','عرض تجريبي من الوكيل');
      add(info,'p',offer.notes||'دون ملاحظات');
      add(info,'small','الحالة: '+(offer.status||'pending'));
      const side=document.createElement('div');side.className='offer-side';
      add(side,'strong',Number(offer.price||0).toLocaleString('ar-JO')+' د.أ');
      add(side,'small','المدة: '+(offer.days||'—')+' أيام');
      row.append(info,side);box.append(row);
    }
  }
  async function start(){
    text('statusHint','جارٍ قراءة المعاملة من WakeelAPI...');
    for(const path of ['../../shared/data/mock-data.js','../../shared/services/demo-policy.js','../../a3-3-preview/preview-storage.js','../../shared/services/api.js'])await load(path);
    const id=params.get('id');
    if(!id)throw Error('رقم المعاملة مفقود.');
    const [record, offers]=await Promise.all([WakeelAPI.transactions.getById(id),WakeelAPI.offers.listByTransaction(id)]);
    if(!record.success)throw Error('المعاملة غير موجودة في بيانات التجربة.');
    if(!offers.success)throw Error(offers.error?.message||'تعذر جلب العروض.');
    const r=record.data;
    const service=$("serviceDetails");if(service){service.replaceChildren();add(service,"h2","بيانات الطلب");for(const [label,value] of [["الخدمة",r.serviceId||r.type],["المحافظة",r.city],["المديرية",r.departmentId],["الميزانية",r.budget],["المدة بالأيام",r.targetDays],["الوصف",r.description]])add(service,"p",label+": "+(value??"—"));}
    // Imported Mock seed records are readable but not editable. Offers are opt-in for new demo transactions only.
    const canOffer=Boolean(r.previewOnly&&r.owner==='client-1'&&r.status==='published');
    const selected=offers.data.find(o=>o.id===r.selected)||null;
    const payments=await WakeelAPI.payments.listByTransaction(id);
    if(!payments.success)throw Error(payments.error?.message||'تعذر قراءة المطالبة التجريبية.');
    const invoice=payments.data.find(p=>p.demoOnly===true)||null;
    const set={reqTitle:r.title,reqId:r.id,reqDate:r.date||'—',reqCategory:r.serviceId||r.type,
      reqCity:r.city,reqDepartment:r.departmentId,reqPriority:r.priority,reqBudget:r.budget?`${r.budget} د.أ`:'—',
      reqDeadline:r.targetDays?`${r.targetDays} أيام`:'—',reqDescription:r.description,
      statusTitle:r.status,statusBadge:r.status,sideStatus:r.status,sideOffers:String(offers.data.length),
      offersCount:offers.data.length+' عروض',offersSubtitle:'عروض الوكلاء من بيانات Mock المؤقتة',
      selectedAgent:selected?'الوكيل التجريبي':'لم يتم الاختيار',agreedPrice:selected?Number(selected.price).toLocaleString('ar-JO')+' د.أ':'—'};
    Object.entries(set).forEach(([k,v])=>text(k,v));
    document.title=String(r.title||'تفاصيل المعاملة')+' | وكيل';
    text('statusHint','وضع API التجريبي — قبول العروض والدفع محاكاة فقط بدون تحصيل مالي.');
    renderOffers(offers.data);
    const timeline=$('timeline');timeline.replaceChildren();
    for(const step of ['طرح المعاملة','استقبال العروض','اختيار الوكيل','الدفع','التنفيذ']){
      const el=document.createElement('div');el.className='track-step';add(el,'strong',step);timeline.append(el);
    }
    text('paymentText',invoice?`مطالبة تجريبية: ${Number(invoice.amount).toLocaleString('ar-JO')} د.أ (أتعاب ${invoice.agentAmount} + دينار رسوم المنصة) · ${invoice.status==='paid'?'تم التأكيد التجريبي':'بانتظار التأكيد التجريبي'}`:'لا توجد مطالبة دفع تجريبية حتى اختيار عرض.');
    text('documentList','لا توجد مستندات فعلية مرفوعة في وضع التجربة.');
    text('contactActions','التواصل مع الوكيل غير مفعّل في وضع التجربة.');
    const actions=$('dynamicActions');actions.replaceChildren();
    const back=document.createElement('a');back.className='secondary-action';back.textContent='العودة للمعاملات المطروحة';
    back.href='../master-posted-requests/posted-requests.html?a3demo=1';actions.append(back);
    if(r.previewOnly===true&&r.owner==='client-1'&&r.status==='awaiting-payment'&&invoice?.status==='pending'){
      const pay=document.createElement('button');pay.type='button';pay.className='primary-action';
      pay.textContent='تأكيد دفع تجريبي — دون تحصيل أموال';
      pay.addEventListener('click',async()=>{
        if(!confirm('هذا تأكيد محاكاة فقط، ولا توجد بوابة دفع أو بطاقة بنكية. هل تريد المتابعة؟'))return;
        pay.disabled=true;
        const result=await WakeelAPI.demoCheckout.confirmSimulatedPayment(id,invoice.id,'client');
        if(!result.success){alert(result.error?.message||'تعذر تأكيد المحاكاة.');pay.disabled=false;return;}
        location.reload();
      });
      actions.append(pay);
    }
    // Changes are deliberately limited to transactions created by A3-3C.
    if(canOffer){
      for(const offer of offers.data.filter(o=>o.status==='pending')){
        const accept=document.createElement('button');accept.type='button';accept.className='primary-action';
        accept.textContent=`قبول عرض ${Number(offer.price).toLocaleString('ar-JO')} د.أ (تجريبي)`;
        accept.addEventListener('click',async()=>{
          if(!confirm('هل تريد اختيار هذا العرض وإنشاء مطالبة تجريبية؟ لن يتم تحصيل أي مبلغ.'))return;
          accept.disabled=true;
          const result=await WakeelAPI.demoCheckout.acceptOfferAndInvoice(id,offer.id,'client');
          if(!result.success){alert(result.error?.message||'تعذر قبول العرض.');accept.disabled=false;return;}
          location.reload();
        });
        actions.append(accept);
      }

      const agent=document.createElement('a');agent.className='secondary-action';agent.textContent='تجربة تقديم عرض من مساحة الوكيل';
      agent.href='../../Master-Agent-Cycle/master-agent-request-details/request-details.html?a3demo=1&id='+encodeURIComponent(id);
      actions.append(agent);
    }
  }
  start().catch(e=>{
    text('reqTitle','تعذر عرض المعاملة التجريبية');text('statusHint',e.message);
    document.querySelector('.detail-grid')?.setAttribute('hidden','');
  });
})();
