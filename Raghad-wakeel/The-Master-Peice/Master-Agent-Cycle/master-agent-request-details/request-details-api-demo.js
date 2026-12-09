/* A3-3D: opt-in agent offer submission for newly created Mock transactions only.
   Demo-only simulation, NOT authentication or backend authorization. */
(() => {
  'use strict';
  const params=new URLSearchParams(location.search);
  if(params.get('a3demo')!=='1')return;
  const box=document.getElementById('detailContent');
  const heading=document.getElementById('pageTitle');
  const add=(parent,tag,value,cls)=>{const n=document.createElement(tag);n.textContent=String(value);if(cls)n.className=cls;parent.append(n);return n;};
  const load=path=>new Promise((resolve,reject)=>{const e=document.createElement('script');e.src=path;e.onload=resolve;e.onerror=()=>reject(Error('تعذر تحميل '+path));document.head.append(e);});
  const notify=message=>{const p=document.getElementById('storageError');p.hidden=false;p.textContent=message;};
  async function start(){
    for(const path of ['../../shared/data/mock-data.js','../../shared/services/demo-policy.js','../../a3-3-preview/preview-storage.js','../../shared/services/api.js'])await load(path);
    const id=params.get('id');if(!id)throw Error('رقم المعاملة مفقود.');
    const record=await WakeelAPI.transactions.getById(id);
    if(!record.success)throw Error('المعاملة غير موجودة.');
    const r=record.data;
    if(!r.previewOnly||r.owner!=='client-1')throw Error('هذه التجربة مخصصة للمعاملات المنشأة في A3-3C فقط.');
    heading.textContent=String(r.title||'تفاصيل المعاملة');
    box.replaceChildren();
    const panel=add(box,'section','','wf-card');panel.textContent='';
    add(panel,'h2',r.title||'معاملة تجريبية');
    add(panel,'p','رقم المعاملة: '+r.id+' · المحافظة: '+(r.city||'—'));
    add(panel,'p','الوصف: '+(r.description||'—'));
    add(panel,'p','الحالة: '+(r.status||'—'));
    add(panel,'p','وضع A3-3: هذا عرض تجريبي داخل المتصفح، لا ينشئ التزامًا ماليًا أو تعيينًا حقيقيًا.');
    const offers=add(box,'section','','wf-card');offers.textContent='';
    add(offers,'h2','العروض التجريبية المسجلة');
    const listing=add(offers,'div','');
    const form=add(box,'form','','wf-card');form.textContent='';
    add(form,'h2','تقديم عرض تجريبي');
    const fields=[['السعر بالدينار','number','price','1','100000'],['المدة بالأيام','number','days','1','365']];
    const inputs={};
    for(const [label,type,name,min,max] of fields){
      const wrap=document.createElement('label');wrap.style.display='grid';wrap.style.gap='6px';
      add(wrap,'span',label);
      const input=document.createElement('input');input.name=name;input.type=type;input.required=true;input.min=min;input.max=max;input.step='1';
      wrap.append(input);form.append(wrap);inputs[name]=input;
    }
    const notes=document.createElement('textarea');notes.name='notes';notes.required=true;notes.minLength=10;notes.maxLength=1500;notes.rows=3;notes.placeholder='وصف العرض (10 أحرف على الأقل)';
    form.append(notes);
    const send=add(form,'button','إرسال العرض التجريبي','button primary');send.type='submit';
    const status=add(form,'p','','');status.setAttribute('role','status');
    const back=add(box,'a','العودة إلى تفاصيل العميل','button secondary');
    back.href='../../Master-Client-Cycle/master-request-details/request-details.html?a3demo=1&id='+encodeURIComponent(id);
    async function refresh(){
      const result=await WakeelAPI.offers.listByTransaction(id);
      if(!result.success)throw Error(result.error?.message||'تعذر عرض العروض.');
      listing.replaceChildren();
      if(!result.data.length)add(listing,'p','لا توجد عروض بعد.');
      for(const offer of result.data){add(listing,'p',`عرض ${offer.id}: ${offer.price} د.أ · ${offer.days} أيام · ${offer.status}`);}
    }
    await refresh();
    if(r.status!=='published'){
      form.hidden=true;
      const summary=await WakeelAPI.offers.listByTransaction(id);
      const selected=summary.data?.find(o=>o.id===r.selected);
      status.textContent=r.status==='awaiting-payment'?'تم اختيار العرض وبانتظار تأكيد دفع تجريبي.':
        r.status==='active'?'الدفع التجريبي مؤكد؛ المعاملة قيد التنفيذ.':
        r.status==='completed'?'المعاملة مكتملة تجريبيًا.':'لا يمكن إرسال عروض إلا للمعاملات المطروحة.';
      if(r.status==='active'&&selected?.agent==='agent-1'){
        const finish=add(box,'button','تسجيل اكتمال المعاملة (تجريبي)','button primary');finish.type='button';
        finish.addEventListener('click',async()=>{
          if(!confirm('تأكيد اكتمال هذه المعاملة التجريبية؟'))return;
          finish.disabled=true;
          const result=await WakeelAPI.demoCheckout.completeTransaction(id,'agent');
          if(!result.success){notify(result.error?.message||'تعذر الإكمال.');finish.disabled=false;return;}
          location.reload();
        });
      }
      return;
    }
    form.addEventListener('submit',async e=>{
      e.preventDefault();if(!form.reportValidity())return;
      send.disabled=true;
      try{
        const price=Number(inputs.price.value),days=Number(inputs.days.value),desc=notes.value.trim();
        if(!Number.isInteger(price)||price<1||price>100000||!Number.isInteger(days)||days<1||days>365||desc.length<10)throw Error('تحقق من السعر والمدة والوصف.');
        const result=await WakeelAPI.offers.create(id,{agent:'agent-1',price,days,notes:desc},'agent');
        if(!result.success)throw Error(result.error?.message||'تعذر حفظ العرض.');
        status.textContent='تم إضافة العرض في بيانات الجلسة. افتح صفحة تفاصيل العميل لرؤيته.';
        form.reset();await refresh();
      }catch(err){status.textContent=err.message;}
      finally{send.disabled=false;}
    });
  }
  start().catch(e=>{box.replaceChildren();notify(e.message);});
})();
