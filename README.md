# Wakeel | وكيل

منصة تربط أصحاب الطلبات بالوكلاء لمتابعة المعاملات، وتسويق السيارات والعقارات، وحجز جلسات «دليلك».

[تصميم Figma](https://www.figma.com/design/LibMKesxwFLuIP84ZIprOu/Untitled?node-id=0-1&p=f&t=5WkreLAcnX8hGPim-0)

## Project Deliverables

- [Graduation Presentation](https://docs.google.com/presentation/d/1liEr1LqU0JgroPOuQAOK4K_ODoDS3ieC/edit?usp=drive_link&ouid=106012900194067854445&rtpof=true&sd=true)
- [Project Documentation](https://docs.google.com/document/d/1qeUQktkoH9cK5g22_a9txpdiOcEa4j5b/edit?usp=sharing&ouid=106012900194067854445&rtpof=true&sd=true)

## المتطلبات

- .NET SDK 10.
- نسخة محلية من SQL Server. تم التحقق من سكربت التهيئة على SQL Server 2025.
- أداة `sqlcmd`، وحساب Windows عنده صلاحية إنشاء قاعدة بيانات محلية.

## التشغيل لأول مرة

نزّل الريبو وانتقل إلى مجلده. من جذر الريبو، شغّل:

```powershell
sqlcmd -S localhost -E -C -b -f 65001 -i WakeelDB.sql
```

السكربت ينشئ قاعدة `WakeelDb` ويضيف الجداول والإجراءات المخزنة والبيانات المرجعية، ومنها الأدوار والمحافظات ودليل الخدمات والجهات. قاعدة البيانات تبدأ بدون حسابات أو معاملات أو مدفوعات أو محادثات. السكربت يتوقف إذا كانت `WakeelDb` موجودة بالفعل.

الإعداد الافتراضي للتطبيق يتصل بقاعدة `WakeelDb` على `localhost` باستخدام مصادقة Windows. إذا كان اسم خادم SQL مختلفًا، غيّر عنوان الخادم في أمر التهيئة واضبط الاتصال محليًا من داخل مجلد المشروع:

```powershell
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=YOUR_SQL_INSTANCE;Database=WakeelDb;Trusted_Connection=True;TrustServerCertificate=True"
```

من جذر الريبو، ادخل إلى مجلد المشروع وشغّله:

```powershell
Set-Location Wakeel
dotnet restore
dotnet run --launch-profile https
```

افتح [Wakeel محليًا](https://localhost:7270/). إذا لم تكن شهادة HTTPS للتطوير موثوقة على جهازك، استخدم `dotnet dev-certs https --trust` ثم أعد المحاولة.

## حساب الأدمن

قبل تشغيل المشروع أول مرة، اضبط القيم التالية من داخل مجلد `Wakeel`. استبدل القيم بين الأقواس المثلثة ببياناتك المحلية:

```powershell
dotnet user-secrets set "Seed:AdminEmail" "<ADMIN_EMAIL>"
dotnet user-secrets set "Seed:AdminPassword" "<STRONG_PASSWORD>"
dotnet user-secrets set "Seed:AdminFullName" "<ADMIN_NAME>"
```

ينشئ التطبيق حساب الإدارة عند الإقلاع إذا ضُبطت هذه القيم. بإمكانك إنشاء حسابات العميل والوكيل من صفحة التسجيل.

## الخدمات الاختيارية

- **الدفع عبر PayPal Sandbox** يحتاج `PayPal:ClientId` و`PayPal:Secret` في إعدادات `dotnet user-secrets`. اترك `PayPal:Mode` على `Sandbox` للاختبار.
- **إرسال البريد الخارجي** يحتاج إعدادات SMTP تحت `PasswordRecovery`. في بيئة التطوير المحلية، عند غياب إعداد SMTP تُحفظ رسائل التأكيد والاستعادة في `%LOCALAPPDATA%\Wakeel\PasswordRecovery`.
- **المساعد الذكي** يحتاج Ollama محليًا. النموذج الافتراضي في إعدادات المشروع هو `qwen3:8b`.

احتفظ بكلمات المرور ومفاتيح الخدمات في إعداداتك المحلية، وتجنّب حفظها في GitHub.
