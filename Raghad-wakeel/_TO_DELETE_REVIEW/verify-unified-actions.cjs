const fs=require('fs');const root='The-Master-Peice/';const css=root+'shared/design-tokens.css';fs.appendFileSync(css,'\n.meeting-button,.daleel-session .session-heading .text-action{background:#2563eb!important;border-color:#2563eb!important;color:white!important}\n');
let s=fs.readFileSync(root+'shared/tests/dashboard-refresh-browser-qa.cjs','utf8');s=s.replace("assert(errors.length===0,'No JavaScript errors');",`
await evaluate('document.getElementById("wfDialog").close()');
const before=await evaluate('Number(document.querySelector("#wakeelChatButton .chat-count").textContent)');
await evaluate('WakeelData.sendMessage('+JSON.stringify(ids[0])+',"agent","رسالة جديدة أولى");WakeelData.sendMessage('+JSON.stringify(ids[0])+',"agent","رسالة جديدة ثانية")');
assert(await evaluate('Number(document.querySelector("#wakeelChatButton .chat-count").textContent)')===before+2,'Unread badge counts messages, not conversations');
assert(await evaluate('getComputedStyle(document.getElementById("wakeelChatButton")).color===getComputedStyle(document.getElementById("clientNotificationBell")).color'),'Message icon matches notification color');
assert(await evaluate('getComputedStyle(document.getElementById("wakeelChatButton")).backgroundColor==="rgba(0, 0, 0, 0)"'),'Message icon has no box');
await evaluate('document.getElementById("wakeelChatButton").click()');
assert(await evaluate('Number(document.querySelector("#wakeelChatButton .chat-count").textContent)')===before,'Reading clears new message count');
assert(await evaluate('getComputedStyle(document.querySelector(".chat-send")).backgroundColor==="rgb(37, 99, 235)"'),'Chat send uses shared button blue');
assert(await evaluate('getComputedStyle(document.querySelector(".chat-file-download")).backgroundColor==="rgb(37, 99, 235)"'),'File action uses shared button blue');
await screenshot('unified-chat-actions');
assert(errors.length===0,'No JavaScript errors');`);fs.writeFileSync(root+'shared/tests/unified-actions-browser-qa.cjs',s);
