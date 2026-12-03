import React from "react";
import Link from "next/link";
import { ArrowLeft, ClipboardCheck, Clock, Shuffle } from "lucide-react";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

const EXAM_TYPE_LABELS: Record<string, string> = {
  placement: "اختبار تحديد المستوى",
  short: "اختبار قصير",
  comprehensive: "اختبار شامل",
  unit: "اختبار نهاية الوحدة",
  semester: "اختبار نهاية الفصل",
  final_review: "اختبار المراجعة النهائية",
};

export default async function ExamsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const sp = await searchParams;
  const typeFilter = sp.type || "all";
  const db = getDb();

  let sql = `
    SELECT e.*, s.name as subject_name, g.name as grade_name,
      (SELECT COUNT(*) FROM exam_questions eq WHERE eq.exam_id = e.id) as q_count
    FROM exams e
    LEFT JOIN subjects s ON s.id = e.subject_id
    LEFT JOIN grades g ON g.id = e.grade_id
    WHERE e.is_published = 1
  `;
  const paramsArr: string[] = [];
  if (typeFilter !== "all") {
    sql += " AND e.exam_type = ?";
    paramsArr.push(typeFilter);
  }
  sql += " ORDER BY e.id DESC";

  const exams = db.prepare(sql).all(...paramsArr) as {
    id: number;
    title: string;
    description: string;
    exam_type: string;
    duration_minutes: number;
    shuffle_questions: number;
    subject_name: string | null;
    grade_name: string | null;
    q_count: number;
  }[];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="luxury-gradient text-white rounded-3xl p-8 sm:p-10">
        <h1 className="text-3xl font-extrabold">منظومة الاختبارات الإلكترونية</h1>
        <p className="text-slate-200 text-sm sm:text-base mt-2 max-w-2xl">
          اختبارات إلكترونية ذكية بتصحيح تلقائي فوري، وتحليل دقيق لإتقان المهارات ونقاط القوة والضعف، مع حفظ كامل للمحاولات والشهادات.
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        <Link
          href="/exams"
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
            typeFilter === "all"
              ? "bg-[#0A192F] text-[#F3D778] border-[#0A192F]"
              : "border-slate-200 dark:border-slate-700"
          }`}
        >
          جميع الاختبارات
        </Link>
        {Object.entries(EXAM_TYPE_LABELS).map(([key, label]) => (
          <Link
            key={key}
            href={`/exams?type=${key}`}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
              typeFilter === key
                ? "bg-[#0A192F] text-[#F3D778] border-[#0A192F]"
                : "border-slate-200 dark:border-slate-700"
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams.map((ex) => (
          <div
            key={ex.id}
            className="surface-card rounded-3xl p-6 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-[#14B8A6]/15 text-[#0D9488] text-xs font-extrabold">
                  {EXAM_TYPE_LABELS[ex.exam_type] || ex.exam_type}
                </span>
                {ex.shuffle_questions === 1 && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                    <Shuffle className="w-3.5 h-3.5" />
                    عشوائي
                  </span>
                )}
              </div>
              <h2 className="text-lg font-extrabold text-[#0A192F] dark:text-white">
                {ex.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {ex.description}
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100 dark:border-slate-800">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                  {ex.duration_minutes} دقيقة
                </span>
                <span className="inline-flex items-center gap-1">
                  <ClipboardCheck className="w-3.5 h-3.5 text-[#14B8A6]" />
                  {ex.q_count} أسئلة
                </span>
              </div>
              <Link
                href={`/exams/${ex.id}`}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0A192F] text-[#F3D778] font-bold text-sm hover:opacity-95 transition"
              >
                <span>ابدأ الاختبار</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
