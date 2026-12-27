/* Private request conversation for the current local Client/Agent pair. */
(() => {"use strict";const D=WakeelData,U=WakeelFlow,$=U.$;let current=null,observer=null;
const chatDialog=$("wfDialog");
let navbarChat=false;
function styleConversation(){
 chatDialog.classList.add("conversation-dialog");
 if(navbarChat){chatDialog.classList.add("navbar-conversation");$("wakeelChatButton")?.setAttribute("aria-expanded","true");}
}
chatDialog.addEventListener("close",()=>{
 if(chatDialog.open)return;
 navbarChat=false;current=null;observer?.disconnect();
 if($("wakeelChatButton")?.getAttribute("aria-controls")==="wfDialog")$("wakeelChatButton").setAttribute("aria-expanded","false");
});
chatDialog.addEventListener("keydown",e=>{if(navbarChat&&e.key==="Escape"){e.preventDefault();U.close();$("wakeelChatButton")?.focus();}});
const bubble='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11a9 8 0 0 1-9 8c-1.4 0-2.8-.3-4-.8L3 21l1.5-5A7.5 7.5 0 0 1 3 11a9 8 0 0 1 18 0Z"/></svg>';
const alertIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 10 18H2L12 3Z"/><path d="M12 9v5M12 17h.01"/></svg>';
function available(r,role){const o=D.offer(r?.selected);return r&&o?.status==="accepted"&&["active","completed"].includes(r.status)&&D.paymentForRequest(r.id)?.status==="paid"&&(role==="client"?r.owner===window.WakeelData.uid:o.agent===window.WakeelData.uid);}
function launcher(r,role){if(!available(r,role))return "";const latest=r.messages?.at(-1);return '<div class="request-chat-launcher"><div><strong>المحادثة المباشرة</strong><p>'+U.esc(latest?.text?latest.text.slice(0,100):"تواصل بشأن هذه المعاملة، مع بقاء واتساب والاتصال متاحين.")+'</p></div><button class="wf-button" type="button" id="wfOpenMessages">'+bubble+' فتح الرسائل</button></div>';}
function notesTrigger(r){const unread=(r.updates||[]).filter(n=>!n.readBy?.client).length;return r.updates?.length?'<button class="execution-notes-trigger'+(unread?" has-new":"")+'" type="button" id="wfAgentNotes">'+alertIcon+'<span>ملاحظات الوكيل!</span>'+(unread?'<b>'+unread+' جديدة</b>':"")+'</button>':"";}
const timestamp=value=>new Intl.DateTimeFormat("ar-JO",{timeZone:"Asia/Amman",hour:"numeric",minute:"2-digit"}).format(new Date(value));
function watchNotes(r){
observer?.disconnect();if(!window.IntersectionObserver||!current)return;
observer=new IntersectionObserver(entries=>{
if(!$("wfDialog")?.open||document.hidden)return;
const ids=entries.filter(e=>e.target.isConnected&&e.isIntersecting).map(e=>e.target.id.slice(5)).filter(id=>r.messages.some(m=>m.id===id&&!m.readBy?.[current.role]));
if(ids.length)D.readMessages(r.id,current.role,ids);
},{root:$("wfConversation")});
document.querySelectorAll("#wfConversation article[id^=chat-]").forEach(el=>observer.observe(el));
}
function refresh(){if(!current||!$("wfConversation")||!$("wfDialog").open)return;const r=D.request(current.id);if(!available(r,current.role)){U.close();current=null;return;}const holder=$("wfConversation"),atBottom=holder.scrollTop+holder.clientHeight>=holder.scrollHeight-40;
const messages=[...(r.documents||[]).filter(f=>f.id&&!r.messages.some(m=>m.document===f.id)).map(f=>({id:"file-"+f.id,kind:"attachment",document:f.id,role:f.role||"unknown",by:f.by||null,name:f.by?D.person(f.by).fullName:"مستند محفوظ",text:"ملف مرفق: "+f.name,date:f.date||r.date})),...r.messages,...(r.deliveryNote && r.deliveredAt ? [{id:"delivery-"+r.id,kind:"message",role:"agent",by:D.offer(r.selected)?.agent,text:r.deliveryNote,date:r.deliveredAt}]:[])];holder.innerHTML=messages.length?messages.map(m=>{const note=m.replyTo?r.updates.find(n=>n.id===m.replyTo):null,own=m.role===current.role,readIndex=r.messages.findIndex(x=>x.id===r.messageRead?.[current.role==='client'?'agent':'client']),messageIndex=r.messages.findIndex(x=>x.id===m.id),seen=own&&messageIndex>=0&&readIndex>=messageIndex;return '<article class="request-message '+(m.role===current.role?"mine":"theirs")+(m.kind==="note"?" execution-message":"")+'"'+(m.note?' data-read-note="'+U.esc(m.note)+'"':'')+' id="chat-'+U.esc(m.id)+'"><div class="chat-bubble">'+(m.kind==="note"?'<span class="execution-message-label">'+alertIcon+' ملاحظة تنفيذية من الوكيل</span>':"")+(note?'<blockquote translate="no">'+U.esc(note.text.slice(0,150))+'</blockquote>':"")+'<p translate="no">'+U.esc(m.text)+'</p>'+(m.document&&r.documents?.some(f=>f.id===m.document)?'<button type="button" class="wf-button chat-file-download" data-chat-file="'+U.esc(m.document)+'">تنزيل الملف ↓</button>':'')+(m.note?'<button type="button" data-note="'+U.esc(m.note)+'" class="message-reply-link">رد على الملاحظة</button>':"")+'</div><small class="chat-message-meta"><time datetime="'+U.esc(m.date)+'" title="'+U.esc(m.name||D.person(m.by).fullName)+'">'+U.esc(timestamp(m.date))+'</time>'+(own?'<span class="chat-receipt'+(seen?' is-read':'')+'" aria-label="'+(seen?'مقروءة':'تم الإرسال')+'">'+(seen?'✓✓':'✓')+'</span>':'')+'</small></article>';}).join(""):'<p class="wf-help">ابدأ محادثتك بشأن هذه المعاملة.</p>';
if(atBottom&&!current.note)holder.scrollTop=holder.scrollHeight;watchNotes(r);

}
function replyContext(noteId){const r=D.request(current.id),note=r.updates.find(n=>n.id===noteId);current.note=note?.id||null;$("wfReplyContext").hidden=!note;$("wfReplyContextText").textContent=note?"رد على: "+note.text.slice(0,140):"";$("wfMessageText").focus();}
function open(requestId,role,noteId=null){const r=D.request(requestId);if(!available(r,role)){U.toast("المحادثة متاحة لأطراف المعاملة بعد الدفع.");return;}current={id:requestId,role,note:noteId};
U.open(noteId?"ملاحظات الوكيل ومحادثة المعاملة":"محادثة المعاملة",'<div class="request-conversation"><div class="chat-contact-header"><div class="chat-person"><span class="chat-avatar" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="4"/><path d="M4 22v-3a8 8 0 0 1 16 0v3"/></svg></span><div><strong>'+U.esc(D.person(role==='client'?D.offer(r.selected).agent:r.owner).fullName)+'</strong><small>'+(role==='client'?'الوكيل المسؤول':'العميل')+'</small></div></div>'+U.contacts(D.person(role==='client'?D.offer(r.selected).agent:r.owner),r.id)+'</div><p class="chat-request-context">'+U.esc(r.title)+' · '+U.esc(WakeelData.requestNumber(r))+'</p><div id="wfConversation" class="request-message-list" aria-live="polite"></div><form id="wfMessageForm" class="request-message-form"><div id="wfReplyContext" class="request-reply-context" hidden><span id="wfReplyContextText"></span><button id="wfClearReply" type="button" aria-label="إلغاء الرد على الملاحظة">×</button></div><div class="chat-composer"><label for="wfMessageText" class="chat-compose-label">رسالتك</label><textarea id="wfMessageText" required minlength="1" maxlength="2000" rows="1" placeholder="اكتب رسالتك..."></textarea><label class="chat-attach" title="إرفاق مستندات" aria-label="إرفاق مستندات">'+(["active","completed"].includes(r.status)?'<input id="chatFiles" type="file" multiple accept="application/pdf,image/png,image/jpeg,image/webp"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m8 12 7-7a3 3 0 0 1 4 4L9 19a5 5 0 0 1-7-7L13 1 M5 15l9-9"/></svg>':'')+'</label><button type="submit" class="chat-send" aria-label="إرسال الرسالة" title="إرسال"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 18-7-7 18-3-8-8-3Z"/><path d="m11 13 10-10"/></svg></button></div><p id="wfMessageError" class="pay-error" role="alert"></p></form></div>',navbarChat);
styleConversation();const back=document.createElement("button");back.type="button";back.className="chat-back";back.textContent="كل المحادثات";back.addEventListener("click",()=>inbox(true));$("wfDialogBody").prepend(back);$("chatFiles")?.addEventListener("change",upload);$("wfConversation").addEventListener("click",ev=>{const file=ev.target.closest("[data-chat-file]");if(file){window.WakeelDocuments?.download(requestId,file.dataset.chatFile);return;}const b=ev.target.closest("[data-note]");if(b)replyContext(b.dataset.note);});$("wfClearReply").addEventListener("click",()=>replyContext(null));
$("wfMessageText").addEventListener("keydown",event=>{if(event.key==="Enter"&&!event.shiftKey&&!event.isComposing){event.preventDefault();$("wfMessageForm").requestSubmit();}});
$("wfMessageForm").addEventListener("submit",async ev=>{ev.preventDefault();const result=await D.sendMessage(requestId,role,$("wfMessageText").value,current.note);if(!current||current.id!==requestId||!$("wfMessageForm")?.isConnected||ev.target!==$("wfMessageForm"))return;if(!result.ok){$("wfMessageError").textContent=result.error;return;}$("wfMessageText").value="";replyContext(null);$("wfMessageError").textContent="";$("wfConversation").scrollTop=$("wfConversation").scrollHeight;});
refresh();if(noteId)replyContext(noteId);const holder=$("wfConversation"),message=noteId?r.messages.find(m=>m.note===noteId):null,target=message?document.getElementById("chat-"+message.id):null;holder.scrollTo({top:target?holder.scrollTop+target.getBoundingClientRect().top-holder.getBoundingClientRect().top-8:holder.scrollHeight,behavior:"instant"});if(target&&noteId)D.readMessages(requestId,role,[noteId]);
}
function bind(r,role){document.querySelectorAll("[data-stage-note]").forEach(b=>b.addEventListener("click",()=>open(r.id,role,b.dataset.stageNote)));$("wfOpenMessages")?.addEventListener("click",()=>open(r.id,role));$("wfAgentNotes")?.addEventListener("click",()=>open(r.id,role,r.updates.at(-1)?.id));}

async function upload(event){const input=event.target,context={...current},files=[...input.files];if(!files.length)return;input.disabled=true;try{const added=[];for(const file of files){if(!['application/pdf','image/png','image/jpeg','image/webp'].includes(file.type)||file.size>500000)throw Error('اختر PDF أو صورة حتى 500 كيلوبايت للملف.');const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('تعذر قراءة الملف.'));reader.readAsDataURL(file);});added.push({name:file.name,data});}const result=await D.addDocuments(context.id,added,context.role);if(!result.ok)throw Error(result.error);U.toast('تم إرسال الملفات.');}catch(error){if($('wfMessageError'))$('wfMessageError').textContent=error.message;}finally{input.disabled=false;input.value='';}}
const pageRole=new URL(document.baseURI).pathname.includes('Master-Agent')?'agent':'client';
function unreadCount(r,role){const last=r.messages.findIndex(m=>m.id===r.messageRead?.[role]);return r.messages.slice(last+1).filter(m=>m.role!==role).length;}
function renderInbox(){const host=$('chatInbox');if(!host)return;const rows=D.state.requests.filter(r=>!r.deletedAt&&available(r,pageRole)).sort((a,b)=>Number(unreadCount(b,pageRole)>0)-Number(unreadCount(a,pageRole)>0)||Date.parse(b.messages.at(-1)?.date||b.date)-Date.parse(a.messages.at(-1)?.date||a.date));host.innerHTML=rows.length?rows.map(r=>{const count=unreadCount(r,pageRole),person=D.person(pageRole==='client'?D.offer(r.selected).agent:r.owner);return '<button type="button" class="chat-thread'+(count?' has-unread':'')+'" data-chat-request="'+U.esc(r.id)+'" aria-label="'+U.esc(r.title)+'، '+count+' رسائل جديدة"><span class="chat-thread-heading"><strong>'+U.esc(r.title)+'</strong>'+(count?'<span class="chat-thread-count">'+count+'</span>':'')+'</span><span class="chat-thread-person">'+U.esc(person.fullName)+' · '+U.esc(D.requestNumber(r))+'</span><small>'+U.esc(r.messages.at(-1)?.text||'ابدأ المحادثة')+'</small></button>';}).join(''):'<p class="wf-help">تظهر محادثات معاملاتك هنا بعد إكمال الدفع.</p>';host.querySelectorAll('[data-chat-request]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.chatRequest,pageRole)));}
function inbox(force=false){if(pageRole==='agent'){if($('wfDialog')?.open)U.close();sidebarInbox($('wakeelChatButton'));return;}const rows=D.state.requests.filter(r=>!r.deletedAt&&available(r,pageRole)),id=new URLSearchParams(location.search).get('id');if(!force&&rows.some(r=>r.id===id)&&!rows.some(r=>r.id!==id&&unreadCount(r,pageRole))){open(id,pageRole);return;}current=null;observer?.disconnect();U.open('المحادثات','<div class="chat-inbox" id="chatInbox"></div>',navbarChat);styleConversation();renderInbox();}

function sidebarInbox(button){
  let panel=$('agentChatPanel');
  if(!panel){
    panel=document.createElement('section');panel.id='agentChatPanel';panel.className='wk-agent-chat-panel';
    panel.setAttribute('popover','auto');panel.setAttribute('role','dialog');panel.setAttribute('aria-labelledby','agentChatPanelTitle');
    panel.innerHTML='<header><h2 id="agentChatPanelTitle">المحادثات</h2><button type="button" aria-label="إغلاق">×</button></header><div id="agentChatThreads" class="wk-agent-chat-threads"></div>';
    document.body.append(panel);
    panel.querySelector('header button').addEventListener('click',()=>panel.hidePopover());
    panel.addEventListener('toggle',()=>button.setAttribute('aria-expanded',String(panel.matches(':popover-open'))));
  }
  if(panel.matches(':popover-open')){panel.hidePopover();return;}
  renderSidebarInbox();
  panel.showPopover();
  const side=button.closest('.wk-sidebar').getBoundingClientRect(),anchor=button.getBoundingClientRect(),bounds=panel.getBoundingClientRect();
  const left=side.left>innerWidth/2?side.left-bounds.width-8:side.right+8;
  panel.style.left=Math.max(12,Math.min(left,innerWidth-bounds.width-12))+'px';
  panel.style.top=Math.max(12,Math.min(anchor.bottom-bounds.height,innerHeight-bounds.height-12))+'px';
}
function renderSidebarInbox(){
  const host=$('agentChatThreads');if(!host)return;
  const rows=D.state.requests.filter(r=>!r.deletedAt&&available(r,'agent')).sort((a,b)=>Date.parse(b.messages.at(-1)?.date||b.date)-Date.parse(a.messages.at(-1)?.date||a.date));
  host.innerHTML=rows.length?rows.map(r=>{
    const person=D.person(r.owner),count=unreadCount(r,'agent'),last=r.messages.at(-1);
    return '<button type="button" class="wk-chat-preview'+(count?' has-unread':'')+'" data-thread="'+U.esc(r.id)+'"><span class="wk-chat-avatar" aria-hidden="true">'+U.esc((person.fullName||'').slice(0,1))+'</span><span class="wk-chat-preview-copy"><strong translate="no">'+U.esc(person.fullName)+'</strong><span class="wk-chat-preview-request" translate="no">'+U.esc(r.title)+'</span><small translate="no">'+(last?U.esc(last.text):(document.documentElement.lang==='en'?'Start a conversation':'ابدأ المحادثة'))+'</small><time>'+U.esc(D.requestNumber(r))+'</time></span>'+(count?'<span class="wk-chat-preview-count">'+count+'</span>':'')+'</button>';
  }).join(''):'<p class="wk-chat-preview-empty">تظهر محادثات معاملاتك هنا بعد إكمال الدفع.</p>';
  host.querySelectorAll('[data-thread]').forEach(link=>link.addEventListener('click',()=>{$('agentChatPanel').hidePopover();open(link.dataset.thread,'agent');}));
}
function nav(){const host=pageRole==='agent'?document.querySelector('.wk-sidebar .logout'):document.querySelector('#shared-navbar .nav-user');if(!host)return;let button=$('wakeelChatButton');if(!button){button=document.createElement('button');button.id='wakeelChatButton';button.type='button';button.className=pageRole==='agent'?'wk-nav-item wk-agent-chat-side':'navbar-chat-button';button.setAttribute('aria-label','المحادثات');button.setAttribute('aria-haspopup','dialog');button.innerHTML=bubble+(pageRole==='agent'?'<span>المحادثات</span>':'')+'<span class="chat-count" hidden></span>';if(pageRole==='agent'){button.setAttribute('aria-controls','agentChatPanel');button.setAttribute('aria-expanded','false');host.before(button);}else{const bell=$('clientNotificationBell')||host;bell.before(button);button.setAttribute('aria-controls','wfDialog');button.setAttribute('aria-expanded','false');}button.addEventListener('click',()=>{
 if(pageRole==='agent'){sidebarInbox(button);return;}
 if(chatDialog.open&&chatDialog.classList.contains('navbar-conversation')){U.close();return;}
 navbarChat=true;
 inbox();
});}const count=D.state.requests.filter(r=>!r.deletedAt&&available(r,pageRole)).reduce((total,r)=>{const last=r.messages.findIndex(m=>m.id===r.messageRead?.[pageRole]);return total+r.messages.slice(last+1).filter(m=>m.role!==pageRole).length;},0);const badge=button.querySelector('.chat-count');if(badge.textContent!==String(count))badge.textContent=String(count);badge.hidden=!count;button.setAttribute("aria-label",count?"المحادثات، "+count+" رسائل جديدة":"المحادثات");}
const navbar=document.getElementById('shared-navbar');if(navbar)new MutationObserver(()=>{if(!$('wakeelChatButton'))nav();}).observe(navbar,{childList:true,subtree:true});
window.addEventListener('wakeel:change',()=>{nav();renderInbox();renderSidebarInbox();});window.addEventListener('wakeel:shared-ready',nav);document.addEventListener('DOMContentLoaded',nav);nav();

window.WakeelChat={inbox,open,launcher,notesTrigger,bind};window.addEventListener("wakeel:change",refresh);
})();
