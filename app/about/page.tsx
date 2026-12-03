import React from "react";
import Link from "next/link";
import { Award, CheckCircle2, Compass, Sparkles } from "lucide-react";
import { getAcademySettings } from "@/lib/session";

export const dynamic = "force-dynamic";

export default function AboutPage() {
  const settings = getAcademySettings();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="luxury-gradient text-white rounded-3xl p-8 sm:p-12 space-y-4">
        <span className="text-xs font-extrabold text-[#F3D778]">
          {settings.academyNameEn}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold">
          عن {settings.academyNameAr}
        </h1>
        <p className="text-slate-200 text-base max-w-3xl leading-relaxed">
          {settings.slogan} منصة تعليمية رقمية متطورة تجمع بين أصالة المحتوى العربي وأحدث تقنيات التعليم التفاعلي والاختبارات الذكية.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="surface-card rounded-3xl p-7 space-y-3">
          <div className="w-11 h-11 rounded-xl bg-[#0A192F] text-[#F3D778] flex items-center justify-center">
            <Compass className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-extrabold">رؤيتنا</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            أن تكون {settings.academyNameAr} مؤسسة تعليمية رقمية رائدة تصنع التميز العلمي وتبني جيلًا متمكنًا في لغته ومعارفه عبر تجربة تعلم ممتعة وعالية الجودة.
          </p>
        </div>

        <div className="surface-card rounded-3xl p-7 space-y-3">
          <div className="w-11 h-11 rounded-xl bg-[#0D9488] text-white flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-extrabold">رسالتنا</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            تقديم شروحات ميسرة ومحتوى منظم وأنشطة تفاعلية محفزة وتقييمات دقيقة تربط بين الطالب والمعلم وولي الأمر في بيئة آمنة سهلة الاستخدام.
          </p>
        </div>
      </div>

      <div className="surface-card rounded-3xl p-8 space-y-5">
        <div className="flex items-center gap-2 font-extrabold text-2xl">
          <Award className="w-6 h-6 text-[#D4AF37]" />
          <h2>{settings.teacherName} — مؤسس الأكاديمية</h2>
        </div>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {settings.teacherBio}
        </p>
        {settings.teacherQualifications.length > 0 && (
          <ul className="space-y-2 text-sm">
            {settings.teacherQualifications.map((q, idx) => (
              <li key={idx} className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#14B8A6]" />
                <span>{q}</span>
              </li>
            ))}
          </ul>
        )}
        <blockquote className="p-4 rounded-2xl surface-muted border-r-4 border-[#D4AF37] text-sm">
          &ldquo;{settings.teacherMessage}&rdquo;
        </blockquote>
        <div>
          <Link
            href="/stages"
            className="inline-block px-6 py-3 rounded-xl bg-[#0A192F] text-[#F3D778] font-bold text-sm"
          >
            استكشف المراحل والمناهج
          </Link>
        </div>
      </div>
    </div>
  );
}
