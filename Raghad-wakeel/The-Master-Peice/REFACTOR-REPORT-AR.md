# تقرير إعادة هيكلة وكيل — 2026-11-08

افتح master-landing-page/landing.html باستخدام Live Server من جذر The-Master-Peice. لا توجد أدوات بناء أو تبعيات تشغيل جديدة.

## ما تغيّر
- مصدر مركزي للخط IBM Plex Sans Arabic والألوان والأحجام والمسافات والحواف والظلال وألوان الحالات، مع aliases للمتغيرات السابقة. حُذفت تعريفات :root المكررة وقواعد القائمة الجانبية المكررة، ووُحّدت تصريحات الخط بما فيها الأرقام. الخط يُطلب مرة واحدة لكل صفحة؛ عند غياب الإنترنت يعمل fallback sans-serif.
- قائمة JS واحدة للأدوار الثلاثة، بأقسام واضحة وأيقونات مستقلة وعنصر نشط وعدادات فعلية، مع فتح وإغلاق على الهاتف وEscape. زر إنشاء طلب واحد يفتح الخدمات الأربع. تُحترم data-permission وAdminData.can.
- أربع دوال عرض مستقلة في shared/service-details.js. المعاملة تعرض الجهة والميزانية والموعد والمستندات؛ دليلك يعرض الرابط والموعد والاجتماع دون حقول حكومية؛ السيارة والعقار يعرضان بياناتهما وصورهما والمشترين وقرار العميل. متحكمات كل دور تبقي العروض والتنفيذ والتواصل والدفع والسجل والملاحظات في منظور الدور نفسه.
- Timeline بحسب الخدمة، وملاحظات الوكيل بجوار التنفيذ. يعرض الوكيل أتعابه من agentAmount دون إضافة رسوم الخدمة.
- أزيل المرجعان المكسوران car-details-layout.css/js؛ لم يكونا موجودين ولم يُحذف ملف. العرض المفيد يأتي من قوالب الخدمات الجديدة.
- لوحة العميل كانت تقرأ معظم الأرقام من WakeelData بالفعل. أزيلت الأرقام وصفوف المعاملات الافتراضية من HTML، وأُصلح رابط الإشعارات. لم تُنشأ بيانات إنتاج جديدة.
- بقي Navbar وFooter المشتركان. بقي ?a3demo=1 وa3-3-preview مستقلين؛ عرض تفاصيل API يستخدم سجله الخاص.

## ما بقي محفوظًا
لم تتغير أسماء واجهات البيانات أو مفاتيح التخزين أو أنواع الخدمات أو الحالات أو saleStage. لم تُعدّل قواعد الرسوم أو الدفع أو الصلاحيات أو سجل الإجراءات. ملفات النموذج والدفع والجلسة وواجهات بيانات الوكيل والإدارة مطابقة لبصماتها الأصلية؛ التفاصيل في refactor-report/changes.json.
لم يُحذف أي ملف. مرشحات الملفات غير المشار إليها نصيًا موثقة في refactor-report/reference-review.json؛ لا يكفي البحث النصي لإثبات أنها يتيمة بسبب التحميل الديناميكي، لذلك احتُفظ بها كلها.

## الاختبارات
قبل التعديل: 11 من 13 ملف اختبار ناجح. فشل workflow-model لأن fixture المسودة أغفل budget وtargetDays اللذين يرسلهما النموذج الحالي بصفر، وفشل workflow-browser-qa داخل العزل عند Page.enable.
عُدلت fixture المسودة دون تغيير قواعد التطبيق. حُمّل قالب service-details الجديد في اختبارات الخدمات القائمة. حُدثت محددات Timeline والقائمة لتطابق الهيكل الجديد مع اختبار زر الخدمات والعنصر النشط؛ استُبدل البحث النصي عن المعرّف الداخلي بمطابقة رابط الطلب لأن الواجهة تعرض displayNumber.
اختبار المتصفح يستخدم منفذ CDP تلقائيًا وملف متصفح مؤقتًا؛ تشغيله احتاج الخروج من عزل العمليات في هذه البيئة، ولم يلمس ملف متصفح المستخدم.
نتائج التشغيل التفصيلية موجودة في refactor-report. يضيف service-details.test.cjs عدد 108 فحوص للأدوار والخدمات والحالات وهروب النصوص. يفحص static-audit.cjs كل href/src محلي في HTML وكل ملفات JS/CJS بواسطة node --check.

