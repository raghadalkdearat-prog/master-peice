(() => {
  "use strict";
  let sdkPromise;
  function loadSdk(clientId) {
    if (window.paypal?.Buttons) return Promise.resolve(window.paypal);
    if (sdkPromise) return sdkPromise;
    sdkPromise = new Promise((resolve,reject) => {
      const url = new URL("https://www.paypal.com/sdk/js");
      url.search = new URLSearchParams({
        "client-id":clientId, currency:"USD", intent:"capture", components:"buttons"
      });
      const script = document.createElement("script");
      script.src = url.href;
      const fail = () => {
        script.remove();
        sdkPromise = null;
        reject(new Error("تعذّر تحميل زر PayPal. حاوِل مرة أخرى."));
      };
      script.onerror = fail;
      script.onload = () => window.paypal?.Buttons ? resolve(window.paypal) : fail();
      document.head.append(script);
    });
    return sdkPromise;
  }

  function mount(root, {clientId,token,route,order,capturePending,onResult,onCancel}) {
    const container = root.querySelector("#paypal-button-container");
    const status = root.querySelector("#paypalStatus");
    const resume = root.querySelector("#paypalResume");
    const cancel = root.querySelector("#paypalCancel");
    let activeOrder = order;
    let working = false;

    async function post(action, body = {}) {
      const response = await fetch(route + "/" + action, {
        method:"POST",
        headers:{"Content-Type":"application/json",RequestVerificationToken:token},
        body:JSON.stringify(body)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !Object.keys(result).length)
        throw new Error(result.error || "تعذّر الاتصال بخدمة الدفع. حاوِل مرة أخرى.");
      return result;
    }

    async function capture(approvedOrder) {
      if (working) return;
      working = true;
      resume.disabled = true;
      try {
        status.textContent = "جارٍ التحقق من الدفعة عبر PayPal…";
        const result = await post("capture", {order:approvedOrder});
        if (onResult(result.state)) return;
        status.textContent = "الدفعة قيد التحقق. يمكنك متابعة حالتها من هذه الصفحة.";
      } catch (error) {
        status.textContent = error.message;
      } finally {
        working = false;
        resume.hidden = false;
        resume.disabled = false;
        cancel.hidden = true;
      }
    }

    async function cancelOrder(expectedOrder) {
      if (working) return;
      working = true;
      cancel.disabled = true;
      try {
        const result = await post("cancel", {order:expectedOrder || null});
        onCancel(result.state);
      } catch (error) {
        status.textContent = error.message;
      } finally {
        working = false;
        cancel.disabled = false;
      }
    }

    resume.addEventListener("click", () => capture(activeOrder || null));
    cancel.addEventListener("click", () => cancelOrder(activeOrder));
    if (capturePending) return;

    loadSdk(clientId).then(paypal => {
      if (!container.isConnected) return;
      return paypal.Buttons({
        style:{shape:"rect",color:"gold",layout:"vertical",label:"paypal"},
        fundingSource:paypal.FUNDING.PAYPAL,
        async createOrder() {
          status.textContent = "";
          const result = await post("order");
          activeOrder = result.order;
          cancel.hidden = false;
          return result.order;
        },
        async onApprove(data) {
          activeOrder = data.orderID;
          container.hidden = true;
          cancel.hidden = true;
          await capture(activeOrder);
        },
        onCancel:data => cancelOrder(data?.orderID || activeOrder),
        onError(error) {
          status.textContent = error?.message || "تعذّر بدء الدفع عبر PayPal. حاوِل مرة أخرى.";
        }
      }).render(container);
    }).catch(error => { status.textContent = error.message || "زر PayPal غير متاح حاليًا."; });
  }

  function mountPage(page, reloadCheckout) {
    if (!page?.dataset.clientId) return;
    mount(page, {
      clientId:page.dataset.clientId,
      token:page.querySelector('input[name="__RequestVerificationToken"]').value,
      route:"/payments/paypal/" + encodeURIComponent(page.dataset.payment),
      order:page.dataset.activeOrder,
      capturePending:page.dataset.capturePending === "true",
      onResult(state) {
        const terminal = ["Paid","Failed","Cancelled","Pending"].includes(state);
        if (terminal) reloadCheckout();
        return terminal;
      },
      onCancel:reloadCheckout
    });
  }
  window.WakeelPayPal = {mount,mountPage};
  mountPage(document.getElementById("payPalCheckout"), () => window.location.reload());
})();
