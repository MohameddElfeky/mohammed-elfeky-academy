# أكاديمية الأستاذ محمد الفقي (Mohammed El-Feky Academy)
> **نرتقي بالعلم، ونصنع التميز.**

منصة تعليمية رقمية متكاملة مبنية باستخدام **Next.js 16 (App Router) + TypeScript + Tailwind CSS + SQLite (`node:sqlite`)**.

## التشغيل المحلي
```bash
npm install
npm run dev
```
ثم افتح المتصفح على `http://localhost:3000`.

## الحسابات التجريبية الافتراضية (Demo Accounts)
- **لوحة تحكم الإدارة (الأستاذ محمد الفقي):** `admin@elfeky-academy.com` / `Admin@2026`
- **حساب المعلم:** `teacher@elfeky-academy.com` / `Teacher@2026`
- **حساب الطالب:** `student@elfeky-academy.com` / `Student@2026`
- **حساب ولي الأمر:** `parent@elfeky-academy.com` / `Parent@2026`

> يُنصح بتغيير كلمات المرور الافتراضية قبل النشر للإنتاج، وتعيين متغير البيئة `ACADEMY_AUTH_SECRET`.

## التجهيز للتوسع المستقبلي والخدمات الخارجية
1. **بوابات الدفع الإلكتروني (Subscriptions):** نظام الباقات وأكواد الخصم والفواتير جاهز في `/subscriptions` و`/api/subscriptions`، ولا يُفعّل أي خصم مالي فعلي قبل ربط مفاتيح البوابة المختارة (مثل Moyasar أو Paymob أو Stripe) في متغيرات البيئة.
2. **التخزين السحابي وقاعدة البيانات السحابية:** تعمل المنصة حاليًا بقاعدة بيانات حقيقية محلية في `data/academy.db` ومرفقات في `public/uploads/`، ويمكن ترقية طبقة التخزين لاحقًا إلى Supabase PostgreSQL + S3/Supabase Storage بسهولة.
3. **تطبيق Android و iOS:** المنصة متجاوبة بالكامل ومهيأة للتحويل مستقبلًا عبر Capacitor أو React Native WebView.
