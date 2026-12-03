import React from "react";
import { BookOpen, Download, FileText, Search } from "lucide-react";
import { getDb } from "@/lib/db";
import type { GradeRecord, StageRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

const CATEGORY_LABELS: Record<string, string> = {
  all: "الكل",
  book: "الكتب التعليمية",
  summary: "الملخصات",
  worksheet: "أوراق العمل",
  exam: "الاختبارات",
  pdf: "ملفات PDF",
  ppt: "عروض PowerPoint",
  final_review: "المراجعات النهائية",
  activity: "الأنشطة التعليمية",
};

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    stageId?: string;
    gradeId?: string;
    q?: string;
  }>;
}) {
  const sp = await searchParams;
  const cat = sp.category || "all";
  const stageId = sp.stageId ? Number(sp.stageId) : null;
  const gradeId = sp.gradeId ? Number(sp.gradeId) : null;
  const q = sp.q?.trim() || "";

  const db = getDb();
  const stages = db
    .prepare("SELECT * FROM stages WHERE is_active = 1 ORDER BY order_index ASC")
    .all() as unknown as StageRecord[];
  const grades = db
    .prepare("SELECT * FROM grades WHERE is_active = 1 ORDER BY order_index ASC")
    .all() as unknown as GradeRecord[];

  let sql = `
    SELECT l.*, st.name as stage_name, g.name as grade_name, s.name as subject_name
    FROM library_items l
    LEFT JOIN stages st ON st.id = l.stage_id
    LEFT JOIN grades g ON g.id = l.grade_id
    LEFT JOIN subjects s ON s.id = l.subject_id
    WHERE 1=1
  `;
  const paramsArr: (string | number)[] = [];
  if (cat && cat !== "all") {
    sql += " AND l.category = ?";
    paramsArr.push(cat);
  }
  if (stageId) {
    sql += " AND l.stage_id = ?";
    paramsArr.push(stageId);
  }
  if (gradeId) {
    sql += " AND l.grade_id = ?";
    paramsArr.push(gradeId);
  }
  if (q) {
    sql += " AND (l.title LIKE ? OR l.topic LIKE ? OR l.description LIKE ?)";
    paramsArr.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  sql += " ORDER BY l.id DESC";

  const items = db.prepare(sql).all(...paramsArr) as {
    id: number;
    title: string;
    description: string;
    category: string;
    semester: string;
    topic: string;
    file_url: string;
    file_type: string;
    downloads_count: number;
    stage_name: string | null;
    grade_name: string | null;
    subject_name: string | null;
  }[];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="luxury-gradient text-white rounded-3xl p-8 sm:p-10">
        <h1 className="text-3xl font-extrabold">المكتبة التعليمية الرقمية</h1>
        <p className="text-slate-200 text-sm sm:text-base mt-2 max-w-2xl">
          كتب تعليمية، ملخصات مركزة، أوراق عمل، عروض PowerPoint، ملفات PDF، ومراجعات نهائية منظمة حسب المرحلة والصف والمادة والموضوع.
        </p>
      </div>

      {/* Multi-Filter Search Bar */}
      <form className="surface-card rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="ابحث بالعنوان أو الموضوع..."
            className="w-full pr-10 pl-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
          />
        </div>
        <select
          name="category"
          defaultValue={cat}
          className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-sm"
        >
          {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
        <select
          name="stageId"
          defaultValue={stageId ? String(stageId) : ""}
          className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-sm"
        >
          <option value="">جميع المراحل</option>
          {stages.map((st) => (
            <option key={st.id} value={st.id}>
              {st.name}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <select
            name="gradeId"
            defaultValue={gradeId ? String(gradeId) : ""}
            className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-sm"
          >
            <option value="">كل الصفوف</option>
            {grades.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-[#0A192F] text-[#F3D778] font-bold text-sm"
          >
            بحث
          </button>
        </div>
      </form>

      {items.length === 0 ? (
        <div className="surface-card rounded-3xl p-10 text-center text-sm text-slate-500">
          لا توجد ملفات مطابقة لخيارات البحث الحالية.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="surface-card rounded-3xl p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-[#14B8A6]/15 text-[#0D9488] text-xs font-extrabold">
                    {CATEGORY_LABELS[item.category] || item.category}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#0A192F] text-[#F3D778] text-xs font-bold">
                    {item.file_type}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <FileText className="w-5 h-5 text-[#D4AF37] shrink-0 mt-1" />
                  <h2 className="font-extrabold text-base text-[#0A192F] dark:text-white">
                    {item.title}
                  </h2>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex flex-wrap gap-2 text-[11px] text-slate-500">
                  {item.grade_name && (
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="w-3 h-3" />
                      {item.grade_name}
                    </span>
                  )}
                  <span>• {item.semester}</span>
                  <span>• {item.topic}</span>
                </div>
                <a
                  href={item.file_url}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-l from-[#D4AF37] to-[#B8911E] text-[#0A192F] font-extrabold text-xs hover:brightness-105 transition"
                >
                  <Download className="w-4 h-4" />
                  <span>فتح / تحميل الملف</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
