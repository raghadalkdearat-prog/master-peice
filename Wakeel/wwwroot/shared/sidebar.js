/* Role navigation; no workflow state is mutated here. */
(() => {
  'use strict';
  const root = new URL('../', document.currentScript.src);
  const roles = {
    client: {folder:'Master-Client-Cycle',label:'مساحة العميل',groups:[
      ['الرئيسية',[['dashboard','لوحة التحكم','master-client-dash/client-dash.html','grid']]],
      ['المعاملات',[['create','إنشاء طلب',null,'plus'],['posted','المعاملات المطروحة','master-posted-requests/posted-requests.html','file'],['requests','معاملاتي','master-my-requests/my-requests.html','file']]],
      ['المالية',[['payments','المدفوعات','master-payments/payments.html','wallet']]],
      ['الحساب والمساعدة',[['profile','الملف الشخصي','master-profile-settings/profile.html','user'],['reviews','تقييماتي','master-Reviews/reviews.html','star'],['support','المساعدة والدعم','master-Support-Help/support.html','help']]]
    ]},
    agent: {folder:'Master-Agent-Cycle',label:'مساحة الوكيل',groups:[
      ['العمل',[['dashboard','لوحة التحكم','master-agent-dash/dashboard.html','grid'],['requests','الطلبات المتاحة','master-agent-requests/requests.html','file'],['my-requests','معاملاتي','master-agent-my-requests/my-requests.html','file']]],
      ['المالية',[['payments','المستحقات','master-agent-payments/payments.html','wallet']]],
      ['التحديثات',[['notifications','الإشعارات','master-agent-notifications/notifications.html','bell']]],
      ['الحساب',[['profile','الملف الشخصي','master-agent-profile-settings/profile.html','user'],['reviews','التقييمات','master-agent-reviews/reviews.html','star'],['support','المساعدة والدعم','master-agent-support/support.html','help']]]
    ]},
    admin: {folder:'Master-Admin-Cycle',label:'مساحة الإدارة',groups:[
      ['الإدارة',[['dashboard','لوحة التحكم','master-admin-dash/dashboard.html','grid','dashboard.view'],['users','إدارة المستخدمين','master-admin-users/users.html','user','users.view'],['requests','إدارة المعاملات','master-admin-requests/requests.html','file','requests.view']]],
      ['المالية والدعم',[['payments','المدفوعات والمستحقات','master-admin-payments/payments.html','wallet','payments.view'],['support','الدعم والشكاوى','master-admin-support/support.html','help','support.view']]],
      ['التحديثات',[['notifications','الإشعارات','master-admin-notifications/notifications.html','bell']]],
      ['النظام',[['services','فئات الخدمات','master-admin-services/services.html','grid','services.view'],['settings','إعدادات مدير المنصة','master-admin-settings/settings.html','user','settings.view'],['audit','سجل الإجراءات','master-admin-audit/audit.html','file','audit.view']]]
    ]}
  };
  const icons={grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',file:'M14 3H5v18h14V8zM14 3v5h5M8 12h8M8 16h8',bell:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',plus:'M12 4v16M4 12h16',wallet:'M3 6h18v14H3zM3 10h18M16 15h2',user:'M8 8a4 4 0 1 0 8 0 4 4 0 0 0-8 0M4 21a8 8 0 0 1 16 0',star:'m12 3 3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1z',help:'M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3M12 18v.1M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0'};
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
  const role=Object.keys(roles).find(k=>new URL(document.baseURI).pathname.includes('/'+roles[k].folder+'/'));
  if(!role)return;
  const config=roles[role],url=p=>new URL(config.folder+'/'+p,root).href;
  function init(){
    const host=document.querySelector('.sidebar');if(!host)return;
    host.id='sidebar';host.classList.add('wk-sidebar');
    host.innerHTML='<a class="wk-side-brand" href="'+new URL('master-landing-page/landing.html',root).href+'">وكيل <small>Wakeel</small></a><p class="wk-role">'+config.label+'</p><div class="wk-sidebar-links">'+config.groups.map(([title,items])=>'<section class="wk-nav-group"><h2>'+title+'</h2><nav aria-label="'+title+'">'+items.map(([key,label,tail,i,permission])=>{
      const current=key==='create'?/\/master-(creat-request|daleel|car|property)\//.test(new URL(document.baseURI).pathname):tail&&(new URL(document.baseURI).pathname.endsWith('/'+tail)||(key===(role==='client'?'requests':role==='agent'?'my-requests':'requests')&&new URL(document.baseURI).pathname.includes('request-details')));
      const attr=' class="wk-nav-item'+(current?' current':'')+'" data-nav="'+key+'"'+(current?' aria-current="page"':'')+(permission?' data-permission="'+permission+'"':'');
      return tail?'<a'+attr+' href="'+url(tail)+'">'+icon(i)+'<span>'+label+'</span></a>':'<button'+attr+' id="wkCreateRequest" type="button">'+icon(i)+'<span>'+label+'</span></button>';
    }).join('')+'</nav></section>').join('')+'</div><a class="wk-nav-item logout" href="'+new URL('master-login/login.html',root).href+'">تسجيل الخروج</a>';
    const navbar = document.getElementById('shared-navbar');
    if (navbar) {
      const measureNavbar = () => {
        const position = getComputedStyle(navbar).position;
        const height = position === 'sticky' || position === 'fixed' ? navbar.getBoundingClientRect().height : 0;
        host.style.setProperty('--wk-navbar-height', height + 'px');
      };
      measureNavbar();
      new ResizeObserver(measureNavbar).observe(navbar);
    }

    // Keep the sticky column alongside the footer through the end of desktop scrolling.
    const column = host.parentElement.querySelector(':scope > .main-column');
    const footer = document.getElementById('shared-footer');
    if (column && footer && !column.contains(footer)) {
      const originalPosition = document.createComment('shared-footer');
      footer.before(originalPosition);
      const desktop = matchMedia('(width > 900px)');
      const positionFooter = () => {
        if (desktop.matches) column.append(footer);
        else originalPosition.after(footer);
      };
      positionFooter();
      desktop.addEventListener('change', positionFooter);
    }
    const toggle=document.createElement('button');toggle.type='button';toggle.className='wk-sidebar-toggle';toggle.textContent='القائمة';toggle.setAttribute('aria-controls','sidebar');toggle.setAttribute('aria-expanded','false');host.before(toggle);
    const close=()=>{host.classList.remove('is-open');toggle.setAttribute('aria-expanded','false');};
    toggle.addEventListener('click',()=>{const open=host.classList.toggle('is-open');toggle.setAttribute('aria-expanded',String(open));});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&host.classList.contains('is-open')){close();toggle.focus();}});
    document.addEventListener('click',e=>{if(!host.contains(e.target)&&e.target!==toggle)close();});
    document.getElementById('wkCreateRequest')?.addEventListener('click',()=>{
      let dialog=document.getElementById('wkServicePicker');if(!dialog){dialog=document.createElement('dialog');dialog.id='wkServicePicker';dialog.className='wk-service-picker';dialog.setAttribute('aria-labelledby','wkServiceTitle');dialog.innerHTML='<h2 id="wkServiceTitle">ما الخدمة التي تحتاجها؟</h2><p>اختر الخدمة لبدء طلبك.</p><div>'+[['خلّص معاملتك','master-creat-request/creat-request.html'],['دليلك','master-daleel/daleel.html'],['سوّق سيارتك','master-car/car.html'],['سوّق عقارك','master-property/property.html']].map(([name,tail])=>'<a href="'+url(tail)+'">'+esc(name)+' ←</a>').join('')+'</div><form method="dialog"><button>إغلاق</button></form>';document.body.append(dialog);}dialog.showModal();
    });
    if (role === 'client') {
      document.body.classList.add('wk-client-account');
      toggle.hidden = true;
      host.classList.add('wk-client-dropdown');
      host.setAttribute('popover','auto');
      host.setAttribute('aria-label','قائمة الحساب');
      host.querySelector('.wk-side-brand')?.remove();
      host.querySelector('.wk-role')?.remove();
      document.body.append(host);
      const openMenu=anchor=>{
        if(host.matches(':popover-open')){host.hidePopover();return;}
        host.showPopover();
        const bounds=anchor.getBoundingClientRect(),width=host.getBoundingClientRect().width;
        host.style.left=Math.max(12,Math.min(bounds.left+(bounds.width-width)/2,innerWidth-width-12))+'px';
        host.style.top=(bounds.bottom+10)+'px';
        host.style.maxHeight=Math.max(140,innerHeight-bounds.bottom-24)+'px';
      };
      let closeOnProfileClick=false;
      // Remember the state before native popover light-dismiss runs.
      document.addEventListener('pointerdown',event=>{
        closeOnProfileClick=!!event.target.closest('#shared-navbar .nav-user')&&host.matches(':popover-open');
      },true);
      document.addEventListener('click',event=>{
        const anchor=event.target.closest('#shared-navbar .nav-user');
        if(!anchor)return;
        event.preventDefault();anchor.setAttribute('aria-controls','sidebar');anchor.setAttribute('aria-haspopup','true');
        if(closeOnProfileClick){closeOnProfileClick=false;if(host.matches(':popover-open'))host.hidePopover();return;}
        openMenu(anchor);
      });
      host.addEventListener('toggle',()=>document.querySelector('#shared-navbar .nav-user')?.setAttribute('aria-expanded',String(host.matches(':popover-open'))));
      host.addEventListener('click',event=>{if(event.target.closest('a,button'))host.hidePopover();});
      toggle.addEventListener('click',event=>{event.stopImmediatePropagation();openMenu(document.querySelector('#shared-navbar .nav-user')||document.querySelector('#shared-navbar summary'));},true);
    }
    refresh();
  }
  function refresh(){
    const host=document.querySelector('.wk-sidebar'),D=window.WakeelData;if(!host||!D)return;
    host.querySelectorAll('[data-permission]').forEach(el=>el.hidden=!window.AdminData?.can(el.dataset.permission));
    const state=D.state;
    if (role === 'agent' || role === 'admin') {
      const actor = window.AdminData?.actor;
      const unread = state.notifications.filter(n => !n.read && (role === 'agent' ? n.role === 'agent' : actor && (n.recipient === actor.id || actor.role === 'root' && n.createdBy))).length;
      const link = host.querySelector('[data-nav="notifications"]');
      if (link) {
        let badge = link.querySelector('.wk-nav-count');
        if (!badge) { badge = document.createElement('span'); badge.className = 'wk-nav-count'; link.append(badge); }
        badge.textContent = String(unread); badge.hidden = !unread; badge.setAttribute('aria-label',document.documentElement.lang==='en' ? unread+' unread notifications' : 'إشعارات غير مقروءة: '+unread);
      }
    }
    const payments=state.requests.filter(r=>!r.deletedAt&&r.status==='awaiting-payment'&&(role==='admin'||role==='client'&&r.owner==='client-1'||role==='agent'&&D.offer(r.selected)?.agent==='agent-1')&&D.paymentForRequest(r.id)?.status!=='paid').length;
    for(const [key,count]of Object.entries({payments})){const a=host.querySelector('[data-nav="'+key+'"]');if(!a)continue;let b=a.querySelector('.wk-nav-count');if(!b){b=document.createElement('span');b.className='wk-nav-count';a.append(b);}b.textContent=String(count);b.hidden=!count;b.setAttribute('aria-label',document.documentElement.lang==='en' ? count+(count===1?' request awaiting payment':' requests awaiting payment') : 'معاملات بانتظار الدفع: '+count);}
    host.querySelectorAll('.wk-nav-group').forEach(g=>g.hidden=![...g.querySelectorAll('.wk-nav-item')].some(a=>!a.hidden));
  }
  document.addEventListener('DOMContentLoaded',init);window.addEventListener('wakeel:change',refresh);window.addEventListener('storage',refresh);
})();
