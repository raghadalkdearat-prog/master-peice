const fs=require('fs'),path=require('path'),root='The-Master-Peice';
const client=path.join(root,'Master-Client-Cycle/wakeel-client-links.js');let s=fs.readFileSync(client,'utf8');
s=s.replace(/const main=[\s\S]*?function badges\(\)/,'function badges()');
const a=s.indexOf('function links(){'),b=s.indexOf('document.querySelectorAll("#shared-navbar .nav-user span")',a);
s=s.slice(0,a)+`function links(){
const mobile=document.querySelector("#shared-navbar .mobile-navigation-panel");if(mobile){mobile.querySelectorAll('a[href*="Master-Client-Cycle"],a[href^="../master-"],a[data-client-nav]').forEach(a=>a.remove());if(!mobile.querySelector('[data-account-menu]')){const button=document.createElement('button');button.type='button';button.dataset.accountMenu='';button.textContent='قائمة الحساب';button.addEventListener('click',()=>{mobile.closest('details').open=false;document.querySelector('.wk-sidebar-toggle')?.click();});mobile.append(button);}}
`+s.slice(b);fs.writeFileSync(client,s);
const dash=path.join(root,'Master-Client-Cycle/master-client-dash/client-dash.html');s=fs.readFileSync(dash,'utf8').replace(/(<tbody[^>]*>)[\s\S]*?<\/tbody>/g,'$1</tbody>');fs.writeFileSync(dash,s);
const nav=path.join(root,'shared/sidebar.js');s=fs.readFileSync(nav,'utf8').replace('href+\'">وكيل <small>Wakeel</small></a>\'','href+\'">وكيل <small>Wakeel</small></a>\'');fs.writeFileSync(nav,s);
fs.appendFileSync(path.join(root,'shared/sidebar.css'),'\n.wk-sidebar .logout{margin-top:auto;border-top:1px solid var(--color-border);color:var(--color-muted)}\n.mobile-navigation-panel [data-account-menu]{padding:12px;background:#eef5ff;color:var(--navy);border:0;border-radius:8px;font:inherit;text-align:start}\n');
