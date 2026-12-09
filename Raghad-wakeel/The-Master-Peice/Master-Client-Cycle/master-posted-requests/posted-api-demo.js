/* A3-3B: opt-in read-only API data on the actual Posted Requests page.
   Open posted-requests.html?a3demo=1; normal page remains unchanged.
   This bridge does not migrate owner IDs or enable details/payment actions. */
(() => {
  'use strict';
  if (new URLSearchParams(location.search).get('a3demo') !== '1') return;
  const $ = id => document.getElementById(id);
  const script = path => new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = path;
    el.onload = resolve;
    el.onerror = () => reject(new Error('تعذر تحميل '+path));
    document.head.appendChild(el);
  });
  const dirs = [
    '../../shared/data/mock-data.js',
    '../../shared/services/demo-policy.js',
    '../../a3-3-preview/preview-storage.js',
    '../../shared/services/api.js'
  ];
  const box = $('postedList');
  const count = $('postedCount');
  const service = $('serviceFilter'), province = $('provinceFilter');
  const status = $('postedStatus'), search = $('postedSearch');
  let rows = [];
  const option = (value, name) => {
    const el=document.createElement('option');el.value=value;el.textContent=name;return el;
  };
  function notice(text) {
    const card=document.createElement('div');card.className='wf-card';
    card.style.marginBottom='16px';card.textContent=text;return card;
  }
  function render(){
    const query=search.value.trim().toLocaleLowerCase('ar');
    const selectedService=service.value, selectedProvince=province.value, selectedStatus=status.value;
    const results=rows.filter(r=>
      (selectedService==='all'||r.type===selectedService) &&
      (selectedProvince==='all'||r.city===selectedProvince) &&
      (selectedStatus==='all'||r.status===selectedStatus) &&
      (String(r.title||r.name||'')+' '+String(r.id||'')).toLocaleLowerCase('ar').includes(query)
    );
    count.textContent=rows.length+' معاملات في Mock Data';
    box.replaceChildren(notice('وضع A3-3 التجريبي: هذه البيانات من WakeelAPI وsessionStorage، وليست معاملات حسابك الحالية. يمكنك فتح التفاصيل وقبول العروض للمعاملات الجديدة فقط؛ الدفع محاكاة بلا تحصيل فعلي.'));
    if(!results.length){ const p=document.createElement('p');p.className='wf-empty';p.textContent='لا توجد معاملات تطابق الفلاتر.';box.append(p);return; }
    for(const item of results){
      const card=document.createElement('article');card.className='wf-card';
      const heading=document.createElement('div');heading.className='wf-card-heading';
      const h=document.createElement('h3');h.textContent=String(item.title||item.name||item.id);
      const state=document.createElement('span');state.textContent=String(item.status||'—');
      heading.append(h,state);
      const meta=document.createElement('p');meta.textContent='رقم المعاملة: '+String(item.id||'—')+' · '+String(item.city||'المحافظة غير محددة');
      const link=document.createElement('a');
      link.className='wf-button';
      link.textContent='عرض تفاصيل المعاملة';
      link.href='../master-request-details/request-details.html?a3demo=1&id='+encodeURIComponent(String(item.id));
      card.append(heading,meta,link);box.append(card);
    }
  }
  async function start(){
    box.replaceChildren(notice('جارٍ تحميل معاملات Mock Data...'));
    for(const path of dirs) await script(path);
    if(!window.WakeelAPI)throw Error('WakeelAPI غير متاح.');
    const result=await window.WakeelAPI.transactions.list();
    if(!result.success)throw Error(result.error?.message||'فشلت قراءة المعاملات.');
    rows=result.data;
    service.replaceChildren(
      option('all','كل الخدمات'),option('transaction','خلّص معاملتك'),
      option('daleel','دليلك'),option('car-marketing','سوّق سيارتك'),
      option('property-marketing','سوّق عقارك'),option('ordinary','تجريبي')
    );
    province.replaceChildren(option('all','كل المحافظات'));
    const unique=[...new Set(rows.map(r=>r.city).filter(Boolean))];
    unique.forEach(city=>province.append(option(city,city)));
    status.replaceChildren(option('all','كل الحالات'));
    [...new Set(rows.map(r=>r.status).filter(Boolean))].forEach(v=>status.append(option(v,v)));
    [service,province,status].forEach(el=>el.addEventListener('change',render));
    search.addEventListener('input',render);
    render();
  }
  start().catch(error=>box.replaceChildren(notice('تعذر تحميل المعاينة: '+error.message)));
})();
