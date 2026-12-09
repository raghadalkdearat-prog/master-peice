
"use strict";
const fs=require("fs"),path=require("path"),http=require("http"),os=require("os"),{spawn}=require("child_process");
const root=path.resolve(__dirname,"../.."),sleep=ms=>new Promise(r=>setTimeout(r,ms)),output=fs.mkdtempSync(path.join(os.tmpdir(),"wakeel-workflow-qa-"));
const checks=[],errors=[];let server,browser,ws;
const assert=(ok,name)=>{if(!ok)throw new Error(name);checks.push(name);};
(async()=>{
server=http.createServer((req,res)=>{let file;try{file=path.resolve(root,"."+decodeURIComponent(new URL(req.url,"http://local").pathname));}catch{res.writeHead(400).end();return;}if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end();return;}const type={".html":"text/html; charset=utf-8",".js":"application/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".png":"image/png",".svg":"image/svg+xml",".json":"application/json; charset=utf-8"}[path.extname(file)]||"application/octet-stream";res.writeHead(200,{"Content-Type":type}).end(data);});});
await new Promise(r=>server.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+server.address().port;
browser=spawn("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",["--headless=new","--disable-gpu","--no-first-run","--no-default-browser-check","--remote-debugging-port=0","--user-data-dir="+path.join(output,"profile"),"about:blank"],{windowsHide:true,stdio:"ignore"});
let debugOrigin;for(let i=0;i<100;i++){try{debugOrigin="http://127.0.0.1:"+fs.readFileSync(path.join(output,"profile","DevToolsActivePort"),"utf8").split(/\r?\n/)[0];break;}catch{await sleep(100);}}if(!debugOrigin)throw Error("No browser debugging port");
let ready=false;for(let i=0;i<100;i++){try{await fetch(debugOrigin+"/json/version");ready=true;break;}catch{await sleep(100);}}if(!ready)throw new Error("Browser startup failed");
const tabs=await(await fetch(debugOrigin+"/json/list")).json(),tab=tabs.find(t=>t.type==="page");ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true});});
let counter=0;const pending=new Map();ws.addEventListener("message",e=>{const msg=JSON.parse(e.data);if(msg.id){const cb=pending.get(msg.id);if(cb){pending.delete(msg.id);msg.error?cb.reject(new Error(msg.error.message)):cb.resolve(msg.result);}}if(msg.method==="Runtime.exceptionThrown")errors.push(msg.params.exceptionDetails.exception?.description||msg.params.exceptionDetails.text);});
function send(method,params={}){return new Promise((resolve,reject)=>{const id=++counter,timer=setTimeout(()=>{pending.delete(id);reject(new Error("CDP timeout "+method));},20000);pending.set(id,{resolve:r=>{clearTimeout(timer);resolve(r);},reject:e=>{clearTimeout(timer);reject(e);}});ws.send(JSON.stringify({id,method,params}));});}
async function evaluate(expression){const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
await send("Page.enable");await send("Runtime.enable");await send("Network.enable");await send("Network.setBlockedURLs",{urls:["*fonts.googleapis.com*","*fonts.gstatic.com*","*lottie.host*"]});await send("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
const client="Master-Client-Cycle/",agent="Master-Agent-Cycle/",admin="Master-Admin-Cycle/";
async function go(page,shared=true){await send("Page.navigate",{url:origin+"/"+page});for(let i=0;i<160;i++){await sleep(50);const expression=shared?'document.readyState!=="loading"&&Boolean(window.WakeelFlow)&&Boolean(document.querySelector("#shared-navbar .nav-user"))&&Boolean(document.querySelector("#shared-footer footer"))':page.startsWith(admin)?'document.readyState!=="loading"&&Boolean(window.AdminUI)&&Boolean(document.querySelector("#shared-navbar .nav-user"))':'document.readyState!=="loading"&&Boolean(window.WakeelData)';if(await evaluate(expression)){await sleep(450);return;}}console.error(await evaluate('JSON.stringify({state:document.readyState,ui:typeof WakeelFlow,agent:typeof AgentUI,body:document.body.textContent.slice(0,400)})'));throw new Error("Page readiness "+page);}
async function screenshot(name){const shot=await send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});fs.writeFileSync(path.join(output,name+".png"),Buffer.from(shot.data,"base64"));}
async function select(id,value){await evaluate('document.getElementById('+JSON.stringify(id)+').value='+JSON.stringify(value)+';document.getElementById('+JSON.stringify(id)+').dispatchEvent(new Event("change",{bubbles:true}))');}
await go(client+"master-client-dash/client-dash.html");
await evaluate('localStorage.clear()');await go(client+"master-client-dash/client-dash.html");
await evaluate('localStorage.setItem("wakeel_admin_demo_v1","{\\"sentinel\\":true}");localStorage.setItem("wakeel_client_requests_v1","[]")');
await go(client+"master-profile-settings/profile.html");
await evaluate('document.getElementById("fullName").value="عميل الاختبار";document.getElementById("email").value="client@test.example";document.getElementById("phone").value="+962791234567";document.getElementById("city").value="irbid";document.getElementById("personalForm").requestSubmit()');
assert(await evaluate('WakeelData.profile("client").phone==="0791234567"&&WakeelData.profile("client").city==="irbid"'),"Client profile uses registration schema");
await go(agent+"master-agent-profile-settings/profile.html");
await evaluate('document.getElementById("fullName").value="وكيل الاختبار";document.getElementById("email").value="agent@test.example";document.getElementById("phone").value="0787654321";document.getElementById("profileForm").requestSubmit()');
assert(await evaluate('WakeelData.profile("agent").fullName==="وكيل الاختبار"'),"Agent profile uses registration schema");
await go(client+"master-creat-request/creat-request.html");
await evaluate('document.getElementById("ministrySearch").focus();document.getElementById("ministrySearch").value="الداخلية";document.getElementById("ministrySearch").dispatchEvent(new Event("input",{bubbles:true}))');
assert(await evaluate('document.querySelectorAll("#ministryOptions [role=option]").length===1'),"Search inside ministry dropdown");
await evaluate('document.querySelector("#ministryOptions [role=option]").click()');await select("governorate","irbid");
assert(await evaluate('[...document.getElementById("department").options].some(o=>o.value==="dvld")&&![...document.getElementById("department").options].some(o=>o.value==="cspd-amman-0")'),"Directorates filtered by ministry and province");
await select("department","dvld");await select("transactionType","dvld-1");
await select("governorate","amman");assert(await evaluate('document.getElementById("department").value===""&&document.getElementById("transactionType").value===""'),"Changing province clears dependent fields");
await select("governorate","irbid");await select("department","dvld");await select("transactionType","other");
assert(await evaluate('!document.getElementById("exactTitleField").hidden&&document.getElementById("exactTitle").required'),"Other reveals exact title");
await select("transactionType","dvld-1");assert(await evaluate('document.getElementById("exactTitleField").hidden&&!document.getElementById("exactTitle").required'),"Choosing known service hides exact title");
await select("budget","35");await select("targetDays","7");await evaluate('document.getElementById("description").value="أحتاج إلى متابعة إجراءات تجديد رخصة المركبة واستكمال الوثائق المطلوبة.";document.getElementById("createRequestForm").requestSubmit()');
assert(await evaluate('document.getElementById("wfDialog").open&&document.getElementById("wfPublish")!==null'),"Request review appears");
const before=await evaluate('WakeelData.state.requests.length');await evaluate('document.getElementById("wfPublish").click()');await sleep(750);
assert(await evaluate('location.pathname.endsWith("/posted-requests.html")&&WakeelData.state.requests.length==='+String(before+1)),"Publish routes to posted requests");
const requestId=await evaluate('WakeelData.state.requests.find(r=>!r.legacy&&r.owner==="client-1").id');
await screenshot("posted-desktop");assert(await evaluate('(()=>{const a=document.querySelector(".nav-user");return getComputedStyle(a).borderRadius==="50%"&&Math.abs(a.getBoundingClientRect().width-a.getBoundingClientRect().height)<1;})()'),"Shared profile is circular");assert(await evaluate('[...document.links].some(a=>a.getAttribute("href")==="tel:+962777459814")&&[...document.links].some(a=>a.getAttribute("href")==="mailto:wakeeljo@gmail.com")&&document.querySelector(".footer-location").textContent.includes("الأردن")&&document.querySelectorAll("[data-wakeel-social]").length===3'),"Footer contains Jordan, contacts and configurable social links");
await go(agent+"master-agent-requests/requests.html");assert(await evaluate('document.getElementById("requestCards").textContent.includes("تجديد رخصة مركبة")'),"Posted Client request appears for Agent");
await go(agent+"master-agent-request-details/request-details.html?id="+encodeURIComponent(requestId));
await evaluate('document.getElementById("editOffer").click();document.getElementById("offerPrice").value="28";document.getElementById("offerDays").value="3";document.getElementById("offerNotes").value="متابعة المعاملة وإبلاغ العميل بالتحديثات اللازمة.";document.getElementById("offerForm").requestSubmit()');
assert(await evaluate('WakeelData.offersFor('+JSON.stringify(requestId)+').length===1'),"Agent submits shared offer");
await go(client+"master-request-details/request-details.html?id="+encodeURIComponent(requestId));
assert(await evaluate('document.getElementById("offersList").textContent.includes("وكيل الاختبار")'),"Client sees live Agent identity and offer");
await evaluate('document.querySelector("[data-offer]").click();document.getElementById("wfAcceptOffer").click()');
assert(await evaluate('WakeelData.request('+JSON.stringify(requestId)+').status==="awaiting-payment"'),"Accepted offer awaits payment");
assert(await evaluate('!document.getElementById("contactActions")&&!!document.getElementById("wakeelChatButton")'),"Contact card replaced by navbar chat");
assert(await evaluate('document.getElementById("chatForm")===null'),"Client internal chat removed");
await go(agent+"master-agent-request-details/request-details.html?id="+encodeURIComponent(requestId));
assert(await evaluate('document.getElementById("progressForm")===null&&!document.querySelector(".chat-contact-header")'),"Agent waits for payment before conversation");
assert(await evaluate('document.getElementById("chatForm")===null'),"Agent internal chat removed");
await go(client+"master-payments/payments.html?request="+encodeURIComponent(requestId));
assert(await evaluate('document.getElementById("wfPayForm")!==null'),"Payment checkout linked to request");assert(await evaluate('getComputedStyle(document.querySelector(".pay-ef-logo b")).color==="rgb(88, 182, 107)"&&getComputedStyle(document.querySelector(".pay-ef-logo>span>span")).color==="rgb(88, 182, 107)"'),"e and .com use green brand treatment");assert(await evaluate('!document.getElementById("wfDialog").textContent.includes("تجريب")&&getComputedStyle(document.querySelector(".pay-logo text")).fill==="rgb(20, 52, 203)"'),"Payment uses brand colors and clean UI labels");await screenshot("checkout-desktop");
await evaluate('document.getElementById("wfPayAddCard").click();document.getElementById("wfCardNumber").value="4000000000000002";document.getElementById("wfMethodForm").requestSubmit()');
await evaluate('document.getElementById("wfCvc").value="123";document.getElementById("wfPayForm").requestSubmit();document.getElementById("wfPayForm").requestSubmit()');await sleep(600);
assert(await evaluate('WakeelData.request('+JSON.stringify(requestId)+').status==="awaiting-payment"&&document.getElementById("wfPayStatus").textContent.includes("تعذر")'),"Card decline keeps request awaiting payment");
await select("wfPayType","bill");await evaluate('document.getElementById("wfBillReference").value="WRONG-BILL";document.getElementById("wfPayForm").requestSubmit();document.getElementById("wfPayForm").requestSubmit()');
assert(await evaluate('document.getElementById("wfPayStatus").textContent.includes("لا يطابق")'),"Wrong invoice reference rejected");
await evaluate('document.getElementById("wfBillReference").value=WakeelData.paymentForRequest('+JSON.stringify(requestId)+').billReference;document.getElementById("wfPayForm").requestSubmit();document.getElementById("wfPayForm").requestSubmit();document.getElementById("wfPayCancel").click();WakeelFlow.open("حوار جديد","<p>يبقى الحوار الحالي مفتوحًا</p>")');await sleep(600);
assert(await evaluate('WakeelData.paymentForRequest('+JSON.stringify(requestId)+').status==="cancelled"&&document.getElementById("wfDialogTitle").textContent==="حوار جديد"'),"Cancellation preserves request and does not replace a newer dialog");
await evaluate('WakeelFlow.close();WakeelData.beginPayment('+JSON.stringify(requestId)+',"bill")');
await go(client+"master-payments/payments.html?request="+encodeURIComponent(requestId));
assert(await evaluate('document.getElementById("wfRecoverPayment")!==null'),"Interrupted payment exposes recovery");
await evaluate('document.getElementById("wfRecoverPayment").click()');
assert(await evaluate('WakeelData.paymentForRequest('+JSON.stringify(requestId)+').status==="cancelled"&&document.getElementById("wfPayForm")!==null'),"Interrupted mock payment can be cancelled and retried");
await evaluate('document.getElementById("wfBillReference").value=WakeelData.paymentForRequest('+JSON.stringify(requestId)+').billReference;document.getElementById("wfPayForm").requestSubmit();document.getElementById("wfPayForm").requestSubmit()');await sleep(600);
assert(await evaluate('WakeelData.request('+JSON.stringify(requestId)+').status==="active"&&WakeelData.paymentForRequest('+JSON.stringify(requestId)+').status==="paid"'),"Invoice simulation starts execution");
assert(await evaluate('WakeelData.paymentForRequest('+JSON.stringify(requestId)+').methodType==="bill"&&!JSON.stringify(WakeelData.state).includes("\\"cvv\\"")'),"Payment methods separated and CVV not stored");
await go(client+"master-my-requests/my-requests.html");assert(await evaluate('(()=>{const r=WakeelData.request('+JSON.stringify(requestId)+');return r?.status==="active"&&[...document.querySelectorAll("#requestsBody tr")].some(row=>row.querySelector(".request-title small")?.textContent.includes(WakeelData.requestNumber(r))&&row.querySelector("a.details-link")?.getAttribute("href")?.includes(encodeURIComponent(r.id)));})()'),"Paid request moves into My Requests");
await go(client+"master-posted-requests/posted-requests.html");
// Match the internal ID in the details URL, not in user-visible text (which shows requestNumber).
const paidPostedCheck=await evaluate(`(()=>{const id=${JSON.stringify(requestId)},request=WakeelData.request(id),rows=[...document.querySelectorAll('#postedList article')];const matching=rows.filter(row=>[...row.querySelectorAll('a[href]')].some(a=>new URL(a.getAttribute('href'),location.href).searchParams.get('id')===id));return {ok:request?.status==='active'&&matching.length===0,expected:{status:'active',matchingCards:0},actual:{status:request?.status??null,matchingCards:matching.length,displayNumber:request?WakeelData.requestNumber(request):null,detailsLinks:rows.flatMap(row=>[...row.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')))}};})()`);
if(!paidPostedCheck.ok)console.error('Paid request leaves posted list diagnostics: '+JSON.stringify({page:client+'master-posted-requests/posted-requests.html',requestId,expected:paidPostedCheck.expected,actual:paidPostedCheck.actual},null,2));
assert(paidPostedCheck.ok,"Paid request leaves posted list");
await go(agent+"master-agent-request-details/request-details.html?id="+encodeURIComponent(requestId));

await evaluate('document.getElementById("stage").value="2";document.getElementById("progressNote").value="تمت مراجعة المستندات ونحتاج إلى تأكيد موعد تسليمها.";document.getElementById("progressForm").requestSubmit()');
const noteId=await evaluate('WakeelData.request('+JSON.stringify(requestId)+').updates.at(-1).id');
await go(client+"master-request-details/request-details.html?id="+encodeURIComponent(requestId));
assert(await evaluate('document.querySelector("[data-stage-note]").closest(".track-step").textContent.includes("متابعة الإجراءات")&&!!document.querySelector("[data-stage-note] .stage-alert")'),"Execution notes appear next to active timeline stage");
await screenshot("vertical-timeline-unread");
await evaluate('document.querySelector("[data-stage-note]").click()');
assert(await evaluate('document.getElementById("wfConversation").textContent.includes("تأكيد موعد تسليمها")'),"Client opens actual Agent execution note");
await sleep(350);assert(await evaluate('!document.querySelector("[data-stage-note] .stage-alert")'),"Reading the visible note clears its timeline alert");
await evaluate('document.getElementById("wfMessageText").value="يمكنني تسليم المستندات صباح الغد، هل يناسبك؟";document.getElementById("wfMessageForm").requestSubmit()');
assert(await evaluate('WakeelData.request('+JSON.stringify(requestId)+').messages.at(-1).replyTo==='+JSON.stringify(noteId)),"Instant Client reply is linked to execution note");
await screenshot("client-note-chat-desktop");assert(await evaluate('document.querySelector(".request-message-list").querySelector("p").textContent.includes("تأكيد موعد")'),"Opened note is visible in conversation");
await go(agent+"master-agent-request-details/request-details.html?id="+encodeURIComponent(requestId));await evaluate('document.getElementById("wakeelChatButton").click()');
assert(await evaluate('document.getElementById("wfConversation").textContent.includes("صباح الغد")'),"Agent sees Client reply");
await evaluate('document.getElementById("wfMessageText").value="نعم، يناسبني الموعد وسأتابع الإجراءات.";document.getElementById("wfMessageForm").requestSubmit()');
await go(client+"master-request-details/request-details.html?id="+encodeURIComponent(requestId)+"#messages");
assert(await evaluate('document.getElementById("wfConversation").textContent.includes("يناسبني الموعد")'),"Client sees Agent message while WhatsApp and call remain");
await go(agent+"master-agent-request-details/request-details.html?id="+encodeURIComponent(requestId));

await evaluate('document.getElementById("stage").value="3";document.getElementById("progressNote").value="تمت متابعة المعاملة واستكمال إجراءات الإنجاز.";document.getElementById("progressForm").requestSubmit();document.getElementById("confirmAction").click()');
assert(await evaluate('WakeelData.request('+JSON.stringify(requestId)+').status==="completed"&&WakeelData.paymentForRequest('+JSON.stringify(requestId)+').entitlement==="pending"'),"Agent completion updates Client request and entitlement");
await go(client+"master-profile-settings/profile.html");await evaluate('document.getElementById("wfAddMethod").click();document.getElementById("wfCardNumber").value="4242424242424242";document.getElementById("wfMethodForm").requestSubmit()');
assert(await evaluate('WakeelData.state.methods.length===2'),"Add payment method from settings");
await evaluate('document.querySelector("[data-default]").click()');assert(await evaluate('WakeelData.state.methods.filter(m=>m.isDefault).length===1'),"Exactly one default payment method");
await screenshot("profile-desktop");
await go(client+"master-creat-request/creat-request.html");await select("ministry","education");await select("governorate","amman");await select("department","education-central");await select("transactionType","other");
await evaluate('document.getElementById("exactTitle").value="معاملة أخرى محددة";document.getElementById("description").value="وصف واضح للمعاملة الخاصة المطلوب متابعتها مع الوزارة.";document.getElementById("createRequestForm").requestSubmit();document.getElementById("wfPublish").click()');await sleep(750);
const second=await evaluate('WakeelData.state.requests.find(r=>r.title==="معاملة أخرى محددة").id');await go(agent+"master-agent-request-details/request-details.html?id="+encodeURIComponent(second));
await evaluate('document.getElementById("editOffer").click();document.getElementById("offerPrice").value="22";document.getElementById("offerDays").value="2";document.getElementById("offerNotes").value="متابعة نوع المعاملة وتقديم تحديثات واضحة.";document.getElementById("offerForm").requestSubmit()');
await go(client+"master-request-details/request-details.html?id="+encodeURIComponent(second));await evaluate('document.querySelector("[data-offer]").click();document.getElementById("wfAcceptOffer").click()');
await go(client+"master-payments/payments.html?request="+encodeURIComponent(second));await evaluate('document.getElementById("wfCvc").value="123";document.getElementById("wfPayForm").requestSubmit();document.getElementById("wfPayForm").requestSubmit()');await sleep(600);
assert(await evaluate('WakeelData.paymentForRequest('+JSON.stringify(second)+').status==="paid"&&WakeelData.paymentForRequest('+JSON.stringify(second)+').methodType==="card"'),"Successful card payment");
const receipt=await evaluate('WakeelData.paymentForRequest('+JSON.stringify(second)+').receipt');
await go(client+"master-profile-settings/profile.html");const defaultId=await evaluate('WakeelData.state.methods.find(m=>m.isDefault).id');await evaluate('document.querySelector("[data-edit=\\"'+defaultId+'\\"]").click();document.getElementById("wfHolder").value="اسم بطاقة محدّث";document.getElementById("wfMethodForm").requestSubmit()');
assert(await evaluate('WakeelData.paymentForRequest('+JSON.stringify(second)+').receipt==='+JSON.stringify(receipt)+'&&WakeelData.paymentForRequest('+JSON.stringify(second)+').methodSnapshot.holder!=="اسم بطاقة محدّث"'),"Updating card preserves prior payment snapshot");
await evaluate('document.querySelector("[data-remove=\\"'+defaultId+'\\"]").click();document.getElementById("wfConfirmRemove").click()');
assert(await evaluate('WakeelData.state.methods.length===1&&WakeelData.paymentForRequest('+JSON.stringify(second)+').status==="paid"'),"Deleting card preserves payment history");
await go("master-register/register.html",false);
await evaluate('document.getElementById("fullName").value="اسم التسجيل";document.getElementById("email").value="register@test.example";document.getElementById("phone").value="0791112223";document.getElementById("password").value="testpassword123";document.getElementById("confirmPassword").value="mismatchpass";document.querySelector("input[name=terms]").checked=true;document.getElementById("registerForm").requestSubmit()');
assert(await evaluate('WakeelData.profile("client").fullName!=="اسم التسجيل"'),"Mismatched registration passwords rejected");
await evaluate('document.getElementById("confirmPassword").value="testpassword123";document.getElementById("confirmPassword").dispatchEvent(new Event("input"));document.getElementById("registerForm").requestSubmit()');
console.log("REGISTER DEBUG:", await evaluate(`JSON.stringify({
  profile: WakeelData.profile("client"),
  message: document.getElementById("registrationMessage").textContent,
  formValid: document.getElementById("registerForm").checkValidity(),
  passwordStored: (localStorage.getItem(WakeelData.KEY) || "").includes("testpassword123")
})`));assert(await evaluate('WakeelData.profile("client").fullName==="اسم التسجيل"&&!localStorage.getItem(WakeelData.KEY).includes("testpassword123")'),"Registration stores canonical profile without password");

await go(client+"master-Reviews/reviews.html");
assert(await evaluate('document.querySelector("#pendingList [data-review]").dataset.review==='+JSON.stringify(requestId)),"Latest completed transaction appears first");
await evaluate('document.querySelector("[data-review="+CSS.escape('+JSON.stringify(requestId)+')+"]").click();document.querySelector("#wfStars button").dispatchEvent(new KeyboardEvent("keydown",{key:"End",bubbles:true}));document.getElementById("wfReviewTitle").value="خدمة ممتازة";document.getElementById("wfReviewComment").value="تواصل واضح وإنجاز مرتب للمعاملة واستكمال إجراءاتها.";document.getElementById("wfReviewForm").requestSubmit()');
assert(await evaluate('WakeelData.state.reviews.find(r=>r.request==='+JSON.stringify(requestId)+').rating===5'),"Accessible five-star review saved");
await go(agent+"master-agent-reviews/reviews.html");
assert(await evaluate('document.getElementById("reviewsList").textContent.includes("خدمة ممتازة")&&AgentData.state.reviews.some(r=>r.request==='+JSON.stringify(requestId)+')'),"Client rating appears for selected Agent");
const ratingBefore=await evaluate('WakeelData.agentRating("agent-1").count');
await go(client+"master-Reviews/reviews.html");await evaluate('document.querySelector("[data-review="+CSS.escape('+JSON.stringify(requestId)+')+"]").click();document.querySelectorAll("#wfStars button")[3].click();document.getElementById("wfReviewForm").requestSubmit()');
assert(await evaluate('WakeelData.agentRating("agent-1").count==='+String(ratingBefore)+'&&WakeelData.state.reviews.find(r=>r.request==='+JSON.stringify(requestId)+').rating===4'),"Editing rating recalculates without double-counting");
await go(client+"master-Support-Help/support.html");await evaluate('document.getElementById("newTicketTop").click()');await select("ticketCategory","requests");
assert(await evaluate('[...document.getElementById("ticketReason").options].some(o=>o.value==="delay")&&![...document.getElementById("ticketReason").options].some(o=>o.value==="failed")'),"Support reasons follow selected problem type");
await select("ticketReason","delay");await evaluate('document.getElementById("ticketRequestSearch").value='+JSON.stringify(requestId)+';document.getElementById("ticketRequestSearch").dispatchEvent(new Event("input",{bubbles:true}))');
assert(await evaluate('document.querySelectorAll("#ticketRequestOptions [role=option]").length===1'),"Support request searchable by transaction number");
await evaluate('document.querySelector("#ticketRequestOptions [role=option]").click()');
assert(await evaluate('document.getElementById("ticketAssignee").textContent.includes("وكيل الاختبار")'),"Ticket shows selected Agent");
await evaluate('document.getElementById("ticketDescription").value="أحتاج إلى متابعة توضيح حالة المعاملة وتفاصيل الإجراءات.";document.getElementById("ticketForm").requestSubmit()');
const ticketId=await evaluate('WakeelData.state.supportTickets[0].id');
await evaluate('document.getElementById("ticketReplyText").value="توضيح إضافي بشأن المشكلة والمعاملة.";document.getElementById("ticketReplyForm").requestSubmit()');
await evaluate('localStorage.removeItem("wakeel_admin_demo_v1")');
await go(admin+"master-admin-support/support.html",false);
assert(await evaluate('document.getElementById("ticketsTable").textContent.includes('+JSON.stringify(ticketId)+')'),"Client ticket reaches Admin");
await evaluate('document.querySelector("[data-ticket="+CSS.escape('+JSON.stringify(ticketId)+')+"]").click();document.getElementById("replyText").value="تم استلام المشكلة وجارٍ مراجعة تفاصيلها.";document.getElementById("replyForm").requestSubmit()');
assert(await evaluate('WakeelData.state.supportTickets.find(t=>t.id==='+JSON.stringify(ticketId)+').messages.at(-1).role==="admin"'),"Admin sends shared reply");
await go(client+"master-Support-Help/support.html?id="+encodeURIComponent(ticketId));
assert(await evaluate('document.getElementById("ticketChat").textContent.includes("تم استلام المشكلة")'),"Client sees Admin reply");
await go(admin+"master-admin-support/support.html?id="+encodeURIComponent(ticketId),false);
await evaluate('document.querySelector("[data-action=update]").click();document.getElementById("ticketState").value="resolved";document.getElementById("actionReason").value="تمت مراجعة المشكلة وتوضيح الإجراءات.";document.getElementById("reasonForm").requestSubmit()');
await go(client+"master-Support-Help/support.html?id="+encodeURIComponent(ticketId));
assert(await evaluate('document.getElementById("ticketLiveStatus").textContent==="محلولة"&&document.getElementById("ticketReplyForm").hidden'),"Resolved ticket status reaches Client and locks replies");

await go(agent+"master-agent-support/support.html");
await evaluate('document.getElementById("newTicket").click()');await select("ticketCategory","requests");await select("ticketReason","delay");await select("ticketRequest",second);
await evaluate('document.getElementById("ticketDescription").value="أحتاج إلى توضيح الإجراءات المطلوبة ومتابعة الشكوى المرتبطة بالمعاملة.";document.getElementById("ticketForm").requestSubmit()');
const agentTicket=await evaluate('WakeelData.state.supportTickets.find(t=>t.owner==="agent-1").id');
await evaluate('document.getElementById("agentTicketText").value="هذه ملاحظتي الإضافية من حساب الوكيل.";document.getElementById("agentTicketReply").requestSubmit()');
await go(admin+"master-admin-support/support.html?id="+encodeURIComponent(agentTicket),false);
assert(await evaluate('document.getElementById("adminTicketChat").textContent.includes("حساب الوكيل")'),"Manager receives Agent ticket and messages");
await evaluate('document.getElementById("replyText").value="استلمت الشكوى وسأراجع تفاصيل المعاملة.";document.getElementById("replyForm").requestSubmit()');
await go(agent+"master-agent-support/support.html?id="+encodeURIComponent(agentTicket));
assert(await evaluate('document.getElementById("agentTicketChat").textContent.includes("استلمت الشكوى")'),"Agent sees Manager reply in ticket chat");
await screenshot("agent-support-chat-desktop");
await go(admin+"master-admin-settings/settings.html",false);
assert(await evaluate('AdminData.state.admins.length===1&&AdminData.actor.name==="مدير المنصة"&&document.getElementById("sessionActor")===null&&document.getElementById("adminsTable")===null'),"Settings contain only Manager with no account switching");
assert(await evaluate('!document.querySelector("a[href*=master-admin-reviews]")&&!AdminData.can("reviews.view")'),"Admin review module and permissions removed");
await screenshot("manager-settings-desktop");
await go(admin+"master-admin-audit/audit.html",false);
assert(await evaluate('[...document.getElementById("entity").options].map(o=>o.value).join(",")==="all,user,agent,ticket,request,payment"&&AdminData.auditEntries.some(a=>a.action==="request.progress")'),"Audit lists real project events with focused record types");
await screenshot("audit-desktop");

for (const role of ["client", "agent", "admin"]) {
    await go("master-login/login.html", false);

    await evaluate(`
        const account = WakeelSession.accounts.find(a => a.role === ${JSON.stringify(role)});
        document.getElementById("email").value = account.email;
        document.getElementById("password").value = account.password;
        document.getElementById("loginForm").requestSubmit();
    `);

    await sleep(650);

    assert(
        await evaluate(
            'WakeelSession.current()?.role===' + JSON.stringify(role) +
            '&&location.pathname.endsWith(WakeelSession.accounts.find(a=>a.role===' +
            JSON.stringify(role) + ').path)'
        ),
        "Demo login routes: " + role
    );
}
await evaluate('document.querySelector("#shared-navbar .nav-logout").click()');await sleep(500);
assert(await evaluate('WakeelSession.current()===null'),"Logout clears demo session");
await go("master-login/login.html",false);await evaluate('document.getElementById("email").value="admin@wakeel.test";document.getElementById("password").value="wrong-pass";document.getElementById("loginForm").requestSubmit()');
assert(await evaluate('!document.getElementById("loginError").hidden&&location.pathname.endsWith("/master-login/login.html")'),"Wrong demo password does not navigate");
await screenshot("demo-login-desktop");
await go(client+"master-payments/payments.html?request="+encodeURIComponent(second));
await screenshot("payment-receipt-desktop");
await go(client+"master-profile-settings/profile.html");await evaluate('document.getElementById("wfAddMethod").click()');await screenshot("add-card-desktop");await evaluate('WakeelFlow.close()');
await go(client+"master-payments/payments.html");
await evaluate('(()=>{const q=document.getElementById("paySearch");q.value=WakeelData.requestNumber('+JSON.stringify(second)+');q.dispatchEvent(new Event("input",{bubbles:true}));})()');
assert(await evaluate('(()=>{const rows=[...document.querySelectorAll("#paymentsBody .pay-history-item")];return rows.length===1&&rows[0].querySelector("[data-checkout]")?.dataset.checkout==='+JSON.stringify(second)+'&&rows[0].textContent.includes(WakeelData.paymentForRequest('+JSON.stringify(second)+').receipt||WakeelData.paymentForRequest('+JSON.stringify(second)+').id);})()'),"Payment history search returns only the linked invoice");
await evaluate('document.querySelector("#paymentsBody .pay-history-item [data-checkout]").click()');
assert(await evaluate('(()=>{const r=WakeelData.request('+JSON.stringify(second)+'),p=WakeelData.paymentForRequest('+JSON.stringify(second)+');return document.getElementById("wfDialogTitle")?.textContent==="إيصال الدفع"&&document.querySelector("#wfDialog .pay-receipt")?.textContent.includes(r.title)&&document.querySelector("#wfDialog .wf-reference")?.textContent.includes(p.receipt||p.id);})()'),"Payment history opens receipt for the selected transaction");


async function readyPayment(title){return evaluate('(()=>{const r=WakeelData.create({ministryId:"education",city:"amman",departmentId:"education-central",serviceId:"other",exactTitle:'+JSON.stringify(title)+',description:"طلب متابعة إجراء مرتبط بالوزارة لاستكمال المستندات المطلوبة.",budget:35,targetDays:7}).value;const o=WakeelData.submitOffer(r.id,{price:24,days:3,notes:"متابعة كاملة للمعاملة والوثائق المطلوبة."}).value;WakeelData.acceptOffer(r.id,o.id);return r.id;})()');}
await go(client+"master-payments/payments.html");
const efRequest=await readyPayment("معاملة الدفع عبر إي فواتيركم");
await go(client+"master-payments/payments.html?request="+encodeURIComponent(efRequest));await select("wfPayType","efawateercom");
await evaluate('document.getElementById("wfBillReference").value=WakeelData.paymentForRequest('+JSON.stringify(efRequest)+').billReference;document.getElementById("wfPayForm").requestSubmit();document.getElementById("wfPayForm").requestSubmit()');await sleep(600);
assert(await evaluate('WakeelData.paymentForRequest('+JSON.stringify(efRequest)+').methodType==="efawateercom"&&WakeelData.request('+JSON.stringify(efRequest)+').status==="active"'),"eFAWATEERcom checkout records its own method");
const orangeRequest=await readyPayment("معاملة الدفع عبر Orange Money");
await go(client+"master-payments/payments.html?request="+encodeURIComponent(orangeRequest));await select("wfPayType","orange-money");
await evaluate('document.getElementById("payWalletPhone").value="07123";document.getElementById("wfPayForm").requestSubmit()');
assert(await evaluate('document.getElementById("wfPayStatus").textContent.includes("رقم محفظة")&&WakeelData.paymentForRequest('+JSON.stringify(orangeRequest)+').status==="pending"'),"Orange Money validates wallet before confirmation");
await evaluate('document.getElementById("payWalletPhone").value="+962791234567"');await screenshot("orange-checkout-desktop");
await evaluate('document.getElementById("wfPayForm").requestSubmit();document.getElementById("wfPayForm").requestSubmit()');await sleep(600);
assert(await evaluate('WakeelData.paymentForRequest('+JSON.stringify(orangeRequest)+').methodType==="orange-money"&&WakeelData.paymentForRequest('+JSON.stringify(orangeRequest)+').methodSnapshot.last4==="4567"'),"Orange Money has separate masked payment snapshot");
await go(client+"master-notifications/notifications.html");
assert(await evaluate('document.getElementById("notificationList").textContent.includes("تحديث حالة تذكرة الدعم")&&document.querySelector("a[href*=master-Support-Help]")!==null'),"Support notification opens linked ticket");

const rolePages=[client+"master-client-dash/client-dash.html",client+"master-creat-request/creat-request.html",client+"master-posted-requests/posted-requests.html",client+"master-my-requests/my-requests.html",client+"master-request-details/request-details.html?id="+encodeURIComponent(requestId),client+"master-payments/payments.html",client+"master-profile-settings/profile.html",client+"master-notifications/notifications.html",client+"master-Reviews/reviews.html",client+"master-Support-Help/support.html",agent+"master-agent-dash/dashboard.html",agent+"master-agent-requests/requests.html",agent+"master-agent-my-requests/my-requests.html",agent+"master-agent-request-details/request-details.html?id="+encodeURIComponent(second),agent+"master-agent-payments/payments.html",agent+"master-agent-profile-settings/profile.html",agent+"master-agent-notifications/notifications.html",agent+"master-agent-reviews/reviews.html",agent+"master-agent-support/support.html"];
const expectedClientDestinations=["master-client-dash/client-dash.html","master-my-requests/my-requests.html","master-creat-request/creat-request.html","master-payments/payments.html","master-profile-settings/profile.html","master-Support-Help/support.html"];
for(const page of rolePages){
  await go(page);
  assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),"Desktop fits: "+page);
  if(page.startsWith(client)){
    const check=await evaluate(`(()=>{
      const links=[...document.querySelectorAll('.sidebar .wk-nav-item[href]:not(.logout)')];
      const current=[...document.querySelectorAll('.sidebar [aria-current=page]')];
      const base='/Master-Client-Cycle/';
      const destination=a=>{try{const u=new URL(a.getAttribute('href'),location.href);return u.origin===location.origin?u.pathname:null;}catch{return null;}};
      const destinations=links.map(destination);
      const required=${JSON.stringify(['master-client-dash/client-dash.html','master-my-requests/my-requests.html','master-payments/payments.html','master-profile-settings/profile.html','master-Support-Help/support.html'])}.map(p=>base+p);
      const expectedPage=location.pathname.includes('/master-request-details/')?base+'master-my-requests/my-requests.html':location.pathname;
      const notifications=base+'master-notifications/notifications.html';
      // TODO(PHASE-C): On request-details, require exactly one active 'My Requests' link after the Client sidebar is unified.
      // Until then allow zero active links on details only; a wrong active link must still fail.
      const detailsPage=location.pathname.includes('/master-request-details/');
      const activeValid=current.length===1&&(location.pathname.includes('/master-creat-request/')?current[0].id==='wkCreateRequest':destination(current[0])===expectedPage);
      const uniqueHrefs=[...new Set(links.map(a=>a.href))];
      const invalidLinks=links.filter(a=>{const href=a.getAttribute('href');if(!href||!destination(a))return true;const u=new URL(href,location.href);return !(u.hash?u.pathname===location.pathname&&!!document.getElementById(decodeURIComponent(u.hash.slice(1))):u.pathname.startsWith(base)&&u.pathname.endsWith('.html'));}).map(a=>({text:a.textContent.trim(),href:a.getAttribute('href')}));
      const checks={
        createPicker:{pass:!!document.getElementById("wkCreateRequest"),expected:"one service picker",actual:!!document.getElementById("wkCreateRequest")},
        linkCount:{pass:links.length>=7,expected:'at least 7',actual:links.length},
        requiredDestinations:{pass:required.every(d=>destinations.includes(d)),expected:required,actual:destinations,missing:required.filter(d=>!destinations.includes(d))},
        notificationValid:{pass:destinations.includes(notifications),expected:notifications,actual:links.filter(a=>a.textContent.includes('إشعار')||a.dataset.nav==='notifications').map(a=>({href:a.getAttribute('href'),destination:destination(a)}))},
        hrefsValid:{pass:invalidLinks.length===0,expected:'all href values resolve to valid Client HTML routes or existing in-page anchors',actual:invalidLinks},
        uniqueLinks:{pass:uniqueHrefs.length===links.length,expected:links.length,actual:uniqueHrefs.length,duplicates:links.map(a=>a.href).filter((h,i,all)=>all.indexOf(h)!==i)},
        correctActive:{pass:activeValid,expected:detailsPage?{count:'0 or 1 (if present, it must be My Requests)',path:expectedPage}:{count:1,path:expectedPage},actual:{count:current.length,links:current.map(a=>({text:a.textContent.trim(),href:a.getAttribute('href'),destination:destination(a)}))}}
      };
      return {ok:Object.values(checks).every(x=>x.pass),checks,actualLinks:links.map(a=>({text:a.textContent.trim(),href:a.getAttribute('href'),destination:destination(a),dataNav:a.dataset.nav||null,ariaCurrent:a.getAttribute('aria-current')})),ariaCurrent:current.map(a=>({text:a.textContent.trim(),href:a.getAttribute('href')})),pathname:location.pathname};
    })()`);
    if(!check.ok){
      const failed=Object.entries(check.checks).filter(([,v])=>!v.pass).map(([name,v])=>({condition:name,expected:v.expected,actual:v.actual,...('missing' in v?{missing:v.missing}:{}),...('duplicates' in v?{duplicates:v.duplicates}:{})}));
      console.error('Stable Client navigation diagnostics: '+JSON.stringify({page,pathname:check.pathname,failed,links:check.actualLinks,ariaCurrent:check.ariaCurrent},null,2));
    }
    assert(check.ok,"Stable Client navigation: "+page+(check.ok?'':' | failed: '+JSON.stringify(Object.entries(check.checks).filter(([,v])=>!v.pass).map(([name,v])=>({condition:name,expected:v.expected,actual:v.actual})))));
  }
}
console.log("Client/Agent workflow and desktop regression verified.");
await send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
for(const page of rolePages){await go(page);assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),"Mobile fits: "+page);}
await go(client+"master-profile-settings/profile.html");await evaluate('document.getElementById("wfAddMethod").click()');await screenshot("add-card-mobile");assert(await evaluate('document.getElementById("wfDialog").scrollWidth<=document.getElementById("wfDialog").clientWidth+1'),"Add card fits mobile");await go(client+"master-payments/payments.html");const mobileRequest=await readyPayment("معاملة لمراجعة الدفع على الهاتف");await go(client+"master-payments/payments.html?request="+encodeURIComponent(mobileRequest));await screenshot("checkout-mobile");assert(await evaluate('document.getElementById("wfDialog").scrollWidth<=document.getElementById("wfDialog").clientWidth+1'),"Checkout fits mobile");await go(client+"master-Support-Help/support.html");await evaluate('document.getElementById("newTicketTop").click()');await screenshot("support-form-mobile");assert(await evaluate('document.getElementById("wfDialog").scrollWidth<=document.getElementById("wfDialog").clientWidth+1'),"Support form fits mobile");await go(client+"master-creat-request/creat-request.html");await screenshot("create-mobile");await go(client+"master-posted-requests/posted-requests.html");await screenshot("posted-mobile");
await evaluate('localStorage.removeItem("wakeel_admin_demo_v1")');
await go(admin+"master-admin-request-details/request-details.html?id=REQ-3002",false);
assert(await evaluate('!document.querySelector("[data-action=conversation]")&&!AdminData.can("conversations.view")'),"Admin conversation access removed");
await go(admin+"master-admin-settings/settings.html",false);
assert(await evaluate('!Object.hasOwn(AdminData.permissions,"conversations.view")'),"Conversation permission removed");

