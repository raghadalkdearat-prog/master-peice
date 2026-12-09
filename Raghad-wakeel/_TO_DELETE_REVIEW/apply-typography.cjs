const fs=require('fs'),path=require('path');const root=path.resolve('The-Master-Peice');
function walk(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);}
const changed=[],backup=path.resolve('typography-backup');
const weight=v=>({'400':'var(--weight-regular)','500':'var(--weight-medium)','600':'var(--weight-semibold)','700':'var(--weight-bold)','800':'var(--weight-bold)','900':'var(--weight-bold)','bold':'var(--weight-bold)','normal':'var(--weight-regular)'})[v]||v;
function size(v,selector=''){
 if(v==='0'||v.startsWith('var(')||v==='inherit')return v;
 if(/150px|170px/.test(v))return v; // Decorative watermark, never readable UI text.
 if(/(?:^|[\s>,])(?:input|select|textarea)(?:[\s.#:[>,]|$)/.test(selector))return 'var(--type-body)';
 if(/(?:^|[\s>,])p(?:[\s.#:[>,]|$)|long-text|service-description|request-description|message-text|notice-body/.test(selector))return 'var(--type-body)';
 if(/(?:^|[\s>,])td(?:[\s.#:[>,]|$)/.test(selector))return 'var(--type-table)';
 if(/(?:^|[\s>,])(?:body|html)(?:[\s.#:[>,]|$)/.test(selector))return 'var(--type-body)';
 if(/(?:^|[\s>,])(?:button)(?:[\s.#:[>,]|$)|(?:btn|button|primary-action|secondary-action|accept-offer)/.test(selector)&&!/(icon|close|toggle|stage-title|count)/.test(selector))return 'var(--type-body)';
 if(/metric-number|stat-value|stat-number/.test(selector))return 'var(--type-metric)';
 if(/hero.*h1/.test(selector))return 'var(--type-hero)';
 if(/(?:^|[\s>,])h1(?:[\s.#:[>,]|$)/.test(selector))return 'var(--type-page)';
 if(/(?:^|[\s>,])h[23](?:[\s.#:[>,]|$)/.test(selector))return /panel|card|offer|dialog|modal|session/.test(selector)?'var(--type-card)':'var(--type-section)';
 const nums=[...v.matchAll(/(\d+(?:\.\d+)?)px/g)].map(m=>+m[1]);const n=nums.length?Math.max(...nums):parseFloat(v)*(v.endsWith('rem')||v.endsWith('em')?16:1);
 return n<=12?'var(--type-caption)':n<=14?'var(--type-label)':n<=17?'var(--type-body)':n<=20?'var(--type-card)':n<=24?'var(--type-section)':n<=32?'var(--type-page)':n<=44?'var(--type-metric)':'var(--type-hero)';
}
function leading(v){if(v.startsWith('var(')||v==='inherit'||v==='normal')return v;const n=parseFloat(v);return n<=1.4?'var(--leading-heading)':n<=1.6?'var(--leading-control)':n<=1.8?'var(--leading-body)':'var(--leading-long)';}
for(const file of walk(root).filter(p=>/\.(css|html|js)$/.test(p)&&!p.includes(path.sep+'tests'+path.sep))){let s=fs.readFileSync(file,'utf8'),before=s;
 s=s.replace(/@import\s+url\([^)]*fonts\.googleapis[^)]*\);?/g,'');
 s=s.replace(/<link\b[^>]*(?:fonts\.googleapis|fonts\.gstatic)[^>]*>\s*/g,'');
 // Only CSS declarations are changed, including declarations in JS strings.
 s=s.replace(/(font-family|font-size|font-weight|line-height|letter-spacing|font-style|text-transform|font)\s*:\s*([^;{}<>\r\n]+)/g,(all,prop,raw,offset,source)=>{
  let suffix='',v=raw.trim(); // Preserve HTML string endings, which are not part of a CSS value.
  if(v.endsWith('"')&&!v.includes('font')&&prop!=='font-family'&&prop!=='font'){suffix='"';v=v.slice(0,-1);}
  const imp=v.includes('!important')?'!important':'';v=v.replace(/\s*!important/g,'').trim();
  const open=source.lastIndexOf('{',offset),boundary=Math.max(source.lastIndexOf('}',open),source.lastIndexOf('\n',open));const selector=source.slice(boundary+1,open);
  if(prop==='font-size')v=size(v,selector);
  else if(prop==='font-weight')v=weight(v);
  else if(prop==='font-family')v='var(--font-arabic)';
  else if(prop==='line-height')v=leading(v);
  else if(prop==='letter-spacing')v='normal';
  else if(prop==='font-style')v='normal';
  else if(prop==='text-transform')v='none';
  else if(prop==='font'&&v!=='inherit'){
   const m=v.match(/^(?:(\d{3})\s+)?(clamp\([^)]*\)|[\d.]+(?:px|rem|em))(?:\/([\d.]+))?\s+(.+)$/);
   if(!m)throw Error('Unhandled shorthand '+path.relative(root,file)+' '+v);
   v=(m[1]?weight(m[1]):'var(--weight-regular)')+' '+size(m[2],selector)+'/'+(m[3]?leading(m[3]):'var(--leading-control)')+' var(--font-arabic)';
  }
  return prop+':'+v+imp+suffix;
 });
 // Existing aliases stay available to all page CSS.
 if(file.endsWith(path.sep+'design-tokens.css'))s=s.replace('--text-xs:12px;--text-sm:14px;--text-md:16px;--text-lg:20px;--text-xl:28px;--weight-regular:400;--weight-medium:500;--weight-bold:700;','--text-xs:var(--type-caption);--text-sm:var(--type-label);--text-md:var(--type-body);--text-lg:var(--type-card);--text-xl:var(--type-page);');
 if(file.endsWith('.html')&&/<head[\s>]/i.test(s)){const href=path.relative(path.dirname(file),path.join(root,'shared/typography.css')).replaceAll('\\','/');s=s.replace('</head>','<link rel="stylesheet" href="'+href+'">\n</head>');}
 if(s!==before){const rel=path.relative(root,file);fs.mkdirSync(path.dirname(path.join(backup,rel)),{recursive:true});fs.writeFileSync(path.join(backup,rel),before);fs.writeFileSync(file,s);changed.push(rel.replaceAll('\\','/'));}
}
const css=fs.readFileSync('plex-local-faces.css','utf8')+`
/* Nine levels. Rem values respect user font preferences; no second font family. */
:root{--font-arabic:"IBM Plex Sans Arabic",system-ui,sans-serif;--type-caption:.75rem;--type-label:.875rem;--type-table:.9375rem;--type-body:1rem;--type-card:1.125rem;--type-section:1.375rem;--type-page:clamp(1.625rem,1.25rem + 1.2vw,1.875rem);--type-metric:clamp(1.75rem,1.4rem + 1.4vw,2.5rem);--type-hero:clamp(2rem,1.5rem + 2.5vw,3.5rem);--weight-regular:400;--weight-medium:500;--weight-semibold:600;--weight-bold:700;--leading-heading:1.4;--leading-control:1.5;--leading-body:1.75;--leading-long:1.85}
html{font-size:100%;font-family:var(--font-arabic);font-synthesis:none}
body{font-family:var(--font-arabic);font-size:var(--type-body);font-weight:var(--weight-regular);line-height:var(--leading-body)}
button,input,select,textarea{font-family:inherit;font-size:var(--type-body);line-height:var(--leading-control)}
h1,h2,h3,h4,h5,h6{font-family:inherit;font-weight:var(--weight-bold);line-height:var(--leading-heading);letter-spacing:normal;text-transform:none;font-style:normal;text-wrap:balance;overflow-wrap:anywhere}
h1{font-size:var(--type-page)}h2{font-size:var(--type-section)}h3,h4,h5,h6{font-size:var(--type-card)}
p{font-size:var(--type-body);line-height:var(--leading-long);overflow-wrap:anywhere}
small{font-size:var(--type-caption);line-height:var(--leading-control)}label{font-size:var(--type-label);font-weight:var(--weight-medium);line-height:var(--leading-control)}a{font-family:inherit}
table{font-family:inherit;font-variant-numeric:tabular-nums}th{font-size:var(--type-label);font-weight:var(--weight-semibold);line-height:var(--leading-control)}td{font-size:var(--type-table);line-height:var(--leading-body)}
pre,code,kbd,samp{font-family:var(--font-arabic);font-size:var(--type-table);line-height:var(--leading-body)}
em,i{font-style:normal}b,strong{font-weight:var(--weight-semibold)}
.metric-number,.stat-value,.stat-number,.pay-amount,.offer-side strong,.summary-row strong,.detail-meta dd,.request-number{font-variant-numeric:tabular-nums}
.long-text,.service-description,.request-message p,.event-item p,.notice-body{font-size:var(--type-body);line-height:var(--leading-long);overflow-wrap:anywhere}
.sidebar a,.sidebar-link,.side-nav a{font-size:var(--type-label);line-height:var(--leading-control);font-weight:var(--weight-medium)}
.nav-links a,.nav-actions a,.nav-user{font-size:var(--type-label);line-height:var(--leading-control)}
.footer-links a,.footer-contact a,.footer-bottom{font-size:var(--type-label);line-height:var(--leading-body)}
.wf-pill,.status,.request-badge,.count-pill,.chat-count,.client-count-badge,.agent-count-badge,.admin-count-badge{font-family:inherit;font-size:var(--type-caption);font-weight:var(--weight-semibold);line-height:var(--leading-control);font-variant-numeric:tabular-nums}
/* Native controls must remain 16px even when page-specific compact rules apply. */
body :is(input:not([type=checkbox]):not([type=radio]),select,textarea){font-size:var(--type-body);font-family:inherit;line-height:var(--leading-control)}
`;
fs.writeFileSync(path.join(root,'shared/typography.css'),css);changed.push('shared/typography.css');fs.writeFileSync(path.join(root,'docs/typography-changed-files.json'),JSON.stringify(changed,null,2));console.log('Changed '+changed.length+' source files');
