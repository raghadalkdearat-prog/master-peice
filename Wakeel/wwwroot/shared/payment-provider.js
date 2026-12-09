(()=>{"use strict";
const instructions="افتح تطبيق بنكك وراجع طلب الدفع عبر CliQ ثم وافق عليه.";
const delayed="لم يصلنا تأكيد الدفع حتى الآن. يمكنك العودة للطلب وسنحدّث الحالة تلقائياً.";
const labels={expired:"منتهية",pending:"بانتظار الدفع",processing:"بانتظار التأكيد",unconfirmed:"لم يُحسم الدفع",paid:"مدفوعة",failed:"فشلت",cancelled:"ملغاة / منتهية",refunded:"مستردة"};
const services={Transaction:"خلّص معاملتك",Daleel:"دليلك",CarMarketing:"سوّق سيارتك",PropertyMarketing:"سوّق عقارك"};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>Number(n).toLocaleString("ar-JO",{maximumFractionDigits:3})+" د.أ";
const date=v=>new Intl.DateTimeFormat("ar-JO",{timeZone:"Asia/Amman",day:"numeric",month:"short",year:"numeric"}).format(new Date(v));
async function token(){return (await(await fetch("/account/token",{cache:"no-store"})).json()).token;}
async function initiate(id){
  const response=await fetch("/payments/"+encodeURIComponent(id)+"/start",{method:"POST",headers:{RequestVerificationToken:await token()}});
  const body=await response.json();
  if(!response.ok||!body.url)throw Error(body.error||"تعذرت متابعة الدفع.");
  return body.url;
}
let dispose=()=>{};
function mount(root,heading,d,review){
  dispose();
  const dialog=root.closest("dialog");
  let stopped=false,pollTimer,waitTimer,csrf,phase=String(d.state).toLowerCase(),late=false;
  dispose=()=>{stopped=true;clearTimeout(pollTimer);clearTimeout(waitTimer);dialog?.removeEventListener("close",dispose);};
  dialog?.addEventListener("close",dispose,{once:true});
  const back="/Master-Client-Cycle/master-request-details/request-details.html?id="+encodeURIComponent(d.requestId);
  const ref=()=>d.wallet?d.reference:d.attemptId?"PAY-"+d.attemptId:"";
  const row=(title,value)=>"<div><dt>"+title+"</dt><dd>"+value+"</dd></div>";
  function render(){
    const live=["processing","unconfirmed"].includes(phase),paid=phase==="paid",retry=["failed","cancelled","expired"].includes(phase);
    const state=labels[phase]||"بانتظار الدفع";
    heading.textContent=review?"مراجعة الدفع":paid?"تم تأكيد الدفع":retry?"نتيجة الدفع":"متابعة الدفع";
    const history=d.history.map(a=>{const status=String(a.status).toLowerCase();return '<li><time>'+esc(date(a.date))+'</time><span class="cq-tag" data-tone="'+esc(status)+'">'+esc(labels[status]||status)+'</span></li>';}).join("");
    const button=(label)=>'<button type="button" class="wf-button primary" data-start>'+label+'</button>';
    const steps=['أُنشئت الدفعة','بانتظار موافقتك في تطبيق البنك','تم التأكيد'].map((name,i)=>{
      const done=i===0||paid,now=live&&i===1;
      return '<li class="'+(done?"done":now?"current":"")+'" '+(now?'aria-current="step"':'')+'><b>'+(done?"✓":(i+1).toLocaleString("ar-JO"))+'</b>'+name+'</li>';
    }).join("");
const breakdown=d.wallet?"":'<dl class="cliq-totals">'+row(d.officialFees==null?"أتعاب الخدمة":"أتعاب الوكيل",money(d.amount))+(d.officialFees==null?"":row("الرسوم الرسمية المقدّرة",money(d.officialFees)))+row("رسوم المنصة",money(d.fee))+row("الإجمالي",money(d.total))+'</dl>';
    const info=review?'<dl class="cliq-totals">'+row("الخدمة",esc(d.service))+row("المعاملة",esc(d.title))+'</dl>'+breakdown:
      breakdown+'<ol class="cq-steps">'+steps+'</ol><div class="cq-result" data-tone="'+esc(phase)+'">'+
      (paid?"✓ تم تأكيد دفع "+money(d.total):phase==="failed"?"تعذّر إتمام الدفع لدى المزوّد.":["cancelled","expired"].includes(phase)?"أُغلقت المحاولة دون إتمام الدفع.":phase==="unconfirmed"?"انتهت مهلة الانتظار وما زال تأكيد المزوّد معلقاً.":'<i class="cliq-spin" aria-hidden="true"></i> بانتظار تأكيد الدفع عبر <bdi>CliQ</bdi>')+'</div>'+
      (live&&d.simulated?'<p><a class="wf-button primary" target="_blank" rel="noopener" href="/sim/bank/'+encodeURIComponent(ref())+'">فتح تطبيق البنك التجريبي</a></p>':live?'<p>'+instructions.replace("CliQ","<bdi>CliQ</bdi>")+'</p>':'')+'<p data-delay role="status" '+(live&&late?'':'hidden')+'>'+delayed+'</p>';
    root.innerHTML='<div class="pay-add-layout cliq-layout cq-flow" dir="rtl"><aside class="pay-card-preview"><div class="pay-card-top"><bdi>WAKEEL</bdi><bdi class="cliq-mark">CliQ</bdi></div><div><small>'+esc(d.service)+'</small><p>المبلغ الإجمالي</p><h2>'+money(d.total)+'</h2></div><div class="pay-card-bottom"><span>'+esc(state)+'</span><bdi>'+esc(ref())+'</bdi></div></aside><section><span class="cliq-badge">'+(d.simulated?'محاكاة، لا أموال حقيقية':'بيئة تجريبية (<bdi>JoPACC Sandbox</bdi>)')+'</span>'+info+
      '<div data-transfer-details hidden></div>'+(history?'<h3>سجل المحاولات</h3><ul class="cq-history">'+history+'</ul>':'')+
      '<div class="wf-row">'+(review&&d.canPay?button(phase==="processing"?"متابعة المحاولة":"الدفع عبر <bdi>CliQ</bdi>"):!review&&retry&&!d.wallet?button("إعادة المحاولة"):"")+
      (!review&&ref()?'<button class="wf-button" type="button" data-copy>نسخ المرجع</button>':'')+
      (d.wallet?'<button class="wf-button" type="button" data-close>العودة للمحادثة</button>':review&&dialog?'<button class="wf-button" type="button" data-close>إلغاء</button>':'<a class="wf-button" href="'+back+'">العودة للطلب</a>')+'</div><p role="status" data-feedback></p></section></div>';
    const start=root.querySelector("[data-start]");
    if(start)start.onclick=async()=>{start.disabled=true;try{
      const url=await initiate(d.paymentId);if(stopped||!root.isConnected)return;
      const match=/^\/payments\/cliq\/(\d+)$/.exec(url);if(!match)throw Error("تعذّر فتح محاولة الدفع.");
      d.attemptId=match[1];review=false;phase="processing";late=false;
      render();heading.focus({preventScroll:true});watch();
      // Read the persisted attempt timestamp from the same read-only view used by direct links.
      try{
        const response=await fetch(url,{cache:"no-store"});
        if(response.ok && !response.redirected){
          const page=new DOMParser().parseFromString(await response.text(),"text/html");
          const source=page.getElementById("cliqInitial");
          if(source && !stopped && root.isConnected){
            d.history=JSON.parse(source.textContent).history||d.history;
            render();
          }
        }
      }catch{/* Status polling remains authoritative. */}
    }catch(error){root.querySelector("[data-feedback]").textContent=error.message;start.disabled=false;}};
    const close=root.querySelector("[data-close]");if(close)close.onclick=()=>dialog.close();
    const copy=root.querySelector("[data-copy]");if(copy)copy.onclick=async()=>{try{await navigator.clipboard.writeText(ref());root.querySelector("[data-feedback]").textContent="تم نسخ المرجع.";}catch{root.querySelector("[data-feedback]").textContent="المرجع: "+ref();}};
  }
  function watch(){
    clearTimeout(waitTimer);clearTimeout(pollTimer);
    waitTimer=setTimeout(()=>{late=true;const note=root.querySelector("[data-delay]");if(note)note.hidden=false;},120000);
    async function poll(){
      if(stopped||!root.isConnected)return;
      try{
        csrf??=await token();
        const result=await fetch((d.wallet?"/wallet/topups/"+encodeURIComponent(d.reference):"/payments/cliq/"+encodeURIComponent(d.attemptId))+"/status",{method:"POST",headers:{RequestVerificationToken:csrf},cache:"no-store"});
        if(stopped||!root.isConnected)return;
        if(!result.ok||result.redirected){clearTimeout(waitTimer);root.querySelector("[data-feedback]").textContent="تعذّر عرض المحاولة. تحقق من تسجيل الدخول.";return;}
        const data=await result.json(),next=data.state.toLowerCase();
        const item=d.history.find(a=>String(a.id)===String(d.attemptId));
        if(item&&next!=="unconfirmed")item.status=next;
        if(next!==phase){phase=next;render();}
        if(next==="paid" && d.wallet)window.dispatchEvent(new Event("wakeel:wallet-changed"));
        if(["paid","failed","cancelled","expired"].includes(next)){clearTimeout(waitTimer);return;}
      }catch{if(!stopped)root.querySelector("[data-feedback]").textContent="تعذّر الاتصال. سنعيد التحقق تلقائياً.";}
      if(!stopped)pollTimer=setTimeout(poll,5000);
    }
    poll();
  }
  d.history=(d.history||[]).map(a=>({...a}));
  render();if(!review)watch();
}
window.WakeelPaymentProvider=Object.freeze({mount,async start(id){window.location.assign(await initiate(id));}});
document.addEventListener("DOMContentLoaded",()=>{
  const payload=document.getElementById("cliqInitial");if(!payload)return;
  const data=JSON.parse(payload.textContent);
  const heading=document.getElementById("cliqHeading");
  mount(document.getElementById("cliqStandalone"),heading,{...data.summary,simulated:data.simulated,service:services[data.serviceType],history:data.history},false);
  heading.focus({preventScroll:true});
});
})();
