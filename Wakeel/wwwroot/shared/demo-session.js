(() => {
  "use strict";
  const root = new URL("../", document.currentScript.src);
  async function post(action, fields) {
    try {
      const tokenResponse = await fetch(new URL("account/token", root), {cache: "no-store"});
      const {token} = await tokenResponse.json();
      const response = await fetch(new URL("account/" + action, root), {
        method: "POST", headers: {RequestVerificationToken: token}, body: new URLSearchParams(fields)
      });
      return await response.json();
    } catch {
      return {ok: false, error: "تعذّر الاتصال بالخادم. أعد المحاولة."};
    }
  }
  const changePassword = (oldPassword, newPassword) => post("password", {oldPassword, newPassword});
  window.WakeelSession = {
    root: root.href, login: (email, password, remember) => post("login", {email, password, remember}),
    register: fields => post("register", fields),
    changeAgentPassword: changePassword, changeClientPassword: changePassword, changeAdminPassword: changePassword
  };
  document.addEventListener("click", async event => {
    const link = event.target.closest("a.logout,a.nav-logout,a.sidebar-logout,a.mobile-nav-cta");
    if (!link || !new URL(link.href).pathname.endsWith("/master-login/login.html")) return;
    event.preventDefault();
    if ((await post("logout", {})).ok) location.assign(link.href);
  });
})();
