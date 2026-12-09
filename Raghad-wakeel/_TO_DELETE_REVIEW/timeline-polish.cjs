const fs=require('fs'),path=require('path'),root='The-Master-Peice';const edit=(f,fn)=>{f=path.join(root,f);fs.writeFileSync(f,fn(fs.readFileSync(f,'utf8')));};
edit('shared/service-details.js',s=>s.replace('current=i===active','current=status!==\'draft\'&&i===active'));
edit('shared/tests/service-details.test.cjs',s=>s.replace("if(status==='completed')assert(timeline.includes('aria-current'))","if(status==='completed')assert(!timeline.includes('upcoming'))"));
edit('shared/tests/workflow-browser-qa.cjs',s=>s.replaceAll('document.getElementById("wfAgentNotes")','document.querySelector("[data-stage-note]")').replace('textContent.includes("تنفيذ الإجراءات")','textContent.includes("متابعة الإجراءات")').replace('document.querySelector("[data-stage-note]").textContent.includes("ملاحظات الوكيل!")','!!document.querySelector("[data-stage-note] .stage-alert")'));
fs.appendFileSync(path.join(root,'shared/design-tokens.css'),`
/* Vertical request progress, shared across roles and services. */
.service-timeline{list-style:none;display:block!important;margin:0;padding:12px 0!important}
.service-timeline .track-step{position:relative;display:grid!important;grid-template-columns:36px minmax(0,1fr);gap:16px;padding:0 0 30px!important;min-height:76px;color:#8291a5!important;margin:0!important}
.service-timeline .track-step::before{content:"";position:absolute;inset-inline-start:17px;top:34px;bottom:0;width:2px;background:#dce3ed;border:0!important}
.service-timeline .track-step::after{display:none!important}.service-timeline .track-step:last-child{padding-bottom:0!important;min-height:36px}.service-timeline .track-step:last-child::before{display:none}
.service-timeline .stage-marker{position:relative;z-index:1;display:grid;place-items:center;box-sizing:border-box;width:36px;height:36px;border:2px solid #dce3ed;background:#f4f6fa;border-radius:50%;font-size:15px;font-weight:700;color:#8291a5}
.service-timeline .done{color:var(--blue)!important}.service-timeline .done::before{background:var(--blue)}.service-timeline .done .stage-marker{background:var(--blue);border-color:var(--blue);color:white}
.service-timeline .now{color:var(--navy)!important}.service-timeline .now .stage-marker{color:var(--blue);background:white;border-color:var(--blue);box-shadow:0 0 0 5px #2563eb18}
.service-timeline .stage-content{padding-top:5px;min-width:0}.service-timeline .stage-content>strong{font-size:15px}.service-timeline .stage-current-label{display:block;color:var(--blue);font-size:12px;margin-top:4px}
.service-timeline .stage-update{margin-top:12px;max-width:100%;color:var(--ink)}.stage-note{display:flex;align-items:flex-start;gap:10px;width:100%;text-align:start;white-space:pre-wrap;overflow-wrap:anywhere;border:1px solid var(--edge);border-radius:10px;padding:12px;background:#f7f9fc;color:var(--ink);font:inherit;cursor:pointer}.stage-note.has-new{border-color:#fecdd3;background:#fff6f7}.stage-alert{flex:none;display:grid;place-items:center;width:23px;height:23px;border-radius:50%;background:#dc2645;color:white;font-weight:700;animation:stage-note-pulse 1.8s ease-in-out infinite}.stage-update p{white-space:pre-wrap;margin:0;padding:12px;border-radius:10px;background:#f7f9fc}
@keyframes stage-note-pulse{50%{box-shadow:0 0 0 5px #dc26451a}}@media(prefers-reduced-motion:reduce){.stage-alert{animation:none}}
`);
