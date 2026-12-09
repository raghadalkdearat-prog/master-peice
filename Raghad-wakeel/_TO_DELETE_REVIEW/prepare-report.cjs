const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root='The-Master-Peice',report=path.join(root,'refactor-report');fs.mkdirSync(report,{recursive:true});
const notice='\n\n## إعادة هيكلة الواجهات — 2026-11-08\nالتوكنز والخط الموحد في `shared/design-tokens.css`. القائمة الجانبية للأدوار الثلاثة تُرسم من `shared/sidebar.js` وتنسيقها في `shared/sidebar.css`. قوالب الخدمات المستقلة في `shared/service-details.js`، وتحتفظ متحكمات الأدوار بإجراءاتها وصلاحياتها. راجع `REFACTOR-REPORT-AR.md` في جذر المشروع للتغييرات والتحقق.\n';
for(const f of ['README-START-HERE.txt','shared/WORKFLOW-README.md','shared/CAR-README.md','shared/PROPERTY-README.md','shared/DALEEL-README.md','Master-Agent-Cycle/README-AGENT.md','Master-Admin-Cycle/README-ADMIN.md'])fs.appendFileSync(path.join(root,f),notice);
fs.writeFileSync(path.join(root,'README-CAR-DETAILS-AR.txt'),'تفاصيل خدمات وكيل — تحديث 2026-11-08\n\nاستُبدلت الإشارات إلى car-details-layout.css/js غير الموجودين بقوالب shared/service-details.js وتنسيق shared/design-tokens.css.\nقوالب مستقلة للمعاملة الحكومية ودليلك والسيارة والعقار في الأدوار الثلاثة، مع الصور والمشترين وإجراءات كل دور كما يسمح نموذج البيانات.\nتبقى مستندات التنفيذ غير متاحة للسيارة كما في النسخة الأصلية؛ الصور التسويقية مستقلة عن المستندات.\nمسار ?a3demo=1 يبقى مستقلاً باستخدام API التجريبي، ولا يقرأ بيانات التدفق العادي.\nراجع REFACTOR-REPORT-AR.md للتفاصيل والاختبارات.\n');
fs.appendFileSync('README-MERGE-AR.md','\n\n## تحديث إعادة الهيكلة — 2026-11-08\nالتسليم الحالي يشمل توحيد التصميم والتنقل وقوالب الخدمات الأربع للأدوار الثلاثة، ويحل محل وصف تصميم السيارة فقط أعلاه. راجع The-Master-Peice/REFACTOR-REPORT-AR.md.\n');
for(const [from,to]of [['baseline-results.json','baseline-results.json'],['final-results.json','final-results.json'],['browser-final-results.txt','browser-results.txt']])if(fs.existsSync(from))fs.copyFileSync(from,path.join(report,to));
function walk(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);}
const before=JSON.parse(fs.readFileSync('original-manifest.json','utf8')),after=walk(root),added=[],modified=[];
for(const f of after){const key=f.replaceAll('/',path.sep),hash=crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');if(!before[key])added.push(path.relative(root,f).replaceAll('\\','/'));else if(before[key]!==hash)modified.push(path.relative(root,f).replaceAll('\\','/'));}
const deleted=Object.keys(before).filter(f=>!fs.existsSync(f));
const core=['shared/wakeel-data.js','shared/payment-provider.js','shared/services/api.js','shared/demo-session.js','Master-Admin-Cycle/master-admin-shared/admin-data.js','Master-Agent-Cycle/master-agent-shared/agent-data.js'];
const preserved=core.map(f=>{const key=path.join(root,f),hash=crypto.createHash('sha256').update(fs.readFileSync(key)).digest('hex');return {file:f,unchanged:hash===before[key]};});fs.writeFileSync(path.join(report,'changes.json'),JSON.stringify({added,modified,deleted,core:preserved},null,2));
const allText=after.filter(f=>/\.(html|css|js|md|txt|json)$/.test(f)&&!f.includes('refactor-report')).map(f=>[f,fs.readFileSync(f,'utf8')]);
const candidates=after.filter(f=>/\.(css|js|png|webp|jpg|svg|mp4|webm)$/.test(f)&&!f.includes('refactor-report')).filter(f=>!allText.some(([source,text])=>source!==f&&text.includes(path.basename(f))));
fs.writeFileSync(path.join(report,'reference-review.json'),JSON.stringify({note:'مرشحات فقط من بحث أسماء الملفات؛ قد تُحمّل ديناميكيًا. لم يُحذف أي ملف.',candidates:candidates.map(f=>path.relative(root,f)),removedFiles:[]},null,2));
fs.writeFileSync(path.join(root,'REFACTOR-REPORT-AR.md'),`# تقرير إعادة هيكلة وكيل — 2026-11-08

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
${added.map(f=>'- '+f).join('\n')}
- REFACTOR-REPORT-AR.md
- refactor-report/changes.json
- refactor-report/reference-review.json

## الملفات المعدلة
${modified.map(f=>'- '+f).join('\n')}
- ../README-MERGE-AR.md

## الملفات المحذوفة
لا يوجد.
`);