## حدود التحقق
محاكاة التخزين والدفع محلية كما كانت. لم تُنفذ مكالمة Jitsi حقيقية بين جهازين، ولم يُختبر وصول الخط الخارجي أثناء اختبار المتصفح لأن الاختبار يحجب الخطوط الخارجية عمدًا. فحص المراجع يغطي href/src المحلية الثابتة؛ الروابط الديناميكية تفحصها تدفقات المتصفح ذات الصلة، وليس زاحفًا لكل قيمة ممكنة.

## قائمة فحص يدوية
1. لكل دور (عميل، وكيل، إدارة) افتح كل خدمة (معاملة، دليلك، سيارة، عقار)، وتحقق من الحقول والصور والموعد وعدم ظهور الوزارة والميزانية خارج المعاملة الحكومية.
2. العميل: مسودة ← نشر ← عروض ← قبول ← بانتظار الدفع ← دفع ← نشطة ← مكتملة. جرّب الإلغاء والإيقاف والحظر من الإدارة، مع بقاء السجل والسبب والصلاحيات.
3. دليلك: رابط طلب صالح، موعد عرض، دفع، زر الجلسة قبل الموعد وبعده، واجتماع حقيقي بين الطرفين عند توفر الشبكة.
4. السيارة والعقار: عرض الوكيل ومحافظته ومدته، دفع، searching ← buyer-found، إعادة البحث بلا دفع جديد، ثم تأكيد البيع من العميل فقط.
5. راجع المستندات والمحادثة والتحديثات والتقييم والمستحقات، ورسوم الدينار الواحد لدى العميل والإدارة وعدم إضافتها لأتعاب الوكيل.
6. على عرض 390 و768 و1440: القائمة، Escape، زر الخدمات الأربع، العدادات، العنصر النشط، النماذج والجداول وعدم التمرير الأفقي.
7. افتح تبويبات الأدوار على الأصل نفسه وغيّر الحالة لتتحقق من التحديث عبر storage. جرّب مسار ?a3demo=1 منفصلًا.

## الملفات الجديدة
- refactor-report/baseline-results.json
- refactor-report/browser-results.txt
- refactor-report/final-results.json
- shared/design-tokens.css
- shared/service-details.js
- shared/sidebar.css
- shared/sidebar.js
- shared/tests/service-details.test.cjs
- shared/tests/static-audit.cjs
- REFACTOR-REPORT-AR.md
- refactor-report/changes.json
- refactor-report/reference-review.json

