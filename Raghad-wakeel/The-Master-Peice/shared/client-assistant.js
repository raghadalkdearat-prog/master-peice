/* UI-only assistant. Messages live in this page's DOM, never in browser storage.
   A future integration can replace demoResponder without changing the view.
   No request creation, classification or workflow mutation belongs in this module. */
(() => {
  'use strict';
  if (document.getElementById('wakeelAssistantLauncher')) return;
  const demoResponder = {
    async respond() {
      return 'شكرًا لرسالتك! هذه واجهة تجريبية فقط. التحليل الذكي لكلامك وتجهيز نموذج الطلب تلقائيًا سيتوفران لاحقًا. لم يتم تحليل رسالتك أو إنشاء أو نشر أي طلب. حاليًا يمكنك استخدام صفحات الخدمات المعتادة لإنشاء طلبك.';
    }
  };
  const sparkle = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m13 3 2.5 6.5L22 12l-6.5 2.5L13 21l-2.5-6.5L4 12l6.5-2.5L13 3Z" fill="currentColor"/><path d="m4 2 .8 2.2L7 5l-2.2.8L4 8l-.8-2.2L1 5l2.2-.8L4 2Z" fill="currentColor"/></svg>';
  const launcher = document.createElement('button');
  launcher.id = 'wakeelAssistantLauncher';
  launcher.type = 'button';
  launcher.className = 'wk-ai-launcher';
  launcher.setAttribute('aria-label', 'فتح مساعد وكيل الذكي — تجربة واجهة');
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
    '<p id="wkAiDisclaimer" class="wk-ai-disclaimer"><span aria-hidden="true">◌</span> تجربة واجهة · بدون تحليل ذكي أو إنشاء طلبات حاليًا</p>' +
    '<div class="wk-ai-conversation" role="log" aria-label="محادثتك مع المساعد" aria-live="polite" aria-relevant="additions text" tabindex="0"></div>' +
    '<form class="wk-ai-form"><label for="wkAiMessage">كيف ممكن نساعدك؟</label><div class="wk-ai-compose"><textarea id="wkAiMessage" dir="auto" rows="2" maxlength="1500" placeholder="احكي لنا بالفصحى أو بطريقتك…" required></textarea><button class="wk-ai-send" type="submit" aria-label="إرسال الرسالة"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m20 4-7 16-3-6-6-3 16-7Zm0 0L10 14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div><div class="wk-ai-form-footer"><small>المحادثة مؤقتة وتختفي عند مغادرة الصفحة.</small><span class="wk-ai-counter">0 / 1500</span></div><p class="wk-ai-error" role="status"></p></form>';
  document.body.append(launcher, dialog);
  document.body.classList.add('wk-has-assistant');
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
  appendMessage('assistant', 'أهلًا فيك 👋 احكي لنا شو بتحتاج: متابعة معاملة، مساعدة بتقديم طلب، تسويق سيارة أو عقار. بتقدر تكتب بالفصحى أو العامية. حاليًا بنجرّب واجهة المحادثة فقط؛ فهم طلبك وتجهيزه تلقائيًا رح يتوفروا لاحقًا.');
  function updateInput() { counter.textContent = input.value.length + ' / 1500'; send.disabled = pending || !input.value.trim(); }
  input.addEventListener('input', updateInput);
  input.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); if (!send.disabled) form.requestSubmit(); } });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const message = input.value.trim();
    if (pending || !message || message.length > 1500) return;
    pending = true;
    appendMessage('user', message);
    input.value = '';
    error.textContent = '';
    updateInput();
    try { appendMessage('assistant', await demoResponder.respond(message)); }
    catch { error.textContent = 'تعذر عرض الرد التجريبي. حاول إرسال رسالة أخرى.'; }
    finally { pending = false; updateInput(); if (dialog.open) input.focus(); }
  });
  function open() {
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