await go(admin+"master-admin-settings/settings.html",false);assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),"Manager settings fit mobile");await screenshot("manager-settings-mobile");
await go(client+"master-request-details/request-details.html?id="+encodeURIComponent(requestId));await evaluate('document.querySelector("[data-stage-note]").click()');assert(await evaluate('document.getElementById("wfDialog").scrollWidth<=document.getElementById("wfDialog").clientWidth+1'),"Execution note chat fits mobile");await screenshot("client-note-chat-mobile");
await go(agent+"master-agent-support/support.html?id="+encodeURIComponent(agentTicket));await screenshot("agent-support-chat-mobile");
await go("master-login/login.html",false);assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),"Demo login fits mobile");await screenshot("demo-login-mobile");
await go(client+"master-client-dash/client-dash.html");await evaluate('document.querySelector("#shared-footer").scrollIntoView({behavior:"instant",block:"start"})');await sleep(500);assert(await evaluate('document.querySelector(".footer-contact").getBoundingClientRect().height>0&&[...document.querySelectorAll(".footer-social")].every(a=>a.getBoundingClientRect().width>0)'),"Footer contact column and social icons stay visible on mobile");await evaluate('document.querySelector(".footer-contact").scrollIntoView({behavior:"instant",block:"center"})');await sleep(100);await screenshot("footer-mobile");