## الملفات المعدلة
- a3-3-preview/index.html
- a3-3-preview/preview.css
- Master-Admin-Cycle/master-admin-audit/audit.html
- Master-Admin-Cycle/master-admin-dash/dashboard.html
- Master-Admin-Cycle/master-admin-notifications/notifications.html
- Master-Admin-Cycle/master-admin-payments/payments.html
- Master-Admin-Cycle/master-admin-request-details/request-details.html
- Master-Admin-Cycle/master-admin-request-details/request-details.js
- Master-Admin-Cycle/master-admin-requests/requests.html
- Master-Admin-Cycle/master-admin-services/services.html
- Master-Admin-Cycle/master-admin-settings/settings.html
- Master-Admin-Cycle/master-admin-shared/admin-shell.js
- Master-Admin-Cycle/master-admin-support/support.html
- Master-Admin-Cycle/master-admin-users/users.html
- Master-Admin-Cycle/README-ADMIN.md
- Master-Agent-Cycle/master-agent-dash/dashboard.html
- Master-Agent-Cycle/master-agent-my-requests/my-requests.html
- Master-Agent-Cycle/master-agent-notifications/notifications.html
- Master-Agent-Cycle/master-agent-payments/payments.html
- Master-Agent-Cycle/master-agent-profile-settings/profile.html
- Master-Agent-Cycle/master-agent-request-details/request-details.css
- Master-Agent-Cycle/master-agent-request-details/request-details.html
- Master-Agent-Cycle/master-agent-request-details/request-details.js
- Master-Agent-Cycle/master-agent-requests/requests.html
- Master-Agent-Cycle/master-agent-reviews/reviews.html
- Master-Agent-Cycle/master-agent-shared/agent-shell.css
- Master-Agent-Cycle/master-agent-shared/agent-shell.js
- Master-Agent-Cycle/master-agent-support/support.html
- Master-Agent-Cycle/README-AGENT.md
- Master-Client-Cycle/master-car/car.html
- Master-Client-Cycle/master-client-dash/client-dash.css
- Master-Client-Cycle/master-client-dash/client-dash.html
- Master-Client-Cycle/master-creat-request/creat-request.css
- Master-Client-Cycle/master-creat-request/creat-request.html
- Master-Client-Cycle/master-daleel/daleel.html
- Master-Client-Cycle/master-my-requests/my-requests.css
- Master-Client-Cycle/master-my-requests/my-requests.html
- Master-Client-Cycle/master-notifications/notifications.css
- Master-Client-Cycle/master-notifications/notifications.html
- Master-Client-Cycle/master-payments/payments.css
- Master-Client-Cycle/master-payments/payments.html
- Master-Client-Cycle/master-posted-requests/posted-requests.html
- Master-Client-Cycle/master-profile-settings/profile.css
- Master-Client-Cycle/master-profile-settings/profile.html
- Master-Client-Cycle/master-property/property.html
- Master-Client-Cycle/master-request-details/request-details-api-demo.js
- Master-Client-Cycle/master-request-details/request-details.css
- Master-Client-Cycle/master-request-details/request-details.html
- Master-Client-Cycle/master-request-details/request-details.js
- Master-Client-Cycle/master-Reviews/reviews.css
- Master-Client-Cycle/master-Reviews/reviews.html
- Master-Client-Cycle/master-Support-Help/support.css
- Master-Client-Cycle/master-Support-Help/support.html
- Master-Client-Cycle/shared/shared.css
- Master-Client-Cycle/wakeel-client-links.js
- master-landing-page/landing.css
- master-landing-page/landing.html
- master-landing-page/wakeel-cinematic.css
- master-login/login.css
- master-login/login.html
- master-register/register.html
- README-CAR-DETAILS-AR.txt
- README-START-HERE.txt
- shared/CAR-README.md
- shared/car.css
- shared/client-assistant.css
- shared/client-refresh.css
- shared/client-update.css
- shared/DALEEL-README.md
- shared/documents.css
- shared/flow.css
- shared/meeting.css
- shared/PROPERTY-README.md
- shared/tests/car.test.cjs
- shared/tests/daleel.test.cjs
- shared/tests/property.test.cjs
- shared/tests/workflow-browser-qa.cjs
- shared/tests/workflow-model.test.cjs
- shared/WORKFLOW-README.md
- ../README-MERGE-AR.md

## الملفات المحذوفة
لا يوجد.

## النتيجة النهائية
نجحت ملفات الفحص الـ15 جميعها (13 أصلية وملفان جديدان). اختبار المتصفح: 258 فحصًا، بلا استثناءات JavaScript وقت التشغيل. قوالب الخدمات: 108 فحوص. فحص المراجع: 38 HTML بلا روابط محلية مكسورة؛ جميع JS/CJS سليمة. حُفظت 58 لقطة في refactor-report/screenshots، ومنها 24 لقطة للخدمات الأربع × الأدوار الثلاثة × الحاسوب والهاتف. روجعت بصريًا عينات العميل لدليلك والوكيل للسيارة والإدارة للعقار على الهاتف، ولم تُراجع كل لقطة يدويًا.


