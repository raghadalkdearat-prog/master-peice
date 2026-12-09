/* Public demo identities; this is local navigation, not backend authentication. */
(() => {"use strict";const accounts=[{role:"client",label:"العميل",email:"client@wakeel.test",password:"WakeelClient@123",id:"client-1",path:"Master-Client-Cycle/master-client-dash/client-dash.html"},{role:"agent",label:"الوكيل",email:"agent@wakeel.test",password:"WakeelAgent@123",id:"agent-1",path:"Master-Agent-Cycle/master-agent-dash/dashboard.html"},{role:"admin",label:"مدير المنصة",email:"admin@wakeel.test",password:"WakeelAdmin@123",id:"ADM-1",path:"Master-Admin-Cycle/master-admin-dash/dashboard.html"}],key="wakeel_demo_session_v1";
const root=new URL("../",document.currentScript.src);
function current(){try{const s=JSON.parse(sessionStorage.getItem(key)||localStorage.getItem(key)||"null");if(!s)return null;if(s.expires<=Date.now()||!accounts.some(a=>a.role===s.role&&a.id===s.id)){sessionStorage.removeItem(key);localStorage.removeItem(key);return null;}return s;}catch{return null;}}
const credentialKey="wakeel_admin_credentials_v1";
/* Owner-requested recovery for this local demo; applied once per browser origin. */
(() => {
 const recoveryKey="wakeel_admin_recovery_20261124",adminKey="wakeel_admin_demo_v1";
 let previousAdmin,previousCredential;
 try{
  if(localStorage.getItem(recoveryKey))return;
  previousAdmin=localStorage.getItem(adminKey);
  previousCredential=localStorage.getItem(credentialKey);
  const data=previousAdmin?JSON.parse(previousAdmin):null;
  const admin=data?.admins?.find(a=>a.id==="ADM-1");
  if(admin){admin.email="admin@wakeel.test";localStorage.setItem(adminKey,JSON.stringify(data));}
  localStorage.removeItem(credentialKey);
  localStorage.setItem(recoveryKey,"done");
 }catch{
  try{
   if(previousAdmin!==undefined){if(previousAdmin===null)localStorage.removeItem(adminKey);else localStorage.setItem(adminKey,previousAdmin);}
   if(previousCredential!==undefined){if(previousCredential===null)localStorage.removeItem(credentialKey);else localStorage.setItem(credentialKey,previousCredential);}
  }catch{ /* Storage unavailable: keep the existing login error handling. */ }
 }
})();
function adminEmail(){try{return JSON.parse(localStorage.getItem("wakeel_admin_demo_v1")||"null")?.admins?.find(a=>a.id==="ADM-1")?.email||"admin@wakeel.test";}catch{return "admin@wakeel.test";}}
function credential(){try{return JSON.parse(localStorage.getItem(credentialKey)||"null");}catch{return null;}}
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");
async function passwordHash(password,salt){const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);return hex(await crypto.subtle.deriveBits({name:"PBKDF2",salt:new TextEncoder().encode(salt),iterations:150000,hash:"SHA-256"},key,256));}
async function verifyAdminPassword(password){const saved=credential();return saved?(await passwordHash(password,saved.salt))===saved.hash:password===accounts.find(a=>a.role==="admin").password;}
async function changeAdminPassword(oldPassword,newPassword){try{if(current()?.role!=="admin"&&!window.AdminData?.can("settings.edit"))return {ok:false,error:"الإجراء متاح لمدير المنصة فقط."};if(!await verifyAdminPassword(oldPassword))return {ok:false,error:"كلمة المرور الحالية غير صحيحة."};if(typeof newPassword!=="string"||newPassword.length<8||newPassword.length>128||!/[A-Za-z]/.test(newPassword)||!/[0-9]/.test(newPassword))return {ok:false,error:"استخدم 8 أحرف على الأقل تشمل حروفًا إنجليزية وأرقامًا، وبحد أقصى 128 حرفًا."};const salt=hex(crypto.getRandomValues(new Uint8Array(16))),hash=await passwordHash(newPassword,salt);localStorage.setItem(credentialKey,JSON.stringify({salt,hash}));return {ok:true};}catch{return {ok:false,error:"تعذر حفظ كلمة المرور. شغّل الموقع عبر localhost أو HTTPS وتحقق من التخزين المحلي."};}}
const clientCredentialKey="wakeel_client_credentials_v1";
function clientCredential(){try{return JSON.parse(localStorage.getItem(clientCredentialKey)||"null");}catch{return null;}}
async function verifyClientPassword(password){const saved=clientCredential();return saved?(await passwordHash(password,saved.salt))===saved.hash:password===accounts.find(a=>a.role==="client").password;}
async function changeClientPassword(oldPassword,newPassword){try{if(current()?.role!=="client")return {ok:false,error:"سجّل الدخول بحساب العميل أولًا لتغيير كلمة المرور."};if(!await verifyClientPassword(oldPassword))return {ok:false,error:"كلمة المرور الحالية غير صحيحة."};if(typeof newPassword!=="string"||newPassword.length<8||newPassword.length>128||!/[A-Za-z]/.test(newPassword)||!/[0-9]/.test(newPassword))return {ok:false,error:"استخدم 8 أحرف على الأقل تشمل حروفًا إنجليزية وأرقامًا، وبحد أقصى 128 حرفًا."};const salt=hex(crypto.getRandomValues(new Uint8Array(16))),hash=await passwordHash(newPassword,salt);localStorage.setItem(clientCredentialKey,JSON.stringify({salt,hash}));return {ok:true};}catch{return {ok:false,error:"تعذر حفظ كلمة المرور. شغّل الموقع عبر localhost أو HTTPS وتحقق من التخزين المحلي."};}}

const agentCredentialKey="wakeel_agent_credentials_v1";
function agentCredential(){try{return JSON.parse(localStorage.getItem(agentCredentialKey)||"null");}catch{return null;}}
async function verifyAgentPassword(password){const saved=agentCredential();return saved?(await passwordHash(password,saved.salt))===saved.hash:password===accounts.find(a=>a.role==="agent").password;}
async function changeAgentPassword(oldPassword,newPassword){try{if(current()?.role!=="agent")return {ok:false,error:"سجّل الدخول بحساب الوكيل أولًا لتغيير كلمة المرور."};if(!await verifyAgentPassword(oldPassword))return {ok:false,error:"كلمة المرور الحالية غير صحيحة."};if(typeof newPassword!=="string"||newPassword.length<8||newPassword.length>128||!/[A-Za-z]/.test(newPassword)||!/[0-9]/.test(newPassword))return {ok:false,error:"استخدم 8 أحرف على الأقل تشمل حروفًا إنجليزية وأرقامًا، وبحد أقصى 128 حرفًا."};const salt=hex(crypto.getRandomValues(new Uint8Array(16))),hash=await passwordHash(newPassword,salt);localStorage.setItem(agentCredentialKey,JSON.stringify({salt,hash}));return {ok:true};}catch{return {ok:false,error:"تعذر حفظ كلمة المرور. شغّل الموقع عبر localhost أو HTTPS وتحقق من التخزين المحلي."};}}

function establish(account,remember){const s={role:account.role,id:account.id,createdAt:new Date().toISOString(),expires:Date.now()+(remember?7*86400000:12*3600000)};
try{sessionStorage.removeItem(key);localStorage.removeItem(key);(remember?localStorage:sessionStorage).setItem(key,JSON.stringify(s));}catch{return {ok:false,error:"تعذر حفظ جلسة الدخول في المتصفح."};}
window.WakeelData?.recordSession(account.role,"login");return {ok:true,session:s,url:new URL(account.path,root).href};}

function login(email,password,remember=false){const agentAccount=accounts.find(a=>a.role==="agent");if(String(email).trim().toLowerCase()===agentAccount.email&&agentCredential())return verifyAgentPassword(password).then(valid=>valid?establish(agentAccount,remember):{ok:false,error:"البريد الإلكتروني أو كلمة المرور غير صحيحة."}).catch(()=>({ok:false,error:"تعذر التحقق من كلمة المرور."}));const normalized=String(email).trim().toLowerCase(),admin=accounts.find(a=>a.role==="admin"),client=accounts.find(a=>a.role==="client");if(normalized===client.email&&clientCredential())return verifyClientPassword(password).then(valid=>valid?establish(client,remember):{ok:false,error:"البريد الإلكتروني أو كلمة المرور غير صحيحة."}).catch(()=>({ok:false,error:"تعذر التحقق من كلمة المرور."}));if(normalized===adminEmail().toLowerCase()&&credential())return verifyAdminPassword(password).then(valid=>valid?establish(admin,remember):{ok:false,error:"البريد الإلكتروني أو كلمة المرور غير صحيحة."}).catch(()=>({ok:false,error:"تعذر التحقق من كلمة المرور."}));const account=accounts.find(a=>(a.role==="admin"?adminEmail():a.email).toLowerCase()===normalized&&a.password===password);return account?establish(account,remember):{ok:false,error:"البريد الإلكتروني أو كلمة المرور غير صحيحة."};}
function logout(){const session=current();if(session)window.WakeelData?.recordSession(session.role,"logout");sessionStorage.removeItem(key);localStorage.removeItem(key);}
window.WakeelSession={get accounts(){return accounts.map(a=>a.role==="admin"?{...a,email:adminEmail(),password:credential()?"":a.password}:a.role==="client"?{...a,password:clientCredential()?"":a.password}:a.role==="agent"?{...a,password:agentCredential()?"":a.password}:{...a});},changeAgentPassword,changeClientPassword,changeAdminPassword,current,login,logout,root:root.href};
document.addEventListener("click",ev=>{const link=ev.target.closest("a");if(link&&link.matches(".nav-logout,.sidebar-logout,.logout,.mobile-nav-cta")&&new URL(link.href,location.href).pathname.endsWith("/master-login/login.html"))logout();});
})();
