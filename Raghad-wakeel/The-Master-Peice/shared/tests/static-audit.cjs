const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const root=path.resolve(__dirname,'../..');
function walk(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);}
const files=walk(root),broken=[],syntax=[];let html=0,js=0;
for(const file of files){if(file.endsWith('.html')){html++;const text=fs.readFileSync(file,'utf8');for(const m of text.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/g)){const ref=m[1].replaceAll('&amp;','&');if(/^(?:[a-z][\w+.-]*:|\/\/|#)/i.test(ref)||ref.includes('${'))continue;const target=decodeURIComponent(ref.split(/[?#]/)[0]);if(target&&!fs.existsSync(path.resolve(path.dirname(file),target)))broken.push({file:path.relative(root,file),ref});}}
if(file.endsWith('.js')||file.endsWith('.cjs')){js++;const r=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});if(r.status!==0)syntax.push({file:path.relative(root,file),error:r.stderr});}}
console.log(JSON.stringify({html,js,broken,syntax},null,2));if(broken.length||syntax.length)process.exitCode=1;
