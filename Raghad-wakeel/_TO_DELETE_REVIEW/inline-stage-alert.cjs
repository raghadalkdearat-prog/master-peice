const fs=require('fs'),path=require('path');const root='The-Master-Peice';function edit(f,fn){f=path.join(root,f);fs.writeFileSync(f,fn(fs.readFileSync(f,'utf8')));}
edit('shared/service-details.js',s=>{
 s=s.replace("      return '<li class=\"track-step '","      const unread=notes.filter(n=>!n.readBy?.client),target=unread[0]||notes.at(-1);\n      const title=role==='client'&&target?'<button type=\"button\" class=\"stage-title-button\" data-stage-note=\"'+esc(target.id)+'\" aria-label=\"'+esc(label)+(unread.length?'، '+unread.length+' تحديثات غير مقروءة':'، عرض تحديثات المرحلة')+'\"><strong>'+esc(label)+'</strong>'+(unread.length?'<span class=\"stage-alert\" aria-hidden=\"true\">!</span>':'')+'</button>':'<strong>'+esc(label)+'</strong>';\n      return '<li class=\"track-step '");
 s=s.replace("<div class=\"stage-content\"><strong>'+esc(label)+'</strong>'","<div class=\"stage-content\">'+title");
 s=s.replace(/\+notes\.map\(n=>[\s\S]*?\.join\(''\)\+'<\/div><\/li>';/,"+'</div></li>';");return s;
});
edit('shared/communication-ui.js',s=>s.replace('behavior:"instant"});\n}', 'behavior:"instant"});if(target&&noteId)D.readMessages(requestId,role,[noteId]);\n}').replace('behavior:"instant"});\r\n}', 'behavior:"instant"});if(target&&noteId)D.readMessages(requestId,role,[noteId]);\r\n}'));
fs.appendFileSync(path.join(root,'shared/design-tokens.css'),`\n/* Inline stage update entry; timeline geometry is unchanged. */
.service-timeline .stage-title-button{display:inline-flex;align-items:center;gap:8px;max-width:100%;min-height:0;margin:0;padding:0;border:0;border-radius:4px;background:transparent;color:inherit;font:inherit;text-align:start;cursor:pointer;box-shadow:none}
.service-timeline .stage-title-button strong{font-size:15px;color:inherit}.service-timeline .stage-title-button .stage-alert{width:20px;height:20px;font-size:14px;line-height:1;flex:none}.service-timeline .stage-title-button:hover strong{text-decoration:underline;text-underline-offset:4px}
`);