## تحديث تتبع المراحل — 2026-11-14
أصبح التتبع عموديًا بدوائر وخط متصل: المكتمل أزرق مع ✓، القادم رمادي، والحالي بإطار وهالة وعنوان. تعرض المعاملة الحكومية ودليلك بدء التنفيذ والمتابعة كمرحلتين منفصلتين تطابقان stage، وتعرض خدمات التسويق البحث ومراجعة المشتري وفق saleStage. التحديث يأتي من بيانات الطلب وأحداث wakeel:change وstorage.
ملاحظة الوكيل اختيارية؛ الانتقال بلا نص لا ينشئ ملاحظة أو رسالة فارغة. تستمر إشعارات الإتمام النظامية. تحفظ الملاحظة الجديدة timelineStage، وتظهر في مرحلتها وفي المحادثة، مع تنبيه أحمر متحرك بشكل خفيف لغير المقروء ودعم تقليل الحركة. الضغط يفتح الرسالة المقصودة. تسجل القراءة عند ظهور الملاحظة داخل المحادثة المفتوحة؛ فتح صفحة الطلب وحده لا يسجلها كمقروءة. يبقى النص محفوظًا بعد اختفاء التنبيه.
الملاحظات السابقة تستخدم رقم stage المسجل؛ ملاحظات التسويق القديمة التي لا تحفظ مرحلة البيع تعرض في مرحلة البحث، لأن بياناتها القديمة لا تثبت هل كانت قبل العثور على مشتري أو بعده.
التغيير يوسع readMessages بمعامل اختياري لتحديد الملاحظات المقروءة، ويحافظ على سلوك الاستدعاءات السابقة. لم تتغير قواعد الدفع أو صلاحيات الإتمام أو تأكيد البيع.
التحقق: نجحت اختبارات النموذج القائمة واختبار إضافي لحفظ مرحلة بلا ملاحظة وربط ملاحظتين بمرحلتين وقراءة إحداهما دون الأخرى. اختبار المتصفح العام اجتاز 259 فحصًا، واختبار التتبع المركّز اجتاز 5 فحوص، بلا استثناءات JavaScript. فحص 38 HTML و87 JS/CJS بلا مراجع مكسورة أو أخطاء صياغة. صور التتبع في refactor-report/timeline-screenshots.
الملفات المعدلة: shared/service-details.js، shared/design-tokens.css، shared/communication-ui.js، shared/wakeel-data.js، Master-Agent-Cycle/master-agent-request-details/request-details.js، واختبارات workflow-model وworkflow-browser-qa وservice-details. أضيف shared/tests/timeline-browser-qa.cjs. لا ملفات محذوفة.

## تعديل التنبيه بجانب عنوان المرحلة — 2026-11-14
أزيل نص التحديث وصندوقه من التتبع. يظهر تنبيه أحمر واحد صغير بجانب عنوان المرحلة عند وجود أي تحديث غير مقروء. العنوان والتنبيه زر واحد يفتح أول تحديث غير مقروء (أو آخر تحديث إذا قُرئت جميعها). يسجل التحديث المقصود كمقروء فور فتح رسالته، ويبقى التنبيه ما دام هناك تحديث آخر غير مقروء. بقيت هندسة وألوان وخطوط التتبع كما هي. نجحت اختبارات قوالب الخدمات (108 فحوص إضافة لاختبار تعدد التحديثات)، واختبار النموذج، وخمسة فحوص متصفح مخصصة بلا أخطاء JavaScript. روجعت صورة الحاسوب وحُفظت صور الهاتف أيضًا.

