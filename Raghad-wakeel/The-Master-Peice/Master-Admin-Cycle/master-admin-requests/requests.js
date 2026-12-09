
(() => {
const D=AdminData,U=AdminUI;if(!U.guard("requests.view"))return;
U.$("category").innerHTML="<option value=\"all\">كل الخدمات</option><option value=\"transaction\">خلّص معاملتك</option><option value=\"daleel\">دليلك</option><option value=\"car-marketing\">سوّق سيارتك</option><option value=\"property-marketing\">سوّق عقارك</option>";U.$("city").innerHTML='<option value="all">كل المحافظات</option>'+WakeelAccount.provinces.map(p=>'<option value="'+p.id+'">'+p.name+'</option>').join('');
const initial=new URLSearchParams(location.search).get("status");if(["open","active","completed","suspended","cancelled"].includes(initial))U.$("status").value=initial;
function render(){const s=D.state,q=U.$("search").value.trim().toLowerCase(),status=U.$("status").value,category=U.$("category").value,city=U.$("city").value;
U.metrics([["كل المعاملات",s.requests.length,"file"],["بانتظار العروض",s.requests.filter(r=>r.status==="open").length,"offer"],["قيد التنفيذ",s.requests.filter(r=>r.status==="active").length,"clock"],["مكتملة",s.requests.filter(r=>r.status==="completed").length,"check"]]);
const rows=s.requests.filter(r=>(status==="all"||r.status===status)&&WakeelData.matchesRequest(r,category,city,q));
U.$("requestsTable").innerHTML=U.requestTable(rows);
}U.bindFilters(["search","status","category","city"],render);window.addEventListener("wakeel:change",render);render();
})();
