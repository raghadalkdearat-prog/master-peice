(() => {"use strict";const form=document.getElementById("loginForm"),email=document.getElementById("email"),password=document.getElementById("password"),error=document.getElementById("loginError"),button=form.querySelector(".login-btn");
document.querySelector(".show-password").addEventListener("click",ev=>{const reveal=password.type==="password";password.type=reveal?"text":"password";ev.currentTarget.setAttribute("aria-pressed",String(reveal));ev.currentTarget.setAttribute("aria-label",reveal?"إخفاء كلمة المرور":"إظهار كلمة المرور");});
form.addEventListener("submit",async ev=>{ev.preventDefault();error.hidden=true;button.disabled=true;const result=await WakeelSession.login(email.value,password.value,form.elements.remember.checked);if(!result.ok){button.disabled=false;error.textContent=result.error;error.hidden=false;return;}password.value="";button.disabled=true;
const rawNext=new URLSearchParams(location.search).get("next");
let destination=result.url;
if(rawNext){
  try{
    const root=new URL(WakeelSession.root);
    const candidate=new URL(rawNext,root);
    const relative=candidate.pathname.slice(root.pathname.length);
    const role=result.session.role;
    const allowed=role==="agent"
      ? /^Master-Agent-Cycle\/master-agent-(?:requests\/requests|request-details\/request-details)\.html$/.test(relative)
      : role==="client"
        ? /^Master-Client-Cycle\/(?:master-creat-request\/creat-request|master-daleel\/daleel|master-car\/car|master-property\/property)\.html$/.test(relative)
        : false;
    if(candidate.origin===root.origin&&candidate.pathname.startsWith(root.pathname)&&allowed) destination=candidate.href;
  }catch{ /* Keep the user's normal role dashboard as fallback. */ }
}
location.assign(destination);});
})();
