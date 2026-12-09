/* Source-backed Jordan service catalogue. Central entities are distinct from local branches. */
(() => {"use strict";const data=JSON.parse(document.getElementById("wakeel-catalogue-data").textContent);
const get=(list,id)=>data[list].find(x=>x.id===id);
window.WakeelCatalogue={...data,get,
departmentsFor:(ministry,province)=>data.departments.filter(d=>d.ministry===ministry&&(!d.city||d.city===province)),
servicesFor:department=>{const d=get("departments",department);return d?data.services.filter(s=>s.group===d.group):[];},
searchText:s=>String(s).normalize("NFKD").replace(/[\u064b-\u065f\u0670]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").toLowerCase()
};})();