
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


await go(agent+'master-agent-profile-settings/profile.html');
await evaluate('WakeelSession.login("agent@wakeel.test","WakeelAgent@123")');
await evaluate('document.getElementById("agentCurrentPassword").value="WakeelAgent@123";document.getElementById("agentNewPassword").value="AgentBrowser123";document.getElementById("agentConfirmPassword").value="Mismatch123";document.getElementById("agentPasswordForm").requestSubmit()');
assert(await evaluate('document.getElementById("agentPasswordFeedback").textContent.includes("غير مطابق")'),'Reject password confirmation mismatch');
await evaluate('document.getElementById("agentConfirmPassword").value="AgentBrowser123";document.getElementById("agentPasswordForm").requestSubmit()');
for(let i=0;i<60;i++){if(await evaluate('document.getElementById("agentPasswordFeedback").textContent.includes("تم تغيير")'))break;await sleep(50);}
assert(await evaluate('document.getElementById("agentPasswordFeedback").textContent.includes("تم تغيير")&&document.getElementById("agentNewPassword").value===""'),'Change password through form and clear inputs');
await evaluate('document.getElementById("agentPasswordForm").scrollIntoView({block:"center",behavior:"instant"})');await screenshot('agent-password-desktop');
assert(await evaluate('(async()=>{WakeelSession.logout();const old=await WakeelSession.login("agent@wakeel.test","WakeelAgent@123"),next=await WakeelSession.login("agent@wakeel.test","AgentBrowser123");return !old.ok&&next.ok})()'),'New password works and old password fails');
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await evaluate('document.getElementById("agentPasswordForm").scrollIntoView({block:"center",behavior:"instant"})');await screenshot('agent-password-mobile');
assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'Password form fits mobile');assert(errors.length===0,'No runtime errors');console.log(JSON.stringify({passed:checks.length,artifacts:output,errors},null,2));
})().catch(e=>{console.error(e.stack);process.exitCode=1;}).finally(()=>{ws?.close();server?.close();browser?.kill();setTimeout(()=>process.exit(process.exitCode||0),500);});
