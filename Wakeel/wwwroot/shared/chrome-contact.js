/* Shared profile avatar. */
(() => {"use strict";
const role=()=>new URL(document.baseURI).pathname.includes("/Master-Admin-Cycle/")?"admin":new URL(document.baseURI).pathname.includes("/Master-Agent-Cycle/")?"agent":"client";
function profile(){const r=role();return r==="admin"?(window.AdminData?.actor||{name:"مدير المنصة",email:"admin@wakeel.test"}):WakeelData.profile(r);}
function refresh(){const p=profile(),name=p.fullName||p.name||"حسابي";document.querySelectorAll("#shared-navbar .nav-user").forEach(a=>{a.classList.add("profile-orb");a.setAttribute("aria-label","الملف الشخصي — "+name);a.title=name;const monogram=a.querySelector(".profile-monogram");if(monogram)monogram.textContent=name.trim().split(/\s+/).slice(0,2).map(v=>v[0]).join("");a.querySelector(".profile-name")?.setAttribute("data-role",role());});
}
document.addEventListener("wakeel:shared-ready",refresh);window.addEventListener("wakeel:change",refresh);
const node=document.getElementById("shared-navbar");if(node)new MutationObserver(refresh).observe(node,{childList:true});refresh();
})();