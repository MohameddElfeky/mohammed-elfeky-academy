import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, GraduationCap } from "lucide-react";
import { getDb } from "@/lib/db";
import type { GradeRecord, StageRecord, SubjectRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function StageGradesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = getDb();

  const stage = db
    .prepare("SELECT * FROM stages WHERE slug = ?")
    .get(slug) as StageRecord | undefined;

  if (!stage) notFound();

  const grades = db
    .prepare(
      "SELECT * FROM grades WHERE stage_id = ? AND is_active = 1 ORDER BY order_index ASC"
    )
    .all(stage.id) as unknown as GradeRecord[];

  const subjects = db
    .prepare(
      `SELECT s.* FROM subjects s
       JOIN grades g ON g.id = s.grade_id
       WHERE g.stage_id = ? AND s.is_active = 1
       ORDER BY s.order_index ASC`
    )
    .all(stage.id) as unknown as SubjectRecord[];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500">
        <Link href="/" className="hover:text-[#0D9488]">
          الرئيسية
        </Link>
        <span>/</span>
        <Link href="/stages" className="hover:text-[#0D9488]">
          المراحل التعليمية
        </Link>
        <span>/</span>
        <span className="text-[#0A192F] dark:text-[#F3D778]">{stage.name}</span>
      </div>

      <div className="luxury-gradient text-white rounded-3xl p-8 sm:p-10">
        <div className="flex items-center gap-3 mb-2">
          <GraduationCap className="w-7 h-7 text-[#F3D778]" />
          <h1 className="text-3xl font-extrabold">{stage.name}</h1>
        </div>
        <p className="text-slate-200 text-sm sm:text-base max-w-2xl">
          {stage.description}
        </p>
      </div>

      <div className="space-y-8">
        {grades.map((grade) => {
          const gradeSubjects = subjects.filter((s) => s.grade_id === grade.id);
          return (
            <section key={grade.id} className="surface-card rounded-3xl p-6 sm:p-7">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-extrabold text-[#0A192F] dark:text-white">
                  {grade.name}
                </h2>
                <Link
                  href={`/subjects?gradeId=${grade.id}`}
                  className="text-xs font-bold text-[#0D9488] hover:underline"
                >
                  عرض جميع المواد ({gradeSubjects.length})
                </Link>
              </div>

              {gradeSubjects.length === 0 ? (
                <p className="text-sm text-slate-500">
                  لم تُضف مواد لهذا الصف بعد — يمكن إضافتها من لوحة الإدارة.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {gradeSubjects.map((subj) => (
                    <Link
                      key={subj.id}
                      href={`/subjects/${subj.id}`}
                      className="group p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-[#D4AF37] transition flex flex-col justify-between"
                    >
                      <div>
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white mb-3"
                          style={{ backgroundColor: subj.color || "#0A192F" }}
                        >
                          <BookOpen className="w-5 h-5" />
                        </div>
                        <h3 className="font-extrabold text-sm text-[#0A192F] dark:text-white group-hover:text-[#0D9488]">
                          {subj.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                          {subj.description}
                        </p>
                      </div>
                      <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-bold text-[#0D9488]">
                        <span>{subj.semester}</span>
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
