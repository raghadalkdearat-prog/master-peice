(() => {"use strict";const D=AdminData,U=AdminUI;if(!U.guard("audit.view"))return;
const kinds={user:"مستخدم / حساب",agent:"وكيل",ticket:"تذكرة",request:"معاملة",payment:"عملية دفع"};
function render(){const q=U.$("search").value.trim().toLowerCase(),actor=U.$("actor").value,entity=U.$("entity").value,all=D.auditEntries,actors=new Map(all.map(a=>[a.actor,a.actorName]));actors.set("ADM-1","مدير المنصة");U.$("actor").replaceChildren(new Option("الكل","all"));U.options("actor",[...actors]);U.$("actor").value=actors.has(actor)?actor:"all";
const rows=all.filter(a=>(actor==="all"||a.actor===actor)&&(entity==="all"||a.entity===entity)&&(a.reason+" "+a.actorName+" "+a.target+" "+a.action).toLowerCase().includes(q));
U.$("auditTable").innerHTML=U.table(["وقت الإجراء","صاحب الإجراء","نوع السجل","الإجراء","تفاصيل"],rows.map(a=>[U.date(a.date),U.esc(a.actorName),'<strong>'+U.esc(kinds[a.entity])+'</strong><small>'+U.esc(a.target)+'</small>',U.esc(a.reason),'<button class="button secondary" data-log="'+U.esc(a.id)+'" type="button">عرض التفاصيل</button>']));}
U.$("auditTable").addEventListener("click",ev=>{
  const b=ev.target.closest("[data-log]");if(!b)return;
  const a=D.auditEntries.find(a=>a.id===b.dataset.log);if(!a)return;
  U.openDialog("تفاصيل الإجراء",'<dl class="detail-meta"><div><dt>صاحب الإجراء</dt><dd>'+U.esc(a.actorName)+'</dd></div><div><dt>التاريخ والوقت</dt><dd>'+U.esc(U.dateTime(a.date))+'</dd></div><div><dt>السجل</dt><dd>'+U.esc(kinds[a.entity]||a.entity)+'</dd></div><div><dt>سبب الإجراء</dt><dd class="long-text">'+U.esc(a.reason)+'</dd></div></dl>');
});
U.bindFilters(["search","actor","entity"],render);window.addEventListener("wakeel:change",render);render();})();