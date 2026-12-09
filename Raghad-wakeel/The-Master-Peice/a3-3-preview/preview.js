(() => {
  'use strict';
  const api = window.WakeelAPI;
  const get = id => document.getElementById(id);
  const notice = text => { get('notice').textContent = text; };
  async function render() {
    const [items, storage] = await Promise.all([api.transactions.list(), api.demoStorageStatus()]);
    if (!items.success || !storage.success) { notice('تعذر تحميل بيانات المعاينة.'); return; }
    get('total').textContent = String(items.data.length);
    get('storageMode').textContent = storage.data.mode === 'session' ? 'sessionStorage' : 'In-Memory';
    const list = get('records');
    list.replaceChildren();
    for (const record of items.data) {
      const li = document.createElement('li');
      const title = document.createElement('strong');
      title.textContent = record.title || record.name || record.id;
      const sub = document.createElement('small');
      sub.textContent = 'الرقم: ' + record.id + ' · الحالة: ' + (record.status || '—');
      li.append(title, sub);
      list.appendChild(li);
    }
  }
  get('demoForm').addEventListener('submit', async event => {
    event.preventDefault();
    const title = get('title').value.trim();
    if (title.length < 3) return;
    const result = await api.transactions.create({title,status:'open',type:'ordinary',previewOnly:true},'client');
    notice(result.success ? 'تمت إضافة معاملة إلى المعاينة فقط.' : 'تعذرت الإضافة: ' + result.error.message);
    if (result.success) { get('demoForm').reset(); await render(); }
  });
  get('reset').addEventListener('click', async () => {
    const result = await api.resetDemo();
    notice(result.success ? 'عادت بيانات المعاينة إلى حالتها الأصلية.' : 'تعذرت إعادة الضبط.');
    await render();
  });
  render();
})();
