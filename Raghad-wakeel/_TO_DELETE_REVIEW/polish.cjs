const fs=require('fs'),path=require('path');const root='The-Master-Peice';
function walk(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);}
for(const f of walk(root)){
 let s=fs.readFileSync(f);if(!/\.(css|html|js)$/.test(f))continue;s=s.toString('utf8');
 if(f.endsWith('.css'))s=s.replace(/font\s*:[^;}]+/g,m=>m.replace(/(?:"IBM Plex Sans Arabic"\s*,\s*)?(?:Tahoma\s*,\s*)?(?:Inter|Arial|Georgia)(?:\s*,\s*(?:"IBM Plex Sans Arabic"|Tahoma|Arial|sans-serif))*/g,'var(--font-arabic)'));
 if(f.endsWith('.html'))s=s.replace(/(<head[^>]*>)([\s\S]*?)(<script defer src="[^"]*shared\/service-details.js"><\/script>)/,'$1\n$3$2');
 fs.writeFileSync(f,s);
}
const tokens=path.join(root,'shared/design-tokens.css');let s=fs.readFileSync(tokens,'utf8').replace(/\.wf-badge\.([\w-]+)/g,'.wf-badge.$1,.wf-pill.$1');fs.writeFileSync(tokens,s);
const demo=path.join(root,'Master-Client-Cycle/master-request-details/request-details-api-demo.js');s=fs.readFileSync(demo,'utf8').replace('const r=record.data;','const r=record.data;\n    const service=$("serviceDetails");if(service){service.replaceChildren();add(service,"h2","بيانات الطلب");for(const [label,value] of [["الخدمة",r.serviceId||r.type],["المحافظة",r.city],["المديرية",r.departmentId],["الميزانية",r.budget],["المدة بالأيام",r.targetDays],["الوصف",r.description]])add(service,"p",label+": "+(value??"—"));}');fs.writeFileSync(demo,s);