/* Shared administration, fixed service fee, cascading filters and compact history. */
await send("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
await go(agent+"master-agent-requests/requests.html");
// The Agent available-requests page intentionally has no department filter.
// Test the two enhanced comboboxes, text search, reset, and actual rendered results.
async function agentFilterSnapshot(){return evaluate(`(()=>{
  const ids=['ministry','governorate'];
  const controls=Object.fromEntries(ids.map(id=>{
    const select=document.getElementById(id),input=document.getElementById(id+'Search');
    return [id,{selectExists:!!select,comboboxExists:!!input,role:input?.getAttribute('role')??null,value:select?.value??null,searchValue:input?.value??null,options:select?[...select.options].map(o=>o.value):[]}];
  }));
  const query=document.getElementById('search');
  const reset=document.getElementById('resetFilters');
  const service=controls.ministry.value,city=controls.governorate.value,text=query?.value??'';
  const all=AgentData.state.requests.filter(r=>r.status==='open'&&r.visibility!=='hidden'&&(!AgentData.offer(r.id)||!['rejected','blocked'].includes(AgentData.offer(r.id).status)));
  // Deliberately compute expected records independently of WakeelData.matchesRequest().
  const norm=WakeelCatalogue.searchText;
  const expected=all.filter(r=>(!service||WakeelData.serviceType(r)===service)&&(!city||WakeelAccount.cityId(r.city)===WakeelAccount.cityId(city))&&norm(r.title+' '+WakeelData.requestNumber(r)).includes(norm(text))).map(r=>String(r.id)).sort();
  const cards=[...document.querySelectorAll('#requestCards .request-card')];
  const actual=cards.map(card=>{const a=card.querySelector('a[href*="request-details"]');try{return new URL(a.href,location.href).searchParams.get('id');}catch{return null;}}).sort();
  const label=document.getElementById('resultCount')?.textContent.trim()??null;
  return {controls,search:{exists:!!query,type:query?.type??null,value:text},reset:{exists:!!reset,type:reset?.type??null},filter:{service,city,text},available:all.map(r=>({id:r.id,type:WakeelData.serviceType(r),city:r.city,number:WakeelData.requestNumber(r)})),expected,actual,countLabel:label,cardCount:cards.length,emptyVisible:cards.length===0&&!!document.querySelector('#requestCards .empty-state')};
})()`);}
function assertAgentFilter(stage,s,more={}){
  const checks={
    ids:{pass:JSON.stringify(s.actual)===JSON.stringify(s.expected),expected:s.expected,actual:s.actual},
    count:{pass:s.cardCount===s.expected.length,expected:s.expected.length,actual:s.cardCount},
    label:{pass:s.countLabel===s.expected.length+' طلبات',expected:s.expected.length+' طلبات',actual:s.countLabel},
    empty:{pass:s.expected.length!==0||s.emptyVisible,expected:s.expected.length===0?'empty state visible':'not required',actual:s.emptyVisible}
  };
  for(const [key,condition] of Object.entries(more))checks[key]=condition;
  const failed=Object.entries(checks).filter(([,v])=>!v.pass).map(([condition,v])=>({condition,expected:v.expected,actual:v.actual}));
  if(failed.length)console.error('Agent filters diagnostics: '+JSON.stringify({stage,failed,filter:s.filter,controls:s.controls,search:s.search,reset:s.reset,available:s.available,rendered:s.actual},null,2));
  assert(failed.length===0,'Agent filters: '+stage+(failed.length?' | '+JSON.stringify(failed):''));
}
const agentInitial=await agentFilterSnapshot();
assertAgentFilter('initial available requests',agentInitial,{
  ministryCombobox:{pass:agentInitial.controls.ministry.comboboxExists&&agentInitial.controls.ministry.role==='combobox',expected:'combobox',actual:agentInitial.controls.ministry.role},
  governorateCombobox:{pass:agentInitial.controls.governorate.comboboxExists&&agentInitial.controls.governorate.role==='combobox',expected:'combobox',actual:agentInitial.controls.governorate.role},
  textSearch:{pass:agentInitial.search.exists&&agentInitial.search.type==='search',expected:'input[type=search]',actual:agentInitial.search},
  resetButton:{pass:agentInitial.reset.exists&&agentInitial.reset.type==='button',expected:'button[type=button]',actual:agentInitial.reset},
  initialFilters:{pass:agentInitial.filter.service===''&&agentInitial.filter.city===''&&agentInitial.filter.text==='',expected:{service:'',city:'',text:''},actual:agentInitial.filter},
  baselineAvailable:{pass:agentInitial.expected.length>0,expected:'at least one available request for meaningful filtering',actual:agentInitial.expected.length}
});
// Choose an existing visible request, so service, city and text filters all have a valid target.
const agentTarget=await evaluate(`(()=>{
  const link=document.querySelector('#requestCards .request-card a[href*="request-details"]');
  if(!link)return null;
  const id=new URL(link.href,location.href).searchParams.get('id');
  const r=AgentData.state.requests.find(x=>String(x.id)===id);
  return r?{id:String(r.id),service:WakeelData.serviceType(r),city:WakeelAccount.cityId(r.city),number:WakeelData.requestNumber(r)}:null;
})()`);
assert(!!agentTarget&&agentTarget.service&&agentTarget.city&&agentTarget.number,'Agent filter target has service, city and searchable request number');
await select('ministry',agentTarget.service);
const agentByService=await agentFilterSnapshot();
assertAgentFilter('filter by service',agentByService,{
  selectedService:{pass:agentByService.filter.service===agentTarget.service,expected:agentTarget.service,actual:agentByService.filter.service},
  targetVisible:{pass:agentByService.actual.includes(agentTarget.id),expected:agentTarget.id,actual:agentByService.actual}
});
await select('governorate',agentTarget.city);
const agentByServiceCity=await agentFilterSnapshot();
assertAgentFilter('filter by service and governorate',agentByServiceCity,{
  selectedCity:{pass:agentByServiceCity.filter.city===agentTarget.city,expected:agentTarget.city,actual:agentByServiceCity.filter.city},
  targetVisible:{pass:agentByServiceCity.actual.includes(agentTarget.id),expected:agentTarget.id,actual:agentByServiceCity.actual}
});
await evaluate('document.getElementById("search").value='+JSON.stringify(agentTarget.number)+';document.getElementById("search").dispatchEvent(new Event("input",{bubbles:true}))');
const agentByText=await agentFilterSnapshot();
assertAgentFilter('search by displayed request number with both filters',agentByText,{
  textValue:{pass:agentByText.search.value===agentTarget.number,expected:agentTarget.number,actual:agentByText.search.value},
  targetVisible:{pass:agentByText.actual.includes(agentTarget.id),expected:agentTarget.id,actual:agentByText.actual}
});
await evaluate('document.getElementById("resetFilters").click()');
const agentReset=await agentFilterSnapshot();
assertAgentFilter('reset restores all available requests',agentReset,{
  cleared:{pass:agentReset.filter.service===''&&agentReset.filter.city===''&&agentReset.filter.text===''&&agentReset.controls.ministry.searchValue===''&&agentReset.controls.governorate.searchValue==='',expected:{service:'',city:'',text:'',ministrySearch:'',governorateSearch:''},actual:{...agentReset.filter,ministrySearch:agentReset.controls.ministry.searchValue,governorateSearch:agentReset.controls.governorate.searchValue}},
  fullList:{pass:JSON.stringify(agentReset.actual)===JSON.stringify(agentInitial.actual),expected:agentInitial.actual,actual:agentReset.actual}
});
await go(client+"master-payments/payments.html");
const feeRequest=await readyPayment("اختبار الرسوم الثابتة");
await go(client+"master-payments/payments.html?request="+encodeURIComponent(feeRequest));
assert(await evaluate('document.querySelector(".pay-summary").textContent.includes("رسوم خدمة وكيل")&&document.querySelector(".pay-summary-total strong").textContent===WakeelFlow.money(25)&&WakeelData.paymentForRequest('+JSON.stringify(feeRequest)+').agentAmount===24'),"Checkout total includes exactly one dinar service fee");
await screenshot("checkout-service-fee-desktop");
await evaluate('WakeelFlow.close()');
const hiddenRequest=await evaluate('WakeelData.create({ministryId:"interior",city:"irbid",departmentId:"dvld",serviceId:"other",exactTitle:"معاملة فحص حظر الإدارة",description:"معاملة خاصة للتحقق من انعكاس الحظر بين الأدوار.",budget:35,targetDays:7}).value.id');
await go(admin+"master-admin-request-details/request-details.html?id="+encodeURIComponent(hiddenRequest),false);
await evaluate('document.querySelector("[data-action=visibility]").click();document.getElementById("actionReason").value="حظر الطلب للمراجعة من مدير المنصة.";document.getElementById("reasonForm").requestSubmit()');
assert(await evaluate('WakeelData.request('+JSON.stringify(hiddenRequest)+').visibility==="hidden"'),"Admin hide updates canonical request");
await go(client+"master-posted-requests/posted-requests.html");
// Compare the rendered request using the internal ID carried by its details URL.
// The displayed text is intentionally a human-readable requestNumber, not the internal ID.
async function inspectClientRequestStatus(id,kind){
  return evaluate(`(()=>{
    const id=${JSON.stringify(id)},kind=${JSON.stringify(kind)},request=WakeelData.request(id);
    const selector=kind==='posted'?'#postedList article':'#requestsBody tr';
    const rows=[...document.querySelectorAll(selector)];
    const detailLinks=row=>[...row.querySelectorAll('a[href]')].filter(a=>new URL(a.getAttribute('href'),location.href).searchParams.get('id')===id);
    const matching=rows.filter(row=>detailLinks(row).length>0);
    const row=matching.length===1?matching[0]:null;
    const badge=row?.querySelector('.wf-pill')??null;
    const displayNumber=request?WakeelData.requestNumber(request):null;
    const displayedText=kind==='posted'?row?.textContent:row?.querySelector('.request-title small')?.textContent;
    return {
      page:location.pathname,requestId:id,kind,selector,
      request:{exists:!!request,status:request?.status??null,visibility:request?.visibility??null,displayNumber},
      matchingCount:matching.length,numberVisible:!!row&&!!displayedText&&!!displayNumber&&displayedText.includes(displayNumber),
      badge:{exists:!!badge,text:badge?.textContent.trim()??null,classes:badge?[...badge.classList]:[]},
      detailsHref:row?detailLinks(row)[0]?.getAttribute('href')??null:null,
      candidates:rows.map(item=>({hrefs:[...item.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')),text:item.textContent.trim().slice(0,160)}))
    };
  })()`);
}
async function assertClientRequestStatus(id,kind,expectedStatus,expectedVisibility,expectedBadgeClass,expectedBadgeText,label){
  const actual=await inspectClientRequestStatus(id,kind);
  const expected={matchingCount:1,numberVisible:true,status:expectedStatus,visibility:expectedVisibility,badgeClass:expectedBadgeClass,badgeText:expectedBadgeText};
  const conditions={
    oneMatchingRecord:{expected:1,actual:actual.matchingCount,pass:actual.matchingCount===1},
    requestExists:{expected:true,actual:actual.request.exists,pass:actual.request.exists===true},
    displayedRequestNumber:{expected:true,actual:actual.numberVisible,pass:actual.numberVisible===true},
    status:{expected:expectedStatus,actual:actual.request.status,pass:actual.request.status===expectedStatus},
    badgeClass:{expected:expectedBadgeClass,actual:actual.badge.classes,pass:actual.badge.classes.includes(expectedBadgeClass)},
    badgeText:{expected:expectedBadgeText,actual:actual.badge.text,pass:actual.badge.text===expectedBadgeText}
  };
  if(expectedVisibility!==null)conditions.visibility={expected:expectedVisibility,actual:actual.request.visibility,pass:actual.request.visibility===expectedVisibility};
  const failed=Object.entries(conditions).filter(([,v])=>!v.pass).map(([name,v])=>({condition:name,expected:v.expected,actual:v.actual}));
  if(failed.length)console.error('Client request state diagnostics: '+JSON.stringify({label,page:actual.page,requestId:id,kind,failed,expected,actual},null,2));
  assert(failed.length===0,label);
}
await assertClientRequestStatus(hiddenRequest,"posted","published","hidden","blocked","محظورة","Client sees concise blocked status on posted request");
await go(agent+"master-agent-requests/requests.html");
await evaluate('document.getElementById("search").value='+JSON.stringify(hiddenRequest)+';document.getElementById("search").dispatchEvent(new Event("input",{bubbles:true}))');
assert(await evaluate('document.querySelectorAll("#requestCards .request-card").length===0'),"Hidden request disappears from Agent available list");
await go(agent+"master-agent-request-details/request-details.html?id="+encodeURIComponent(hiddenRequest));
assert(await evaluate('!document.getElementById("editOffer")&&document.querySelector("#detailContent .wf-pill.blocked")?.textContent==="محظورة"&&!document.querySelector(".wf-admin-notice")'),"Direct stale request page blocks new offers");
await go(admin+"master-admin-request-details/request-details.html?id="+encodeURIComponent(hiddenRequest),false);
await evaluate('document.querySelector("[data-action=visibility]").click();document.getElementById("actionReason").value="تمت مراجعة الطلب وإعادة إظهاره.";document.getElementById("reasonForm").requestSubmit()');
await changeAdminStatus(hiddenRequest,"suspended");
await go(client+"master-posted-requests/posted-requests.html");
await assertClientRequestStatus(hiddenRequest,"posted","suspended",null,"suspended","موقوفة","Suspended unassigned request remains visible in Client posted list");
await changeAdminStatus(hiddenRequest,"resume");
await go(client+"master-payments/payments.html");
const historyIds=[];
async function addHistoryPayment(index){const rid=await readyPayment("سجل مالي للاختبار "+index);await evaluate('(()=>{const t=WakeelData.beginPayment('+JSON.stringify(rid)+',"bill").value;const result=WakeelData.finishPayment(t.payment.id,t.attempt.id,"success");if(!result.ok)throw Error(result.error);})()');historyIds.push(rid);}
for(let i=1;i<=4;i++)await addHistoryPayment(i);
await evaluate('document.getElementById("paySearch").value="سجل مالي للاختبار";document.getElementById("paySearch").dispatchEvent(new Event("input"))');
assert(await evaluate('document.querySelectorAll(".pay-history-item").length===4&&document.getElementById("showAllPayments").hidden'),"Four operations have no show-all link");
await addHistoryPayment(5);
assert(await evaluate('document.querySelectorAll(".pay-history-item").length===5&&document.getElementById("showAllPayments").hidden'),"Exactly five operations have no redundant show-all link");
await addHistoryPayment(6);
// The current payment history renders all matches and caps the list to approximately
// five visible rows; extra entries are reached by scrolling, not a show-all button.
// capLists() applies the cap in requestAnimationFrame after the DOM mutation.
for(let attempt=0;attempt<40;attempt++){
  if(await evaluate('(()=>{const list=document.getElementById("paymentsBody");return list&&list.querySelectorAll(".pay-history-item").length===6&&list.scrollHeight>list.clientHeight&&getComputedStyle(list).overflowY==="auto";})()'))break;
  await sleep(50);
}
const historySnapshot=await evaluate(`(()=>{
  const list=document.getElementById('paymentsBody');
  const rows=list?[...list.querySelectorAll('.pay-history-item')]:[];
  const styles=list?getComputedStyle(list):null;
  const actual={
    renderedCount:rows.length,
    titles:rows.map(row=>row.querySelector('strong')?.textContent.trim()??null),
    firstTitle:rows[0]?.querySelector('strong')?.textContent.trim()??null,
    lastTitle:rows.at(-1)?.querySelector('strong')?.textContent.trim()??null,
    payResults:document.getElementById('payResults')?.textContent.trim()??null,
    maxHeight:list?.style.maxHeight??null,
    scrollHeight:list?.scrollHeight??null,
    clientHeight:list?.clientHeight??null,
    overflowY:styles?.overflowY??null,
    showAllHidden:document.getElementById('showAllPayments')?.hidden??null
  };
  const checks={
    sixRendered:{expected:6,actual:actual.renderedCount,pass:actual.renderedCount===6},
    newestFirst:{expected:'سجل مالي للاختبار 6',actual:actual.firstTitle,pass:actual.firstTitle==='سجل مالي للاختبار 6'},
    oldestLast:{expected:'سجل مالي للاختبار 1',actual:actual.lastTitle,pass:actual.lastTitle==='سجل مالي للاختبار 1'},
    cappedHeight:{expected:'positive inline maxHeight smaller than scrollHeight',actual:{maxHeight:actual.maxHeight,clientHeight:actual.clientHeight,scrollHeight:actual.scrollHeight},pass:!!list&&Number.parseFloat(list.style.maxHeight)>0&&list.scrollHeight>list.clientHeight},
    scrollableOverflow:{expected:'auto',actual:actual.overflowY,pass:actual.overflowY==='auto'},
    showAllNotExposed:{expected:true,actual:actual.showAllHidden,pass:actual.showAllHidden===true},
    resultsCounter:{expected:'عرض 6 من 6 عمليات',actual:actual.payResults,pass:actual.payResults==='عرض 6 من 6 عمليات'}
  };
  return {page:location.pathname,checks,actual,ok:Object.values(checks).every(v=>v.pass)};
})()`);
if(!historySnapshot.ok)console.error('Payment history diagnostics: '+JSON.stringify({stage:'six operations and capped list',...historySnapshot,failed:Object.entries(historySnapshot.checks).filter(([,v])=>!v.pass).map(([condition,v])=>({condition,expected:v.expected,actual:v.actual}))},null,2));
assert(historySnapshot.ok,'Payment history renders six newest-first rows with capped scrollable list and accurate counter');
// Scroll to the end of the real list, then verify the oldest operation is
// visible inside the scroll viewport. The scroll event need not change data.
await evaluate('(()=>{const list=document.getElementById("paymentsBody");list.scrollTop=list.scrollHeight;})()');
await sleep(100);
const oldestScrollCheck=await evaluate(`(()=>{
  const list=document.getElementById('paymentsBody'),rows=[...list.querySelectorAll('.pay-history-item')],oldest=rows.at(-1);
  const host=list.getBoundingClientRect(),item=oldest?.getBoundingClientRect();
  const actual={scrollTop:list.scrollTop,maxScrollTop:list.scrollHeight-list.clientHeight,
    oldestTitle:oldest?.querySelector('strong')?.textContent.trim()??null,
    hostTop:host.top,hostBottom:host.bottom,itemTop:item?.top??null,itemBottom:item?.bottom??null};
  const checks={
    scrollMoved:{expected:'scrollTop > 0',actual:actual.scrollTop,pass:actual.scrollTop>0},
    reachedBottom:{expected:'scrollTop approximately scrollHeight - clientHeight',actual:{scrollTop:actual.scrollTop,maxScrollTop:actual.maxScrollTop},pass:Math.abs(actual.scrollTop-actual.maxScrollTop)<=2},
    oldestCorrect:{expected:'سجل مالي للاختبار 1',actual:actual.oldestTitle,pass:actual.oldestTitle==='سجل مالي للاختبار 1'},
    oldestVisible:{expected:'oldest row within paymentsBody viewport',actual:{hostTop:actual.hostTop,hostBottom:actual.hostBottom,itemTop:actual.itemTop,itemBottom:actual.itemBottom},pass:!!item&&item.top>=host.top-2&&item.bottom<=host.bottom+2}
  };
  return {page:location.pathname,checks,actual,ok:Object.values(checks).every(v=>v.pass)};
})()`);
if(!oldestScrollCheck.ok)console.error('Payment history diagnostics: '+JSON.stringify({stage:'reach oldest operation by scrolling',...oldestScrollCheck,failed:Object.entries(oldestScrollCheck.checks).filter(([,v])=>!v.pass).map(([condition,v])=>({condition,expected:v.expected,actual:v.actual}))},null,2));
assert(oldestScrollCheck.ok,'Payment history scrolling reaches and displays the oldest operation');
// The live payments layout places #history in the primary column. Assert DOM
// placement AND rendered geometry instead of the removed fee-card position.
const historyLayoutCheck=await evaluate(`(()=>{
  const layout=document.querySelector('.payments-page .pay-layout');
  const primary=layout?.querySelector('.pay-primary')??null;
  const aside=layout?.querySelector('.pay-aside')??null;
  const history=document.getElementById('history');
  const feeCard=document.querySelector('.pay-fees');
  const historyRect=history?.getBoundingClientRect()??null;
  const primaryRect=primary?.getBoundingClientRect()??null;
  const historyStyle=history?getComputedStyle(history):null;
  const layoutStyle=layout?getComputedStyle(layout):null;
  const actual={
    layoutPresent:!!layout,
    primaryPresent:!!primary,
    asidePresent:!!aside,
    primaryInLayout:!!layout&&!!primary&&layout.contains(primary),
    asideInLayout:!!layout&&!!aside&&layout.contains(aside),
    historyInPrimary:!!primary&&!!history&&primary.contains(history),
    feeCardPresent:!!feeCard,
    historyRect:historyRect?{x:historyRect.x,y:historyRect.y,width:historyRect.width,height:historyRect.height,left:historyRect.left,right:historyRect.right}:null,
    primaryRect:primaryRect?{x:primaryRect.x,y:primaryRect.y,width:primaryRect.width,height:primaryRect.height,left:primaryRect.left,right:primaryRect.right}:null,
    historyDisplay:historyStyle?.display??null,
    historyVisibility:historyStyle?.visibility??null,
    historyOpacity:historyStyle?.opacity??null,
    layoutDisplay:layoutStyle?.display??null,
    historyHidden:history?.hidden??null
  };
  const checks={
    columnsWithinLayout:{expected:'pay-primary and pay-aside are distinct descendants of pay-layout',actual:{primary:actual.primaryInLayout,aside:actual.asideInLayout,distinct:primary!==aside},pass:actual.layoutPresent&&actual.primaryInLayout&&actual.asideInLayout&&primary!==aside},
    historyWithinPrimary:{expected:'#history descends from .pay-primary',actual:actual.historyInPrimary,pass:actual.historyInPrimary},
    removedFeeCardAbsent:{expected:false,actual:actual.feeCardPresent,pass:!actual.feeCardPresent},
    positiveHistoryDimensions:{expected:'width > 0 and height > 0',actual:actual.historyRect,pass:!!historyRect&&historyRect.width>0&&historyRect.height>0},
    historyVisible:{expected:'not hidden, display != none, visibility = visible, opacity > 0',actual:{hidden:actual.historyHidden,display:actual.historyDisplay,visibility:actual.historyVisibility,opacity:actual.historyOpacity},pass:!!history&&history.hidden===false&&historyStyle.display!=='none'&&historyStyle.visibility==='visible'&&Number(historyStyle.opacity)>0},
    historyFitsPrimaryWidth:{expected:'history left >= primary left - 1px and history right <= primary right + 1px',actual:{historyLeft:historyRect?.left??null,historyRight:historyRect?.right??null,primaryLeft:primaryRect?.left??null,primaryRight:primaryRect?.right??null},pass:!!historyRect&&!!primaryRect&&historyRect.left>=primaryRect.left-1&&historyRect.right<=primaryRect.right+1}
  };
  return {page:location.pathname,checks,actual,ok:Object.values(checks).every(c=>c.pass)};
})()`);
if(!historyLayoutCheck.ok)console.error('Payment history layout diagnostics: '+JSON.stringify({...historyLayoutCheck,failed:Object.entries(historyLayoutCheck.checks).filter(([,c])=>!c.pass).map(([condition,c])=>({condition,expected:c.expected,actual:c.actual}))},null,2));
assert(historyLayoutCheck.ok,'History is visible and fits the primary payments column without the removed fee card');
await screenshot("payment-history-desktop");
async function changeAdminStatus(rid,status){await go(admin+"master-admin-request-details/request-details.html?id="+encodeURIComponent(rid),false);await evaluate('document.querySelector("[data-action=status]").click()');await select("requestStatus",status);await evaluate('document.getElementById("actionReason").value="تحديث حالة المعاملة للتحقق من الربط المشترك.";document.getElementById("reasonForm").requestSubmit()');}
const activeId=historyIds[0];
await changeAdminStatus(activeId,"suspended");
await go(client+"master-my-requests/my-requests.html");
await assertClientRequestStatus(activeId,"mine","suspended",null,"suspended","موقوفة","Client request list reflects Admin suspension");
await go(agent+"master-agent-request-details/request-details.html?id="+encodeURIComponent(activeId));
assert(await evaluate('!document.getElementById("progressForm")&&document.querySelector("#detailContent .wf-pill.suspended")?.textContent==="موقوفة"&&!document.querySelector(".wf-admin-notice")'),"Agent sees suspension and cannot progress");
await changeAdminStatus(activeId,"resume");
await go(client+"master-request-details/request-details.html?id="+encodeURIComponent(activeId));
assert(await evaluate('document.getElementById("statusBadge").textContent==="قيد التنفيذ"&&!document.querySelector(".wf-admin-notice")&&document.getElementById("statusHint").textContent===""'),"Resume restores actual status without an administrative sentence");
await changeAdminStatus(activeId,"cancelled");
await go(client+"master-request-details/request-details.html?id="+encodeURIComponent(activeId));
assert(await evaluate('document.getElementById("statusBadge").textContent==="ملغاة"&&!document.getElementById("requestAdminNotice")&&!document.querySelector(".wf-admin-notice")&&document.getElementById("statusHint").textContent===""&&WakeelData.request('+JSON.stringify(activeId)+').status==="cancelled"'),"Admin cancellation appears in Client details");
await changeAdminStatus(historyIds[1],"completed");
await go(client+"master-request-details/request-details.html?id="+encodeURIComponent(historyIds[1]));
assert(await evaluate('document.getElementById("statusBadge").textContent==="مكتملة"&&!document.getElementById("requestAdminNotice")&&WakeelData.request('+JSON.stringify(historyIds[1])+').status==="completed"'),"Admin completion appears in Client details");
await go(admin+"master-admin-payments/payments.html",false);
assert(await evaluate('document.querySelectorAll(".metric-number")[1].textContent===AdminUI.money(WakeelData.platformRevenue())&&document.querySelectorAll(".metric")[1].textContent.includes("إيراد رسوم خدمة وكيل")'),"Admin settled card shows earned service fees rather than Agent payouts");
await screenshot("admin-service-revenue-desktop");
await go(agent+"master-agent-payments/payments.html");
assert(await evaluate('document.getElementById("paymentsTable").textContent.includes(WakeelFlow.money(24))'),"Agent financial view retains offer fees without platform charge");
await go(admin+"master-admin-users/users.html",false);
assert(await evaluate('!document.getElementById("approval")&&["search","type","status"].every(id=>document.getElementById(id))'),"Only requested Agent review filter is removed");
await send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
for(const page of [agent+"master-agent-requests/requests.html",client+"master-payments/payments.html",admin+"master-admin-payments/payments.html",admin+"master-admin-users/users.html"]){await go(page,!page.startsWith(admin));assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),"Updated page fits mobile: "+page);await screenshot(page.includes("master-agent-requests")?"available-filters-mobile":page.includes("master-admin-payments")?"admin-revenue-mobile":page.includes("master-admin-users")?"admin-users-mobile":"history-mobile");}

