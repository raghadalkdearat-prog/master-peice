(() => {
  "use strict";

  const trigger = document.getElementById("compareOffers");
  const dialog = document.getElementById("offerComparison");
  const body = document.getElementById("offerComparisonBody");
  const id = new URLSearchParams(location.search).get("id");
  const data = window.WakeelData;
  if (!trigger || !dialog || !body || !id || !data) return;

  const ar = {
    button: "قارن العروض", title: "مقارنة العروض", close: "إغلاق", loading: "عم نقارن العروض حسب تفاصيل طلبك…",
    error: "تعذّر تحميل المقارنة. جرّب مرة ثانية.", recommendation: "الاقتراح الأقرب لطلبك",
    noMatch: "ما في عرض متاح يطابق كل الشروط المحددة.", basic: "المقارنة من بيانات الطلب والعروض. شرح المساعد غير متاح حاليًا.",
    analyzing: "المساعد عم يراجع وصف الطلب والعروض…",
    assistant: "اختيار المساعد حسب تفاصيل الطلب", total: "الإجمالي المقدّر", partial: "المبلغ المعروف حتى الآن",
    requestExcerpt: "من طلبك", offerExcerpt: "من وصف العرض", focus: "عامل الاختيار",
    focusLabels: {price:"التكلفة", duration:"المدة", session:"موعد الجلسة", coverage:"تغطية المحافظة", rating:"تقييم الوكيل", scope:"نطاق الخدمة"},
    fitBudget: "الإجمالي المقدّر ضمن ميزانيتك المحددة.",
    fitDeadline: "الموعد أو المدة المقدّرة ضمن المهلة اللي حددتيها.",
    fitRegion: "الوكيل ذكر إنه يغطي محافظة طلبك.",
    unknownFees: "الرسوم الرسمية غير محددة", fee: "أتعاب الوكيل", budget: "ميزانية الطلب",
    deadline: "المدة من تاريخ إنشاء الطلب", city: "محافظة الطلب", rating: "تقييم الوكيل",
    duration: "المدة المقدّرة", campaign: "مدة التسويق", session: "موعد الجلسة بتوقيت الأردن", scope: "محافظات التغطية",
    unavailable: "غير مذكور", delay: "يتجاوز المهلة", overBudget: "يتجاوز الميزانية",
    outOfScope: "التغطية لا تشمل محافظة الطلب", unknownBudget: "الميزانية تحتاج تأكيد الرسوم",
    campaignNote: "مدة التسويق تقديرية ولا تعني موعد بيع مضمون."
  };
  const en = {
    button: "Compare offers", title: "Compare offers", close: "Close", loading: "Comparing offers against your request…",
    error: "Couldn’t load the comparison. Please try again.", recommendation: "Suggested for your request",
    noMatch: "No available offer matches all stated requirements.", basic: "Comparison based on request and offer data. The AI explanation is currently unavailable.",
    analyzing: "The assistant is reviewing your request and offer details…",
    assistant: "Assistant recommendation based on your request", total: "Estimated total", partial: "Known amount so far",
    requestExcerpt: "From your request", offerExcerpt: "From the offer", focus: "Selection factor",
    focusLabels: {price:"Cost", duration:"Duration", session:"Session time", coverage:"Governorate coverage", rating:"Agent rating", scope:"Scope of service"},
    fitBudget: "The estimated total is within your stated budget.",
    fitDeadline: "The estimated duration or session time fits your deadline.",
    fitRegion: "The agent lists your request governorate in their coverage.",
    unknownFees: "Official fees are unspecified", fee: "Agent fee", budget: "Request budget",
    deadline: "Duration from request creation", city: "Request governorate", rating: "Agent rating",
    duration: "Estimated duration", campaign: "Marketing duration", session: "Session time in Jordan", scope: "Service coverage",
    unavailable: "Unspecified", delay: "Exceeds deadline", overBudget: "Over budget",
    outOfScope: "Request governorate is outside coverage", unknownBudget: "Confirm official fees to check budget",
    campaignNote: "Marketing duration is an estimate and does not guarantee a sale date."
  };

  let busy = false;
  let active;
  const language = () => document.documentElement.lang === "en" ? "en" : "ar";
  const pending = offer => offer.status === "pending";
  function sync() {
    const request = data.request(id);
    const words = language() === "en" ? en : ar;
    trigger.querySelector("span").textContent = words.button;
    trigger.hidden = !(request?.owner === data.uid && request.status === "published"
      && request.visibility !== "hidden" && data.offersFor(id).filter(pending).length >= 2);
  }
  const element = (tag, value, className) => {
    const node = document.createElement(tag);
    if (value != null) node.textContent = value;
    if (className) node.className = className;
    return node;
  };
  function detail(list, label, value) {
    const row = element("div");
    row.append(element("dt", label), element("dd", value));
    list.append(row);
  }
  function render(result, lang, words, awaitingAssistant = false) {
    const locale = lang === "en" ? "en-JO" : "ar-JO";
    const money = new Intl.NumberFormat(locale, { style: "currency", currency: "JOD", maximumFractionDigits: 3, minimumFractionDigits: 0 });
    const dayUnit = new Intl.NumberFormat(locale, { style: "unit", unit: "day", unitDisplay: "long" });
    const session = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Amman" });
    const marketing = ["CarMarketing", "PropertyMarketing"].includes(result.serviceType);
    const cityName = code => lang === "en"
      ? ({ irbid:"Irbid", balqa:"Balqa", zarqa:"Zarqa", tafilah:"Tafilah", aqaba:"Aqaba", karak:"Karak",
          mafraq:"Mafraq", jerash:"Jerash", ajloun:"Ajloun", amman:"Amman", madaba:"Madaba", maan:"Ma'an" })[code] || code
      : WakeelAccount.cityName(code);
    const context = element("dl", null, "offer-compare-facts");
    if (result.budget != null) detail(context, words.budget, money.format(result.budget));
    if (result.requestedDays != null) detail(context, words.deadline, dayUnit.format(result.requestedDays));
    if (result.provinceId) detail(context, words.city, cityName(result.provinceId));
    const intro = element("div", null, "offer-compare-intro");
    intro.append(element("strong", result.title));
    if (context.childElementCount) intro.append(context);
    const suggested = result.offers.find(offer => offer.id === result.recommendedId);
    const note = element("section", null, "offer-compare-summary");
    note.append(element("h3", suggested ? words.recommendation + " · " + suggested.agent : words.noMatch));
    if (suggested) {
      const status = element("small", result.usedOllama ? words.assistant : awaitingAssistant ? words.analyzing : words.basic);
      status.setAttribute("role", "status");
      note.append(status);
      const matches = [
        suggested.withinBudget === true && words.fitBudget,
        suggested.withinTime === true && words.fitDeadline,
        suggested.coversProvince === true && words.fitRegion
      ].filter(Boolean);
      if (matches.length) note.append(element("p", matches.join(" ")));
      const reasoning = element("dl", null, "offer-compare-facts");
      detail(reasoning, words.focus, words.focusLabels[result.focus]);
      if (result.requestExcerpt) detail(reasoning, words.requestExcerpt, "«" + result.requestExcerpt + "»");
      if (result.offerExcerpt) detail(reasoning, words.offerExcerpt, "«" + result.offerExcerpt + "»");
      note.append(reasoning);
    }
    if (marketing) note.append(element("small", words.campaignNote));
    const cards = element("div", null, "offer-compare-cards");

    for (const offer of result.offers) {
      const card = element("article", null, "offer-compare-card");
      if (offer.id === result.recommendedId) card.classList.add("is-suggested");
      card.append(element("h3", offer.agent));
      const facts = element("dl", null, "offer-compare-facts");
      detail(facts, offer.totalIsKnown ? words.total : words.partial, money.format(offer.total));
      detail(facts, words.fee, money.format(offer.fees));
      if (result.serviceType === "Daleel") {
        detail(facts, words.session, offer.sessionAt ? session.format(new Date(offer.sessionAt)) : words.unavailable);
      } else {
        detail(facts, marketing ? words.campaign : words.duration, dayUnit.format(offer.days));
      }
      if (marketing) detail(facts, words.scope, offer.provinces.map(cityName).join(lang === "en" ? ", " : "، ") || words.unavailable);
      if (offer.ratingCount) detail(facts, words.rating, `★ ${offer.rating.toFixed(1)}/5 · (${offer.ratingCount})`);
      card.append(facts);
      const flags = [
        !offer.totalIsKnown && words.unknownFees, offer.withinTime === false && words.delay,
        offer.withinBudget === false && words.overBudget, offer.coversProvince === false && words.outOfScope,
        result.budget != null && offer.withinBudget == null && words.unknownBudget
      ].filter(Boolean);
      if (flags.length) {
        const list = element("ul", null, "offer-compare-flags");
        for (const flag of flags) list.append(element("li", flag));
        card.append(list);
      }
      cards.append(card);
    }
    body.replaceChildren(intro, note, cards);
  }

  trigger.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    const lang = language();
    const words = lang === "en" ? en : ar;
    const controller = new AbortController();
    active = controller;
    trigger.classList.add("is-activated");
    trigger.setAttribute("aria-busy", "true");
    const pause = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 210;
    try {
      if (pause) await new Promise(resolve => setTimeout(resolve, pause));
      dialog.dir = lang === "en" ? "ltr" : "rtl";
      document.getElementById("offerComparisonTitle").textContent = words.title;
      dialog.querySelector(".wf-close").setAttribute("aria-label", words.close);
      const loading = element("p", words.loading, "offer-compare-loading");
      loading.setAttribute("role", "status");
      body.replaceChildren(loading);
      dialog.showModal();

      const tokenResponse = await fetch("/account/token", { cache: "no-store", signal: controller.signal });
      if (!tokenResponse.ok) throw new Error();
      const { token } = await tokenResponse.json();
      const endpoint = `/workflow/requests/${encodeURIComponent(id)}/compare-offers`;
      const fetchComparison = async url => {
        const response = await fetch(url, {
          method: "POST", headers: { RequestVerificationToken: token }, signal: controller.signal
        });
        if (!response.ok) throw new Error();
        return (await response.json()).value;
      };
      const basic = await fetchComparison(endpoint + "?basic=true");
      if (!dialog.open || active !== controller) return;
      render(basic, lang, words, !!basic.recommendedId);
      if (!basic.recommendedId) return;
      try {
        const enhanced = await fetchComparison(endpoint);
        if (dialog.open && active === controller) render(enhanced, lang, words);
      } catch {
        if (dialog.open && active === controller && !controller.signal.aborted) render(basic, lang, words);
      }
    } catch {
      if (dialog.open && active === controller && !controller.signal.aborted) {
        const error = element("p", words.error, "offer-compare-loading");
        error.setAttribute("role", "alert");
        body.replaceChildren(error);
      }
    } finally {
      if (active === controller) {
        busy = false;
        active = null;
        trigger.removeAttribute("aria-busy");
        trigger.classList.remove("is-activated");
      }
    }
  });
  dialog.addEventListener("close", () => active?.abort());
  window.addEventListener("wakeel:change", sync);
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  sync();
})();
