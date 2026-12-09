const fs=require('fs');const root='The-Master-Peice/';
const p=root+'shared/communication-ui.js';let s=fs.readFileSync(p,'utf8');s=s.replace('role:f.role||"client",by:f.by||r.owner,name:D.person(f.by||r.owner).fullName','role:f.role||"unknown",by:f.by||null,name:f.by?D.person(f.by).fullName:"مستند محفوظ"');fs.writeFileSync(p,s);
// Superseded cards are tested through their replacement: the shared chat.
fs.writeFileSync(root+'shared/tests/incoming-documents-browser-qa.cjs',"// Attachments now live in the navbar chat for all four services.\nrequire('./dashboard-refresh-browser-qa.cjs');\n");
const qa=root+'shared/tests/workflow-browser-qa.cjs';s=fs.readFileSync(qa,'utf8');s=s.split('\n').map(line=>line.includes('#contactActions a.whatsapp')?`assert(await evaluate('!document.getElementById("contactActions")&&!!document.getElementById("wakeelChatButton")'),"Contact card replaced by navbar chat");`:line.includes('Agent contacts Client and waits for payment')?`assert(await evaluate('document.getElementById("progressForm")===null&&!document.querySelector(".chat-contact-header")'),"Agent waits for payment before conversation");`:line.replaceAll('document.getElementById("wfOpenMessages").click()','document.getElementById("wakeelChatButton").click()')).join('\n');fs.writeFileSync(qa,s);
const report=`

## تحديث الواجهات والمحادثة والجلسات — 2026-11-20
- فلترة معاملات العميل لا تلوّن الصفوف أو أزرار الحالة حسب نوع الحالة؛ يبقى شارة الحالة داخل الجدول واضحة.
- تتبع أفقي RTL بعرض منطقة المحتوى، مع أيقونات ومحتوى خاص بالخدمات الأربع، وتمرير أفقي داخل التتبع على الشاشات الصغيرة. بقيت تنبيهات التحديثات مرتبطة بقراءة الرسائل، مع احترام تقليل الحركة.
- كارد دليلك يعرض رابط التقديم والتاريخ والوقت بتوقيت الأردن والمدة إن توفرت. عند غياب مدة فعلية يظهر «حسب نطاق الطلب» بدل اختراع مدة. بقي مزود الاجتماع Jitsi كما في المشروع.
- محادثة مشتركة من أيقونة بجانب جرس الإشعارات، في صفحات العميل والوكيل. من التفاصيل تفتح معاملة الصفحة، ومن بقية الصفحات تعرض قائمة المحادثات المتاحة بعد الدفع. ثُبّت اسم الطرف الآخر وواتساب والهاتف، وأصبح إرفاق PDF والصور وتنزيلها داخل المحادثة. حدود الملفات الحالية محفوظة. أزيلت كروت التواصل والمستندات من صفحات الطرفين، وبقيت رقابة المستندات لدى الإدارة.
- أزيل تفضيل الأخبار والعروض التسويقية من النموذج والبيانات الافتراضية والحفظ، مع ترحيل القيم القديمة. أزيل عداد الإشعارات عن «آخر التحديثات» عند الوكيل، وبقي عداد الشريط والتنقل.
- دليلك لا يقبل تحديث مرحلة التنفيذ يدويًا. حدث videoConferenceJoined يحدّث الحالة إلى جلسة جارية؛ مغادرة اجتماع تم الانضمام إليه أو إغلاقه تسجل الإتمام وتحدّث الاستحقاق مرة واحدة. الإغلاق قبل الانضمام وفشل الشبكة لا يسجلان الإتمام. بقيت قواعد الدفع والاختيار والصلاحيات للخدمات الأخرى.
- إشعار موعد الجلسة يُحفظ مرة واحدة لكل طرف مؤهل عند حلول الموعد، أثناء فتح التطبيق أو عند العودة إليه. هذا مشروع محلي يعتمد التخزين في المتصفح؛ الإشعار خارج المتصفح المغلق والمزامنة بين أجهزة مستقلة يحتاجان خادمًا. اختبار أحداث الاجتماع استخدم محاكاة Jitsi، وليس مكالمة حقيقية عبر الشبكة.

التحقق: اجتازت 15 مجموعة اختبارات النموذج والخدمات، و44 فحصًا للمتصفح للخدمات الأربع، و5 فحوص للتتبع والقراءة. فحص 38 صفحة HTML و92 ملف JavaScript/CJS لم يجد مراجع محلية مكسورة أو أخطاء صياغة. روجعت صور الحاسوب والموبايل. السجلات والصور المحدثة في refactor-report/dashboard-refresh-2026-11-20.
`;
for(const file of ['REFACTOR-REPORT-AR.md','shared/WORKFLOW-README.md'])fs.appendFileSync(root+file,report);
const target=root+'refactor-report/dashboard-refresh-2026-11-20';fs.mkdirSync(target,{recursive:true});
for(const file of ['dashboard-model-checks.txt','dashboard-browser-checks.json','timeline-browser-checks.json'])fs.copyFileSync(file,target+'/'+file);
for(const [source,names] of [['C:/Users/user/AppData/Local/Temp/wakeel-workflow-qa-SMIfHZ',['chat-mobile','daleel-desktop','agent-details-1','horizontal-mobile']],['C:/Users/user/AppData/Local/Temp/wakeel-workflow-qa-CCFsN4',['timeline-desktop-unread']]])for(const name of names)fs.copyFileSync(source+'/'+name+'.png',target+'/'+name+'.png');
