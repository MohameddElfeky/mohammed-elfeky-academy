# دليل نشر أكاديمية الأستاذ محمد الفقي وربطها بالدومين وووردبريس (مجانًا أو على استضافة خاصة)

---

## أولًا: كيف تنشر المنصة مجانًا 100% (استضافة + دومين فرعي + ووردبريس مجاني)

### 1. ووردبريس مجاني لنشر الدروس
- أنشئ موقعًا مجانيًا على **WordPress.com** (مثال: `elfekyacademy.wordpress.com`).
- ادخل إلى **لوحة تحكم الإدارة** في منصتنا ← تبويب **"تغيير القالب وربط ووردبريس"**.
- أدخل رابط موقعك المجاني `https://elfekyacademy.wordpress.com` واضغط **"جلب ومزامنة الدروس من ووردبريس الآن"**؛ ستُجلب الدروس تلقائيًا دون أي تكلفة.

### 2. استضافة مجانية + نطاق فرعي مجاني + SSL مجاني
توجد طريقتان مجانيتان لتشغيل الموقع أونلاين:

#### الخيار (أ): Oracle Cloud Always Free (مجاني مدى الحياة — الأنسب لقاعدة SQLite والملفات)
- يمنحك خادم Linux VPS مجاني دائمًا (ARM Ampere / AMD Micro) يدعم Docker وقاعدة البيانات `data/academy.db` والملفات المرفوعة `public/uploads/` دون قيود.
- اربط الخادم بنطاق فرعي مجاني مثل `elfeky-academy.duckdns.org` (من موقع DuckDNS المجاني) أو بدومينك الخاص عبر سجل `A Record`، ثم فعّل SSL المجاني من Let's Encrypt:
  ```bash
  sudo apt update && sudo apt install -y docker.io docker-compose nginx certbot python3-certbot-nginx
  cp .env.example .env
  docker compose up -d --build
  sudo cp nginx/elfeky-academy.conf /etc/nginx/sites-available/academy
  # عدّل your-domain.com داخل الملف إلى دومينك ثم:
  sudo ln -s /etc/nginx/sites-available/academy /etc/nginx/sites-enabled/
  sudo nginx -t && sudo systemctl reload nginx
  sudo certbot --nginx -d your-domain.com -d www.your-domain.com
  ```

#### الخيار (ب): النشر السحابي السريع (Render / Koyeb / Railway)
- ارفع المشروع إلى GitHub (خاص/مجاني)، ثم اربطه بـ **Koyeb** أو **Render** (يستخدم `Dockerfile` المرفق تلقائيًا ويمنحك رابط HTTPS مجاني مثل `https://elfeky-academy.koyeb.app`).
- **تنبيه مهم:** في الخطط المجانية على Render/Koyeb بدون قرص دائم (Persistent Disk)، يُعاد ضبط الملفات المحلية عند إعادة التشغيل؛ لذلك للاستخدام المستمر يُفضل إما **Oracle Cloud Always Free** أو تفعيل قرص دائم/ربط Supabase مستقبلاً.

---

## ثانيًا: ربط دومين خاص (مثل `elfeky-academy.com`)
> ملاحظة: الدومينات التجارية مثل `.com` تُسجل لدى مسجلي النطاقات (مثل Cloudflare Registrar بسعر التكلفة ~10$ سنويًا، ولا يوجد `.com` مجاني رسميًا، بينما النطاقات الفرعية مثل `*.duckdns.org` و`*.koyeb.app` مجانية تمامًا).

1. من لوحة DNS للدومين (أو Cloudflare المجاني):
   - أضف سجل **A**: الاسم `@` ← عنوان IP الخاص بالسيرفر.
   - أضف سجل **A** (أو **CNAME**): الاسم `www` ← عنوان IP أو `@`.
2. في ملف `.env`:
   - ضع `NEXT_PUBLIC_SITE_URL=https://elfeky-academy.com`.
3. شغّل `certbot --nginx` أو فعّل **Cloudflare SSL (Full Strict)** ليفتح الموقع بـ `https://` بأمان كامل.

---

## ثالثًا: تشغيل الإضافة المجانية داخل ووردبريس (للنشر التلقائي الفوري)
إذا كان لديك ووردبريس على استضافتك:
1. انسخ الملف `docs/wp-plugin/elfeky-academy-sync.php` إلى مجلد `wp-content/plugins/` وفعّله من لوحة ووردبريس.
2. أضف السطرين التاليين في ملف `wp-config.php`:
   ```php
   define('ELFEKY_ACADEMY_WEBHOOK', 'https://your-domain.com/api/webhooks/wordpress');
   define('ELFEKY_ACADEMY_SECRET', 'elfeky-wp-sync-2026');
   ```
3. عند نشر أي درس في ووردبريس سيظهر فورًا في منصتك!
