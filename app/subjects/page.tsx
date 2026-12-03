import React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Filter } from "lucide-react";
import { getDb } from "@/lib/db";
import type { GradeRecord, StageRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function SubjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ gradeId?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const gradeIdFilter = sp.gradeId ? Number(sp.gradeId) : null;
  const query = sp.q?.trim() || "";

  const db = getDb();
  const stages = db
    .prepare("SELECT * FROM stages WHERE is_active = 1 ORDER BY order_index ASC")
    .all() as unknown as StageRecord[];
  const grades = db
    .prepare("SELECT * FROM grades WHERE is_active = 1 ORDER BY order_index ASC")
    .all() as unknown as GradeRecord[];

  let sql = `
    SELECT s.*, g.name as grade_name, st.name as stage_name,
      (SELECT COUNT(*) FROM units u WHERE u.subject_id = s.id) as units_count
    FROM subjects s
    JOIN grades g ON g.id = s.grade_id
    JOIN stages st ON st.id = g.stage_id
    WHERE s.is_active = 1
  `;
  const paramsArr: (string | number)[] = [];
  if (gradeIdFilter) {
    sql += " AND s.grade_id = ?";
    paramsArr.push(gradeIdFilter);
  }
  if (query) {
    sql += " AND (s.name LIKE ? OR s.description LIKE ?)";
    paramsArr.push(`%${query}%`, `%${query}%`);
  }
  sql += " ORDER BY g.id ASC, s.order_index ASC";

  const subjects = db.prepare(sql).all(...paramsArr) as {
    id: number;
    name: string;
    description: string;
    color: string;
    semester: string;
    curriculum_system: string;
    grade_name: string;
    stage_name: string;
    units_count: number;
  }[];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="luxury-gradient text-white rounded-3xl p-8 sm:p-10">
        <h1 className="text-3xl font-extrabold">المواد الدراسية</h1>
        <p className="text-slate-200 text-sm sm:text-base mt-2 max-w-2xl">
          تصفح جميع المواد الدراسية في أكاديمية الأستاذ محمد الفقي: اللغة العربية، القرآن الكريم، النحو والصرف، القراءة، الإملاء، التعبير، البلاغة، ومهارات اللغة، مع قابلية إضافة أي مواد أخرى من لوحة الإدارة.
        </p>
      </div>

      {/* Filter Bar */}
      <form className="surface-card rounded-2xl p-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#0A192F] dark:text-white">
          <Filter className="w-4 h-4 text-[#14B8A6]" />
          <span>تصفية حسب الصف:</span>
        </div>
        <select
          name="gradeId"
          defaultValue={gradeIdFilter ? String(gradeIdFilter) : ""}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-sm"
        >
          <option value="">جميع الصفوف الدراسية</option>
          {stages.map((st) => (
            <optgroup key={st.id} label={st.name}>
              {grades
                .filter((g) => g.stage_id === st.id)
                .map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        <input
          type="text"
          name="q"
          defaultValue={query}
          placeholder="ابحث عن مادة..."
          className="flex-1 min-w-48 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
        />
        <button
          type="submit"
          className="px-5 py-2 rounded-xl bg-[#0A192F] text-[#F3D778] font-bold text-sm"
        >
          تطبيق
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.map((subj) => (
          <Link
            key={subj.id}
            href={`/subjects/${subj.id}`}
            className="group surface-card rounded-3xl p-6 hover:shadow-xl hover:border-[#14B8A6] transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-sm"
                  style={{ backgroundColor: subj.color || "#0A192F" }}
                >
                  <BookOpen className="w-6 h-6" />
                </div>
                <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300">
                  {subj.grade_name}
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-[#0A192F] dark:text-white group-hover:text-[#0D9488] transition">
                {subj.name}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                {subj.description}
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold">
              <span className="text-slate-500">
                {subj.units_count} وحدات • {subj.semester}
              </span>
              <span className="inline-flex items-center gap-1 text-[#0D9488]">
                دخول المادة
                <ArrowLeft className="w-4 h-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
