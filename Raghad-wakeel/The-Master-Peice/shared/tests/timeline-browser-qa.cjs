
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
const id=await evaluate(`(()=>{const D=WakeelData,ok=x=>{if(!x.ok)throw Error(x.error);return x.value;};const r=ok(D.create({ministryId:'interior',city:'irbid',departmentId:'dvld',serviceId:'dvld-1',description:'طلب للتحقق من التتبع العمودي والملاحظات.',budget:35,targetDays:7}));const o=ok(D.submitOffer(r.id,{price:20,days:3,notes:'متابعة المعاملة ضمن المدة المحددة.'}));const p=ok(D.acceptOffer(r.id,o.id));const a=ok(D.beginPayment(r.id,'bill'));ok(D.finishPayment(p.id,a.attempt.id,'success'));return r.id;})()`);
await go(agent+'master-agent-request-details/request-details.html?id='+id);
await evaluate('document.getElementById("stage").value="1";document.getElementById("progressNote").value="";document.getElementById("progressForm").requestSubmit()');
assert(await evaluate('WakeelData.request('+JSON.stringify(id)+').updates.length===0'),'Stage saves without note or empty message');
await evaluate('document.getElementById("progressNote").value="يرجى مراجعة المستندات قبل متابعة الإجراءات.";document.getElementById("progressForm").requestSubmit()');
await evaluate('document.getElementById("stage").value="2";document.getElementById("progressNote").value="تمت مراجعة المستندات ونحتاج إلى موعد مناسب للتسليم.";document.getElementById("progressForm").requestSubmit()');
await go(client+'master-request-details/request-details.html?id='+id);
assert(await evaluate('document.querySelectorAll(".stage-alert").length===2'),'Two stages retain unread alerts');
await evaluate('document.getElementById("tracking").scrollIntoView({block:"start",behavior:"instant"})');await screenshot('timeline-desktop-unread');
await evaluate('document.querySelector("[data-stage=start] [data-stage-note]").click()');
await sleep(300);
assert(await evaluate('!!WakeelData.request('+JSON.stringify(id)+').updates[0].readBy.client'),'Target note marked read after opening');
await evaluate('document.getElementById("wfDialog").close()');
await screenshot('timeline-desktop-read');
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
await evaluate('document.getElementById("tracking").scrollIntoView({block:"start",behavior:"instant"})');await screenshot('timeline-mobile');
assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'Timeline fits mobile');
assert(errors.length===0,'No JavaScript errors');console.log(JSON.stringify({passed:checks.length,artifacts:output,errors},null,2));
})().catch(e=>{console.error(e.stack);process.exitCode=1;}).finally(()=>{ws?.close();server?.close();browser?.kill();setTimeout(()=>process.exit(process.exitCode||0),500);});
