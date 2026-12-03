import React from "react";

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div className="luxury-gradient text-white rounded-3xl p-8">
        <h1 className="text-3xl font-extrabold">
          سياسة الخصوصية وحماية البيانات
        </h1>
        <p className="text-sm text-slate-200 mt-2">
          أكاديمية الأستاذ محمد الفقي (Mohammed El-Feky Academy)
        </p>
      </div>

      <div className="surface-card rounded-3xl p-8 space-y-5 text-sm sm:text-base leading-loose text-slate-700 dark:text-slate-200">
        <section>
          <h2 className="font-extrabold text-lg text-[#0A192F] dark:text-[#F3D778]">
            1. التزامنا بخصوصية الطلاب وأولياء الأمور
          </h2>
          <p>
            تلتزم أكاديمية الأستاذ محمد الفقي بحماية سرية وأمان بيانات جميع الطلاب والمعلمين وأولياء الأمور المسجلين في المنصة، ولا تشارك أي معلومات شخصية مع أطراف خارجية لأغراض تسويقية.
          </p>
        </section>
        <section>
          <h2 className="font-extrabold text-lg text-[#0A192F] dark:text-[#F3D778]">
            2. البيانات التي يتم جمعها
          </h2>
          <p>
            نجمع فقط البيانات اللازمة لتقديم العملية التعليمية: الاسم، البريد الإلكتروني، المرحلة والصف الدراسي، وسجل التقدم في الدروس ونتائج الاختبارات لتوفير تقارير الأداء للطالب وولي الأمر.
          </p>
        </section>
        <section>
          <h2 className="font-extrabold text-lg text-[#0A192F] dark:text-[#F3D778]">
            3. أمن الحسابات وكلمات المرور
          </h2>
          <p>
            يتم تشفير كلمات المرور باستخدام خوارزميات تشفير آمنة، مع حماية جلسات الدخول عبر ملفات تعريف ارتباط مشفرة ومحمية.
          </p>
        </section>
      </div>
    </div>
  );
}
