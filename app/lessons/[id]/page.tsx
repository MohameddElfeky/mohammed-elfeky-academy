import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  Lightbulb,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { InteractiveActivityPlayer } from "@/components/InteractiveActivityPlayer";
import { LessonInteractions } from "@/components/LessonInteractions";
import type {
  ActivityRecord,
  LessonAttachment,
  LessonExample,
  LessonRecord,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function LessonWatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lessonId = Number(id);
  const db = getDb();
  const user = await getCurrentUser();

  const lesson = db
    .prepare(
      `SELECT l.*, u.title as unit_title, s.id as subject_id, s.name as subject_name, g.name as grade_name
       FROM lessons l
       JOIN units u ON u.id = l.unit_id
       JOIN subjects s ON s.id = u.subject_id
       JOIN grades g ON g.id = s.grade_id
       WHERE l.id = ?`
    )
    .get(lessonId) as
    | (LessonRecord & {
        unit_title: string;
        subject_id: number;
        subject_name: string;
        grade_name: string;
      })
    | undefined;

  if (!lesson) notFound();

  const rawActivities = db
    .prepare(
      "SELECT * FROM activities WHERE lesson_id = ? ORDER BY order_index ASC, id ASC"
    )
    .all(lessonId) as unknown as ActivityRecord[];
  const activities = rawActivities.map((a) => ({ ...a }));

  const lessonExam = db
    .prepare("SELECT id, title FROM exams WHERE lesson_id = ? LIMIT 1")
    .get(lessonId) as { id: number; title: string } | undefined;

  let isCompleted = false;
  let isFavorited = false;
  if (user) {
    const prog = db
      .prepare(
        "SELECT completed FROM lesson_progress WHERE user_id = ? AND lesson_id = ?"
      )
      .get(user.id, lessonId) as { completed: number } | undefined;
    isCompleted = Boolean(prog?.completed);

    const fav = db
      .prepare(
        "SELECT id FROM favorites WHERE user_id = ? AND item_type = 'lesson' AND item_id = ?"
      )
      .get(user.id, lessonId);
    isFavorited = Boolean(fav);
  }

  const objectives: string[] = JSON.parse(lesson.objectives_json || "[]");
  const examples: LessonExample[] = JSON.parse(lesson.examples_json || "[]");
  const attachments: LessonAttachment[] = JSON.parse(
    lesson.attachments_json || "[]"
  );

  const isLocalVideo =
    lesson.video_url.endsWith(".mp4") || lesson.video_url.endsWith(".webm");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500">
        <Link href="/" className="hover:text-[#0D9488]">
          الرئيسية
        </Link>
        <span>/</span>
        <Link
          href={`/subjects/${lesson.subject_id}`}
          className="hover:text-[#0D9488]"
        >
          {lesson.subject_name} ({lesson.grade_name})
        </Link>
        <span>/</span>
        <span className="text-[#0A192F] dark:text-[#F3D778]">
          {lesson.title}
        </span>
      </div>

      {/* Header */}
      <div className="surface-card rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="text-xs font-extrabold text-[#0D9488]">
            {lesson.unit_title} • {lesson.duration_minutes} دقيقة
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A192F] dark:text-white">
            {lesson.title}
          </h1>
        </div>
        <LessonInteractions
          lessonId={lesson.id}
          initialCompleted={isCompleted}
          initialFavorited={isFavorited}
          isLoggedIn={Boolean(user)}
        />
      </div>

      {/* Video Player + Objectives */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-3xl overflow-hidden bg-[#0A192F] border border-slate-800 shadow-xl">
            {lesson.video_url ? (
              isLocalVideo ? (
                <video
                  src={lesson.video_url}
                  controls
                  className="w-full aspect-video bg-black"
                />
              ) : (
                <iframe
                  src={lesson.video_url}
                  title={lesson.title}
                  className="w-full aspect-video"
                  allowFullScreen
                />
              )
            ) : (
              <div className="aspect-video flex flex-col items-center justify-center text-slate-300 p-8 text-center space-y-3">
                <PlayCircle className="w-16 h-16 text-[#D4AF37]" />
                <div className="font-bold text-lg text-white">
                  منطقة فيديو الشرح التفاعلي
                </div>
                <p className="text-xs text-slate-400 max-w-md">
                  يمكن للأستاذ محمد الفقي رفع فيديو الشرح (MP4) أو لصق رابط الفيديو من لوحة تحكم الإدارة ليظهر هنا مباشرة.
                </p>
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="surface-card rounded-3xl p-6 sm:p-8 space-y-3">
            <div className="flex items-center gap-2 font-extrabold text-xl text-[#0A192F] dark:text-white">
              <FileText className="w-5 h-5 text-[#14B8A6]" />
              <h2>ملخص الدرس</h2>
            </div>
            <p className="text-slate-700 dark:text-slate-200 leading-loose text-sm sm:text-base">
              {lesson.summary}
            </p>
          </div>

          {/* Examples */}
          {examples.length > 0 && (
            <div className="surface-card rounded-3xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2 font-extrabold text-xl text-[#0A192F] dark:text-white">
                <Lightbulb className="w-5 h-5 text-[#D4AF37]" />
                <h2>أمثلة توضيحية</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl surface-muted border border-slate-200 dark:border-slate-700 space-y-1.5"
                  >
                    <div className="text-xs font-extrabold text-[#0D9488]">
                      {ex.title}
                    </div>
                    <div className="font-bold text-base text-[#0A192F] dark:text-white">
                      {ex.body}
                    </div>
                    {ex.note && (
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {ex.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar: Objectives, Attachments, Lesson Quiz */}
        <div className="lg:col-span-4 space-y-6">
          <div className="surface-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2 font-extrabold text-lg">
              <Sparkles className="w-5 h-5 text-[#D4AF37]" />
              <h2>أهداف التعلم</h2>
            </div>
            <ul className="space-y-2.5 text-sm">
              {objectives.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#14B8A6] shrink-0 mt-1" />
                  <span className="text-slate-700 dark:text-slate-200">
                    {obj}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2 font-extrabold text-lg">
              <Download className="w-5 h-5 text-[#14B8A6]" />
              <h2>الملفات المرفقة</h2>
            </div>
            {attachments.length === 0 ? (
              <p className="text-xs text-slate-500">
                لا توجد مرفقات إضافية لهذا الدرس، يمكنك زيارة{" "}
                <Link href="/library" className="text-[#0D9488] underline">
                  المكتبة التعليمية
                </Link>
                .
              </p>
            ) : (
              <div className="space-y-2">
                {attachments.map((att, idx) => (
                  <a
                    key={idx}
                    href={att.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#14B8A6] text-xs font-bold"
                  >
                    <span>{att.name}</span>
                    <span className="text-[#0D9488]">تحميل ⬇</span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {lessonExam && (
            <div className="rounded-3xl luxury-gradient text-white p-6 space-y-3 border border-[#D4AF37]/40">
              <div className="flex items-center gap-2 font-extrabold text-lg text-[#F3D778]">
                <ClipboardCheck className="w-5 h-5" />
                <h2>اختبار نهاية الدرس</h2>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                {lessonExam.title} — اختبر فهمك للدرس واحصل على تصحيح فوري وتحليل لمهاراتك.
              </p>
              <Link
                href={`/exams/${lessonExam.id}`}
                className="block w-full text-center py-3 rounded-xl bg-[#D4AF37] text-[#0A192F] font-extrabold text-sm hover:brightness-105 transition"
              >
                ابدأ الاختبار القصير الآن
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Activities Section */}
      <InteractiveActivityPlayer
        lessonId={lesson.id}
        activities={activities}
        isLoggedIn={Boolean(user)}
      />
    </div>
  );
}
