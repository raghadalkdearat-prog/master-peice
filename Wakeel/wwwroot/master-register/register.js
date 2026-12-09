(() => {"use strict";const form=document.getElementById("registerForm"),password=document.getElementById("password"),confirmation=document.getElementById("confirmPassword"),message=document.getElementById("registrationMessage");
document.querySelectorAll(".show-password").forEach(button=>button.addEventListener("click",()=>{const input=document.getElementById(button.dataset.for),reveal=input.type==="password";input.type=reveal?"text":"password";button.setAttribute("aria-pressed",String(reveal));button.setAttribute("aria-label",reveal?"إخفاء كلمة المرور":"إظهار كلمة المرور");}));
function match(){confirmation.setCustomValidity(confirmation.value&&confirmation.value!==password.value?"كلمتا المرور غير متطابقتين.":"");}
password.addEventListener("input",match);confirmation.addEventListener("input",match);
form.addEventListener("submit", async event => {
  event.preventDefault(); match();
  if (!form.reportValidity()) return;
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  const result = await WakeelSession.register(new FormData(form));
  if (result.ok) location.assign(result.url);
  else { message.textContent = result.error; button.disabled = false; }
});
})();
