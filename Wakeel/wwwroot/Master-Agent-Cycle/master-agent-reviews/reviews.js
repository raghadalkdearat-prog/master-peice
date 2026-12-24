(() => {const D=AgentData,U=AgentUI;
function render(){const all=D.state.reviews,average=all.length?(all.reduce((n,r)=>n+r.rating,0)/all.length).toFixed(1):"—";U.metrics([["التقييم العام",average,"star"],["التقييمات المستلمة",all.length,"message"],["تقييمات بخمس نجوم",all.filter(r=>r.rating===5).length,"star"],["معاملات مكتملة",D.state.requests.filter(r=>r.status==="completed"&&D.offer(r.id)?.status==="accepted").length,"check"]]);
const q=U.$("search").value.trim().toLowerCase(),rating=U.$("rating").value,rows=all.filter(x=>{const r=D.request(x.request);return(rating==="all"||String(x.rating)===rating)&&(x.title+" "+x.comment+" "+r?.title+" "+r?.client).toLowerCase().includes(q);}).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
U.$("reviewsList").innerHTML=rows.length?rows.map(x=>{
 const r=D.request(x.request), requestTitle=r?.title||x.request;
 const distinctTitle=x.title&&WakeelCatalogue.searchText(x.title)!==WakeelCatalogue.searchText(requestTitle);
 return '<article class="review-card agent-review-entry"><header class="agent-review-heading"><div><h3>'+U.esc(requestTitle)+'</h3><p>'+U.esc(r?.client||"عميل وكيل")+' · '+U.date(x.updatedAt||x.date)+'</p></div>'+
  '<div class="agent-review-score"><span class="stars" aria-hidden="true">'+"★".repeat(x.rating)+"☆".repeat(5-x.rating)+'</span><strong dir="ltr">'+x.rating+' / 5</strong></div></header>'+
  '<div class="agent-review-copy" translate="no">'+(distinctTitle?'<strong>'+U.esc(x.title)+'</strong>':'')+'<p>'+U.esc(x.comment)+'</p></div>'+
  '<a class="text-action" href="'+U.href("request-details",x.request)+'">تفاصيل المعاملة</a></article>';
}).join(""):U.empty("لا توجد تقييمات مطابقة","تظهر هنا آراء العملاء عن معاملاتك المكتملة.");}
U.$("search").addEventListener("input",render);U.$("rating").addEventListener("change",render);window.addEventListener("wakeel:change",render);render();})();
