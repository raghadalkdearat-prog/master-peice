(() => {
  const form = document.getElementById('publicContactForm');
  if (!form) return;

  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('contact-form-note');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;

    const english = document.documentElement.lang === 'en';
    button.disabled = true;
    status.textContent = english ? 'Sending…' : 'جارٍ الإرسال…';
    try {
      const response = await fetch(form.action, { method: 'POST', body: new FormData(form) });
      if (response.status !== 204) throw new Error('Delivery failed');
      form.reset();
      status.textContent = english ? 'Your message was sent to Wakeel.' : 'تم إرسال رسالتك إلى فريق وكيل.';
    } catch {
      status.textContent = english
        ? 'We could not send your message. Try again later or email wakeel.support.U@gmail.com.'
        : 'تعذّر إرسال رسالتك. جرّب لاحقًا أو راسل wakeel.support.U@gmail.com.';
    } finally {
      button.disabled = false;
    }
  });
})();