## المستندات الواردة وعنوان خدمة الوكيل — 2026-11-15
تعرض قائمة مستندات العميل ملفات role=agent فقط، وقائمة الوكيل ملفات role=client فقط. الإدارة تستمر برؤية الجميع. لا تُنسب المستندات القديمة مجهولة المرسل لطرف افتراضيًا، وتبقى بياناتها محفوظة. ملخص المستندات في كارد المعاملة يتبع التصفية نفسها. نموذج الإرسال والمحادثة والتنزيل محفوظة، وحد الستة ملفات يحسب إجمالي الملفات كما كان. أزيل العنوان الداخلي المكرر في قالب الوكيل وبقي عنوان الكارد الخارجي مرة واحدة.
الملفات المعدلة: shared/documents-ui.js وshared/service-details.js. أضيف اختبار shared/tests/incoming-documents-browser-qa.cjs. نجح 9 فحوص متصفح بلا أخطاء JavaScript، منها تصفية كل طرف وتنزيل الملف الصحيح وعدم تكرار العنوان. نجح فحص المراجع والصياغة واختبارات قوالب الخدمات.

## كلمة مرور الوكيل — 2026-11-15
استُبدلت الرسالة والزر المعطل في كارد الأمان بنموذج كلمة المرور الحالية والجديدة وتأكيدها، بنفس سلوك العميل. أضيف changeAgentPassword وربط التحقق بكلمة المرور الجديدة في الدخول. يتحقق من جلسة الوكيل والكلمة الحالية والطول والحروف والأرقام، ويخزن salt وPBKDF2 hash في wakeel_agent_credentials_v1 دون نص كلمة المرور. لا يغيّر كلمة المرور عند فشل التخزين. هذه الآلية محلية كما في العميل والإدارة.
نجح اختبار agent-password.test.cjs لعزل الأدوار والتحقق والبصمة والدخول وفشل التخزين. نجحت اختبارات الإدارة والنموذج و5 فحوص متصفح للنموذج وتأكيد الكلمة والدخول والحاسوب والهاتف، بلا أخطاء JavaScript. فحص المراجع والصياغة ناجح. الملفات المعدلة: shared/demo-session.js وMaster-Agent-Cycle/master-agent-profile-settings/profile.html وprofile.js. أضيف اختبارا agent-password.test.cjs وagent-password-browser-qa.cjs.


## تحديث الواجهات والمحادثة والجلسات — 2026-11-20
- فلترة معاملات العميل لا تلوّن الصفوف أو أزرار الحالة حسب نوع الحالة؛ يبقى شارة الحالة داخل الجدول واضحة.
- تتبع أفقي RTL بعرض منطقة المحتوى، مع أيقونات ومحتوى خاص بالخدمات الأربع، وتمرير أفقي داخل التتبع على الشاشات الصغيرة. بقيت تنبيهات التحديثات مرتبطة بقراءة الرسائل، مع احترام تقليل الحركة.
- كارد دليلك يعرض رابط التقديم والتاريخ والوقت بتوقيت الأردن والمدة إن توفرت. عند غياب مدة فعلية يظهر «حسب نطاق الطلب» بدل اختراع مدة. بقي مزود الاجتماع Jitsi كما في المشروع.
- محادثة مشتركة من أيقونة بجانب جرس الإشعارات، في صفحات العميل والوكيل. من التفاصيل تفتح معاملة الصفحة، ومن بقية الصفحات تعرض قائمة المحادثات المتاحة بعد الدفع. ثُبّت اسم الطرف الآخر وواتساب والهاتف، وأصبح إرفاق PDF والصور وتنزيلها داخل المحادثة. حدود الملفات الحالية محفوظة. أزيلت كروت التواصل والمستندات من صفحات الطرفين، وبقيت رقابة المستندات لدى الإدارة.
- أزيل تفضيل الأخبار والعروض التسويقية من النموذج والبيانات الافتراضية والحفظ، مع ترحيل القيم القديمة. أزيل عداد الإشعارات عن «آخر التحديثات» عند الوكيل، وبقي عداد الشريط والتنقل.
- دليلك لا يقبل تحديث مرحلة التنفيذ يدويًا. حدث videoConferenceJoined يحدّث الحالة إلى جلسة جارية؛ مغادرة اجتماع تم الانضمام إليه أو إغلاقه تسجل الإتمام وتحدّث الاستحقاق مرة واحدة. الإغلاق قبل الانضمام وفشل الشبكة لا يسجلان الإتمام. بقيت قواعد الدفع والاختيار والصلاحيات للخدمات الأخرى.
- إشعار موعد الجلسة يُحفظ مرة واحدة لكل طرف مؤهل عند حلول الموعد، أثناء فتح التطبيق أو عند العودة إليه. هذا مشروع محلي يعتمد التخزين في المتصفح؛ الإشعار خارج المتصفح المغلق والمزامنة بين أجهزة مستقلة يحتاجان خادمًا. اختبار أحداث الاجتماع استخدم محاكاة Jitsi، وليس مكالمة حقيقية عبر الشبكة.

