import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  FileText,
  PlayCircle,
  ClipboardCheck,
} from "lucide-react";
import { getDb } from "@/lib/db";
import type { LessonRecord, UnitRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function SubjectUnitsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const subjectId = Number(id);
  const db = getDb();

  const subject = db
    .prepare(
      `SELECT s.*, g.name as grade_name, st.name as stage_name, st.slug as stage_slug
       FROM subjects s
       JOIN grades g ON g.id = s.grade_id
       JOIN stages st ON st.id = g.stage_id
       WHERE s.id = ?`
    )
    .get(subjectId) as
    | {
        id: number;
        name: string;
        description: string;
        semester: string;
        curriculum_system: string;
        grade_name: string;
        stage_name: string;
        stage_slug: string;
      }
    | undefined;

  if (!subject) notFound();

  const units = db
    .prepare(
      "SELECT * FROM units WHERE subject_id = ? ORDER BY order_index ASC, id ASC"
    )
    .all(subjectId) as unknown as UnitRecord[];

  const lessons = db
    .prepare(
      `SELECT l.* FROM lessons l
       JOIN units u ON u.id = l.unit_id
       WHERE u.subject_id = ?
       ORDER BY l.order_index ASC, l.id ASC`
    )
    .all(subjectId) as unknown as LessonRecord[];

  const subjectExams = db
    .prepare("SELECT * FROM exams WHERE subject_id = ? AND is_published = 1")
    .all(subjectId) as {
    id: number;
    title: string;
    duration_minutes: number;
    exam_type: string;
  }[];

  const subjectLibrary = db
    .prepare("SELECT * FROM library_items WHERE subject_id = ? ORDER BY id DESC")
    .all(subjectId) as {
    id: number;
    title: string;
    file_url: string;
    file_type: string;
  }[];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500">
        <Link href="/" className="hover:text-[#0D9488]">
          الرئيسية
        </Link>
        <span>/</span>
        <Link href={`/stages/${subject.stage_slug}`} className="hover:text-[#0D9488]">
          {subject.stage_name}
        </Link>
        <span>/</span>
        <span className="text-[#0A192F] dark:text-[#F3D778]">
          {subject.name} ({subject.grade_name})
        </span>
      </div>

      <div className="luxury-gradient text-white rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[#F3D778] text-xs font-bold">
            {subject.grade_name} • {subject.semester}
          </span>
          <h1 className="text-3xl font-extrabold">{subject.name}</h1>
          <p className="text-slate-200 text-sm max-w-2xl leading-relaxed">
            {subject.description}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/exams"
            className="px-5 py-3 rounded-2xl bg-[#D4AF37] text-[#0A192F] font-extrabold text-sm"
          >
            اختبارات المادة ({subjectExams.length})
          </Link>
        </div>
      </div>

      {/* Units & Lessons */}
      <div className="space-y-6">
        <h2 className="text-2xl font-extrabold text-[#0A192F] dark:text-white">
          الوحدات والدروس التعليمية
        </h2>

        {units.length === 0 ? (
          <div className="surface-card rounded-3xl p-8 text-center text-sm text-slate-500">
            لم تُضف وحدات أو دروس لهذه المادة بعد — يمكن إضافتها مباشرة من لوحة تحكم الأستاذ محمد الفقي.
          </div>
        ) : (
          units.map((unit) => {
            const unitLessons = lessons.filter((l) => l.unit_id === unit.id);
            return (
              <div key={unit.id} className="surface-card rounded-3xl p-6 sm:p-7 space-y-4">
                <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                  <h3 className="text-xl font-extrabold text-[#0A192F] dark:text-white">
                    {unit.title}
                  </h3>
                  {unit.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                      {unit.description}
                    </p>
                  )}
                </div>

                {unitLessons.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    لا توجد دروس في هذه الوحدة حتى الآن.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {unitLessons.map((lesson) => (
                      <Link
                        key={lesson.id}
                        href={`/lessons/${lesson.id}`}
                        className="group p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-[#14B8A6] transition flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="w-11 h-11 rounded-xl bg-[#0A192F] text-[#F3D778] flex items-center justify-center shrink-0">
                            <PlayCircle className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="font-bold text-sm text-[#0A192F] dark:text-white group-hover:text-[#0D9488]">
                              {lesson.title}
                            </h4>
                            <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {lesson.duration_minutes} دقيقة
                              </span>
                              <span className="text-[#0D9488] font-bold">
                                {lesson.is_free ? "مجاني" : "للمشتركين"}
                              </span>
                            </div>
                          </div>
                        </div>
                        <ArrowLeft className="w-4 h-4 text-[#0D9488]" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Subject Resources & Exams */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2 font-extrabold text-lg">
            <ClipboardCheck className="w-5 h-5 text-[#14B8A6]" />
            <span>الاختبارات الإلكترونية للمادة</span>
          </div>
          {subjectExams.length === 0 ? (
            <p className="text-sm text-slate-500">لا توجد اختبارات مخصصة بعد.</p>
          ) : (
            <div className="space-y-2.5">
              {subjectExams.map((ex) => (
                <Link
                  key={ex.id}
                  href={`/exams/${ex.id}`}
                  className="block p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-[#D4AF37] transition"
                >
                  <div className="font-bold text-sm">{ex.title}</div>
                  <div className="text-xs text-slate-500 mt-1">
                    المدة: {ex.duration_minutes} دقيقة
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="surface-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2 font-extrabold text-lg">
            <FileText className="w-5 h-5 text-[#D4AF37]" />
            <span>الملخصات وأوراق العمل</span>
          </div>
          {subjectLibrary.length === 0 ? (
            <p className="text-sm text-slate-500">
              يمكن تصفح جميع الملفات في{" "}
              <Link href="/library" className="text-[#0D9488] underline">
                المكتبة التعليمية
              </Link>
              .
            </p>
          ) : (
            <div className="space-y-2.5">
              {subjectLibrary.map((lib) => (
                <a
                  key={lib.id}
                  href={lib.file_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-[#14B8A6] transition"
                >
                  <div className="flex items-center gap-2.5">
                    <BookOpen className="w-4 h-4 text-[#0D9488]" />
                    <span className="font-bold text-sm">{lib.title}</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">
                    {lib.file_type}
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
