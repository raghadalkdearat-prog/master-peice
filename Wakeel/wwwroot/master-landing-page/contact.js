(() => {
  const form = document.getElementById('publicContactForm');
  if (!form) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const english = document.documentElement.lang === 'en';
    const subject = english ? 'Wakeel inquiry' : 'استفسار عن وكيل';
    const nameLabel = english ? 'Name' : 'الاسم';
    const emailLabel = english ? 'Email' : 'البريد الإلكتروني';
    const body = nameLabel + ': ' + data.get('name').trim() + '\r\n' +
      emailLabel + ': ' + data.get('email').trim() + '\r\n\r\n' + data.get('message').trim();
    window.location.href = form.getAttribute('action') + '?subject=' +
      encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
})();
