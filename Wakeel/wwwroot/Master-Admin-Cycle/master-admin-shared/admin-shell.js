
(() => {
"use strict";
const D=AdminData,$=id=>document.getElementById(id),esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const paths={dashboard:"master-admin-dash/dashboard.html",users:"master-admin-users/users.html",requests:"master-admin-requests/requests.html","request-details":"master-admin-request-details/request-details.html",payments:"master-admin-payments/payments.html",support:"master-admin-support/support.html",notifications:"master-admin-notifications/notifications.html",services:"master-admin-services/services.html",settings:"master-admin-settings/settings.html",audit:"master-admin-audit/audit.html"};
const labels={draft:"مسودة",published:"بانتظار العروض","awaiting-payment":"بانتظار الدفع",processing:"قيد المعالجة",paid:"مدفوعة",failed:"تعذر الدفع",active:"نشط",open:"بانتظار العروض",pending:"بانتظار المراجعة",approved:"معتمد",rejected:"غير معتمد",suspended:"موقوف",cancelled:"ملغى",completed:"مكتمل",held:"محجوز",settled:"تمت التسوية",refunded:"مسترد",blocked:"موقوف",visible:"ظاهر",hidden:"مخفي",disabled:"معطل",accepted:"مقبول","in-progress":"قيد المعالجة",closed:"مغلق",normal:"عادية",high:"عالية",review:"بانتظار المراجعة",client:"عميل",agent:"مقدم خدمة"};
const icon=n=>'<svg aria-hidden="true"><use href="#i-'+n+'"></use></svg>',href=(page,id)=>"../"+paths[page]+(id?"?id="+encodeURIComponent(id):"");
const english=()=>{try{return localStorage.getItem("wakeel.interfaceLanguage")==="en";}catch{return document.documentElement.lang==="en";}};
const locale=()=>english()?"en-GB":"ar-JO";
const money=n=>Number(n).toLocaleString(locale(),{maximumFractionDigits:3})+(english()?" JOD":" د.أ");
const date=v=>{const d=new Date(v);return Number.isNaN(d.getTime())?"—":new Intl.DateTimeFormat(locale(),{timeZone:"Asia/Amman",day:"numeric",month:"short",year:"numeric"}).format(d);};
const dateTime=v=>{const d=new Date(v);return Number.isNaN(d.getTime())?"—":new Intl.DateTimeFormat(locale(),{timeZone:"Asia/Amman",dateStyle:"medium",timeStyle:"medium"}).format(d);};
const badge=(status,text)=>'<span class="status '+esc(status)+'">'+esc(text||labels[status]||status)+'</span>';
const empty=(title="لا توجد نتائج مطابقة",hint="غيّر البحث أو الفلاتر لعرض سجلات أخرى.")=>'<div class="empty-state">'+icon("file")+'<strong>'+esc(title)+'</strong><p>'+esc(hint)+'</p></div>';
const dialog=$("adminDialog");
function toast(text){$("adminToast").textContent=text;$("adminToast").hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$("adminToast").hidden=true,4000);}
function openDialog(title,body){$("adminDialogTitle").textContent=title;$("adminDialogBody").innerHTML=body;if(!dialog.open)dialog.showModal();}
function closeDialog(){dialog.close();}
dialog.querySelector("[data-close-dialog]").addEventListener("click",closeDialog);
dialog.addEventListener("click",e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();});
function guard(permission){const allowed=D.can(permission);$("pageContent").hidden=!allowed;$("accessDenied").hidden=allowed;return allowed;}
function applyPermissions(scope=document){scope.querySelectorAll("[data-permission]").forEach(el=>el.hidden=!D.can(el.dataset.permission));}
async function run(action,params,done){const result=await D.execute(action,params);if(!result.ok){toast(result.error);return false;}if(done)done();return true;}
function reasonDialog(title,action,params,description,done,extra="",readExtra=()=>({})){
openDialog(title,'<form class="dialog-form" id="reasonForm"><p class="muted">'+esc(description)+'</p>'+extra+'<label>سبب الإجراء<textarea id="actionReason" rows="3" required minlength="5" maxlength="1000" placeholder="اكتب سببًا واضحًا للمراجعة"></textarea></label><div class="action-row"><button class="button primary" type="submit">تأكيد الإجراء</button><button class="button secondary" id="cancelAction" type="button">إلغاء</button></div></form>');
$("cancelAction").addEventListener("click",closeDialog);
$("reasonForm").addEventListener("submit",async e=>{e.preventDefault();const reason=$("actionReason").value.trim();if(reason.length<5){toast("أدخل سببًا من 5 أحرف على الأقل.");return;}if(await run(action,{...params,...readExtra(),reason})){closeDialog();toast("تم حفظ الإجراء في بيانات الإدارة وسجله.");done?.();}});
}
function metrics(items){$("metrics").innerHTML=items.map((x,i)=>'<article class="metric"><div class="metric-top"><span class="metric-icon '+["","violet","green","orange"][i%4]+'">'+icon(x[2]||"file")+'</span><span class="metric-context">مساحة الإدارة</span></div><div class="metric-number">'+esc(x[1])+'</div><div class="metric-bottom"><strong>'+esc(x[0])+'</strong><span>'+esc(x[3]||"")+'</span></div></article>').join("");}
function options(id,items){const el=$(id);items.forEach(item=>{const [value,title]=Array.isArray(item)?item:[item,item];const o=document.createElement("option");o.value=value;o.textContent=title;el.append(o);});}
function bindFilters(ids,render){ids.forEach(id=>$(id).addEventListener($(id).type==="search"?"input":"change",render));$("resetFilters")?.addEventListener("click",()=>{ids.forEach(id=>{$(id).value=$(id).type==="search"?"":"all";});render();});}
function table(headers,rows){return rows.length?'<div class="table-scroll"><table><thead><tr>'+headers.map(h=>'<th>'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(cells=>'<tr>'+cells.map(c=>'<td>'+c+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>':empty();}
const detailLink=id=>'<a class="text-action" href="'+href("request-details",id)+'">التفاصيل</a>';
function requestTable(rows){return table(["المعاملة","العميل","الوكيل","الحالة","إجراء"],rows.map(r=>['<strong>'+esc(r.title)+'</strong><small>'+esc(WakeelData.requestNumber(r)+" · "+WakeelData.serviceName(r)+" · "+r.city+(r.type==="daleel"&&r.sessionAt?" · "+WakeelDaleel.date(r.sessionAt):""))+'</small>',esc(D.userName(r.client)),esc(D.userName(D.selectedAgent(r))),badge(r.status,["car-marketing","property-marketing"].includes(r.type)&&WakeelCar.label(r)?WakeelCar.label(r):r.status==="active"?"قيد التنفيذ":r.status==="open"?"بانتظار العروض":null),detailLink(r.id)]));}
function panel(title,body){return '<section class="panel"><div class="panel-heading"><h2>'+esc(title)+'</h2></div><div class="panel-body">'+body+'</div></section>';}
function button(text,action,permission,extra=""){return D.can(permission)?'<button class="button secondary" type="button" data-action="'+action+'" '+extra+'>'+esc(text)+'</button>':"";}
function notificationBadge(){const actor=D.actor,count=D.state.notifications.filter(n=>!n.read&&(n.recipient===actor.id||actor.role==='root'&&n.createdBy)).length,user=document.querySelector('#shared-navbar .nav-user');if(user&&!document.getElementById('adminNotificationBell')){const a=document.createElement('a');a.id='adminNotificationBell';a.href=href('notifications');a.setAttribute('aria-label','الإشعارات');a.style.cssText='display:inline-flex;position:relative;padding:8px;color:#24435e';a.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>';user.before(a);}document.querySelectorAll('a[href*="master-admin-notifications/"]').forEach(a=>{let b=a.querySelector('.admin-notice-count');if(!b){b=document.createElement('span');b.className='admin-notice-count';a.append(b);}b.textContent=String(count);b.hidden=!count;b.setAttribute('aria-label',english() ? count+' unread notifications' : 'إشعارات غير مقروءة: '+count);});}
const badgeStyle=document.createElement('style');badgeStyle.textContent='.admin-notice-count{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 5px;border-radius:999px;background:#e73544;color:white;font:700 11px var(--font-arabic);margin-inline-start:8px;box-shadow:0 0 0 2px white}.admin-notice-count[hidden]{display:none}#adminNotificationBell .admin-notice-count{position:absolute;top:-4px;inset-inline-end:-5px}';document.head.append(badgeStyle);window.addEventListener('wakeel:change',()=>syncIdentity());
function syncIdentity(){notificationBadge();const a=D.actor;document.querySelectorAll("#shared-navbar .nav-user span").forEach(el=>el.textContent=a.name);$("actorRole").textContent=D.state.roles.find(r=>r.id===a.role)?.name||"حساب إدارة";}
async function loadShared(){
const mapping={"master-profile-settings/profile.html":href("settings"),"master-client-dash/client-dash.html":href("dashboard"),"master-my-requests/my-requests.html":href("requests"),"master-creat-request/creat-request.html":href("users")};
await Promise.all([["shared-navbar","nav.html"]].map(async([id,file])=>{
try{const r=await fetch("../../Master-Client-Cycle/shared/"+file);if(!r.ok)throw new Error("Shared unavailable");const template=document.createElement("template");template.innerHTML=await r.text();template.content.querySelectorAll("a[href]").forEach(a=>{const link=a.getAttribute("href");for(const [tail,value]of Object.entries(mapping))if(link.endsWith(tail)){a.href=value;if(tail.startsWith("master-my-requests"))a.textContent="إدارة المعاملات";if(tail.startsWith("master-creat-request"))a.textContent="إدارة المستخدمين";}});$(id).replaceChildren(template.content);}
catch{$(id).innerHTML='<p class="error-box">تعذر تحميل '+(file==="nav.html"?"شريط التنقل":"التذييل")+'. شغّل الصفحة عبر Live Server.</p>';}
}));
const mobile=$("shared-navbar").querySelector(".mobile-navigation-panel");
if(mobile){mobile.querySelectorAll('a[href^="../master-admin-"]').forEach(a=>a.remove());document.querySelectorAll(".sidebar .side-nav a").forEach(a=>{if(!a.hidden){const link=document.createElement("a");link.href=a.getAttribute("href");link.textContent=a.textContent;mobile.append(link);}});for(const [text,url]of [["مساحة العميل","../../Master-Client-Cycle/master-client-dash/client-dash.html"],["مساحة الوكيل","../../Master-Agent-Cycle/master-agent-dash/dashboard.html"]]){const a=document.createElement("a");a.href=url;a.textContent=text;mobile.append(a);}mobile.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>mobile.closest("details").open=false));}
syncIdentity();
}
window.AdminUI={$,esc,icon,href,money,date,dateTime,badge,empty,toast,openDialog,closeDialog,guard,applyPermissions,run,reasonDialog,metrics,options,bindFilters,table,requestTable,panel,button,detailLink,syncIdentity,labels};
applyPermissions();syncIdentity();
if(!D.storageAvailable){$("storageError").hidden=false;$("storageError").textContent="تعذر قراءة البيانات المحلية؛ تُعرض البيانات الافتراضية. تحقق من السماح بالتخزين المحلي.";}
document.addEventListener("keydown",e=>{if(e.key==="Escape"){const menu=$("shared-navbar").querySelector("details[open]");if(menu){menu.open=false;menu.querySelector("summary").focus();}}});
loadShared();
})();

