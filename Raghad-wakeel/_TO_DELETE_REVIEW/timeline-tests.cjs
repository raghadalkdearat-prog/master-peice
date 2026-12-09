const fs=require('fs'),f='The-Master-Peice/shared/tests/workflow-model.test.cjs';let s=fs.readFileSync(f,'utf8');s+=`
check("Optional notes retain stage identity and individual read state",()=>{
 const {r}=paidRequest();const before=D.request(r.id);ok(D.progress(r.id,1,""));assert.equal(D.request(r.id).updates.length,before.updates.length);assert.equal(D.request(r.id).messages.length,before.messages.length);
 ok(D.progress(r.id,1,"ملاحظة مهمة عند بدء التنفيذ"));ok(D.progress(r.id,2,"ملاحظة متابعة الإجراءات"));const notes=D.request(r.id).updates.slice(-2);assert.equal(notes[0].timelineStage,"start");assert.equal(notes[1].timelineStage,"followup");
 ok(D.readMessages(r.id,"client",[]));assert(!D.request(r.id).updates.at(-1).readBy.client);
 ok(D.readMessages(r.id,"client",[notes[0].id]));assert(D.request(r.id).updates.find(n=>n.id===notes[0].id).readBy.client);assert(!D.request(r.id).updates.find(n=>n.id===notes[1].id).readBy.client);
 ok(D.progress(r.id,3,""));assert.equal(D.request(r.id).status,"completed");assert.equal(D.request(r.id).updates.at(-1).timelineStage,"followup");
});
console.log("PASS: optional progress notes and independent read receipts");
`;fs.writeFileSync(f,s);
const b='The-Master-Peice/shared/tests/workflow-browser-qa.cjs';s=fs.readFileSync(b,'utf8');s=s.replace('await evaluate(\'document.querySelector("[data-stage-note]").click()\');','await screenshot("vertical-timeline-unread");\nawait evaluate(\'document.querySelector("[data-stage-note]").click()\');');s=s.replace('"Client opens actual Agent execution note");','"Client opens actual Agent execution note");\nawait sleep(350);assert(await evaluate(\'!document.querySelector("[data-stage-note] .stage-alert")\'),"Reading the visible note clears its timeline alert");');fs.writeFileSync(b,s);
