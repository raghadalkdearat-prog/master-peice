const fs=require('fs');const p='The-Master-Peice/shared/service-details.js';let s=fs.readFileSync(p,'utf8');
s=s.replace('  function timeline(request,role){','  const presentedTimelines=new Set();\n  function timeline(request,role){');
s=s.replace("    return '<ol class=\"service-timeline\" aria-label=\"مراحل الطلب\">'+labels.map",`    const presentationKey=r.id+':'+role,entrance=!presentedTimelines.has(presentationKey);presentedTimelines.add(presentationKey);
    return '<span class="tracking-progress" aria-label="'+Math.min(active,7)+' من 7 مراحل مكتملة"><b dir="ltr">'+Math.min(active,7)+' / 7</b></span><ol class="service-timeline'+(entrance?' tracking-enter':'')+'" aria-label="مراحل الطلب">'+labels.map`);
const old=`+'" data-stage="'+keys[i]+'"'+(current?' aria-current="step"':'')+'><span class="stage-marker" aria-hidden="true">'+(done?'✓':i+1)+'</span><div class="stage-content"><span class="stage-icon" aria-hidden="true">'+stageIcon(icons[keys[i]])+'</span>'+title`;
const next=`+(status==='completed'&&i===6?' final-step':'')+'" data-stage="'+keys[i]+'" style="--step-index:'+i+'" title="'+esc(label)+'"'+(current?' aria-current="step"':'')+'><span class="stage-marker" aria-hidden="true"><span class="stage-icon">'+stageIcon(icons[keys[i]])+'</span>'+(done?'<span class="stage-check">'+stageIcon('check')+'</span>':'')+'</span><div class="stage-content">'+title`;
if(!s.includes(old))throw Error('Missing timeline template');s=s.replace(old,next);fs.writeFileSync(p,s);
fs.appendFileSync('The-Master-Peice/shared/design-tokens.css',`
/* Refined tracking only: existing primary, accent, surface and neutral tokens. */
:is(#tracking,.panel:has(.service-timeline)){position:relative;border-radius:var(--radius-md);box-shadow:var(--shadow-card)}
#tracking.rd-card{padding:14px 18px}
:is(#tracking .rd-card-head,.panel:has(.service-timeline)>.panel-heading){padding:0 0 9px;margin:0 0 4px;border-bottom:1px solid var(--color-border);padding-inline-end:65px}
.panel:has(.service-timeline)>.panel-heading{margin:14px 18px 0}
.panel:has(.service-timeline)>.panel-body{padding:8px 18px 14px}
:is(#tracking,.panel:has(.service-timeline)) h2{font-size:15px;font-weight:600;letter-spacing:0;line-height:1.5;margin:0;color:var(--color-navy)}
#tracking .rd-card-head p{font-size:12px;line-height:1.5;margin:3px 0 0;color:var(--color-muted)}
.tracking-progress{position:absolute;inset-inline-end:18px;top:15px;padding:3px 9px;border-radius:var(--radius-sm);background:color-mix(in srgb,var(--color-blue) 7%,var(--color-canvas));border:1px solid color-mix(in srgb,var(--color-blue) 16%,var(--color-border));color:var(--color-blue);font-size:12px;font-variant-numeric:tabular-nums}
.tracking-progress b{font-weight:500}
.service-timeline{padding:12px 0 4px!important;scroll-padding-inline:8px;gap:0}
.service-timeline .track-step{min-height:76px;gap:7px;flex:1 0 0;min-width:100px;color:var(--color-muted)!important}
.service-timeline .track-step::before{top:15px;height:2px;background:var(--color-border);transform-origin:right center}
.service-timeline .done::before{background:linear-gradient(to left,var(--color-blue),color-mix(in srgb,var(--color-blue) 65%,var(--color-teal)))}
.service-timeline .stage-marker{width:30px;height:30px;position:relative;border:1px solid var(--color-border);background:var(--color-canvas);color:var(--color-muted);box-shadow:none;transition:transform .18s ease,box-shadow .18s ease}
.service-timeline .stage-marker .stage-icon{width:16px;height:16px;margin:0;display:grid;place-items:center}
.service-timeline .stage-icon svg,.service-timeline .stage-check svg{width:100%;height:100%}
.service-timeline .done .stage-marker{background:color-mix(in srgb,var(--color-blue) 9%,var(--color-canvas));color:var(--color-blue);border-color:color-mix(in srgb,var(--color-blue) 22%,var(--color-border))}
.service-timeline .stage-check{position:absolute;inset-inline-end:-3px;bottom:-2px;width:12px;height:12px;display:grid;place-items:center;border-radius:50%;padding:1px;background:var(--color-canvas);color:var(--color-blue);border:1px solid color-mix(in srgb,var(--color-blue) 22%,var(--color-border))}
.service-timeline :is(.now,.final-step) .stage-marker{background:var(--color-blue);border-color:var(--color-blue);color:var(--color-canvas);box-shadow:0 0 0 4px color-mix(in srgb,var(--color-blue) 10%,transparent),0 3px 9px color-mix(in srgb,var(--color-teal) 16%,transparent)}
.service-timeline .stage-content,.service-timeline .now .stage-content{padding:0 3px;background:transparent;border-radius:var(--radius-sm)}
.service-timeline .stage-content>strong,.service-timeline .stage-title-button strong{font-size:12px;line-height:1.6;font-weight:500;color:var(--color-muted)}
.service-timeline :is(.now,.final-step) .stage-content>strong,.service-timeline :is(.now,.final-step) .stage-title-button strong{font-weight:600;color:var(--color-navy)}
.service-timeline .stage-current-label{font-size:11px;line-height:1.4;margin-top:2px;color:var(--color-blue)}
.service-timeline .stage-alert{width:15px;height:15px;font-size:11px}.service-timeline .stage-title-button{gap:4px}
.service-timeline .track-step:hover .stage-marker,.service-timeline .track-step:focus-within .stage-marker{transform:translateY(-2px)}
.service-timeline .stage-title-button:focus-visible{outline:2px solid var(--color-blue);outline-offset:3px}
.service-timeline.tracking-enter .stage-marker{animation:tracking-node-in .4s ease both;animation-delay:calc(var(--step-index)*45ms)}
.service-timeline.tracking-enter .done::before{animation:tracking-line-in .5s ease both;animation-delay:calc(var(--step-index)*45ms)}
@keyframes tracking-node-in{from{opacity:0;transform:translateY(5px) scale(.94)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes tracking-line-in{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media(max-width:800px){.service-timeline .track-step{flex:1 0 108px;min-width:108px}.service-timeline{overflow-x:auto;overscroll-behavior-inline:contain}}
@media(prefers-reduced-motion:reduce){.service-timeline.tracking-enter .stage-marker,.service-timeline.tracking-enter .done::before{animation:none}.service-timeline .stage-marker{transition:none}.service-timeline .track-step:hover .stage-marker,.service-timeline .track-step:focus-within .stage-marker{transform:none}}
`);
