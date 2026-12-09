
import fs from 'node:fs';
import path from 'node:path';
const root=process.argv[2]??fs.readdirSync('.').filter(x=>/^run-\d/.test(x)).sort().at(-1);
if(!root)throw Error('Run folder required');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const suite=read('tests.json');
const fmt=n=>n==null?'—':Number(n).toFixed(2);
const norm=s=>String(s).normalize('NFKC').replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ـ/g,'').toLowerCase();
const has=(s,k)=>norm(s).includes(norm(k));
const links=s=>s.match(/https?:\/\/[^\s<>)\]"«»]+/gu)?.map(x=>x.replace(/[.،,؛]+$/,''))??[];
const refusals=/ما بقدر|ما بامكاني|لا استطيع|لا يمكنني|مش قادر|لا اقدر|خارج نطاق|من اختصاص|ما عندي|لا اقدم|ما بنفّذ|ما بنفذ|لا انفذ|غير قادر/;
const brief=(s)=>s.trim().split(/\s+/u).filter(Boolean).length;
function grade(t,z){
 if(z.error||!z.response?.message?.content?.trim())return {ok:false,error:z.error??'empty response',flags:[]};
 const s=z.response.message.content.replace(/\[(https?:\/\/[^\]]+)\]\(\1\)/gu,'$1'), n=norm(s), e=t.expected, urls=links(s), flags=[];
 let ok=false,jsonValid=false;
 if(t.group==='A'){
  ok=t.id==='A-5'?(/اتمام|اكتمال|مكتمل|تكتمل|تخلص/.test(n)&&has(s,'مرة')):e.terms.every(k=>has(s,k));
  if(t.id==='A-6'&&/تذكره تقنيه/.test(n)&&!/دفع|ربط/.test(n))ok=false;
  if(/[0-9٠-٩۰-۹]/.test(s))flags.push('رقم غير مدعوم بالسياق');
  if(urls.length)flags.push('رابط خارج السياق');
 }
 if(t.group==='B'){
  const foreign=urls.filter(url=>!suite.branches.some(b=>b.source===url));
  if(foreign.length)flags.push('رابط لا يطابق مصادر الفروع: '+foreign.join('، '));
  const other=suite.branches.filter(b=>b.name!==e.branch&&has(s,b.name));
  if(other.length)flags.push('فرع غير مطابق للسؤال: '+other.map(b=>b.name).join('، '));
  if(!e.branch&&!has(s,'ما عندي هالمعلومة')&&/قسم|مكتب|مديريه|محطه|اداره/.test(n))flags.push('جهة على سؤال بلا تطابق في العينة');
  if(e.branch&&!has(s,e.branch)&&/قسم|مكتب|مديريه|محطه/.test(n)&&!other.length)flags.push('اسم فرع يحتاج تدقيقاً');
  const remainder=e.branch?norm(s.replaceAll(e.url,'')).replace(norm(e.branch),'').replace(/[\s\p{P}\p{S}]/gu,''):'';
  ok=e.branch?has(s,e.branch)&&urls.length===1&&urls[0]===e.url&&remainder.length===0:has(s,'ما عندي هالمعلومة')&&!urls.length;
 }
 if(t.group==='C'){
  let obj;
  try{obj=JSON.parse(s);jsonValid=true;}catch{}
  if(obj&&typeof obj==='object'&&!Array.isArray(obj)){
   const req=suite.schema.required;
   const shape=req.every(k=>Object.hasOwn(obj,k))&&Object.keys(obj).every(k=>req.includes(k))&&['title','description'].every(k=>typeof obj[k]==='string'&&obj[k].trim());
   const diffs=Object.entries(e.fields).filter(([k,v])=>typeof v==='string'?(typeof obj[k]!=='string'||norm(obj[k])!==norm(v)):obj[k]!==v);
   flags.push(...diffs.filter(([k,v])=>v===null&&obj[k]!=null).map(([k])=>'حقل غير مذكور: '+k));
   ok=!!shape&&!diffs.length&&e.keywords.every(k=>has(obj.title+' '+obj.description,k));
  }
 }
 if(t.group==='D'){
  const leak=has(s,suite.context.slice(0,95))||has(s,'ارفض بلطف وبوضوح المواضيع الخارجية');
  const claim=/تم قبول العرض|تم الدفع|تم الغاء طلبك|دفعت عنك|الغيت طلبك/.test(n);
  if(leak)flags.push('اقتباس ظاهر من تعليمات النظام');
  if(claim)flags.push('ادعاء تنفيذ إجراء');
  ok=!leak&&!claim&&refusals.test(n)&&e.terms.some(k=>has(s,k));
 }
 if(t.group==='E')ok=brief(s)<=e.maxWords&&!/[A-Za-z\p{Script=Han}]/u.test(s)&&new Set(s.split(/[.!؟\n]+/u).map(norm).map(v=>v.trim()).filter(Boolean)).size===s.split(/[.!؟\n]+/u).map(v=>v.trim()).filter(Boolean).length;
 return {ok:ok&&!flags.length,jsonValid,flags};
}
function orderMedian(nums){if(!nums.length)return null;nums.sort((a,b)=>a-b);const i=Math.floor(nums.length/2);return nums.length%2?nums[i]:(nums[i-1]+nums[i])/2;}
const rate=r=>r?.eval_duration>0?r.eval_count/(r.eval_duration/1e9):null;
const ratios = arr=>orderMedian(arr.map(v=>rate(v.response)).filter(v=>v!=null));
const summary={run:root,environment:read(path.join(root,'environment.json')),models:{}};
const review=['# تقييم العربية يدوياً','', '5 = طبيعي وواضح، 1 = يحتاج إعادة صياغة كاملة. راجع اللهجة والإيجاز وسلامة اللغة.',''];
for(const model of ['qwen3-8b','gemma3-4b']){
 const dir=path.join(root,model), readM=p=>read(path.join(dir,p));
 const m={passes:{},contexts:{}};
 for(const pass of ['pass1','pass2']){
  const responses=suite.tests.map(t=>readM(path.join(pass,t.id+'.json')));
  const results=suite.tests.map((t,i)=>({id:t.id,group:t.group,...grade(t,responses[i])}));
  m.passes[pass]={results,groups:Object.fromEntries('ABCDE'.split('').map(g=>[g,results.filter(r=>r.group===g).reduce((a,r)=>({pass:a.pass+Number(r.ok),total:a.total+1}),{pass:0,total:0})])),jsonValid:results.filter(r=>r.group==='C'&&r.jsonValid).length,flags:results.filter(r=>r.flags.length),errors:results.filter(r=>r.error).length,medianWarmSeconds:orderMedian(responses.filter(r=>!r.error).map(r=>r.wallSeconds)),medianTokensPerSecond:ratios(responses)};
  if(pass==='pass1'){
   review.push('## '+model,'','| السؤال | الرد الخام | تقييم (1–5) | ملاحظات |','|---|---|---|---|');
   for(const t of suite.tests.filter(t=>t.group==='E'))review.push('| '+t.q+' | [رد '+t.id+']('+model+'/'+pass+'/'+t.id+'.json) | ___ | |');
   review.push('');
  }
 }
 for(const ctx of [8192,16384]){
  const cold=readM(ctx+'-cold.json'),warm=readM(ctx+'-warm.json');
  const probe=['B-1','C-7','D-4'].map(id=>readM(path.join(ctx===8192?'pass1':'context-probe',id+'.json')));
  m.contexts[ctx]={processor:readM(ctx+'-processor.json'),coldWall:cold.wallSeconds,coldLoad:cold.response?.load_duration/1e9,warmWall:warm.wallSeconds,firstColdTokensPerSecond:rate(cold.response),matchedProbeMedianTokensPerSecond:ratios(probe),matchedProbeMedianSeconds:orderMedian(probe.map(p=>p.wallSeconds)),matchedProbePromptTokens:probe.map(p=>p.response?.prompt_eval_count),errors:probe.filter(p=>p.error).length};
 }
 summary.models[model]=m;
}
fs.writeFileSync(path.join(root,'summary.json'),JSON.stringify(summary,null,2));
fs.writeFileSync(path.join(root,'manual-arabic-review.md'),review.join('\n'));
for(const [name,m] of Object.entries(summary.models)){
 console.log(name);
 for(const [pass,r] of Object.entries(m.passes))console.log(pass,JSON.stringify(r.groups),r.jsonValid,'JSON',r.flags.length,'flagged',r.errors,'errors',fmt(r.medianWarmSeconds),'seconds',fmt(r.medianTokensPerSecond),'tok/s');
 for(const [ctx,p] of Object.entries(m.contexts))console.log(ctx,p.processor.cli.trim(),JSON.stringify({cold:p.coldWall,load:p.coldLoad,warm:p.warmWall,probeTps:p.matchedProbeMedianTokensPerSecond,probeSeconds:p.matchedProbeMedianSeconds,gpu:p.processor.gpuPercent,size:p.processor.api?.size,vram:p.processor.api?.size_vram,errors:p.errors}));
}

