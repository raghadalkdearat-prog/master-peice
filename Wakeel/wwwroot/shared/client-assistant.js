(() => {
  'use strict';
  if (document.getElementById('wakeelAssistantLauncher')) return;
  let retry=null;
  async function answer(message){
    if(!retry || retry.message!==message)retry={message,reference:crypto.randomUUID()};
    const response=await call("",retry);
    const result=await response.json();showQuota(result.quota);retry=null;
    return result;
  }
  async function call(path,body){
    const {token}=await(await fetch("/account/token",{cache:"no-store"})).json();
    return fetch(path==="/wallet/topups"?path:"/workflow/assistant"+path,{method:"POST",headers:{RequestVerificationToken:token,"Content-Type":"application/json"},body:JSON.stringify(body)});
  }
  function showQuota(q){
    if(q)dialog.querySelector("#wkAiDisclaimer").textContent="الرصيد "+q.balance.toLocaleString("ar-JO")+" د.أ · الاستفسارات المجانية المتبقية "+q.freeRemaining.toLocaleString("ar-JO");
  }
  const sparkle = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m13 3 2.5 6.5L22 12l-6.5 2.5L13 21l-2.5-6.5L4 12l6.5-2.5L13 3Z" fill="currentColor"/><path d="m4 2 .8 2.2L7 5l-2.2.8L4 8l-.8-2.2L1 5l2.2-.8L4 2Z" fill="currentColor"/></svg>';
  const launcher = document.createElement('button');
  launcher.id = 'wakeelAssistantLauncher';
  launcher.type = 'button';
  launcher.className = 'wk-ai-launcher';
  launcher.setAttribute('aria-label', 'فتح مساعد وكيل الذكي');
  launcher.setAttribute('aria-haspopup', 'dialog');
  launcher.setAttribute('aria-controls', 'wakeelAssistantDialog');
  launcher.setAttribute('aria-expanded', 'false');
  launcher.innerHTML = sparkle;
  const dialog = document.createElement('dialog');
  dialog.id = 'wakeelAssistantDialog';
  dialog.className = 'wk-ai-dialog';
  dialog.dir = 'rtl';
  dialog.setAttribute('aria-labelledby', 'wkAiTitle');
  dialog.setAttribute('aria-describedby', 'wkAiDisclaimer');
  dialog.innerHTML = '<header class="wk-ai-header"><span class="wk-ai-mark">' + sparkle + '</span><div><h2 id="wkAiTitle">مساعد وكيل الذكي</h2><span>خدمات وكيل، في محادثة واحدة</span></div><button class="wk-ai-close" type="button" aria-label="إغلاق المساعد">×</button></header>' +
    '<p id="wkAiDisclaimer" class="wk-ai-disclaimer"><span aria-hidden="true">◌</span> كتالوج الخدمات وطلباتك · أول ٣ استفسارات يومياً مجانية</p>' +
    '<div class="wk-ai-conversation" role="log" aria-label="محادثتك مع المساعد" aria-live="polite" aria-relevant="additions text" tabindex="0"></div>' +
    '<form class="wk-ai-form"><label for="wkAiMessage">كيف ممكن نساعدك؟</label><div class="wk-ai-compose"><textarea id="wkAiMessage" dir="auto" rows="2" maxlength="1000" placeholder="احكي لنا بالفصحى أو بطريقتك…" required></textarea><button class="wk-ai-send" type="submit" aria-label="إرسال الرسالة"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m20 4-7 16-3-6-6-3 16-7Zm0 0L10 14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div><div class="wk-ai-form-footer"><small>المحادثة مؤقتة وتختفي عند مغادرة الصفحة.</small><span class="wk-ai-counter">0 / 1000</span></div><p class="wk-ai-error" role="status"></p></form>';
  document.body.append(launcher, dialog);
  document.body.classList.add('wk-has-assistant');
  const charge=document.createElement("button");
  charge.type="button";charge.className="wf-button";charge.textContent="اشحن رصيدك";
  dialog.querySelector("#wkAiDisclaimer").after(charge);
  const topup=document.createElement("dialog");topup.className="wf-dialog pay-dialog";topup.dir="rtl";document.body.append(topup);
  charge.onclick=async()=>{
    let mode;try{mode=await(await call("/quota",{})).json();}catch{return;}
    topup.innerHTML='<h2 tabindex="-1">شحن محفظة المساعد</h2><p class="cliq-badge">'+(mode.simulated?"محاكاة، لا أموال حقيقية":"بيئة تجريبية (JoPACC Sandbox)")+'</p><form class="wf-form"><label>مبلغ الشحن بالدينار<input type="number" min="1" max="50" step="0.001" required value="2"></label><div class="wf-row">'+[2,5,10].map(n=>'<button type="button" class="wf-button" data-sum="'+n+'">'+n+' د.أ</button>').join("")+'</div><div class="wf-row"><button class="wf-button primary">متابعة</button><button class="wf-button" type="button" data-dismiss>إلغاء</button></div><p role="alert"></p></form>';
    const f=topup.querySelector("form"),input=f.querySelector("input");
    f.querySelectorAll("[data-sum]").forEach(b=>b.onclick=()=>input.value=b.dataset.sum);
    f.querySelector("[data-dismiss]").onclick=()=>topup.close();
    f.onsubmit=async e=>{e.preventDefault();const submit=f.querySelector(".primary");submit.disabled=true;
      try{const r=await call("/wallet/topups",{amount:Number(input.value)});const data=await r.json();
        if(!r.ok)throw Error(data.error||"تعذر بدء الشحن.");
        const root=document.createElement("div");f.replaceWith(root);
        window.WakeelPaymentProvider.mount(root,topup.querySelector("h2"),{wallet:true,simulated:data.simulated,reference:data.reference,history:[],total:data.amount,amount:data.amount,fee:0,title:"شحن المحفظة",service:"محفظة المساعد",state:"processing"},false);
      }catch(ex){f.querySelector("[role=alert]").textContent=ex.message;submit.disabled=false;}
    };topup.showModal();
  };
  window.addEventListener("wakeel:wallet-changed",()=>{
    if(topup.open)topup.close();
    appendMessage("assistant","تم شحن محفظتك بنجاح. يمكنك متابعة المحادثة.");
  });
  topup.addEventListener("close",()=>call("/quota",{}).then(r=>r.json()).then(showQuota).catch(()=>{}));
  const log = dialog.querySelector('.wk-ai-conversation');
  const form = dialog.querySelector('form');
  const input = dialog.querySelector('textarea');
  const send = dialog.querySelector('.wk-ai-send');
  const error = dialog.querySelector('.wk-ai-error');
  const counter = dialog.querySelector('.wk-ai-counter');
  let pending = false, closeTimer;
  function appendMessage(role, text) {
    const item = document.createElement('article');
    item.className = 'wk-ai-message ' + (role === 'user' ? 'is-user' : 'is-assistant');
    const name = document.createElement('strong');
    name.textContent = role === 'user' ? 'أنت' : 'مساعد وكيل';
    const content = document.createElement('p');
    content.dir = 'auto';
    content.textContent = text;
    item.append(name, content);
    log.append(item);
    log.scrollTop = log.scrollHeight;
  }
  appendMessage('assistant', 'أهلًا فيك. اسأل عن خدمة أو طلب، أو اذكر اسم المعاملة والمحافظة لإعداد مسودة. بعد الاستفسارات المجانية يُخصم ٠٫٢٥ د.أ للاستفسار، وإعداد المسودة بدينار واحد.');
  function updateInput() { counter.textContent = input.value.length + ' / 1000'; send.disabled = pending || !input.value.trim(); }
  input.addEventListener('input', updateInput);
  input.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); if (!send.disabled) form.requestSubmit(); } });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const message = input.value.trim();
    if (pending || !message || message.length > 1000) return;
    pending = true;
    appendMessage('user', message);
    input.value = '';
    error.textContent = '';
    updateInput();
    try { error.textContent="جاري التفكير…";const result=await answer(message);error.textContent="";
      appendMessage("assistant",result.answer);if(result.status==="insufficient")charge.focus();
      if(result.draft){
        appendMessage("assistant",result.draft.title+" · "+result.draft.province+"\n"+result.draft.description);
        const link=document.createElement("a");link.textContent="مراجعة المسودة في نموذج الطلب";
        link.href="/Master-Client-Cycle/master-creat-request/creat-request.html#assistant-draft";
        link.onclick=()=>sessionStorage.setItem("wkAssistantDraft",JSON.stringify(result.draft));log.append(link);
      }
    }
    catch { error.textContent = 'المساعد غير متاح حالياً، حاول بعد قليل'; }
    finally { pending = false; updateInput(); if (dialog.open) input.focus(); }
  });
  function open() {
    call('/quota',{}).then(r=>r.json()).then(showQuota).catch(()=>{});
    clearTimeout(closeTimer);
    if (!dialog.open) dialog.showModal();
    launcher.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => { if (dialog.open) dialog.classList.add('is-visible'); });
    input.focus({preventScroll: true});
  }
  function close() {
    dialog.classList.remove('is-visible');
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => dialog.close(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180);
  }
  launcher.addEventListener('click', open);
  dialog.querySelector('.wk-ai-close').addEventListener('click', close);
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('click', event => { if (event.target !== dialog) return; const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close(); });
  dialog.addEventListener('close', () => { launcher.setAttribute('aria-expanded', 'false'); launcher.focus({preventScroll: true}); });
  updateInput();
})();
