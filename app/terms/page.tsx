import React from "react";

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div className="luxury-gradient text-white rounded-3xl p-8">
        <h1 className="text-3xl font-extrabold">الشروط والأحكام</h1>
        <p className="text-sm text-slate-200 mt-2">
          أكاديمية الأستاذ محمد الفقي (Mohammed El-Feky Academy)
        </p>
      </div>

      <div className="surface-card rounded-3xl p-8 space-y-5 text-sm sm:text-base leading-loose text-slate-700 dark:text-slate-200">
        <section>
          <h2 className="font-extrabold text-lg text-[#0A192F] dark:text-[#F3D778]">
            1. حقوق الملكية الفكرية
          </h2>
          <p>
            جميع الشروحات المرئية، والملفات، والاختبارات، والأنشطة التفاعلية المنشورة على منصة أكاديمية الأستاذ محمد الفقي مخصصة للاستخدام التعليمي الشخصي للمشتركين والطلاب، ويُمنع إعادة نشرها أو بيعها دون إذن خطي مسبق.
          </p>
        </section>
        <section>
          <h2 className="font-extrabold text-lg text-[#0A192F] dark:text-[#F3D778]">
            2. استخدام الحساب الشخصي
          </h2>
          <p>
            الحساب الشخصي مخصص لطالب واحد فقط أو ولي أمر لمتابعة أبنائه، ويلتزم المستخدم بالمحافظة على سرية بيانات دخوله والالتزام بآداب الحوار والتعلم.
          </p>
        </section>
        <section>
          <h2 className="font-extrabold text-lg text-[#0A192F] dark:text-[#F3D778]">
            3. الاشتراكات والتحديثات
          </h2>
          <p>
            تحتفظ إدارة أكاديمية الأستاذ محمد الفقي بحق تحديث المناهج والباقات وتحسين خدمات المنصة بشكل مستمر بما يخدم مصلحة الطلاب.
          </p>
        </section>
      </div>
    </div>
  );
}
