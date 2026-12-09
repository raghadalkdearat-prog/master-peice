const fs=require('fs'),path=require('path');
const root=path.resolve('The-Master-Peice');
function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)]);}
const all=files(root),vars={};
const sidebar=/\.(?:sidebar(?:-bottom)?|side-nav|nav-caption(?:-second)?|nav-item|nav-pill|support-widget|support-illustration|client-switch|logout|notify-dot)(?![\w-])/;
function cleanCSS(s){return s.replace(/([^{}]+)\{([^{}]*)\}/g,(full,sel,body)=>{if(sel.trim()===':root'){for(const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g))vars[m[1]]??=m[2].trim();return '';}const keep=sel.split(',').filter(x=>!sidebar.test(x));return keep.length?keep.join(',')+'{'+body+'}':'';}).replace(/font-family\s*:[^;}]+/gi,'font-family:var(--font-arabic)').replace(/@import\s+url\([^;]*fonts.googleapis[^;]*;/g,'');}
for(const f of all.filter(f=>f.endsWith('.css')))fs.writeFileSync(f,cleanCSS(fs.readFileSync(f,'utf8')));
for(const f of all.filter(f=>f.endsWith('.html'))){let s=fs.readFileSync(f,'utf8');if(!/<html\b/i.test(s))continue;const rel=path.relative(path.dirname(f),path.join(root,'shared')).replaceAll('\\','/');s=s.replace(/<link\b[^>]*https:\/\/fonts\.(?:googleapis|gstatic)\.com[^>]*>/gi,'');s=s.replace(/<aside\b[^>]*class="sidebar"[^>]*>[\s\S]*?<\/aside>/g,'<aside class="sidebar" id="sidebar" aria-label="القائمة الجانبية"></aside>');s=s.replace(/<[^>]+(?:href|src)="car-details-layout\.(?:css|js)"[^>]*>(?:<\/script>)?/g,'');s=s.replace('</head>',`<link rel="stylesheet" href="${rel}/design-tokens.css">\n<link rel="stylesheet" href="${rel}/sidebar.css">\n<script defer src="${rel}/sidebar.js"></script>\n<script defer src="${rel}/service-details.js"></script>\n</head>`);fs.writeFileSync(f,s);}
const aliases={'--navy':'--color-navy','--blue':'--color-blue','--teal':'--color-teal','--ink':'--color-ink','--page':'--color-canvas','--edge':'--color-border','--sub':'--color-muted','--muted':'--color-muted','--border':'--color-border','--sidebar':'--sidebar-size','--sidebar-width':'--sidebar-size'};
for(const k of Object.keys(vars)){if(/-(navy|deep|ink)$/.test(k)&&k.startsWith('--c'))aliases[k]='--color-navy';if(/-blue$/.test(k))aliases[k]='--color-blue';if(/-teal$/.test(k))aliases[k]='--color-teal';if(/-(line|border)$/.test(k)&&k.startsWith('--c'))aliases[k]='--color-border';}
fs.writeFileSync(path.join(root,'shared/design-tokens.css'),`/* One font request and one token source for all roles. */
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap');
:root{--font-arabic:"IBM Plex Sans Arabic",sans-serif;--color-navy:#163A5F;--color-blue:#2563EB;--color-teal:#14B8A6;--color-ink:#192C45;--color-muted:#65788e;--color-canvas:#F6F8FC;--color-border:#DFE8F1;--sidebar-size:245px;
--text-xs:12px;--text-sm:14px;--text-md:16px;--text-lg:20px;--text-xl:28px;--weight-regular:400;--weight-medium:500;--weight-bold:700;
--space-1:4px;--space-2:8px;--space-3:12px;--space-4:16px;--space-6:24px;--space-8:32px;--radius-sm:8px;--radius-md:14px;--radius-lg:20px;--shadow-card:0 12px 34px rgba(18,50,88,.065);
${Object.entries(vars).map(([k,v])=>k+':'+(aliases[k]?'var('+aliases[k]+')':v)+';').join('\n')}
}
html,body,button,input,select,textarea{font-family:var(--font-arabic)}
:where(button,.button,.wf-button,.primary-action,.secondary-action){border-radius:var(--radius-sm);font-weight:var(--weight-bold);min-height:42px}
:where(input:not([type=checkbox]):not([type=radio]),select,textarea){border:1px solid var(--color-border);border-radius:var(--radius-sm);padding:10px 12px;max-width:100%}
:where(button,a,input,select,textarea):focus-visible{outline:3px solid var(--color-blue);outline-offset:3px}
:where(.panel,.rd-card,.metric,.request-card){border:1px solid var(--color-border);border-radius:var(--radius-md);background:white;box-shadow:var(--shadow-card)}
:where(table){border-collapse:collapse;width:100%}:where(th,td){padding:12px;text-align:start;border-bottom:1px solid var(--color-border)}
[hidden]{display:none!important}
.service-details{overflow-wrap:anywhere}.service-details h2{color:var(--color-navy);font-size:var(--text-lg)}.service-details dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.service-details dt{color:var(--color-muted);font-size:var(--text-sm)}.service-details dd{margin:5px 0;font-weight:600}.service-details .service-description{white-space:pre-wrap;line-height:1.9}.service-timeline{display:grid;gap:12px;padding-inline-start:24px}.service-timeline .done{color:#087b65}.service-timeline [aria-current=step]{font-weight:700;color:var(--blue)}
@media(max-width:600px){.service-details dl{grid-template-columns:1fr}}
`);
const colors={draft:['#eef2f7','#526277'],published:['#eaf1ff','#245dc2'],'awaiting-payment':['#fff4db','#855600'],active:['#ddf6f2','#087b65'],completed:['#e6f5e9','#26733b'],suspended:['#fff0df','#9a4b10'],cancelled:['#f1f2f5','#626775'],blocked:['#ffe9ed','#b42343'],paid:['#e6f5e9','#26733b'],failed:['#ffe9ed','#b42343'],processing:['#eaf1ff','#245dc2'],pending:['#fff4db','#855600'],refunded:['#f1eaff','#7141a3'],held:['#fff4db','#855600'],settled:['#e6f5e9','#26733b'],accepted:['#e6f5e9','#26733b'],rejected:['#ffe9ed','#b42343']};
for(const [status,[bg,fg]] of Object.entries(colors))fs.appendFileSync(path.join(root,'shared/design-tokens.css'),`\n.status.${status},.status-${status},.wf-badge.${status},[data-status="${status}"]{background:${bg}!important;color:${fg}!important;border-color:${fg}33!important}\n`);
// Shared sidebar is now the sole owner of role navigation.
const client=path.join(root,'Master-Client-Cycle/wakeel-client-links.js');let s=fs.readFileSync(client,'utf8');s=s.replace('navs=document.querySelectorAll(".sidebar .side-nav")','navs=[]');s=s.replace(/font:700 11px Arial/g,'font:700 11px var(--font-arabic)');fs.writeFileSync(client,s);
for(const f of all.filter(f=>f.endsWith('.js'))){let t=fs.readFileSync(f,'utf8').replace(/font:700 11px Arial/g,'font:700 11px var(--font-arabic)');fs.writeFileSync(f,t);}
const dash=path.join(root,'Master-Client-Cycle/master-client-dash/client-dash.html');s=fs.readFileSync(dash,'utf8').replace(/href="#updates"/g,'href="../master-notifications/notifications.html"').replace(/(<div class="metric-number">)[^<]+/g,'$1—');fs.writeFileSync(dash,s);
