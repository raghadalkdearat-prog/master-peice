const fs=require('fs');const root='The-Master-Peice/';function edit(p,fn){fs.writeFileSync(root+p,fn(fs.readFileSync(root+p,'utf8')));}
edit('shared/communication-ui.js',s=>s.replace('M21 11.5a8.5 8.5 0 0 1-8.5 8.5H5l-3 2 1.4-5A8.5 8.5 0 1 1 21 11.5Z','M21 11a9 8 0 0 1-9 8c-1.4 0-2.8-.3-4-.8L3 21l1.5-5A7.5 7.5 0 0 1 3 11a9 8 0 0 1 18 0Z').replace('<path d="M7 10h10M7 14h7"/>','').replace('const count=D.state.requests.filter(r=>!r.deletedAt&&available(r,pageRole)&&r.messages?.length&&r.messages.at(-1).role!==pageRole&&r.messageRead?.[pageRole]!==r.messages.at(-1).id).length;','const count=D.state.requests.filter(r=>!r.deletedAt&&available(r,pageRole)).reduce((total,r)=>{const last=r.messages.findIndex(m=>m.id===r.messageRead?.[pageRole]);return total+r.messages.slice(last+1).filter(m=>m.role!==pageRole).length;},0);').replace('badge.hidden=!count;}','badge.hidden=!count;button.setAttribute("aria-label",count?"المحادثات، "+count+" رسائل جديدة":"المحادثات");}'));
edit('shared/design-tokens.css',s=>s+`
/* Shared action color, including dynamically rendered controls. */
:root{--action-blue:#2563eb}
:is(.button,.btn,.wf-button,.primary-action,.secondary-action,.secondary-button,.login-btn,.register-btn,.btn-next,.btn-draft,.btn-cancel,.accept-offer,.profile-btn-primary,.profile-btn-secondary,.reset-btn,.notice-muted-button,.daleel-join-button,.chat-send,.pay-submit,.pay-primary,.wk-button){background:var(--action-blue)!important;background-image:none!important;border-color:var(--action-blue)!important;color:#fff!important}
:is(.button,.btn,.wf-button,.primary-action,.secondary-action,.secondary-button,.login-btn,.btn-next,.btn-draft,.btn-cancel,.accept-offer,.profile-btn-primary,.profile-btn-secondary,.reset-btn,.notice-muted-button,.daleel-join-button,.chat-send):hover{background:#1d4ed8!important;border-color:#1d4ed8!important;color:#fff!important}
:is(.button,.btn,.wf-button,.primary-action,.secondary-action,.login-btn,.btn-next,.daleel-join-button,.chat-send):disabled{opacity:.5;cursor:not-allowed}
#wakeelChatButton,#clientNotificationBell,#agentNotificationBell{color:#193e60!important;background:transparent!important;border:0!important;box-shadow:none!important}
#wakeelChatButton svg{width:24px;height:24px;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
`);
edit('Master-Client-Cycle/master-my-requests/my-requests.html',s=>s.replace(/(<tbody[^>]*id="requestsBody"[^>]*>)[\s\S]*?<\/tbody>/,'$1</tbody>'));
// Old visual aliases belong to the retired static table, not to workflow states.
edit('Master-Client-Cycle/master-my-requests/my-requests.css',s=>s.replace(/\.status\.(?:in-progress|done|waiting)\{[^}]*\}/g,''));