التحقق: اجتازت 15 مجموعة اختبارات النموذج والخدمات، و44 فحصًا للمتصفح للخدمات الأربع، و5 فحوص للتتبع والقراءة. فحص 38 صفحة HTML و92 ملف JavaScript/CJS لم يجد مراجع محلية مكسورة أو أخطاء صياغة. روجعت صور الحاسوب والموبايل. السجلات والصور المحدثة في refactor-report/dashboard-refresh-2026-11-20.

## تنسيق المحادثة وتصغير الكروت — 2026-11-20
نافذة محادثة مدمجة بعرض 380px كحد أقصى، مع بيانات الطرف الآخر والاتصال في رأس ثابت، وفقاعات بلونين والوقت وحالة الإرسال/القراءة أسفلها، وشريط كتابة وإرفاق وزر إرسال بأيقونة في سطر واحد. Enter يرسل وShift+Enter يضيف سطرًا. بقي الرد على الملاحظات والتحميل والرفع وقراءة تحديثات المراحل. أزيل ضباب الخلفية.
صُغرت حواف ومسافات كارد تفاصيل الخدمة وكارد الجلسة، وأيقونة الجلسة وزر الانضمام إلى ارتفاع 48px، ومعلومات الموعد والوقت. خُفض ارتفاع تتبع المراحل مع إبقاء العرض الأفقي والاستجابة للهاتف.
التحقق: 44 فحص متصفح للخدمات الأربع و5 فحوص للتتبع والقراءة، دون أخطاء JavaScript. فحص المراجع والصياغة: 38 HTML و92 JavaScript/CJS بلا أخطاء. صور الحاسوب والهاتف في refactor-report/compact-chat-2026-11-20.

## توحيد الأزرار ومراجعة الحالات — 2026-11-20
لون أزرار الإجراءات موحد #2563EB، بما يشمل النماذج والدفع والمرفقات والجلسات وأزرار العميل والوكيل والإدارة. عناصر التنقل والفلاتر وأيقونات الاتصال تبقى حسب وظيفتها. أيقونة المحادثة فقاعة محيطية بلا خطوط داخلية أو خلفية، بلون جرس الإشعارات نفسه. العدّاد يحسب كل رسالة واردة بعد آخر رسالة مقروءة، بما فيها الملفات، وليس عدد المحادثات.

