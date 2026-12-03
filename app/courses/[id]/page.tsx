import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Award, Clock, PlayCircle, User } from "lucide-react";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { CourseEnrollButton } from "@/components/CourseEnrollButton";
import type { CourseRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const courseId = Number(id);
  const db = getDb();
  const user = await getCurrentUser();

  const course = db
    .prepare("SELECT * FROM courses WHERE id = ?")
    .get(courseId) as CourseRecord | undefined;

  if (!course) notFound();

  const enrollment = user
    ? (db
        .prepare(
          "SELECT progress_percent FROM course_enrollments WHERE user_id = ? AND course_id = ?"
        )
        .get(user.id, courseId) as { progress_percent: number } | undefined)
    : undefined;

  const modules: { title: string; duration: string }[] = JSON.parse(
    course.lessons_json || "[]"
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
        <Link href="/courses" className="hover:text-[#0D9488]">
          الدورات
        </Link>
        <span>/</span>
        <span className="text-[#0A192F] dark:text-[#F3D778]">
          {course.title}
        </span>
      </div>

      <div className="luxury-gradient text-white rounded-3xl p-8 sm:p-12 space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-white/15 text-xs font-bold">
            {course.category}
          </span>
          <span className="px-3 py-1 rounded-full bg-[#D4AF37] text-[#0A192F] text-xs font-extrabold">
            {course.is_free ? "دورة مجانية" : `${course.price} ر.س`}
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold">{course.title}</h1>
        <p className="text-slate-200 text-sm sm:text-base max-w-3xl leading-relaxed">
          {course.description}
        </p>

        <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm text-slate-200">
          <span className="inline-flex items-center gap-1.5">
            <User className="w-4 h-4 text-[#F3D778]" />
            المدرب: {course.instructor_name}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#14B8A6]" />
            المدة: {course.duration_hours} ساعات تدريبية
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Award className="w-4 h-4 text-[#F3D778]" />
            تشمل شهادة إتمام إلكترونية
          </span>
        </div>

        <div className="pt-2">
          <CourseEnrollButton
            courseId={course.id}
            initialEnrolled={Boolean(enrollment)}
            isFree={Boolean(course.is_free)}
            isLoggedIn={Boolean(user)}
          />
        </div>
      </div>

      <div className="surface-card rounded-3xl p-6 sm:p-8 space-y-5">
        <h2 className="text-xl font-extrabold text-[#0A192F] dark:text-white">
          محاور ودروس الدورة
        </h2>
        {modules.length === 0 ? (
          <p className="text-sm text-slate-500">
            محتوى الدورة قيد التحديث من إدارة الأكاديمية.
          </p>
        ) : (
          <div className="space-y-3">
            {modules.map((m, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl surface-muted flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <PlayCircle className="w-5 h-5 text-[#14B8A6]" />
                  <span className="font-bold text-sm">{m.title}</span>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {m.duration}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
