(() => {
  "use strict";
  const root = document.documentElement;
  const storageKey = "wakeel.interfaceLanguage";
  const arabic = /[\u0621-\u064a]/;
  const ignored = "script,style,textarea,code,pre,svg,[contenteditable],[translate=no],.wk-language";
  const brandMarks = ".brand,.brand-word,.brand-name,.checkout-brand,.wk-side-brand";
  const attributes = ["aria-label", "placeholder", "title", "alt"];
  const textRecords = new WeakMap();
  const attributeRecords = new WeakMap();
  const translated = new Map();
  const attempted = new Set();
  const dictionary = new Map(Object.entries({
    "وكيل": "Wakeel", "الرئيسية": "Home", "الخدمات": "Services", "كيف يعمل؟": "How it works",
    "كيف يعمل وكيل؟": "How Wakeel works", "للوكلاء": "For agents", "الأسئلة الشائعة": "FAQ",
    "تسجيل الدخول": "Sign in", "تسجيل الخروج": "Sign out", "التسجيل": "Sign up",
    "إنشاء حساب": "Create account", "الملف الشخصي": "Profile", "الملف الشخصي والإعدادات": "Profile and settings",
    "البريد الإلكتروني": "Email address", "كلمة المرور": "Password", "تأكيد كلمة المرور": "Confirm password",
    "تذكرني": "Remember me", "نسيت كلمة المرور؟": "Forgot your password?", "استعادة كلمة المرور": "Password recovery",
    "إعادة تعيين كلمة المرور": "Reset password", "إرسال رابط الاستعادة": "Send reset link",
    "تسجيل الدخول | وكيل": "Sign in | Wakeel", "إنشاء حساب | وكيل": "Create an account | Wakeel",
    "استعادة كلمة المرور | وكيل": "Password recovery | Wakeel", "إعادة تعيين كلمة المرور | وكيل": "Reset password | Wakeel",
    "تجربة أبسط لإدارة معاملاتك": "A simpler way to manage your requests",
    "معاملاتك..": "Your requests,", "بيد أمينة": "in good hands",
    "منصة وكيل تربطك بمقدمي خدمات متابعة المعاملات، وتساعدك على مقارنة العروض ومتابعة كل خطوة حتى الإنجاز.": "Wakeel connects you with service providers so you can compare offers and follow your request through to completion.",
    "رسم متحرك توضيحي لخدمات وكيل": "Illustration of Wakeel services", "أنيميشن وكيل": "Wakeel animation",
    "مرحبًا بعودتك": "Welcome back", "أدخل بيانات حسابك لمتابعة طلباتك ومعاملاتك.": "Enter your account details to keep track of your requests.",
    "أدخل بريدك الإلكتروني": "Enter your email address", "أدخل كلمة المرور": "Enter your password",
    "إظهار كلمة المرور": "Show password", "جديد في وكيل؟": "New to Wakeel?", "أنشئ حسابك الآن": "Create an account",
    "© وكيل — منصة مستقلة لتسهيل الوصول إلى مقدمي الخدمات": "© Wakeel — An independent service marketplace",
    "تجربة أكثر وضوحًا، من البداية حتى الإنجاز": "Track your request from start to finish",
    "كلمة المرور الجديدة": "New password", "حفظ كلمة المرور": "Save password",
    "تأكيد البريد الإلكتروني": "Confirm email address", "العودة إلى تسجيل الدخول": "Back to sign in",
    "العودة للرئيسية": "Back to home", "العودة إلى الرئيسية": "Back to home",
    "تجاوز القائمة إلى المحتوى": "Skip to content", "انتقل للمحتوى": "Skip to content",
    "لوحة التحكم": "Dashboard", "معاملاتي": "My requests", "المعاملات المطروحة": "Published requests",
    "الطلبات المتاحة": "Available requests", "إنشاء طلب": "New request", "إنشاء معاملة جديدة": "Create a request",
    "تخليص معاملات": "Administrative services", "خلّص معاملتك": "Administrative services",
    "دليلك": "Daleel", "سوّق سيارتك": "Market your car", "سوّق عقارك": "Market your property",
    "مساحة العميل": "Client workspace", "مساحة الوكيل": "Agent workspace", "مساحة الإدارة": "Admin workspace",
    "الإشعارات": "Notifications", "المحادثات": "Messages", "المدفوعات": "Payments",
    "المستحقات": "Earnings", "إدارة المستخدمين": "Manage users", "إدارة المعاملات": "Manage requests",
    "المدفوعات والمستحقات": "Payments and earnings", "سجل الإجراءات": "Audit log",
    "الدعم والمساعدة": "Help and support", "المساعدة والدعم": "Help and support", "الدعم والشكاوى": "Support and complaints",
    "تقييماتي": "My reviews", "التقييمات": "Reviews", "إعدادات مدير المنصة": "Admin settings",
    "المساعد الذكي": "AI assistant", "البحث": "Search", "الحالة": "Status", "المحافظة": "Governorate",
    "كل الحالات": "All statuses", "كل الخدمات": "All services", "كل المحافظات": "All governorates",
    "تأكيد": "Confirm", "إلغاء": "Cancel", "رجوع": "Back", "إغلاق": "Close", "حفظ": "Save",
    "حذف": "Delete", "تعديل": "Edit", "فتح القائمة": "Open menu", "القائمة": "Menu",
    "التفاصيل": "Details", "عرض التفاصيل": "View details", "تفاصيل المعاملة": "Request details",
    "تفاصيل الدفع": "Payment details", "رقم المعاملة": "Request number",
    "العروض": "Offers", "قبول العرض": "Accept offer", "مراجعة العروض": "Review offers",
    "مدفوعة": "Paid", "تم الدفع": "Paid", "بانتظار الدفع": "Awaiting payment",
    "قيد التنفيذ": "In progress", "تم البيع": "Sold", "مكتملة": "Completed", "مكتمل": "Completed",
    "ملغاة": "Cancelled", "إجمالي الدفع": "Total payment", "أتعاب الوكيل": "Agent fee",
    "رسوم المنصة": "Platform fee", "الرسوم الرسمية المقدّرة": "Estimated official fees",
    "عمان": "Amman", "عمّان": "Amman", "إربد": "Irbid", "الزرقاء": "Zarqa", "البلقاء": "Balqa",
    "الطفيلة": "Tafilah", "العقبة": "Aqaba", "الكرك": "Karak", "المفرق": "Mafraq", "جرش": "Jerash",
    "عجلون": "Ajloun", "مادبا": "Madaba", "معان": "Ma'an",
    "تم تأكيد البريد الإلكتروني": "Email confirmed", "تم تغيير كلمة المرور": "Password changed",
    "تحقّق من بريدك الإلكتروني": "Check your email", "إعادة إرسال الرابط": "Resend link",
    "وكيل — العودة إلى الصفحة الرئيسية": "Wakeel — Back to home",
    "يمكنك الآن استخدام بريدك لاستعادة كلمة المرور.": "You can now use your email to reset your password.",
    "يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة من جهاز العرض.": "You can now sign in with your new password on the demonstration device.",
    "يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.": "You can now sign in with your new password.",
    "أكّد عنوان بريدك لاستخدامه في استعادة حسابك.": "Confirm your email so you can use it to recover your account.",
    "اختر كلمة مرور جديدة لحسابك على وكيل.": "Choose a new password for your Wakeel account.",
    "إظهار كلمة المرور الجديدة": "Show new password", "إظهار أو إخفاء كلمة المرور": "Show or hide password",
    "إظهار تأكيد كلمة المرور": "Show password confirmation", "إظهار أو إخفاء تأكيد كلمة المرور": "Show or hide password confirmation",
    "١٢ حرفًا على الأقل، مع حرف كبير وحرف صغير ورقم ورمز.": "At least 12 characters, including uppercase and lowercase letters, a number, and a symbol.",
    "تأكيد بريدي": "Confirm my email",
    "إذا احتجت رابطًا جديدًا، اطلبه من Wakeel على جهاز العرض.": "If you need a new link, request it from Wakeel on the demonstration device.",
    "اطلب رابطًا جديدًا": "Request a new link",
    "أدخل بريد حسابك لنرسل لك رابط التأكيد.": "Enter your account email to receive a confirmation link.",
    "أدخل بريد حسابك لنرسل لك رابط تعيين كلمة مرور جديدة.": "Enter your account email to receive a password reset link.",
    "إرسال رابط تأكيد البريد": "Send email confirmation link",
    "افتح رابط التأكيد كاملًا من رسالة البريد، أو اطلب رابطًا جديدًا.": "Open the full confirmation link from the email, or request a new link.",
    "افتح رابط الاستعادة من رسالة البريد، أو اطلب رابطًا جديدًا.": "Open the reset link from the email, or request a new link.",
    "رابط التأكيد غير صالح أو انتهت مدته. اطلب رابطًا جديدًا.": "The confirmation link is invalid or has expired. Request a new link.",
    "رابط الاستعادة غير صالح أو انتهت مدته. اطلب رابطًا جديدًا.": "The reset link is invalid or has expired. Request a new link.",
    "تحقّق من كلمة المرور الجديدة وتأكيدها.": "Check the new password and its confirmation.",
    "اختر كلمة مرور من ١٢ حرفًا على الأقل، فيها حرف كبير وصغير ورقم ورمز.": "Choose at least 12 characters, including uppercase and lowercase letters, a number, and a symbol."
  }));
  for (const [phrase, english] of window.WakeelWorkspaceEnglish ?? [])
    if (!dictionary.has(phrase)) dictionary.set(phrase, english);
  let choice = "ar";
  let pending = false;
  let busy = false;
  let generation = 0;
  let failed = false;
  let status;

  try { choice = localStorage.getItem(storageKey) === "en" ? "en" : "ar"; } catch {}
  function applyDirection() {
    root.lang = choice;
    root.dir = choice === "en" ? "ltr" : "rtl";
  }
  applyDirection();

  function originalValue(record, current) {
    return record && current === record.result ? record.original : current;
  }

  function fixedEnglish(phrase) {
    const exact = dictionary.get(phrase);
    if (exact) return exact;
    const titleParts = phrase.split(" | ");
    if (titleParts.length === 2 && dictionary.has(titleParts[0]) && titleParts[1] === "وكيل")
      return dictionary.get(titleParts[0]) + " | Wakeel";
    const duration = phrase.match(/^([\d٠-٩۰-۹]+)\s*(أيام|يوم|دقيقة|دقائق)\s*(تقديريًا)?$/u);
    if (duration) {
      const number = duration[1].replace(/[٠-٩۰-۹]/gu, letter => String(letter.charCodeAt(0) % 16));
      const unit = /دقيق/.test(duration[2]) ? "minute" : "day";
      return number + " " + unit + (Number(number) === 1 ? "" : "s") + (duration[3] ? " (estimated)" : "");
    }
    if (/^[\d٠-٩۰-۹.,٬٫\s]+د\.أ\.?$/u.test(phrase))
      return phrase.replace(/د\.أ\.?$/u, "JOD");
    return null;
  }

  function scanDocument() {
    const unknown = new Map();
    function process(element, current, record, write, save) {
      const original = originalValue(record, current);
      if (choice === "ar") {
        if (original !== current) write(original);
        return;
      }
      const phrase = original.trim();
      if (!arabic.test(phrase)) return;
      const result = fixedEnglish(phrase) ?? translated.get(phrase);
      if (result) {
        const start = original.indexOf(phrase);
        const value = original.slice(0, start) + result + original.slice(start + phrase.length);
        if (value !== current) write(value);
        save({ original, result: value });
      } else if (!attempted.has(phrase) && phrase.length <= 480) {
        const visible = element.getClientRects().length > 0;
        unknown.set(phrase, visible || unknown.get(phrase) || false);
      }
    }
    const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement;
      if (!el || el.closest(ignored) || el.closest(brandMarks)) continue;
      // Option text may be the submitted value if the markup omitted a value attribute.
      if (el.tagName === "OPTION" && !el.hasAttribute("value") && arabic.test(node.data))
        el.value = el.value;
      process(el, node.data, textRecords.get(node), value => { node.data = value; }, record => textRecords.set(node, record));
    }
    for (const el of document.querySelectorAll(attributes.map(name => "[" + name + "]").join(","))) {
      if (el.closest(ignored)) continue;
      const records = attributeRecords.get(el) ?? new Map();
      for (const name of attributes) {
        const current = el.getAttribute(name);
        if (current === null) continue;
        process(el, current, records.get(name), value => el.setAttribute(name, value), record => records.set(name, record));
      }
      if (records.size) attributeRecords.set(el, records);
    }
    return [...unknown].sort((first, second) => Number(second[1]) - Number(first[1])).map(([phrase]) => phrase);
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      mountSwitcher();
      const phrases = scanDocument();
      if (choice === "en" && phrases.length && !busy && !failed && !document.querySelector(".recovery-mobile-link"))
        void translateBatch(phrases.slice(0, 16));
    });
  }

  async function translateBatch(phrases) {
    busy = true;
    const version = generation;
    status.textContent = "Translating page…";
    try {
      const response = await fetch("/interface/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Wakeel-Interface": "English" },
        body: JSON.stringify(phrases),
        signal: AbortSignal.timeout(70000)
      });
      if (!response.ok) throw new Error("Translation unavailable");
      const values = await response.json();
      if (values.length !== phrases.length) throw new Error("Incomplete translation");
      phrases.forEach((phrase, index) => {
        attempted.add(phrase);
        if (typeof values[index] === "string" && values[index].trim()) translated.set(phrase, values[index]);
      });
      if (version === generation) status.textContent = values.some(value => value === null) ? "Some text remains in Arabic." : "";
    } catch {
      if (version === generation) {
        failed = true;
        status.textContent = "Translation is temporarily unavailable for some text.";
      }
    } finally {
      busy = false;
      schedule();
    }
  }

  function setLanguage(language) {
    choice = language;
    generation++;
    failed = false;
    try { localStorage.setItem(storageKey, language); } catch {}
    applyDirection();
    for (const menu of document.querySelectorAll(".wk-language")) updateSwitcher(menu);
    schedule();
  }

  function updateSwitcher(menu) {
    const english = choice === "en";
    menu.querySelector(".wk-language-label").textContent = english ? "English" : "العربية";
    menu.querySelector("summary").setAttribute("aria-label", english ? "Choose language" : "اختيار اللغة");
    for (const button of menu.querySelectorAll("button"))
      button.setAttribute("aria-pressed", String(button.dataset.language === choice));
  }

  function mountSwitcher() {
    const nav = document.querySelector("#shared-navbar .nav-actions, body > header .nav-actions, header .nav-actions");
    const mobile = document.querySelector(".mobile-navigation-panel");
    const header = document.querySelector(".page-header,.checkout-nav,.checkout-header, main.cliq-sheet");
    const mounts = [nav, mobile];
    if (!nav && !mobile) mounts.push(header || document.body);
    for (const host of new Set(mounts.filter(Boolean))) {
      if (host.querySelector(":scope > .wk-language")) continue;
      const menu = document.createElement("details");
      menu.className = "wk-language";
      menu.setAttribute("translate", "no");
      menu.innerHTML = '<summary><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/></svg><span class="wk-language-label"></span><span class="wk-language-chevron" aria-hidden="true"></span></summary>'
        + '<div class="wk-language-options"><button type="button" lang="ar" data-language="ar">العربية</button><button type="button" lang="en" data-language="en">English</button></div>';
      menu.addEventListener("click", event => {
        const button = event.target.closest("button[data-language]");
        if (!button) return;
        menu.open = false;
        setLanguage(button.dataset.language);
        menu.querySelector("summary").focus();
      });
      menu.addEventListener("keydown", event => {
        if (event.key === "Escape" && menu.open) {
          menu.open = false;
          menu.querySelector("summary").focus();
          event.preventDefault();
        }
      });
      updateSwitcher(menu);
      if (host === document.body) {
        menu.classList.add("wk-language-fallback");
        document.body.prepend(menu);
      } else host.append(menu);
    }
  }

  function init() {
    status = document.createElement("span");
    status.className = "wk-language-status";
    status.setAttribute("role", "status");
    status.setAttribute("translate", "no");
    document.body.append(status);
    document.addEventListener("click", event => {
      document.querySelectorAll(".wk-language[open]").forEach(menu => {
        if (!menu.contains(event.target)) menu.open = false;
      });
    });
    new MutationObserver(schedule).observe(document.body, {
      subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes
    });
    // Keep the canonical Arabic strings in the page so switching language never resets forms.
    schedule();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
