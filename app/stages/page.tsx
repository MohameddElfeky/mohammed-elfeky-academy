import React from "react";
import Link from "next/link";
import { ArrowLeft, GraduationCap, Globe2 } from "lucide-react";
import { getDb } from "@/lib/db";
import type { GradeRecord, StageRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

export default function StagesPage() {
  const db = getDb();
  const stages = db
    .prepare("SELECT * FROM stages WHERE is_active = 1 ORDER BY order_index ASC")
    .all() as unknown as StageRecord[];
  const grades = db
    .prepare("SELECT * FROM grades WHERE is_active = 1 ORDER BY order_index ASC")
    .all() as unknown as GradeRecord[];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="luxury-gradient text-white rounded-3xl p-8 sm:p-12">
        <span className="text-xs font-extrabold text-[#F3D778]">
          أكاديمية الأستاذ محمد الفقي
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">
          المراحل التعليمية والصفوف الدراسية
        </h1>
        <p className="text-slate-200 mt-3 max-w-2xl text-sm sm:text-base leading-relaxed">
          اختر المرحلة التعليمية ثم الصف الدراسي للوصول إلى جميع المواد والوحدات والدروس التفاعلية والاختبارات. البنية مرنة وقابلة للتوسيع والتخصيص حسب الدولة والنظام التعليمي والفصل الدراسي.
        </p>
      </div>

      <div className="space-y-8">
        {stages.map((stage) => {
          const stageGrades = grades.filter((g) => g.stage_id === stage.id);
          return (
            <div key={stage.id} className="surface-card rounded-3xl p-7 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#0A192F] text-[#F3D778] flex items-center justify-center shrink-0">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#0A192F] dark:text-white">
                      {stage.name}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                      {stage.description}
                    </p>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 shrink-0">
                  <Globe2 className="w-3.5 h-3.5 text-[#14B8A6]" />
                  <span>{stage.curriculum_country}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {stageGrades.map((grade) => (
                  <Link
                    key={grade.id}
                    href={`/subjects?gradeId=${grade.id}`}
                    className="group p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-[#14B8A6] hover:bg-[#14B8A6]/5 transition flex items-center justify-between"
                  >
                    <div>
                      <div className="font-extrabold text-base text-[#0A192F] dark:text-white group-hover:text-[#0D9488]">
                        {grade.name}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        عرض المواد والوحدات والدروس
                      </div>
                    </div>
                    <ArrowLeft className="w-4 h-4 text-[#0D9488] group-hover:-translate-x-1 transition" />
                  </Link>
                ))}
              </div>

              <div className="pt-2">
                <Link
                  href={`/stages/${stage.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#0D9488] hover:underline"
                >
                  <span>فتح صفحة {stage.name} المستقلة</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
