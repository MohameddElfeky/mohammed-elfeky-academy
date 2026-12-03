import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Heart,
  History,
  Sparkles,
  Trophy,
  User,
} from "lucide-react";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

const ALL_GAMIFICATION_BADGES = [
  { name: "الطالب المتميز", desc: "تحقيق 100 نقطة تعليمية" },
  { name: "نجم الأسبوع", desc: "تحقيق 300 نقطة ومواصلة التعلم" },
  { name: "بطل الاختبارات", desc: "الحصول على 85% فأعلى في اختبار" },
  { name: "قارئ متميز", desc: "إتمام دروس القراءة والفهم القرائي" },
  { name: "متقن المهارات", desc: "حل الأنشطة التفاعلية بنجاح" },
];

export default async function StudentDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const db = getDb();

  const grade = user.grade_id
    ? (db
        .prepare(
          `SELECT g.name as grade_name, st.name as stage_name
           FROM grades g JOIN stages st ON st.id = g.stage_id
           WHERE g.id = ?`
        )
        .get(user.grade_id) as { grade_name: string; stage_name: string } | undefined)
    : undefined;

  const subjects = user.grade_id
    ? (db
        .prepare("SELECT * FROM subjects WHERE grade_id = ? AND is_active = 1")
        .all(user.grade_id) as { id: number; name: string; semester: string }[])
    : (db
        .prepare("SELECT * FROM subjects WHERE is_active = 1 LIMIT 8")
        .all() as { id: number; name: string; semester: string }[]);

  const availableLessons = db
    .prepare(
      `SELECT l.id, l.title, s.name as subject_name,
        COALESCE(lp.completed, 0) as completed
       FROM lessons l
       JOIN units u ON u.id = l.unit_id
       JOIN subjects s ON s.id = u.subject_id
       LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?
       ORDER BY l.id DESC LIMIT 12`
    )
    .all(user.id) as {
    id: number;
    title: string;
    subject_name: string;
    completed: number;
  }[];

  const completedCount = (
    db
      .prepare(
        "SELECT COUNT(*) as c FROM lesson_progress WHERE user_id = ? AND completed = 1"
      )
      .get(user.id) as { c: number }
  ).c;
  const totalLessonsCount = Math.max(
    1,
    (db.prepare("SELECT COUNT(*) as c FROM lessons").get() as { c: number }).c
  );
  const completionPercent = Math.min(
    100,
    Math.round((completedCount / totalLessonsCount) * 100)
  );

  const examAttempts = db
    .prepare(
      `SELECT ea.*, e.title as exam_title
       FROM exam_attempts ea
       JOIN exams e ON e.id = ea.exam_id
       WHERE ea.user_id = ?
       ORDER BY ea.id DESC LIMIT 10`
    )
    .all(user.id) as {
    id: number;
    exam_title: string;
    score: number;
    max_score: number;
    percentage: number;
    submitted_at: string;
  }[];

  const certificates = db
    .prepare("SELECT * FROM certificates WHERE user_id = ? ORDER BY id DESC")
    .all(user.id) as {
    id: number;
    title: string;
    course_or_subject: string;
    issue_date: string;
    code: string;
  }[];

  const favoriteLessons = db
    .prepare(
      `SELECT l.id, l.title FROM favorites f
       JOIN lessons l ON l.id = f.item_id
       WHERE f.user_id = ? AND f.item_type = 'lesson'`
    )
    .all(user.id) as { id: number; title: string }[];

  const notifications = db
    .prepare(
      "SELECT * FROM notifications WHERE user_id IS NULL OR user_id = ? ORDER BY id DESC LIMIT 6"
    )
    .all(user.id) as {
    id: number;
    title: string;
    body: string;
    created_at: string;
  }[];

  const activityLogs = db
    .prepare(
      "SELECT * FROM activity_logs WHERE user_id = ? ORDER BY id DESC LIMIT 8"
    )
    .all(user.id) as { id: number; details: string; created_at: string }[];

  const earnedBadges: string[] = JSON.parse(user.badges_json || "[]");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Profile Banner */}
      <div className="luxury-gradient text-white rounded-3xl p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xl">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#D4AF37] text-[#0A192F] flex items-center justify-center shrink-0 font-extrabold text-2xl shadow-md">
            <User className="w-8 h-8" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#5EEAD4]">
              لوحة الطالب • أكاديمية الأستاذ محمد الفقي
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
              مرحبًا، {user.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 mt-1">
              {grade
                ? `${grade.stage_name} — ${grade.grade_name}`
                : "لم يُحدد الصف الدراسي بعد"}{" "}
              • {user.email}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0">
          <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 text-center">
            <div className="text-2xl font-extrabold text-[#F3D778]">
              {user.points}
            </div>
            <div className="text-[11px] text-slate-200">نقطة تحفيزية</div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 text-center">
            <div className="text-2xl font-extrabold text-[#5EEAD4]">
              المستوى {user.level}
            </div>
            <div className="text-[11px] text-slate-200">رتبة الطالب</div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 text-center">
            <div className="text-2xl font-extrabold text-white">
              {completionPercent}%
            </div>
            <div className="text-[11px] text-slate-200">نسبة الإنجاز</div>
          </div>
        </div>
      </div>

      {/* Gamification & Progress */}
      <div className="surface-card rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-extrabold text-xl">
            <Trophy className="w-5 h-5 text-[#D4AF37]" />
            <h2>نظام التحفيز والأوسمة والإنجازات</h2>
          </div>
          <span className="text-xs font-bold text-[#0D9488]">
            الدروس المكتملة: {completedCount} من {totalLessonsCount}
          </span>
        </div>

        <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-l from-[#D4AF37] to-[#14B8A6] rounded-full transition-all"
            style={{ width: `${completionPercent}%` }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {ALL_GAMIFICATION_BADGES.map((badge) => {
            const unlocked = earnedBadges.includes(badge.name);
            return (
              <div
                key={badge.name}
                className={`p-4 rounded-2xl border transition ${
                  unlocked
                    ? "border-[#D4AF37] bg-[#D4AF37]/10"
                    : "border-slate-200 dark:border-slate-800 opacity-60"
                }`}
              >
                <div className="flex items-center gap-2 font-extrabold text-sm">
                  <Sparkles
                    className={`w-4 h-4 ${
                      unlocked ? "text-[#D4AF37]" : "text-slate-400"
                    }`}
                  />
                  <span>{badge.name}</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {badge.desc}
                </p>
                <span className="inline-block mt-2 text-[10px] font-bold">
                  {unlocked ? "✓ وسام مكتسب" : "قيد الإنجاز"}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Subjects, Lessons, Exams */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subjects */}
        <div className="surface-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-lg flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#14B8A6]" />
              <span>المواد المسجل بها</span>
            </h2>
            <Link href="/subjects" className="text-xs font-bold text-[#0D9488]">
              الكل
            </Link>
          </div>
          <div className="space-y-2">
            {subjects.map((s) => (
              <Link
                key={s.id}
                href={`/subjects/${s.id}`}
                className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#14B8A6] text-sm font-bold"
              >
                <span>{s.name}</span>
                <span className="text-xs text-[#0D9488]">فتح ←</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Available & Completed Lessons */}
        <div className="surface-card rounded-3xl p-6 space-y-4">
          <h2 className="font-extrabold text-lg flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#0D9488]" />
            <span>الدروس المتاحة والمكتملة</span>
          </h2>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {availableLessons.map((l) => (
              <Link
                key={l.id}
                href={`/lessons/${l.id}`}
                className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#D4AF37] text-xs"
              >
                <div>
                  <div className="font-bold text-sm">{l.title}</div>
                  <div className="text-slate-500">{l.subject_name}</div>
                </div>
                <span
                  className={`px-2 py-1 rounded-lg font-bold ${
                    l.completed
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {l.completed ? "مكتمل" : "متاح"}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Exam Results */}
        <div className="surface-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-lg flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-[#D4AF37]" />
              <span>نتائج الاختبارات</span>
            </h2>
            <Link href="/exams" className="text-xs font-bold text-[#0D9488]">
              اختبار جديد
            </Link>
          </div>
          {examAttempts.length === 0 ? (
            <p className="text-xs text-slate-500">
              لم تؤدِ أي اختبارات بعد. ابدأ بأول اختبار الآن!
            </p>
          ) : (
            <div className="space-y-2">
              {examAttempts.map((a) => (
                <div
                  key={a.id}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-sm">{a.exam_title}</div>
                    <div className="text-slate-500">
                      {a.score} / {a.max_score} درجة
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#0A192F] text-[#F3D778] font-extrabold">
                    {a.percentage}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Grid: Certificates, Favorites, Notifications, Activity Log */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="surface-card rounded-3xl p-5 space-y-3">
          <h3 className="font-extrabold text-base flex items-center gap-2">
            <Award className="w-4 h-4 text-[#D4AF37]" />
            <span>الشهادات ({certificates.length})</span>
          </h3>
          {certificates.length === 0 ? (
            <p className="text-xs text-slate-500">
              أكمل الاختبارات الشاملة للحصول على شهاداتك الموثقة.
            </p>
          ) : (
            <div className="space-y-2">
              {certificates.map((c) => (
                <Link
                  key={c.id}
                  href={`/certificates/${c.code}`}
                  className="block p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-[#D4AF37]/40 text-xs"
                >
                  <div className="font-bold">{c.title}</div>
                  <div className="text-[#B8911E] mt-0.5">
                    عرض وطباعة الشهادة ←
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="surface-card rounded-3xl p-5 space-y-3">
          <h3 className="font-extrabold text-base flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-500" />
            <span>قائمة المفضلة</span>
          </h3>
          {favoriteLessons.length === 0 ? (
            <p className="text-xs text-slate-500">
              أضف دروسك المفضلة للوصول السريع إليها هنا.
            </p>
          ) : (
            <div className="space-y-2">
              {favoriteLessons.map((f) => (
                <Link
                  key={f.id}
                  href={`/lessons/${f.id}`}
                  className="block p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold hover:border-[#14B8A6]"
                >
                  {f.title}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="surface-card rounded-3xl p-5 space-y-3">
          <h3 className="font-extrabold text-base flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#14B8A6]" />
            <span>الإشعارات</span>
          </h3>
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {notifications.map((n) => (
              <div
                key={n.id}
                className="p-2.5 rounded-xl surface-muted text-xs space-y-0.5"
              >
                <div className="font-bold">{n.title}</div>
                <p className="text-slate-500 dark:text-slate-400">{n.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card rounded-3xl p-5 space-y-3">
          <h3 className="font-extrabold text-base flex items-center gap-2">
            <History className="w-4 h-4 text-[#0A192F] dark:text-slate-300" />
            <span>سجل النشاط التعليمي</span>
          </h3>
          <div className="space-y-2 max-h-56 overflow-y-auto text-xs">
            {activityLogs.length === 0 ? (
              <p className="text-slate-500">لا يوجد نشاط مسجل بعد.</p>
            ) : (
              activityLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800"
                >
                  <div className="font-semibold">{log.details}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {log.created_at}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
