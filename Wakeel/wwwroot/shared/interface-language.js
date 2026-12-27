(() => {
  "use strict";
  const root = document.documentElement;
  const storageKey = "wakeel.interfaceLanguage";
  const themeStorageKey = "wakeel.interfaceTheme";
  const arabic = /[\u0621-\u064a]/;
  const ignored = "script,style,code,pre,svg,[contenteditable],[translate=no],.wk-language";
  const brandMarks = ".brand,.brand-word,.brand-name,.checkout-brand,.wk-side-brand";
  const attributes = ["aria-label", "placeholder", "title", "alt"];
  const textRecords = new WeakMap();
  const attributeRecords = new WeakMap();
  const dictionary = new Map(Object.entries({
    "التحديثات": "Updates",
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
  let theme = "light";
  let pending = false;

  try { choice = localStorage.getItem(storageKey) === "en" ? "en" : "ar"; } catch {}
  try { theme = localStorage.getItem(themeStorageKey) === "dark" ? "dark" : "light"; } catch {}
  function applyTheme() {
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
  }
  function updateThemeButton(button) {
    const dark = theme === "dark";
    button.setAttribute("aria-pressed", String(dark));
    button.setAttribute("aria-label", choice === "en"
      ? (dark ? "Switch to light mode" : "Switch to dark mode")
      : (dark ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الداكن"));
    button.setAttribute("title", button.getAttribute("aria-label"));
    button.innerHTML = dark
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.4A8.6 8.6 0 0 1 8.6 3.8 8.8 8.8 0 1 0 20.2 15.4Z"/></svg>';
  }
  applyTheme();
  function applyDirection() {
    root.lang = choice;
    root.dir = choice === "en" ? "ltr" : "rtl";
  }
  applyDirection();

  function originalValue(record, current) {
    return record && current === record.result ? record.original : current;
  }

  function fixedEnglish(phrase) {
    phrase = phrase.replace(/\s+/gu, " ");
    if (phrase === "وكيل | Wakeel — معاملتك أسهل") return "Wakeel — Manage requests with ease";
    const exact = dictionary.get(phrase);
    if (exact) return exact;
    const trailingPlace = phrase.match(/^(.+?)\s*·$/u);
    if (trailingPlace && dictionary.has(trailingPlace[1])) return dictionary.get(trailingPlace[1]) + " ·";
    const estimatedDays = phrase.match(/^خلال\s+([\d٠-٩۰-۹]+)\s+(?:يوم|أيام|days?)\s+تقديريًا$/u);
    if (estimatedDays) return "Within " + estimatedDays[1] + (Number(estimatedDays[1]) === 1 ? " day" : " days") + " (estimated)";
    if (phrase === "راجع العروض واختر الأنسب.") return "Review the offers and choose the best fit.";
    const breadcrumb = phrase.split(" / ");
    if (["مساحة الإدارة", "مساحة الوكيل"].includes(breadcrumb[0]) && breadcrumb.every(part => dictionary.has(part)))
      return breadcrumb.map(part => dictionary.get(part)).join(" / ");
    const workspaceTitle = phrase.match(/^(.+) \| (مساحة الإدارة|مساحة الوكيل) — وكيل$/u);
    if (workspaceTitle)
      return (dictionary.get(workspaceTitle[1]) ?? workspaceTitle[1]) + " | " + dictionary.get(workspaceTitle[2]) + " — Wakeel";
    const greeting = phrase.match(/^مرحبًا( بعودتك)?، (.+)$/u);
    if (greeting) return (greeting[1] ? "Welcome back, " : "Welcome, ") + greeting[2];
    const profile = phrase.match(/^(ملف |الملف الشخصي — )(.+)$/u);
    if (profile) return (profile[1] === "ملف " ? "Profile: " : "Profile — ") + profile[2];
    const recordCount = phrase.match(/^(\d+) سجلات · فتح الصفحة$/u);
    if (recordCount) return recordCount[1] + (recordCount[1] === "1" ? " record" : " records") + " · Open page";
    const numberText = phrase.replace(/[٠-٩۰-۹]/gu, digit => String(digit.charCodeAt(0) % 16))
      .replace(/[\u061c\u200e\u200f]/gu, "").replace(/٬/gu, ",").replace(/٫/gu, ".");
    const countLabels = {
      "معاملات": ["request", "requests"], "معاملات مطروحة": ["published request", "published requests"],
      "عمليات": ["transaction", "transactions"], "إشعارات": ["notification", "notifications"],
      "تقييمات": ["review", "reviews"], "تذكرة": ["ticket", "tickets"], "تذاكر": ["ticket", "tickets"],
      "صور مرفقة": ["attached photo", "attached photos"], "عروض": ["offer", "offers"], "غير مقروءة": ["unread", "unread"],
      "طلبات": ["request", "requests"], "نجوم": ["star", "stars"]
    };
    const paymentResult = numberText.match(/^تأكيد نتيجة محاولة الدفع (\d+)$/u);
    if (paymentResult) return "Payment attempt result confirmed " + paymentResult[1];
    const availableOffers = numberText.match(/^(\d+) عروض متاحة للمراجعة$/u);
    if (availableOffers) return availableOffers[1] + " offers ready for review";
    const ratingCount = numberText.match(/^(\d+) تقييم$/u);
    if (ratingCount) return ratingCount[1] + (ratingCount[1] === "1" ? " review" : " reviews");
    const timestamp = numberText.match(/^(\d{1,2}) (.+) (\d{4})، (\d{1,2}:\d{2}) ([صم])$/u);
    if (timestamp) {
      const monthNames = ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"];
      const monthIndex = monthNames.indexOf(timestamp[2]);
      if (monthIndex !== -1) return timestamp[1] + " " + ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][monthIndex] + " " + timestamp[3] + ", " + timestamp[4] + (timestamp[5] === "ص" ? " AM" : " PM");
    }
    const reviewStars = numberText.match(/^(\d+) من 5 نجوم$/u);
    if (reviewStars) return reviewStars[1] + " out of 5 stars";
    const rangeCount = numberText.match(/^عرض (\d+) من (?:أصل )?(\d+) (.+)$/u);
    if (rangeCount && Object.hasOwn(countLabels, rangeCount[3]))
      return "Showing " + rangeCount[1] + " of " + rangeCount[2] + " " + countLabels[rangeCount[3]][Number(rangeCount[2]) === 1 ? 0 : 1];
    const count = numberText.match(/^(\d+)(?:\s*\/\s*(\d+))? (.+)$/u);
    if (count && Object.hasOwn(countLabels, count[3]))
      return count[1] + (count[2] ? " / " + count[2] : "") + " " + countLabels[count[3]][Number(count[2] ?? count[1]) === 1 ? 0 : 1];
    const link = phrase.match(/^(.+) ←$/u);
    if (link && dictionary.has(link[1])) return dictionary.get(link[1]) + " →";
    const wallet = numberText.match(/^الرصيد ([\d.,]+) د\.أ · الاستفسارات المجانية المتبقية (\d+)$/u);
    if (wallet) return "Balance: " + wallet[1] + " JOD · Free inquiries remaining: " + wallet[2];
    const budget = phrase.match(/^الميزانية (.+)$/u);
    if (budget) return "Budget: " + (fixedEnglish(budget[1]) ?? budget[1]);
    const jordanDate = numberText.match(/^(خلال )?(\d{1,2}\/\d{1,2}\/\d{4})،\s*(\d{1,2}:\d{2})\s*([صم]) — بتوقيت الأردن$/u);
    if (jordanDate) return (jordanDate[1] ? "On " : "") + jordanDate[2] + ", " + jordanDate[3] + (jordanDate[4] === "ص" ? " AM" : " PM") + " — Jordan time";
    const time = numberText.match(/^(\d{1,2}:\d{2})\s*([صم])$/u);
    if (time) return time[1] + (time[2] === "ص" ? " AM" : " PM");
    const photo = numberText.match(/^(?:(.+) — )?(صورة السيارة|صورة) (\d+)$/u);
    if (photo) return (photo[1] ? (fixedEnglish(photo[1]) ?? photo[1]) + " — " : "") + (photo[2] === "صورة السيارة" ? "Car photo " : "Photo ") + photo[3];
    const measurement = numberText.match(/^([\d.,]+)\s*(كم|م²)$/u);
    if (measurement) return measurement[1] + (measurement[2] === "كم" ? " km" : " m²");
    const placeList = phrase.split(/،\s*/u);
    if (placeList.length > 1 && placeList.every(part => dictionary.has(part)))
      return placeList.map(part => dictionary.get(part)).join(", ");
    const items = phrase.split(" · ");
    if (items.length > 1) {
      const translated = items.map(item => fixedEnglish(item) ?? item);
      if (translated.some((item, index) => item !== items[index])) return translated.join(" · ");
    }
    const location = phrase.split(" — ");
    if (location.length === 2 && location.every(part => dictionary.has(part)))
      return location.map(part => dictionary.get(part)).join(" — ");
    const labeledValue = phrase.match(/^([^:]+:) (.+)$/u);
    if (labeledValue?.[1] === "الخدمات:") {
      const services = labeledValue[2].split("، ");
      return "Services: " + services.map(service => dictionary.get(service) ?? service).join(", ");
    }
    if (labeledValue && dictionary.has(labeledValue[1]))
      return dictionary.get(labeledValue[1]) + " " + (fixedEnglish(labeledValue[2]) ?? labeledValue[2]);
    const titleParts = phrase.split(" | ");
    if (titleParts.length === 2 && dictionary.has(titleParts[0]) && titleParts[1] === "وكيل")
      return dictionary.get(titleParts[0]) + " | Wakeel";
    const duration = phrase.match(/^([\d٠-٩۰-۹]+)\s*(أيام|يوم(?:ًا|اً|ا)?|دقيقة|دقائق)\s*(تقديريًا)?$/u);
    if (duration) {
      const number = duration[1].replace(/[٠-٩۰-۹]/gu, letter => String(letter.charCodeAt(0) % 16));
      const unit = /دقيق/.test(duration[2]) ? "minute" : "day";
      return number + " " + unit + (Number(number) === 1 ? "" : "s") + (duration[3] ? " (estimated)" : "");
    }
    if (/^[\d.,\s]+د\.أ\.?$/u.test(numberText))
      return numberText.replace(/\s*د\.أ\.?$/u, " JOD");
    const months = ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"];
    const date = numberText.match(/^(?:(الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت)، )?(\d{1,2}) (.+) (\d{4})$/u);
    const month = date ? months.indexOf(date[3]) : -1;
    if (month !== -1) {
      const options = { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" };
      if (date[1]) options.weekday = "long";
      return new Intl.DateTimeFormat("en-GB", options).format(Date.UTC(Number(date[4]), month, Number(date[2])));
    }
    return null;
  }

  function scanDocument() {
    function process(current, record, write, save) {
      const original = originalValue(record, current);
      if (choice === "ar") {
        if (original !== current) write(original);
        return;
      }
      const phrase = original.trim();
      if (!arabic.test(phrase)) return;
      const result = fixedEnglish(phrase);
      if (result) {
        const start = original.indexOf(phrase);
        const value = original.slice(0, start) + result + original.slice(start + phrase.length);
        if (value !== current) write(value);
        save({ original, result: value });
      }
    }
    const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement;
      if (!el || el.closest(ignored) || el.closest("textarea") || el.closest(brandMarks)) continue;
      // Option text may be the submitted value if the markup omitted a value attribute.
      if (el.tagName === "OPTION" && !el.hasAttribute("value") && arabic.test(node.data))
        el.value = el.value;
      process(node.data, textRecords.get(node), value => { node.data = value; }, record => textRecords.set(node, record));
    }
    for (const el of document.querySelectorAll(attributes.map(name => "[" + name + "]").join(","))) {
      if (el.closest(ignored)) continue;
      const records = attributeRecords.get(el) ?? new Map();
      for (const name of attributes) {
        const current = el.getAttribute(name);
        if (current === null) continue;
        process(current, records.get(name), value => el.setAttribute(name, value), record => records.set(name, record));
      }
      if (records.size) attributeRecords.set(el, records);
    }
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      mountSwitcher();
      scanDocument();
    });
  }

  function setLanguage(language) {
    choice = language;
    try { localStorage.setItem(storageKey, language); } catch {}
    applyDirection();
    for (const menu of document.querySelectorAll(".wk-language")) updateSwitcher(menu);
    for (const button of document.querySelectorAll(".wk-theme-toggle")) updateThemeButton(button);
    scanDocument();
  }

  function setTheme(nextTheme) {
    theme = nextTheme === "dark" ? "dark" : "light";
    try { localStorage.setItem(themeStorageKey, theme); } catch {}
    applyTheme();
    for (const button of document.querySelectorAll(".wk-theme-toggle")) updateThemeButton(button);
  }

  function updateSwitcher(menu) {
    const english = choice === "en";
    menu.querySelector(".wk-language-label").textContent = english ? "English" : "العربية";
    menu.querySelector("summary").setAttribute("aria-label", english ? "Choose language" : "اختيار اللغة");
    for (const button of menu.querySelectorAll("button"))
      button.setAttribute("aria-pressed", String(button.dataset.language === choice));
  }

  function mountSwitcher() {
    if (!document.body.classList.contains('wk-cinematic')) {
      document.querySelectorAll('.wk-appearance-controls').forEach(control => control.remove());
      return;
    }
    const nav = document.querySelector("#shared-navbar .nav-actions, body > header .nav-actions, header .nav-actions");
    const mobile = document.querySelector(".mobile-navigation-panel");
    const header = document.querySelector(".page-header,.checkout-nav,.checkout-header, main.cliq-sheet");
    const mounts = new Set([nav, mobile].filter(Boolean));
    if (!mounts.size) mounts.add(header || document.body);

    // Workspace navigation is loaded asynchronously and replaces the temporary host.
    for (const controls of document.querySelectorAll(".wk-appearance-controls")) {
      if (!mounts.has(controls.parentElement)) controls.remove();
    }
    for (const host of mounts) {
      if (host.querySelector(":scope > .wk-appearance-controls")) continue;
      const controls = document.createElement("div");
      controls.className = "wk-appearance-controls";
      controls.setAttribute("translate", "no");
      const themeButton = document.createElement("button");
      themeButton.type = "button";
      themeButton.className = "wk-theme-toggle";
      themeButton.addEventListener("click", () => setTheme(theme === "dark" ? "light" : "dark"));
      updateThemeButton(themeButton);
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
      controls.append(themeButton, menu);
      if (host === document.body) {
        controls.classList.add("wk-appearance-fallback");
        document.body.prepend(controls);
      } else host.append(controls);
    }
  }

  function init() {
    window.addEventListener('storage', event => {
      if (event.key === storageKey) setLanguage(event.newValue === 'en' ? 'en' : 'ar');
      if (event.key === themeStorageKey) setTheme(event.newValue === 'dark' ? 'dark' : 'light');
    });
    document.addEventListener("click", event => {
      document.querySelectorAll(".wk-language[open]").forEach(menu => {
        if (!menu.contains(event.target)) menu.open = false;
      });
    });
    new MutationObserver(schedule).observe(document.body, {
      subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes
    });
    mountSwitcher();
    scanDocument();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
