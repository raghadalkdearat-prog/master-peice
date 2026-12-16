(() => {
    const form = document.getElementById("passwordResetForm");
    form.querySelectorAll(".recovery-password-toggle").forEach(button => {
        const input = document.getElementById(button.getAttribute("aria-controls"));
        button.hidden = false;
        button.addEventListener("click", () => {
            const reveal = input.type === "password";
            input.type = reveal ? "text" : "password";
            button.setAttribute("aria-pressed", String(reveal));
        });
    });

    const confirmingEmail = form.dataset.recoveryMode === "confirm";
    const fragment = new URLSearchParams(window.location.hash.slice(1));
    if (fragment.has("id") || fragment.has("token")) {
        form.elements.userId.value = fragment.get("id") || "";
        form.elements.token.value = fragment.get("token") || "";
        if (!confirmingEmail) {
            history.replaceState(null, "", window.location.pathname);
        }
    }

    const valid = Boolean(form.elements.userId.value && form.elements.token.value);
    form.querySelector('button[type="submit"]').disabled = !valid;
    if (!valid && !form.querySelector(".login-error:not([hidden])")) {
        const error = document.getElementById("recoveryLinkError");
        error.textContent = confirmingEmail
            ? "افتح رابط التأكيد كاملًا من رسالة البريد، أو اطلب رابطًا جديدًا."
            : "افتح رابط الاستعادة من رسالة البريد، أو اطلب رابطًا جديدًا.";
        error.hidden = false;
    }
})();
