const fs=require('fs'),path=require('path'),root='The-Master-Peice';
function edit(file,fn){const f=path.join(root,file);fs.writeFileSync(f,fn(fs.readFileSync(f,'utf8')));}
edit('Master-Client-Cycle/master-request-details/request-details.html',s=>s.replace(/<section class="rd-card"><div class="rd-card-head"><div><h2>معلومات المعاملة[\s\S]*?<\/section>/,'<section class="rd-card" id="serviceDetails"></section>'));
edit('Master-Client-Cycle/master-request-details/request-details.js',s=>{
 s=s.replace(/let sessionPanel=[\s\S]*?window.WakeelCarDetails\?\.render\(r\);/,'U.$("serviceDetails").innerHTML=WakeelServiceDetails.render(r,"client");WakeelCar.bind(r,"client",render);U.$("documents").hidden=r.type==="car-marketing";');
 s=s.replace(/const steps=[\s\S]*?U\.\$\("timeline"\)\.innerHTML=[^\n]+;/,'U.$("timeline").innerHTML=WakeelServiceDetails.timeline(r)+WakeelChat.notesTrigger(r);');
 return s;
});
edit('Master-Agent-Cycle/master-agent-request-details/request-details.js',s=>{
 s=s.replace(/const info=[\s\S]*?\nlet offer=/,'const serviceDetails=WakeelServiceDetails.render(r,"agent");\nlet offer=');
 s=s.replace(/\(\["car-marketing","property-marketing"\]\.includes\(r.type\)\?AU.panel\("معلومات المعاملة",meta\)\+sessionPanel:AU.panel\("معلومات المعاملة",meta\+sessionPanel\)\)/,'AU.panel(WakeelData.serviceName(r),serviceDetails)');
 s=s.replace('AU.timeline(r.stage)','WakeelServiceDetails.timeline(r)');
 s=s.replace('AU.panel("المستندات",\'<div id="documentList"></div>\')','(r.type==="car-marketing"?"":AU.panel("المستندات",\'<div id="documentList"></div>\'))');
 s=s.replace('AU.panel("المستحقات",\'<p>\'','AU.panel("المستحقات",(assigned&&D.paymentForRequest(id)?\'<p>أتعابك: \'+U.money(D.paymentForRequest(id).agentAmount??D.paymentForRequest(id).amount)+\'</p>\':\'\')+\'<p>\'');
 return s;
});
edit('Master-Admin-Cycle/master-admin-request-details/request-details.js',s=>{
 s=s.replace(/const info=[\s\S]*?\nconst offerRows=/,'const meta=WakeelServiceDetails.render(r,"admin");\nconst offerRows=');
 s=s.replace(/const stages=[\s\S]*?\nconst financial=/,'const timeline=WakeelServiceDetails.timeline(r);\nconst financial=');
 s=s.replace('meta+WakeelDaleel.panel(r)+WakeelCar.panel(r,"admin")','meta');
 s=s.replace('U.panel("المستندات",\'<p>لا توجد ملفات فعلية في بيانات التجربة. مراجعة المستندات تتطلب توفرها وربط رفع الملفات بالخادم.</p>\')','(r.type==="car-marketing"?"":U.panel("المستندات",\'<div id="documentList"></div>\'))');
 return s;
});
