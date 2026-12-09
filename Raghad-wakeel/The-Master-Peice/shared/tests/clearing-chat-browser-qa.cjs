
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


await go(client+'master-client-dash/client-dash.html');
const ids=await evaluate(`(()=>{const D=WakeelData,ok=x=>{if(!x.ok)throw Error(x.error);return x.value;};const fixture=D.state;fixture.profiles.agent.phone='0791234567';fixture.profiles.client.phone='0781234567';localStorage.setItem(D.KEY,JSON.stringify(fixture));const data='data:image/png;base64,aGVsbG8=';const rows=[ok(D.create({ministryId:'interior',city:'irbid',departmentId:'dvld',serviceId:'dvld-1',description:'طلب لاختبار التتبع والمحادثة والمستندات.',budget:35,targetDays:7})),ok(D.createDaleel({title:'جلسة تقديم طلب الجامعة',applicationUrl:'https://example.com/apply',targetDays:7,description:'المساعدة في تعبئة الطلب.'})),ok(D.createCar({make:'تويوتا',model:'كورولا',year:2020,mileage:1000,fuel:'بنزين',condition:'جيدة',askingPrice:12000,city:'amman',area:'الجبيهة',targetDays:7,photos:[{kind:'interior',data},{kind:'exterior',data}]})),ok(D.createProperty({kind:'شقة',size:140,condition:'جديد',askingPrice:80000,city:'amman',area:'الجبيهة',targetDays:7,photos:[{data}]}))];for(const r of rows){const o=ok(D.submitOffer(r.id,{price:20,days:3,province:'irbid',sessionAt:new Date(Date.now()+86400000).toISOString().slice(0,10)+'T12:00:00+03:00',notes:'متابعة المعاملة ضمن الموعد المتفق عليه.'}));const p=ok(D.acceptOffer(r.id,o.id));if(D.sendMessage(r.id,'client','رسالة قبل الدفع').ok)throw Error('Unpaid chat allowed');const a=ok(D.beginPayment(r.id,'bill'));ok(D.finishPayment(p.id,a.attempt.id,'success'));}return rows.map(r=>r.id);})()`);
for(const [i,id] of ids.entries()){
 await go(client+'master-request-details/request-details.html?id='+id);
 assert(await evaluate('!document.getElementById("contact")&&!document.getElementById("documents")&&!document.getElementById("executionDocuments")'),'Client cards removed '+i);
 assert(await evaluate('getComputedStyle(document.querySelector(".service-timeline")).display==="flex"'),'Horizontal tracking '+i);
 assert(await evaluate('document.querySelectorAll(".stage-icon svg").length===7'),'Seven service icons '+i);
 await evaluate('document.getElementById("wakeelChatButton").click()'); await evaluate('document.querySelector('+JSON.stringify('[data-chat-request="'+id+'"]')+')?.click()');
 assert(await evaluate('document.getElementById("wfDialog").open&&[...document.querySelectorAll(".chat-contact-header a")].some(a=>a.href.startsWith("tel:"))&&!!document.getElementById("chatFiles")'),'Paid chat contains contact and upload '+i);
 await evaluate(`(()=>{const input=document.getElementById('chatFiles'),dt=new DataTransfer();dt.items.add(new File(['test file'],'client-test.pdf',{type:'application/pdf'}));input.files=dt.files;input.dispatchEvent(new Event('change'));})()`);await sleep(200);
 assert(await evaluate('WakeelData.request('+JSON.stringify(id)+').documents.some(f=>f.name==="client-test.pdf")'),'Chat uploads file '+i);
 await evaluate('document.getElementById("wfMessageText").value="رسالة اختبار من العميل";document.getElementById("wfMessageForm").requestSubmit()');
 await screenshot('chat-'+i);
 await go(agent+'master-agent-request-details/request-details.html?id='+id);
 assert(await evaluate('!document.getElementById("executionDocuments")&&!document.getElementById("documentList")'),'Agent cards removed '+i);
 if(i===1)assert(await evaluate('!document.getElementById("progressForm")'),'Daleel manual progression removed');
 await evaluate('document.getElementById("wakeelChatButton").click()'); await evaluate('document.querySelector('+JSON.stringify('[data-chat-request="'+id+'"]')+')?.click()');
 assert(await evaluate('!!document.querySelector("[data-chat-file]")'),'Agent receives uploaded file '+i);
await evaluate(`(()=>{const input=document.getElementById('chatFiles'),dt=new DataTransfer();dt.items.add(new File(['agent document'],'agent-test.pdf',{type:'application/pdf'}));input.files=dt.files;input.dispatchEvent(new Event('change'));})()`);await sleep(200);
assert(await evaluate('WakeelData.request('+JSON.stringify(id)+').documents.some(f=>f.name==="agent-test.pdf"&&f.role==="agent")'),'Agent sends attachment '+i);
await screenshot('agent-chat-'+i);
 await evaluate('window.__download=null;HTMLAnchorElement.prototype.click=function(){window.__download=this.download};document.querySelector("[data-chat-file]").click()');
 assert(await evaluate('window.__download==="client-test.pdf"'),'Agent downloads chat attachment '+i);
 await evaluate('document.getElementById("wfDialog").close()');
 await screenshot('agent-details-'+i);
}
await go(client+'master-request-details/request-details.html?id='+ids[1]);
await screenshot('daleel-desktop');
const due=await evaluate(`(()=>{const D=WakeelData,s=D.state,r=s.requests.find(r=>r.id===`+JSON.stringify(ids[1])+`),o=s.offers.find(o=>o.id===r.selected);r.sessionAt=o.sessionAt=new Date(Date.now()-60000).toISOString();localStorage.setItem(D.KEY,JSON.stringify(s));D.sessionDue();D.sessionDue();return D.state.notifications.filter(n=>n.request===r.id&&n.title==='حان موعد جلسة دليلك').length;})()`);
assert(due===2,'One appointment reminder per role despite repeat checks');
await evaluate(`window.JitsiMeetExternalAPI=class{constructor(){window.testMeeting=this;this.handlers={};}getIFrame(){return document.createElement('iframe');}addListener(k,f){this.handlers[k]=f;}executeCommand(){}dispose(){} };WakeelMeeting.join(`+JSON.stringify(ids[1])+`,'client')`);
await evaluate('testMeeting.handlers.videoConferenceJoined()');
assert(await evaluate('WakeelData.request('+JSON.stringify(ids[1])+').stage===2'),'Meeting join advances tracking');
await evaluate('testMeeting.handlers.videoConferenceLeft()');
assert(await evaluate('WakeelData.request('+JSON.stringify(ids[1])+').status==="completed"'),'Meeting end completes request');
await evaluate('document.getElementById("wakeelMeeting").close()');
await go(client+'master-profile-settings/profile.html');
assert(await evaluate('!document.querySelector("input[name=marketing]")&&!Object.hasOwn(WakeelData.state.preferences.client,"marketing")'),'Marketing preference absent from UI and state');
await go(agent+'master-agent-dash/dashboard.html');
assert(await evaluate('[...document.querySelectorAll("main a[href*=notifications]")].every(a=>!a.querySelector(".agent-count-badge"))'),'Latest updates has no count badge');
assert(await evaluate('!!document.getElementById("wakeelChatButton")'),'Global navbar chat on dashboard');
await evaluate('document.getElementById("wakeelChatButton").click()');
assert(await evaluate('document.querySelectorAll("[data-chat-request]").length>=4'),'Dashboard inbox lists paid transactions');
await go(client+'master-my-requests/my-requests.html');
await select('statusFilter','active');
assert(await evaluate('[...document.querySelectorAll("#requestsBody tr")].every(r=>getComputedStyle(r).backgroundColor==="rgba(0, 0, 0, 0)"||getComputedStyle(r).backgroundColor==="rgb(255, 255, 255)")'),'Status filtering does not tint rows');
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
await go(client+'master-request-details/request-details.html?id='+ids[0]);
await evaluate('document.getElementById("tracking").scrollIntoView({block:"start",behavior:"instant"})');await screenshot('horizontal-mobile');
assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'No mobile page overflow');
await evaluate('document.getElementById("wakeelChatButton").click()');await screenshot('chat-mobile');
assert(await evaluate('document.getElementById("wfDialog").getBoundingClientRect().right<=innerWidth'),'Chat fits mobile');
await evaluate('document.getElementById("wfDialog").close()');
await go(client+'master-client-dash/client-dash.html');
await evaluate('WakeelData.sendMessage('+JSON.stringify(ids[0])+',"agent","رسالة جديدة للمعاملة الأولى");WakeelData.sendMessage('+JSON.stringify(ids[2])+',"agent","رسالة جديدة للمعاملة الثانية")');
await evaluate('document.getElementById("wakeelChatButton").click()');
assert(await evaluate('document.querySelectorAll(".chat-thread.has-unread .chat-thread-count").length>=2'),'Unread conversations identified separately');
await evaluate('document.querySelector("[data-chat-request='+ids[0]+']").click()');
assert(await evaluate('WakeelData.state.notifications.filter(n=>n.request==='+JSON.stringify(ids[0])+'&&n.role==="client"&&n.type==="message").every(n=>n.read)'),'Opening chat clears its message notifications');
assert(await evaluate('document.getElementById("wfConversation").textContent.includes("agent-test.pdf")'),'Client receives agent document');
await evaluate('document.querySelector(".chat-back").click()');
assert(await evaluate('!document.querySelector("[data-chat-request='+ids[0]+'] .chat-thread-count")&&!!document.querySelector("[data-chat-request='+ids[2]+'] .chat-thread-count")'),'Reading one thread preserves other thread badge');
await screenshot('unread-inbox');
await go(client+'master-my-requests/my-requests.html');
assert(await evaluate('[...document.querySelectorAll("#requestsBody tr")].filter(r=>r.cells[1].textContent.includes("دليلك")).every(r=>r.cells[1].textContent==="دليلك")'),'Daleel service cell contains name only');
assert(await evaluate('getComputedStyle(document.querySelector(".stat-value")).fontSize==="27px"'),'Client mobile statistics use shared scale');
await go(agent+'master-agent-request-details/request-details.html?id='+ids[0]);
assert(await evaluate('getComputedStyle(document.querySelector(".shared-safety-card")).backgroundColor==="rgb(237, 248, 247)"'),'Agent safety card matches client color');
await evaluate('WakeelData.progress('+JSON.stringify(ids[0])+',3,"")');
for(const role of ['client','agent']){
 await go((role==='client'?client+'master-request-details/':agent+'master-agent-request-details/')+'request-details.html?id='+ids[0]);
 assert(await evaluate('![...document.querySelectorAll("#serviceDetails dt")].some(e=>e.textContent.includes("المستندات"))'),'No separate clearing documents metadata '+role);
 await evaluate('WakeelChat.open('+JSON.stringify(ids[0])+',"'+role+'")');
 assert(await evaluate('!!document.getElementById("chatFiles")'),'Completed clearing attachment control '+role);
 await evaluate(`(()=>{const input=document.getElementById('chatFiles'),dt=new DataTransfer();dt.items.add(new File(['completed document'],'completed-${role}.pdf',{type:'application/pdf'}));input.files=dt.files;input.dispatchEvent(new Event('change'));})()`);await sleep(250);
 assert(await evaluate('WakeelData.request('+JSON.stringify(ids[0])+').documents.some(f=>f.name==="completed-'+role+'.pdf")'),'Completed clearing upload '+role);
 assert(await evaluate('WakeelData.request('+JSON.stringify(ids[0])+').status==="completed"'),'Upload preserves completion '+role);
 await screenshot('completed-clearing-'+role);
}
assert(errors.length===0,'No JavaScript errors');console.log(JSON.stringify({passed:checks.length,artifacts:output,errors},null,2));
})().catch(e=>{console.error(e.stack);process.exitCode=1;}).finally(()=>{ws?.close();server?.close();browser?.kill();setTimeout(()=>process.exit(process.exitCode||0),500);});


