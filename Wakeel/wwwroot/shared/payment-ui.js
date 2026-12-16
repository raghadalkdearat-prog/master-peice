/* Modern local checkout. Provider implementation remains isolated in payment-provider.js. */
(() => {"use strict";const D=WakeelData,U=WakeelFlow,A=WakeelAccount,$=U.$,e=U.esc,dialog=$("wfDialog");let active=null;
const logos={
Visa:'<svg viewBox="0 0 70 26" class="pay-logo" aria-label="Visa"><rect width="70" height="26" rx="5" fill="white"/><text x="7" y="21" fill="#1434CB" font-family="Arial,sans-serif" font-size="23" font-weight="900" font-style="italic">VISA</text></svg>',
Mastercard:'<svg viewBox="0 0 70 34" class="pay-logo" aria-label="Mastercard"><circle cx="27" cy="15" r="13" fill="#EB001B"/><circle cx="43" cy="15" r="13" fill="#F79E1B"/><path d="M35 5a13 13 0 0 1 0 20 13 13 0 0 1 0-20" fill="#FF5F00"/></svg>',
efawateercom:'<span class="pay-ef-logo" aria-label="إي فواتيركم"><span><b>e</b>FAWATEER<span>.com</span></span><small>إي فواتيركم</small></span>',
bill:'<svg class="pay-reference-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 7h6M9 11h6M9 15h4"/></svg>'
};
const logo=brand=>logos[brand]||logos.bill;
const types=[["card","بطاقة بنكية","Visa وMastercard"],["efawateercom","إي فواتيركم","سداد الفاتورة"],["bill","رقم المعاملة","المعاملة أو مرجع الفاتورة"]];
function modal(title,body){U.open(title,body);dialog.classList.add("pay-dialog");}
const baseOpen=U.open;U.open=(title,body)=>{dialog.classList.remove("pay-dialog");baseOpen(title,body);};
function methodPanel(host){if(host)host.textContent="يمكنك متابعة مطالبة المعاملة من قائمة المدفوعات."; }
function methodForm(){modal("وسائل الدفع","<p>اختر مطالبة دفع لعرض الوسيلة المتاحة.</p>");}
function checkout(id){
  const p=D.paymentForRequest(id);
  if(!p){modal("مطالبة الدفع","<p>لا توجد مطالبة دفع.</p>");return;}
  const labels={processing:"قيد المعالجة",paid:"مدفوعة",failed:"فشلت",cancelled:"ملغاة",pending:"بانتظار الدفع"};
  const history=(p.attempts||[]).map(a=>"<li>"+e(U.date(a.date))+" · "+e(labels[a.status]||a.status)+"</li>").join("");
  const canPay=["pending","processing"].includes(p.status)&&D.request(id)?.status==="awaiting-payment";
  if((p.checkoutProvider==="PayPal" && canPay) || p.methodLabel==="PayPal"){
    window.location.assign("/payments/paypal/"+encodeURIComponent(p.id));
    return;
  }
  if(["Simulated","CliQ"].includes(p.checkoutProvider)){
    modal("مراجعة الدفع",'<div id="cliqInline"></div>');
    const heading=$("wfDialogTitle");heading.tabIndex=-1;heading.focus({preventScroll:true});
    WakeelPaymentProvider.mount($("cliqInline"),heading,{
      simulated:p.checkoutProvider==="Simulated",paymentId:p.id,requestId:id,title:D.request(id)?.title,service:D.serviceName(D.request(id)),
      total:p.amount,amount:p.agentAmount,officialFees:p.officialFees,fee:p.serviceFee,state:p.status,history:p.attempts||[],
      canPay,attemptId:p.attempts?.[0]?.id
    },true);
    return;
  }else{
    modal("مطالبة الدفع","<h3>"+e(D.request(id)?.title||"")+"</h3><p>المبلغ "+e(U.money(p.agentAmount))+"</p><p>رسوم الخدمة "+e(U.money(p.serviceFee))+"</p><p>الإجمالي "+e(U.money(p.amount))+" · "+e(labels[p.status]||p.status)+"</p>"+
      (p.receipt?"<p>"+e(p.receipt)+" · "+e(p.methodLabel||"")+"</p>":"")+
      (history?"<h3>سجل المحاولات</h3><ul>"+history+"</ul>":"")+
      (canPay?'<button type="button" class="wf-button primary" id="startPayment">'+(p.status==="processing"?"متابعة المحاولة":"ادفع الآن")+'</button><p id="checkoutError" role="alert"></p>':""));
  }
  const button=$("startPayment");
  if(button)button.onclick=async()=>{button.disabled=true;try{await WakeelPaymentProvider.start(p.id);}
    catch(error){$("checkoutError").textContent=error.message;button.disabled=false;}};
}
function lookupPayment(){modal("الدفع برقم المعاملة",'<form class="wf-form" id="payLookupForm"><p>أدخل رقم معاملتك أو مرجع الفاتورة للوصول إلى مطالبة الدفع.</p><label>رقم المعاملة / مرجع الفاتورة<input required id="payLookupNumber" dir="ltr" autocomplete="off"></label><p id="payLookupError" class="pay-error" role="alert"></p><button class="wf-button primary" type="submit">عرض المطالبة</button></form>');$("payLookupForm").addEventListener("submit",ev=>{ev.preventDefault();const value=$("payLookupNumber").value.trim().replace(/^#/,""),p=D.state.payments.find(p=>(p.request===value&&D.request(p.request)?.payment===p.id||D.requestNumber(p.request).toLowerCase()===value.toLowerCase()&&D.request(p.request)?.payment===p.id||p.billReference===value)&&D.request(p.request)?.owner===window.WakeelData.uid);if(p)checkout(p.request);else $("payLookupError").textContent="لم نعثر على مطالبة دفع مرتبطة بهذا الرقم في حسابك.";});}
Object.assign(U,{checkout,methodPanel,methodForm,paymentLogo:logo,lookupPayment});
})();
