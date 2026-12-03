import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  ClipboardCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function ParentDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!["parent", "admin"].includes(user.role)) redirect("/dashboard/student");

  const db = getDb();

  // Fetch linked children (or all students if admin previews parent dashboard)
  const children =
    user.role === "admin"
      ? (db
          .prepare(
            `SELECT u.*, g.name as grade_name FROM users u
             LEFT JOIN grades g ON g.id = u.grade_id
             WHERE u.role = 'student' LIMIT 10`
          )
          .all() as {
          id: number;
          name: string;
          email: string;
          points: number;
          level: number;
          grade_name: string | null;
        }[])
      : (db
          .prepare(
            `SELECT u.*, g.name as grade_name FROM users u
             LEFT JOIN grades g ON g.id = u.grade_id
             WHERE u.parent_id = ?`
          )
          .all(user.id) as {
          id: number;
          name: string;
          email: string;
          points: number;
          level: number;
          grade_name: string | null;
        }[]);

  const totalLessons = Math.max(
    1,
    (db.prepare("SELECT COUNT(*) as c FROM lessons").get() as { c: number }).c
  );

  const notifications = db
    .prepare(
      "SELECT * FROM notifications WHERE user_id IS NULL OR user_id = ? ORDER BY id DESC LIMIT 6"
    )
    .all(user.id) as { id: number; title: string; body: string }[];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="luxury-gradient text-white rounded-3xl p-8 sm:p-10">
        <div className="text-xs font-bold text-[#F3D778]">
          أكاديمية الأستاذ محمد الفقي — بوابة الأسرة
        </div>
        <h1 className="text-3xl font-extrabold mt-1">
          لوحة متابعة ولي الأمر ({user.name})
        </h1>
        <p className="text-slate-200 text-sm mt-2">
          متابعة دقيقة لمستوى الأبناء، الدرجات، الدروس المكتملة، تقارير الأداء، والمهارات التي تحتاج إلى تطوير.
        </p>
      </div>

      {children.length === 0 ? (
        <div className="surface-card rounded-3xl p-8 text-center space-y-3">
          <Users className="w-12 h-12 mx-auto text-[#14B8A6]" />
          <h2 className="text-xl font-extrabold">لا يوجد أبناء مربوطون بهذا الحساب بعد</h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            يمكن للإدارة ربط حساب الطالب بحساب ولي الأمر أو استخدام البريد الإلكتروني للطالب عند التسجيل.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {children.map((child) => {
            const completedLessons = db
              .prepare(
                `SELECT l.title, lp.updated_at FROM lesson_progress lp
                 JOIN lessons l ON l.id = lp.lesson_id
                 WHERE lp.user_id = ? AND lp.completed = 1`
              )
              .all(child.id) as { title: string; updated_at: string }[];

            const attempts = db
              .prepare(
                `SELECT ea.*, e.title as exam_title FROM exam_attempts ea
                 JOIN exams e ON e.id = ea.exam_id
                 WHERE ea.user_id = ? ORDER BY ea.id DESC`
              )
              .all(child.id) as {
              id: number;
              exam_title: string;
              score: number;
              max_score: number;
              percentage: number;
              skill_breakdown_json: string;
              submitted_at: string;
            }[];

            const progressPct = Math.min(
              100,
              Math.round((completedLessons.length / totalLessons) * 100)
            );

            // Aggregate skills across attempts
            const skillStats: Record<string, { correct: number; total: number }> = {};
            for (const att of attempts) {
              try {
                const parsed = JSON.parse(att.skill_breakdown_json || "{}") as Record<
                  string,
                  { correct: number; total: number }
                >;
                for (const [k, v] of Object.entries(parsed)) {
                  if (!skillStats[k]) skillStats[k] = { correct: 0, total: 0 };
                  skillStats[k].correct += v.correct;
                  skillStats[k].total += v.total;
                }
              } catch {}
            }

            const weakSkills = Object.entries(skillStats).filter(
              ([, v]) => v.total > 0 && v.correct / v.total < 0.7
            );

            return (
              <div key={child.id} className="surface-card rounded-3xl p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#0A192F] dark:text-white">
                      {child.name}
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      {child.grade_name || "الصف غير محدد"} • {child.email}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-4 py-2 rounded-xl bg-[#0A192F] text-[#F3D778] text-xs font-extrabold">
                      {child.points} نقطة (المستوى {child.level})
                    </span>
                    <span className="px-4 py-2 rounded-xl bg-[#14B8A6]/15 text-[#0D9488] text-xs font-extrabold">
                      نسبة الإنجاز: {progressPct}%
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Completed Lessons */}
                  <div className="p-5 rounded-2xl surface-muted space-y-3">
                    <div className="flex items-center gap-2 font-extrabold text-sm">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>الدروس المكتملة ({completedLessons.length})</span>
                    </div>
                    {completedLessons.length === 0 ? (
                      <p className="text-xs text-slate-500">لا توجد دروس مكتملة بعد.</p>
                    ) : (
                      <ul className="space-y-1.5 text-xs">
                        {completedLessons.map((l, i) => (
                          <li key={i} className="font-semibold">
                            • {l.title}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Exam Grades */}
                  <div className="p-5 rounded-2xl surface-muted space-y-3">
                    <div className="flex items-center gap-2 font-extrabold text-sm">
                      <ClipboardCheck className="w-4 h-4 text-[#D4AF37]" />
                      <span>درجات الاختبارات ({attempts.length})</span>
                    </div>
                    {attempts.length === 0 ? (
                      <p className="text-xs text-slate-500">لم يقدم اختبارات بعد.</p>
                    ) : (
                      <div className="space-y-2 text-xs">
                        {attempts.map((a) => (
                          <div
                            key={a.id}
                            className="flex items-center justify-between font-bold"
                          >
                            <span>{a.exam_title}</span>
                            <span className="text-[#0D9488]">{a.percentage}%</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Skill Development Report */}
                  <div className="p-5 rounded-2xl surface-muted space-y-3">
                    <div className="flex items-center gap-2 font-extrabold text-sm">
                      <TrendingUp className="w-4 h-4 text-[#14B8A6]" />
                      <span>تقرير المهارات والتطوير</span>
                    </div>
                    {Object.keys(skillStats).length === 0 ? (
                      <p className="text-xs text-slate-500">
                        تظهر تقارير المهارات بعد إتمام أول اختبار.
                      </p>
                    ) : weakSkills.length === 0 ? (
                      <p className="text-xs text-emerald-700 dark:text-emerald-300 font-bold">
                        ✓ أداء متميز في جميع المهارات المقاسة حتى الآن!
                      </p>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-center gap-1 text-xs font-bold text-amber-600">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>مهارات تحتاج إلى مراجعة:</span>
                        </div>
                        {weakSkills.map(([skill, st]) => (
                          <div key={skill} className="text-xs">
                            • {skill} ({Math.round((st.correct / st.total) * 100)}%)
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Parent Notifications */}
      <div className="surface-card rounded-3xl p-6 space-y-3">
        <div className="flex items-center gap-2 font-extrabold text-lg">
          <Bell className="w-5 h-5 text-[#14B8A6]" />
          <span>تنبيهات وإعلانات الأكاديمية</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {notifications.map((n) => (
            <div key={n.id} className="p-4 rounded-2xl surface-muted text-xs space-y-1">
              <div className="font-bold text-sm">{n.title}</div>
              <p className="text-slate-600 dark:text-slate-300">{n.body}</p>
            </div>
          ))}
        </div>
        <div className="pt-2">
          <Link href="/exams" className="text-xs font-bold text-[#0D9488] hover:underline">
            استعراض الاختبارات المتاحة للطالب ←
          </Link>
        </div>
      </div>
    </div>
  );
}
