const fs=require('fs'),f='The-Master-Peice/shared/tests/workflow-browser-qa.cjs';let s=fs.readFileSync(f,'utf8');
s=s.replace(/\/\/ TODO\(PHASE-C\): Re-enable[\s\S]*?const expectedClientDestinations=/,'const expectedClientDestinations=');
s=s.replaceAll("'.sidebar .side-nav a'","'.sidebar .wk-nav-item[href]:not(.logout)'");
s=s.replace("const current=links.filter(a=>a.getAttribute('aria-current')==='page');","const current=[...document.querySelectorAll('.sidebar [aria-current=page]')];");
s=s.replaceAll("'master-creat-request/creat-request.html',",'');
s=s.replace(/const activeValid=detailsPage\?[^;]+;/,"const activeValid=current.length===1&&(location.pathname.includes('/master-creat-request/')?current[0].id==='wkCreateRequest':destination(current[0])===expectedPage);");
s=s.replace('const checks={','const checks={\n        createPicker:{pass:!!document.getElementById("wkCreateRequest"),expected:"one service picker",actual:!!document.getElementById("wkCreateRequest")},');
fs.writeFileSync(f,s);
