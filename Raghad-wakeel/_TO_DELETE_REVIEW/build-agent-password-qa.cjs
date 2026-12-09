const fs=require('fs'),source=fs.readFileSync('The-Master-Peice/shared/tests/timeline-browser-qa.cjs','utf8');const pre=source.slice(0,source.indexOf("await go(client+'master-client-dash/client-dash.html');"));
const body=`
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
`;fs.writeFileSync('The-Master-Peice/shared/tests/agent-password-browser-qa.cjs',pre+body);