/* Verify actual cross-tab storage events, without reloading either role page. */
await go(admin+"master-admin-users/users.html",false);
const liveId=await evaluate('WakeelData.create({ministryId:"interior",city:"irbid",departmentId:"dvld",serviceId:"dvld-1",description:"Cross-tab administrative visibility verification.",budget:35,targetDays:7}).value.id');
const liveTarget=await send("Target.createTarget",{url:origin+"/"+client+"master-posted-requests/posted-requests.html"});
let secondSocket;
try{
let target;for(let i=0;i<50&&!target;i++){target=(await (await fetch(debugOrigin+"/json/list")).json()).find(t=>t.id===liveTarget.targetId);if(!target)await sleep(50);}
secondSocket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{secondSocket.addEventListener("open",resolve,{once:true});secondSocket.addEventListener("error",reject,{once:true});});
let serial=0;const requests=new Map();secondSocket.addEventListener("message",event=>{const r=JSON.parse(event.data);if(r.id&&requests.has(r.id)){const done=requests.get(r.id);requests.delete(r.id);r.error?done.reject(Error(r.error.message)):done.resolve(r.result);}});
function otherSend(method,params={}){return new Promise((resolve,reject)=>{const id=++serial,timer=setTimeout(()=>{requests.delete(id);reject(Error("Other tab timeout"));},20000);requests.set(id,{resolve:r=>{clearTimeout(timer);resolve(r);},reject:e=>{clearTimeout(timer);reject(e);}});secondSocket.send(JSON.stringify({id,method,params}));});}
async function otherEval(expression){const r=await otherSend("Runtime.evaluate",{expression,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;}
await otherSend("Runtime.enable");await otherSend("Network.enable");await otherSend("Network.setBlockedURLs",{urls:["*fonts.googleapis.com*","*fonts.gstatic.com*","*lottie.host*"]});
for(let i=0;i<160;i++){if(await otherEval('document.readyState!=="loading"&&Boolean(window.WakeelData)&&Boolean(document.getElementById("postedList"))'))break;await sleep(50);}
await evaluate('(()=>{const r=AdminData.execute("request.visibility",{id:'+JSON.stringify(liveId)+',visibility:"hidden",reason:"Cross-tab hide action."});if(!r.ok)throw Error(r.error);})()');await sleep(350);
assert(await otherEval('[...document.querySelectorAll("#postedList article")].find(a=>[...a.querySelectorAll("a[href]")].some(link=>new URL(link.href).searchParams.get("id")==='+JSON.stringify(liveId)+'))?.querySelector(".wf-pill.blocked")?.textContent==="محظورة"'),"Admin hide reaches already-open Client tab via storage event");
await otherSend("Page.navigate",{url:origin+"/"+agent+"master-agent-requests/requests.html"});
for(let i=0;i<160;i++){if(await otherEval('document.readyState!=="loading"&&Boolean(window.AgentUI)&&Boolean(document.getElementById("requestCards"))'))break;await sleep(50);}
await evaluate('AdminData.execute("request.visibility",{id:'+JSON.stringify(liveId)+',visibility:"visible",reason:"Cross-tab show action."})');await sleep(350);
assert(await otherEval('[...document.querySelectorAll("#requestCards a[href]")].some(link=>new URL(link.href).searchParams.get("id")==='+JSON.stringify(liveId)+')'),"Admin restore reaches already-open Agent list via storage event");
}finally{secondSocket?.close();await send("Target.closeTarget",{targetId:liveTarget.targetId});}
await go(client+"master-payments/payments.html");await evaluate('document.getElementById("history").scrollIntoView({block:"start",behavior:"instant"})');await sleep(100);await screenshot("history-detail-mobile");
await go(agent+"master-agent-requests/requests.html");await evaluate('document.getElementById("ministrySearch").focus()');await screenshot("agent-filter-search-mobile");


// Service-specific detail matrix, isolated in this test browser profile.
await go(client+"master-client-dash/client-dash.html");
const serviceIds=await evaluate(`(()=>{
 const D=WakeelData,ok=r=>{if(!r.ok)throw Error(r.error);return r.value.id;};
 const photo='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=';
 return {
 transaction:ok(D.create({ministryId:'interior',city:'irbid',departmentId:'dvld',serviceId:'dvld-1',description:'معاملة اختبار لفحص القالب الجديد.',budget:35,targetDays:7})),
 daleel:ok(D.createDaleel({title:'جلسة فحص الواجهة',applicationUrl:'https://example.com/request',targetDays:5,description:'مراجعة طلب الجلسة.'})),
 'car-marketing':ok(D.createCar({make:'تويوتا',model:'كورولا',year:2020,mileage:1000,fuel:'بنزين',condition:'جيدة',askingPrice:12000,city:'amman',area:'الجبيهة',targetDays:7,description:'تفاصيل السيارة للتحقق من العرض.',photos:[{kind:'interior',data:photo},{kind:'exterior',data:photo}]})),
 'property-marketing':ok(D.createProperty({kind:'شقة',size:140,condition:'جديد',askingPrice:80000,city:'amman',area:'الجبيهة',targetDays:7,description:'تفاصيل العقار للتحقق من العرض.',photos:[{data:photo}]}))
 };
})()`);
for(const width of [1440,390]){
 await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width===390});
 for(const [role,folder,detail] of [['client',client,'master-request-details'],['agent',agent,'master-agent-request-details'],['admin',admin,'master-admin-request-details']]){
  for(const [type,id] of Object.entries(serviceIds)){
   await go(folder+detail+'/request-details.html?id='+encodeURIComponent(id),role!=='admin');
   assert(await evaluate('!!document.querySelector('+JSON.stringify('[data-service="'+type+'"][data-role="'+role+'"]')+')'),'Service view '+role+' '+type+' '+width);
   assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'Service fits '+role+' '+type+' '+width);
   if(type!=='transaction')assert(await evaluate('!document.querySelector(".service-details").textContent.includes("الميزانية")&&!document.querySelector(".service-details").textContent.includes("الوزارة")'),'No unrelated fields '+role+' '+type);
   assert(await evaluate('document.querySelectorAll(".sidebar [aria-current=page]").length===1'),'One active navigation item '+role);
   await screenshot(role+'-'+type+'-'+width);
  }
  if(width===390){await evaluate('document.querySelector(".wk-sidebar-toggle").click()');assert(await evaluate('document.querySelector(".wk-sidebar").classList.contains("is-open")'),'Mobile navigation opens '+role);await screenshot(role+'-sidebar-mobile');await evaluate('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}))');assert(await evaluate('!document.querySelector(".wk-sidebar").classList.contains("is-open")'),'Mobile navigation closes '+role);}
 }
}
await go(client+'master-client-dash/client-dash.html');
await evaluate('document.getElementById("wkCreateRequest").click()');
assert(await evaluate('document.getElementById("wkServicePicker").open&&document.querySelectorAll("#wkServicePicker a").length===4'),'Single create button opens four services');
await screenshot('service-picker-mobile');
await evaluate('document.getElementById("wkServicePicker").close()');

assert(errors.length===0,"No JavaScript runtime errors");
console.log(JSON.stringify({passed:checks.length,runtimeErrors:errors,artifacts:output,checks},null,2));
})().catch(e=>{console.error(e.stack);console.error(JSON.stringify({passed:checks.length,runtimeErrors:errors,artifacts:output}));process.exitCode=1;}).finally(()=>{ws?.close();server?.close();browser?.kill();setTimeout(()=>process.exit(process.exitCode||0),500);});


