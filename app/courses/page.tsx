import React from "react";
import Link from "next/link";
import { ArrowLeft, Clock, PlayCircle } from "lucide-react";
import { getDb } from "@/lib/db";
import type { CourseRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

export default function CoursesPage() {
  const db = getDb();
  const courses = db
    .prepare(
      "SELECT * FROM courses WHERE is_published = 1 ORDER BY views_count DESC, id DESC"
    )
    .all() as unknown as CourseRecord[];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="luxury-gradient text-white rounded-3xl p-8 sm:p-10">
        <span className="text-xs font-bold text-[#F3D778]">
          أكاديمية الأستاذ محمد الفقي
        </span>
        <h1 className="text-3xl font-extrabold mt-1">الدورات التدريبية المتخصصة</h1>
        <p className="text-slate-200 text-sm sm:text-base mt-2 max-w-2xl">
          دورات اللغة العربية، التأسيس اللغوي، النحو والصرف، القرآن الكريم، وتنمية مهارات القراءة والكتابة — مجانية ومدفوعة مع شهادة إتمام.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <Link
            key={course.id}
            href={`/courses/${course.id}`}
            className="group surface-card rounded-3xl overflow-hidden hover:shadow-xl transition flex flex-col"
          >
            <div className="h-44 luxury-gradient p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-white/15 text-white text-xs font-bold">
                  {course.level}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                    course.is_free
                      ? "bg-[#14B8A6] text-white"
                      : "bg-[#D4AF37] text-[#0A192F]"
                  }`}
                >
                  {course.is_free ? "مجانية" : `${course.price} ر.س`}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#F3D778] font-bold">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  {course.duration_hours} ساعات
                </span>
                <span className="inline-flex items-center gap-1">
                  <PlayCircle className="w-4 h-4" />
                  {course.views_count} مشاهدة
                </span>
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <div className="text-xs font-extrabold text-[#0D9488]">
                  {course.category}
                </div>
                <h2 className="text-lg font-extrabold text-[#0A192F] dark:text-white mt-1 group-hover:text-[#0D9488] transition">
                  {course.title}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                  {course.description}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold">
                <span>{course.instructor_name}</span>
                <span className="inline-flex items-center gap-1 text-[#0D9488]">
                  تفاصيل الدورة
                  <ArrowLeft className="w-4 h-4" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