نتيجة مراجعة حالات المعاملات:
- draft: حفظ/استكمال مسودة قبل النشر.
- published: نشر الطلب واستقبال عروض الوكلاء.
- awaiting-payment: قبول عرض وإنشاء مطالبة دفع.
- active: نجاح الدفع وبدء العمل؛ دليلك يعرض جلسة مؤكدة أو جارية بحسب حدث الاجتماع.
- completed: إتمام التخليص، انتهاء اجتماع دليلك، أو تأكيد العميل بيع السيارة/العقار.
- suspended: إيقاف الإدارة مع حفظ الحالة السابقة والاستئناف.
- cancelled: إلغاء الإدارة أو سحب العميل طلبه قبل الدفع.
- blocked: عرض مشتق من إخفاء الإدارة للطلب، وليس حالة تخزين مستقلة.
- pending/accepted/rejected/withdrawn: حالات عروض حقيقية تنتج من تقديم العرض/اختياره/اختيار بديل/سحبه؛ ليست حالات معاملات إضافية.
- searching/buyer-found/sold: مراحل بيع حقيقية مرتبطة بإدخال مشتري وقرار العميل.
حالات الدفع والتذاكر منفصلة ولها عملياتها، فلم تُحذف من أجل تشابه الأسماء. لا توجد حالة تشغيلية ضمن هذه القائمة بلا مصدر فعلي. أزيلت صفوف جدول العميل الثابتة القديمة (ومنها offers) وتنسيقات in-progress/done/waiting القديمة في صفحة معاملاتي؛ الجدول يعرض بيانات النموذج فقط. أبقي تحويل offers/open القديم عند الاستيراد لحماية البيانات السابقة من الضياع.

## توحيد المحادثة والإحصائيات — 2026-11-21
- خانة نوع الخدمة في معاملاتي تعرض اسم دليلك فقط، دون موعد الجلسة.
- قائمة المحادثات تعرض الطرف الآخر ورقم المعاملة ومعاينة الرسالة وعدد الوارد غير المقروء لكل معاملة، وتقدم غير المقروءة أولًا. فتح القائمة لا يمسح القراءة. فتح المحادثة يمسح تنبيهات message الخاصة بالطرف والمعاملة فقط، مع حفظ تنبيهات المراحل وفق القراءة السابقة.
- إضافة رجوع إلى كل المحادثات من المحادثة المفتوحة. توحيد النافذة والمحرر والإرفاق عند الطرفين، مع إزالة اختلاف خلفية النافذة بين الأدوار. رفع الوكيل للمستندات واستلام العميل لها اختُبر للخدمات الأربع. شروط الدفع والتنفيذ وحدود الملفات محفوظة.
- كارد التعامل الآمن عند الوكيل يطابق لون وبنية كارد العميل؛ أرقام الإحصائيات موحدة على IBM Plex Sans Arabic بوزن 700 وحجم 32px و27px للموبايل، بما فيها المدفوعات والتقييمات.
- نجح 55 فحص متصفح مخصص دون أخطاء JavaScript، و43 فحص نموذج سير العمل، وفحص المراجع والصياغة.

## توحيد محادثة التخليص — 21 نوفمبر 2026
- إزالة حقل المستندات المستقل من تفاصيل التخليص للعميل والوكيل، مع إبقاء عرض الإدارة.
- إتاحة إرفاق المستندات داخل الشات للمعاملات المدفوعة الجارية والمكتملة عند الطرفين، دون تغيير حالة المعاملة أو قيود الملفات والصلاحيات.
- ضبط رأس المحادثة المشترك لتناسق اسم الطرف ووسائل الاتصال على الهاتف.
- التحقق: 63 فحص متصفح ناجح، 108 فحوص عرض، 43 فحص نموذج وسلامة المراجع وبنية JavaScript.

## إزالة قسم مستندات إنشاء الطلب — 21 نوفمبر 2026
- حذف كارد المستندات المرفقة بالكامل من نموذج إنشاء/تعديل طلب التخليص مع نصوصه وأيقوناته وتنسيقات الرفع والخصوصية غير المستخدمة.
- تحديث الإرشاد الجانبي ليشير إلى تبادل الملفات عبر المحادثة؛ المحافظة على وظائف مرفقات الشات.
- اجتاز فحص المراجع وبنية الملفات و43 تحققًا لنموذج المعاملات.
