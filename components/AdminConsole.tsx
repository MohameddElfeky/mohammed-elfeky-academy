"use client";

import React, { useEffect, useState } from "react";
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  ClipboardList,
  Download,
  FileUp,
  Layers,
  MessageSquare,
  Palette,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  Trash2,
  Users,
} from "lucide-react";
import type { AcademyProfileSettings, ThemePresetId } from "@/lib/types";

type TabId =
  | "overview"
  | "curriculum"
  | "exams"
  | "users"
  | "library_courses"
  | "branding"
  | "themes_wp";

export function AdminConsole({
  userRole,
  userName,
}: {
  userRole: string;
  userName: string;
}) {
  const [tab, setTab] = useState<TabId>("overview");
  const [statusMsg, setStatusMsg] = useState<string>("");

  // Shared fetched data
  const [overview, setOverview] = useState<{
    counts: Record<string, number>;
    recentAttempts: {
      id: number;
      student_name: string;
      exam_title: string;
      score: number;
      max_score: number;
      percentage: number;
      submitted_at: string;
    }[];
    contactMessages: {
      id: number;
      name: string;
      email: string;
      subject: string;
      message: string;
      created_at: string;
    }[];
    invoices: {
      id: number;
      user_name: string;
      plan_name: string;
      amount: number;
      status: string;
      payment_method: string;
    }[];
  } | null>(null);

  const [stages, setStages] = useState<{ id: number; name: string }[]>([]);
  const [grades, setGrades] = useState<{ id: number; name: string; stage_id: number }[]>([]);
  const [subjects, setSubjects] = useState<{ id: number; name: string; grade_name: string }[]>([]);
  const [units, setUnits] = useState<{ id: number; title: string; subject_id: number }[]>([]);
  const [lessons, setLessons] = useState<{ id: number; title: string; unit_title?: string }[]>([]);
  const [questions, setQuestions] = useState<{ id: number; question: string; skill_tag: string }[]>([]);
  const [exams, setExams] = useState<{ id: number; title: string; exam_type: string }[]>([]);
  const [usersList, setUsersList] = useState<
    {
      id: number;
      name: string;
      email: string;
      role: string;
      grade_name: string | null;
      points: number;
      is_active: number;
    }[]
  >([]);
  const [libraryItems, setLibraryItems] = useState<{ id: number; title: string; file_type: string }[]>([]);
  const [courses, setCourses] = useState<{ id: number; title: string; is_free: number; price: number }[]>([]);
  const [testimonials, setTestimonials] = useState<{ id: number; author_name: string; content: string }[]>([]);
  const [discounts, setDiscounts] = useState<{ id: number; code: string; discount_percent: number; used_count: number }[]>([]);
  const [settings, setSettings] = useState<AcademyProfileSettings | null>(null);

  // Forms state
  const [newStageName, setNewStageName] = useState("");
  const [newGradeStageId, setNewGradeStageId] = useState("");
  const [newGradeName, setNewGradeName] = useState("");
  const [newSubjGradeId, setNewSubjGradeId] = useState("");
  const [newSubjName, setNewSubjName] = useState("");
  const [newSubjDesc, setNewSubjDesc] = useState("");

  const [newUnitSubjId, setNewUnitSubjId] = useState("");
  const [newUnitTitle, setNewUnitTitle] = useState("");

  const [newLessonUnitId, setNewLessonUnitId] = useState("");
  const [newLessonTitle, setNewLessonTitle] = useState("");
  const [newLessonVideo, setNewLessonVideo] = useState("");
  const [newLessonSummary, setNewLessonSummary] = useState("");
  const [newLessonObj, setNewLessonObj] = useState("");
  const [newLessonAttachmentUrl, setNewLessonAttachmentUrl] = useState("");
  const [newLessonAttachmentName, setNewLessonAttachmentName] = useState("");

  const [actLessonId, setActLessonId] = useState("");
  const [actType, setActType] = useState("mcq");
  const [actQuestion, setActQuestion] = useState("");
  const [actOptionsText, setActOptionsText] = useState("خيار 1\nخيار 2\nخيار 3");
  const [actCorrect, setActCorrect] = useState("خيار 1");
  const [actHint, setActHint] = useState("");
  const [actExp, setActExp] = useState("");

  const [qText, setQText] = useState("");
  const [qSkill, setQSkill] = useState("النحو والإعراب");
  const [qOpts, setQOpts] = useState("الإجابة أ\nالإجابة ب\nالإجابة ج");
  const [qCorrect, setQCorrect] = useState("الإجابة أ");
  const [qExp, setQExp] = useState("");

  const [examTitle, setExamTitle] = useState("");
  const [examType, setExamType] = useState("short");
  const [examDuration, setExamDuration] = useState("15");
  const [examShuffle, setExamShuffle] = useState(true);
  const [selectedQIds, setSelectedQIds] = useState<number[]>([]);

  const [certUserId, setCertUserId] = useState("");
  const [certTitle, setCertTitle] = useState("شهادة تقدير وتفوق");
  const [certSubject, setCertSubject] = useState("اللغة العربية");

  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPass, setNewUserPass] = useState("Academy@2026");
  const [newUserRole, setNewUserRole] = useState<"student" | "teacher" | "parent" | "admin">("teacher");

  const [libTitle, setLibTitle] = useState("");
  const [libCat, setLibCat] = useState("pdf");
  const [libFileUrl, setLibFileUrl] = useState("");
  const [libFileType, setLibFileType] = useState("PDF");

  const [courseTitle, setCourseTitle] = useState("");
  const [courseDesc, setCourseDesc] = useState("");
  const [coursePrice, setCoursePrice] = useState("0");

  const [discCode, setDiscCode] = useState("");
  const [discPct, setDiscPct] = useState("20");

  const [notifTitle, setNotifTitle] = useState("");
  const [notifBody, setNotifBody] = useState("");

  const [testiAuthor, setTestiAuthor] = useState("");
  const [testiRole, setTestiRole] = useState("طالب بالمرحلة الثانوية");
  const [testiContent, setTestiContent] = useState("");

  const [newQualification, setNewQualification] = useState("");
  const [wpSyncing, setWpSyncing] = useState(false);
  const [wpSyncedList, setWpSyncedList] = useState<
    { wp_post_id: number; lesson_id: number; title: string; synced_at: string }[]
  >([]);

  function flash(msg: string) {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 4000);
  }

  async function refreshAll() {
    const [ov, st, sb, un, ls, qb, ex, us, lb, cr, tm, dc, stg] =
      await Promise.all([
        fetch("/api/admin/overview").then((r) => r.json()),
        fetch("/api/stages").then((r) => r.json()),
        fetch("/api/subjects").then((r) => r.json()),
        fetch("/api/units").then((r) => r.json()),
        fetch("/api/lessons").then((r) => r.json()),
        fetch("/api/admin/questions").then((r) => r.json()),
        fetch("/api/exams").then((r) => r.json()),
        fetch("/api/admin/users").then((r) => r.json()),
        fetch("/api/library").then((r) => r.json()),
        fetch("/api/courses").then((r) => r.json()),
        fetch("/api/admin/testimonials").then((r) => r.json()),
        fetch("/api/admin/discounts").then((r) => r.json()).catch(() => ({ discounts: [] })),
        fetch("/api/admin/settings").then((r) => r.json()),
      ]);

    setOverview(ov);
    setStages(st.stages || []);
    setGrades(st.grades || []);
    setSubjects(sb.subjects || []);
    setUnits(un.units || []);
    setLessons(ls.lessons || []);
    setQuestions(qb.questions || []);
    setExams(ex.exams || []);
    setUsersList(us.users || []);
    setLibraryItems(lb.items || []);
    setCourses(cr.courses || []);
    setTestimonials(tm.testimonials || []);
    setDiscounts(dc.discounts || []);
    setSettings(stg.settings || null);

    if (st.stages?.[0] && !newGradeStageId) setNewGradeStageId(String(st.stages[0].id));
    if (st.grades?.[0] && !newSubjGradeId) setNewSubjGradeId(String(st.grades[0].id));
    if (sb.subjects?.[0] && !newUnitSubjId) setNewUnitSubjId(String(sb.subjects[0].id));
    if (un.units?.[0] && !newLessonUnitId) setNewLessonUnitId(String(un.units[0].id));
    if (ls.lessons?.[0] && !actLessonId) setActLessonId(String(ls.lessons[0].id));
    if (us.users?.[0] && !certUserId) {
      const firstStudent = us.users.find((u: { role: string }) => u.role === "student");
      if (firstStudent) setCertUserId(String(firstStudent.id));
    }
  }

  useEffect(() => {
    refreshAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function uploadFile(
    file: File,
    onDone: (url: string, origName: string, ext: string) => void
  ) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      flash(data.error || "فشل رفع الملف");
      return;
    }
    onDone(data.url, data.name, data.ext);
    flash(`تم رفع الملف بنجاح: ${data.name}`);
  }

  function exportReportsCsv() {
    if (!overview?.recentAttempts.length) {
      flash("لا توجد محاولات اختبارات لتصديرها حاليًا");
      return;
    }
    const headers = ["الطالب,الاختبار,الدرجة,العظمى,النسبة,التاريخ"];
    const rows = overview.recentAttempts.map(
      (a) =>
        `"${a.student_name}","${a.exam_title}",${a.score},${a.max_score},${a.percentage}%,"${a.submitted_at}"`
    );
    const blob = new Blob(["\uFEFF" + [...headers, ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "elfeky-academy-results.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const tabs: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "الإحصائيات والتقارير", icon: BarChart3 },
    { id: "curriculum", label: "المراحل والمواد والدروس", icon: Layers },
    { id: "exams", label: "الاختبارات والأسئلة والشهادات", icon: ClipboardList },
    { id: "users", label: "الطلاب والمعلمون والصلاحيات", icon: Users },
    { id: "library_courses", label: "المكتبة والدورات والاشتراكات", icon: BookOpen },
    { id: "branding", label: "الصفحة الرئيسية والهوية والإعلانات", icon: Settings },
    { id: "themes_wp", label: "تغيير القالب وربط ووردبريس", icon: Palette },
  ];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 space-y-6 overflow-x-hidden">
      {/* Admin Header */}
      <div className="luxury-gradient text-white rounded-3xl p-7 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#F3D778]">
            <Shield className="w-4 h-4 text-[#14B8A6]" />
            <span>
              لوحة تحكم الأستاذ محمد الفقي ({userRole === "admin" ? "صلاحية المدير الكاملة" : "صلاحية المعلم"})
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
            أهلًا بك، {userName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 mt-1">
            إدارة كاملة وسهلة للمناهج، الفيديوهات، ملفات PDF وPowerPoint، الاختبارات، الطلاب، والهوية البصرية دون أي خبرة برمجية.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href="/api/admin/backup"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 border border-white/20 text-xs font-bold hover:bg-white/20 transition"
          >
            <Download className="w-4 h-4 text-[#F3D778]" />
            <span>نسخ احتياطي للبيانات (JSON)</span>
          </a>
        </div>
      </div>

      {statusMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-400 text-emerald-800 dark:text-emerald-200 text-sm font-bold">
          ✓ {statusMsg}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition border ${
                active
                  ? "bg-[#0A192F] text-[#F3D778] border-[#0A192F] shadow-sm"
                  : "surface-card hover:border-[#14B8A6]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & REPORTS */}
      {tab === "overview" && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { label: "الطلاب", val: overview.counts.students },
              { label: "المعلمون", val: overview.counts.teachers },
              { label: "الدروس", val: overview.counts.lessons },
              { label: "الاختبارات", val: overview.counts.exams },
              { label: "متوسط الدرجات", val: `${overview.counts.avgScore}%` },
              { label: "الدروس المكتملة", val: overview.counts.completedLessons },
              { label: "الدورات", val: overview.counts.courses },
              { label: "موارد المكتبة", val: overview.counts.library },
              { label: "أولياء الأمور", val: overview.counts.parents },
              { label: "طلبات الاشتراك", val: overview.counts.invoices },
            ].map((m, i) => (
              <div key={i} className="surface-card rounded-2xl p-5">
                <div className="text-2xl font-extrabold text-[#0A192F] dark:text-[#F3D778]">
                  {m.val}
                </div>
                <div className="text-xs font-bold text-slate-500 mt-1">
                  {m.label}
                </div>
              </div>
            ))}
          </div>

          <div className="surface-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-lg">
                متابعة نتائج الطلاب والتقارير
              </h2>
              <button
                type="button"
                onClick={exportReportsCsv}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#14B8A6] text-white text-xs font-bold"
              >
                <Download className="w-4 h-4" />
                <span>تصدير تقرير النتائج (CSV)</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                  <tr>
                    <th className="py-2.5">الطالب</th>
                    <th className="py-2.5">الاختبار</th>
                    <th className="py-2.5">الدرجة</th>
                    <th className="py-2.5">النسبة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {overview.recentAttempts.map((a) => (
                    <tr key={a.id}>
                      <td className="py-2.5 font-bold">{a.student_name}</td>
                      <td className="py-2.5">{a.exam_title}</td>
                      <td className="py-2.5">
                        {a.score} / {a.max_score}
                      </td>
                      <td className="py-2.5 font-extrabold text-[#0D9488]">
                        {a.percentage}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CURRICULUM + UPLOAD + ACTIVITIES */}
      {tab === "curriculum" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Add Stage & Grade & Subject */}
          <div className="surface-card rounded-3xl p-6 space-y-5">
            <h2 className="font-extrabold text-lg">
              1. إدارة المراحل والصفوف والمواد
            </h2>

            <div className="p-4 rounded-2xl surface-muted space-y-2">
              <div className="text-xs font-bold">إضافة مرحلة تعليمية جديدة:</div>
              <div className="flex gap-2">
                <input
                  value={newStageName}
                  onChange={(e) => setNewStageName(e.target.value)}
                  placeholder="مثال: مرحلة رياض الأطفال / التأسيس"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!newStageName.trim()) return;
                    await fetch("/api/stages", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ name: newStageName }),
                    });
                    setNewStageName("");
                    flash("تمت إضافة المرحلة بنجاح");
                    refreshAll();
                  }}
                  className="px-4 py-2 rounded-xl bg-[#0A192F] text-[#F3D778] text-xs font-bold"
                >
                  إضافة
                </button>
              </div>
            </div>

            <div className="p-4 rounded-2xl surface-muted space-y-2">
              <div className="text-xs font-bold">إضافة صف دراسي جديد:</div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newGradeStageId}
                  onChange={(e) => setNewGradeStageId(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
                >
                  {stages.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <input
                  value={newGradeName}
                  onChange={(e) => setNewGradeName(e.target.value)}
                  placeholder="اسم الصف..."
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
                />
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!newGradeName.trim()) return;
                  await fetch("/api/grades", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      stage_id: Number(newGradeStageId),
                      name: newGradeName,
                    }),
                  });
                  setNewGradeName("");
                  flash("تمت إضافة الصف الدراسي");
                  refreshAll();
                }}
                className="px-4 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-bold"
              >
                حفظ الصف
              </button>
            </div>

            <div className="p-4 rounded-2xl surface-muted space-y-2">
              <div className="text-xs font-bold">
                إضافة مادة دراسية (نحو، قرآن، رياضيات، علوم، إنجليزي...):
              </div>
              <select
                value={newSubjGradeId}
                onChange={(e) => setNewSubjGradeId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
              >
                {grades.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
              <input
                value={newSubjName}
                onChange={(e) => setNewSubjName(e.target.value)}
                placeholder="اسم المادة (مثال: الرياضيات / اللغة الإنجليزية)"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
              />
              <input
                value={newSubjDesc}
                onChange={(e) => setNewSubjDesc(e.target.value)}
                placeholder="وصف مختصر للمادة..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!newSubjName.trim()) return;
                  await fetch("/api/subjects", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      grade_id: Number(newSubjGradeId),
                      name: newSubjName,
                      description: newSubjDesc,
                    }),
                  });
                  setNewSubjName("");
                  setNewSubjDesc("");
                  flash("تمت إضافة المادة الدراسية بنجاح");
                  refreshAll();
                }}
                className="px-4 py-2 rounded-xl bg-[#D4AF37] text-[#0A192F] text-xs font-extrabold"
              >
                إضافة المادة
              </button>
            </div>
          </div>

          {/* Add Unit & Lesson with Video/PDF/PPT Upload */}
          <div className="surface-card rounded-3xl p-6 space-y-5">
            <h2 className="font-extrabold text-lg">
              2. إضافة الوحدات والدروس ورفع الفيديو والملفات
            </h2>

            <div className="p-4 rounded-2xl surface-muted space-y-2">
              <div className="text-xs font-bold">إضافة وحدة دراسية:</div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newUnitSubjId}
                  onChange={(e) => setNewUnitSubjId(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.grade_name})
                    </option>
                  ))}
                </select>
                <input
                  value={newUnitTitle}
                  onChange={(e) => setNewUnitTitle(e.target.value)}
                  placeholder="عنوان الوحدة..."
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
                />
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!newUnitTitle.trim()) return;
                  await fetch("/api/units", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      subject_id: Number(newUnitSubjId),
                      title: newUnitTitle,
                    }),
                  });
                  setNewUnitTitle("");
                  flash("تمت إضافة الوحدة الدراسية");
                  refreshAll();
                }}
                className="px-4 py-2 rounded-xl bg-[#0A192F] text-[#F3D778] text-xs font-bold"
              >
                حفظ الوحدة
              </button>
            </div>

            <div className="p-4 rounded-2xl surface-muted space-y-3">
              <div className="text-xs font-bold">إضافة درس جديد:</div>
              <select
                value={newLessonUnitId}
                onChange={(e) => setNewLessonUnitId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
              >
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.title}
                  </option>
                ))}
              </select>
              <input
                value={newLessonTitle}
                onChange={(e) => setNewLessonTitle(e.target.value)}
                placeholder="عنوان الدرس..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
              />
              <div className="flex gap-2 items-center">
                <input
                  value={newLessonVideo}
                  onChange={(e) => setNewLessonVideo(e.target.value)}
                  placeholder="رابط الفيديو أو ارفع ملف MP4 من جهازك..."
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
                />
                <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#14B8A6] text-white text-xs font-bold shrink-0">
                  <FileUp className="w-3.5 h-3.5" />
                  <span>رفع فيديو</span>
                  <input
                    type="file"
                    accept=".mp4,.webm"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadFile(f, (url) => setNewLessonVideo(url));
                    }}
                  />
                </label>
              </div>
              <div className="flex gap-2 items-center">
                <input
                  value={newLessonAttachmentName}
                  onChange={(e) => setNewLessonAttachmentName(e.target.value)}
                  placeholder="اسم المرفق (PDF / PowerPoint)"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
                />
                <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#0A192F] text-[#F3D778] text-xs font-bold shrink-0">
                  <FileUp className="w-3.5 h-3.5" />
                  <span>رفع PDF/PPT</span>
                  <input
                    type="file"
                    accept=".pdf,.ppt,.pptx,.doc,.docx"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f)
                        uploadFile(f, (url, name) => {
                          setNewLessonAttachmentUrl(url);
                          if (!newLessonAttachmentName)
                            setNewLessonAttachmentName(name);
                        });
                    }}
                  />
                </label>
              </div>
              <textarea
                value={newLessonObj}
                onChange={(e) => setNewLessonObj(e.target.value)}
                rows={2}
                placeholder="أهداف التعلم (كل هدف في سطر)..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
              />
              <textarea
                value={newLessonSummary}
                onChange={(e) => setNewLessonSummary(e.target.value)}
                rows={3}
                placeholder="ملخص الدرس..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!newLessonTitle.trim()) return;
                  await fetch("/api/lessons", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      unit_id: Number(newLessonUnitId),
                      title: newLessonTitle,
                      video_url: newLessonVideo,
                      summary: newLessonSummary,
                      objectives: newLessonObj
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                      attachments: newLessonAttachmentUrl
                        ? [
                            {
                              name: newLessonAttachmentName || "ملف مرفق",
                              url: newLessonAttachmentUrl,
                              type: "pdf",
                            },
                          ]
                        : [],
                    }),
                  });
                  setNewLessonTitle("");
                  setNewLessonSummary("");
                  setNewLessonVideo("");
                  setNewLessonAttachmentUrl("");
                  setNewLessonAttachmentName("");
                  flash("تم إنشاء الدرس بنجاح");
                  refreshAll();
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-l from-[#D4AF37] to-[#B8911E] text-[#0A192F] font-extrabold text-xs"
              >
                نشر الدرس في الأكاديمية
              </button>
            </div>
          </div>

          {/* Create Interactive Activity */}
          <div className="surface-card rounded-3xl p-6 space-y-4 lg:col-span-2">
            <h2 className="font-extrabold text-lg">
              3. إنشاء الأنشطة التفاعلية للدروس (8 أنماط تفاعلية)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <select
                value={actLessonId}
                onChange={(e) => setActLessonId(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
              >
                {lessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </select>
              <select
                value={actType}
                onChange={(e) => setActType(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
              >
                <option value="mcq">اختيار من متعدد</option>
                <option value="true_false">صح أو خطأ</option>
                <option value="fill_blank">أكمل الفراغ</option>
                <option value="highlight_correct">حدد الإجابة الصحيحة</option>
                <option value="analytical">تفكير وتحليل واستنتاج</option>
                <option value="order_words">رتب الكلمات والجمل</option>
              </select>
              <input
                value={actCorrect}
                onChange={(e) => setActCorrect(e.target.value)}
                placeholder="الإجابة الصحيحة (أو مفصولة بفاصلة للترتيب)"
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <input
              value={actQuestion}
              onChange={(e) => setActQuestion(e.target.value)}
              placeholder="نص السؤال أو النشاط التفاعلي..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <textarea
                value={actOptionsText}
                onChange={(e) => setActOptionsText(e.target.value)}
                rows={3}
                placeholder="الخيارات أو الكلمات (كل خيار في سطر)"
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
              <textarea
                value={actHint}
                onChange={(e) => setActHint(e.target.value)}
                rows={3}
                placeholder="تلميح مساعد عند الخطأ..."
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
              <textarea
                value={actExp}
                onChange={(e) => setActExp(e.target.value)}
                rows={3}
                placeholder="تفسير الإجابة الصحيحة..."
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <button
              type="button"
              onClick={async () => {
                if (!actQuestion.trim()) return;
                const opts = actOptionsText
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean);
                const correctVal =
                  actType === "order_words"
                    ? actCorrect.split(",").map((s) => s.trim())
                    : actCorrect.trim();
                await fetch("/api/activities", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    lesson_id: Number(actLessonId),
                    type: actType,
                    question: actQuestion,
                    options: opts,
                    correct_answer: correctVal,
                    hint: actHint,
                    explanation: actExp,
                  }),
                });
                setActQuestion("");
                flash("تمت إضافة النشاط التفاعلي للدرس");
              }}
              className="px-6 py-2.5 rounded-xl bg-[#0D9488] text-white font-bold text-xs"
            >
              إضافة النشاط للدرس
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: EXAMS, QUESTION BANK & CERTIFICATES */}
      {tab === "exams" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Question Bank */}
          <div className="surface-card rounded-3xl p-6 space-y-4">
            <h2 className="font-extrabold text-lg">إضافة سؤال إلى بنك الأسئلة</h2>
            <input
              value={qText}
              onChange={(e) => setQText(e.target.value)}
              placeholder="نص السؤال..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={qSkill}
                onChange={(e) => setQSkill(e.target.value)}
                placeholder="المهارة المستهدفة"
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
              <input
                value={qCorrect}
                onChange={(e) => setQCorrect(e.target.value)}
                placeholder="الإجابة الصحيحة"
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <textarea
              value={qOpts}
              onChange={(e) => setQOpts(e.target.value)}
              rows={3}
              placeholder="الخيارات (كل خيار في سطر)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
            />
            <input
              value={qExp}
              onChange={(e) => setQExp(e.target.value)}
              placeholder="توضيح الإجابة..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
            />
            <button
              type="button"
              onClick={async () => {
                if (!qText.trim()) return;
                await fetch("/api/admin/questions", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    question: qText,
                    skill_tag: qSkill,
                    options: qOpts.split("\n").map((s) => s.trim()).filter(Boolean),
                    correct_answer: qCorrect,
                    explanation: qExp,
                  }),
                });
                setQText("");
                flash("تمت إضافة السؤال لبنك الأسئلة");
                refreshAll();
              }}
              className="px-5 py-2.5 rounded-xl bg-[#0A192F] text-[#F3D778] font-bold text-xs"
            >
              حفظ في بنك الأسئلة
            </button>
          </div>

          {/* Exam Builder */}
          <div className="surface-card rounded-3xl p-6 space-y-4">
            <h2 className="font-extrabold text-lg">إنشاء اختبار إلكتروني جديد</h2>
            <input
              value={examTitle}
              onChange={(e) => setExamTitle(e.target.value)}
              placeholder="عنوان الاختبار..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={examType}
                onChange={(e) => setExamType(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
              >
                <option value="short">اختبار قصير</option>
                <option value="placement">تحديد المستوى</option>
                <option value="unit">نهاية الوحدة</option>
                <option value="semester">نهاية الفصل</option>
                <option value="comprehensive">اختبار شامل</option>
                <option value="final_review">المراجعة النهائية</option>
              </select>
              <input
                type="number"
                value={examDuration}
                onChange={(e) => setExamDuration(e.target.value)}
                placeholder="المدة بالدقائق"
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={examShuffle}
                onChange={(e) => setExamShuffle(e.target.checked)}
              />
              <span>ترتيب الأسئلة عشوائيًا</span>
            </label>
            <div className="max-h-36 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-xl p-2 space-y-1 text-xs">
              <div className="font-bold text-slate-500 mb-1">
                اختر أسئلة من بنك الأسئلة ({selectedQIds.length} محدد):
              </div>
              {questions.map((q) => (
                <label key={q.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedQIds.includes(q.id)}
                    onChange={(e) => {
                      setSelectedQIds((prev) =>
                        e.target.checked
                          ? [...prev, q.id]
                          : prev.filter((id) => id !== q.id)
                      );
                    }}
                  />
                  <span className="truncate">{q.question}</span>
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={async () => {
                if (!examTitle.trim()) return;
                await fetch("/api/exams", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    title: examTitle,
                    exam_type: examType,
                    duration_minutes: Number(examDuration),
                    shuffle_questions: examShuffle,
                    question_ids: selectedQIds,
                  }),
                });
                setExamTitle("");
                setSelectedQIds([]);
                flash("تم إنشاء ونشر الاختبار بنجاح");
                refreshAll();
              }}
              className="px-5 py-2.5 rounded-xl bg-[#D4AF37] text-[#0A192F] font-extrabold text-xs"
            >
              إنشاء ونشر الاختبار
            </button>
          </div>

          {/* Issue Certificate */}
          <div className="surface-card rounded-3xl p-6 space-y-4 lg:col-span-2">
            <h2 className="font-extrabold text-lg flex items-center gap-2">
              <Award className="w-5 h-5 text-[#D4AF37]" />
              <span>إصدار شهادة تقدير أو إتمام لطالب</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <select
                value={certUserId}
                onChange={(e) => setCertUserId(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
              >
                {usersList
                  .filter((u) => u.role === "student")
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.email})
                    </option>
                  ))}
              </select>
              <input
                value={certTitle}
                onChange={(e) => setCertTitle(e.target.value)}
                placeholder="عنوان الشهادة"
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
              <input
                value={certSubject}
                onChange={(e) => setCertSubject(e.target.value)}
                placeholder="المادة أو الدورة"
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <button
              type="button"
              onClick={async () => {
                if (!certUserId) return;
                const res = await fetch("/api/certificates", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    user_id: Number(certUserId),
                    title: certTitle,
                    course_or_subject: certSubject,
                  }),
                });
                const data = await res.json();
                if (res.ok) flash(`تم إصدار الشهادة برمز: ${data.code}`);
              }}
              className="px-6 py-2.5 rounded-xl bg-[#0D9488] text-white font-bold text-xs"
            >
              إصدار الشهادة وإشعار الطالب
            </button>

            {/* List existing exams */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-bold mb-2">الاختبارات المنشورة ({exams.length}):</div>
              <div className="flex flex-wrap gap-2">
                {exams.map((ex) => (
                  <div
                    key={ex.id}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl surface-muted text-xs"
                  >
                    <span>{ex.title}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/exams?id=${ex.id}`, { method: "DELETE" });
                        refreshAll();
                      }}
                      className="text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: USERS & ROLES */}
      {tab === "users" && (
        <div className="space-y-6">
          {userRole === "admin" && (
            <div className="surface-card rounded-3xl p-6 space-y-4">
              <h2 className="font-extrabold text-lg">
                إضافة مستخدم جديد (معلم / مشرف / طالب / ولي أمر)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="الاسم الكامل"
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                />
                <input
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="البريد الإلكتروني"
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                />
                <input
                  value={newUserPass}
                  onChange={(e) => setNewUserPass(e.target.value)}
                  placeholder="كلمة المرور"
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                />
                <select
                  value={newUserRole}
                  onChange={(e) =>
                    setNewUserRole(
                      e.target.value as "student" | "teacher" | "parent" | "admin"
                    )
                  }
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
                >
                  <option value="teacher">معلم / مشرف</option>
                  <option value="student">طالب</option>
                  <option value="parent">ولي أمر</option>
                  <option value="admin">مدير</option>
                </select>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const res = await fetch("/api/admin/users", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      name: newUserName,
                      email: newUserEmail,
                      password: newUserPass,
                      role: newUserRole,
                    }),
                  });
                  if (res.ok) {
                    setNewUserName("");
                    setNewUserEmail("");
                    flash("تمت إضافة الحساب بنجاح");
                    refreshAll();
                  }
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0A192F] text-[#F3D778] font-bold text-xs"
              >
                <Plus className="w-4 h-4" />
                <span>إنشاء الحساب</span>
              </button>
            </div>
          )}

          <div className="surface-card rounded-3xl p-6 overflow-x-auto">
            <h2 className="font-extrabold text-lg mb-4">
              قائمة المستخدمين وإدارة الصلاحيات ({usersList.length})
            </h2>
            <table className="w-full text-xs sm:text-sm text-right">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-2">الاسم</th>
                  <th className="py-2">البريد</th>
                  <th className="py-2">الدور</th>
                  <th className="py-2">النقاط</th>
                  <th className="py-2">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {usersList.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 font-bold">{u.name}</td>
                    <td className="py-2.5">{u.email}</td>
                    <td className="py-2.5">
                      {userRole === "admin" ? (
                        <select
                          value={u.role}
                          onChange={async (e) => {
                            await fetch("/api/admin/users", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ id: u.id, role: e.target.value }),
                            });
                            flash("تم تحديث الصلاحية");
                            refreshAll();
                          }}
                          className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
                        >
                          <option value="student">طالب</option>
                          <option value="parent">ولي أمر</option>
                          <option value="teacher">معلم</option>
                          <option value="admin">مدير</option>
                        </select>
                      ) : (
                        u.role
                      )}
                    </td>
                    <td className="py-2.5">{u.points}</td>
                    <td className="py-2.5">
                      {userRole === "admin" && (
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch("/api/admin/users", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                id: u.id,
                                is_active: u.is_active ? 0 : 1,
                              }),
                            });
                            refreshAll();
                          }}
                          className={`px-2.5 py-1 rounded-lg font-bold text-xs ${
                            u.is_active
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {u.is_active ? "نشط" : "معطل"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: LIBRARY, COURSES, SUBSCRIPTIONS */}
      {tab === "library_courses" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="surface-card rounded-3xl p-6 space-y-4">
            <h2 className="font-extrabold text-lg">
              إضافة مورد جديد للمكتبة (PDF / PowerPoint / ملخص / كتاب)
            </h2>
            <input
              value={libTitle}
              onChange={(e) => setLibTitle(e.target.value)}
              placeholder="عنوان الكتاب أو الملخص..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
            />
            <select
              value={libCat}
              onChange={(e) => setLibCat(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-xs"
            >
              <option value="book">كتب تعليمية</option>
              <option value="summary">ملخصات</option>
              <option value="worksheet">أوراق عمل</option>
              <option value="pdf">ملف PDF</option>
              <option value="ppt">عرض PowerPoint</option>
              <option value="final_review">مراجعة نهائية</option>
            </select>
            <div className="flex gap-2">
              <input
                value={libFileUrl}
                onChange={(e) => setLibFileUrl(e.target.value)}
                placeholder="رابط الملف أو ارفعه مباشرة..."
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
              <label className="cursor-pointer px-3 py-2 rounded-xl bg-[#14B8A6] text-white text-xs font-bold">
                رفع ملف
                <input
                  type="file"
                  accept=".pdf,.ppt,.pptx,.doc,.docx"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f)
                      uploadFile(f, (url, _n, ext) => {
                        setLibFileUrl(url);
                        setLibFileType(ext);
                      });
                  }}
                />
              </label>
            </div>
            <button
              type="button"
              onClick={async () => {
                if (!libTitle.trim() || !libFileUrl.trim()) return;
                await fetch("/api/library", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    title: libTitle,
                    category: libCat,
                    file_url: libFileUrl,
                    file_type: libFileType,
                  }),
                });
                setLibTitle("");
                setLibFileUrl("");
                flash("تمت إضافة المورد للمكتبة");
                refreshAll();
              }}
              className="px-5 py-2.5 rounded-xl bg-[#0A192F] text-[#F3D778] font-bold text-xs"
            >
              حفظ في المكتبة ({libraryItems.length})
            </button>
          </div>

          <div className="surface-card rounded-3xl p-6 space-y-4">
            <h2 className="font-extrabold text-lg">
              إضافة دورة تدريبية + أكواد الخصم ({courses.length})
            </h2>
            <input
              value={courseTitle}
              onChange={(e) => setCourseTitle(e.target.value)}
              placeholder="اسم الدورة..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
            />
            <textarea
              value={courseDesc}
              onChange={(e) => setCourseDesc(e.target.value)}
              rows={2}
              placeholder="وصف الدورة..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
            />
            <div className="flex gap-2">
              <input
                type="number"
                value={coursePrice}
                onChange={(e) => setCoursePrice(e.target.value)}
                placeholder="السعر (0 للمجاني)"
                className="w-40 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!courseTitle.trim()) return;
                  const p = Number(coursePrice);
                  await fetch("/api/courses", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      title: courseTitle,
                      description: courseDesc,
                      price: p,
                      is_free: p <= 0,
                    }),
                  });
                  setCourseTitle("");
                  setCourseDesc("");
                  flash("تمت إضافة الدورة بنجاح");
                  refreshAll();
                }}
                className="px-5 py-2 rounded-xl bg-[#D4AF37] text-[#0A192F] font-extrabold text-xs"
              >
                نشر الدورة
              </button>
            </div>

            {userRole === "admin" && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="text-xs font-bold">
                  إنشاء كود خصم (الحالية: {discounts.map((d) => `${d.code} (${d.discount_percent}%)`).join("، ")})
                </div>
                <div className="flex gap-2">
                  <input
                    value={discCode}
                    onChange={(e) => setDiscCode(e.target.value)}
                    placeholder="الكود (مثال: RAMADAN25)"
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                  />
                  <input
                    type="number"
                    value={discPct}
                    onChange={(e) => setDiscPct(e.target.value)}
                    className="w-20 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!discCode.trim()) return;
                      await fetch("/api/admin/discounts", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          code: discCode,
                          discount_percent: Number(discPct),
                        }),
                      });
                      setDiscCode("");
                      flash("تم تفعيل كود الخصم");
                      refreshAll();
                    }}
                    className="px-4 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-bold"
                  >
                    حفظ
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: HOME PAGE, BRANDING, MR. EL-FEKY PROFILE, ANNOUNCEMENTS, TESTIMONIALS */}
      {tab === "branding" && settings && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Edit Home Hero & Mr. Mohammed El-Feky Profile */}
          <div className="surface-card rounded-3xl p-6 space-y-4">
            <h2 className="font-extrabold text-lg">
              التحكم في الصفحة الرئيسية وملف الأستاذ محمد الفقي
            </h2>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">اسم الأكاديمية</label>
                <input
                  value={settings.academyNameAr}
                  onChange={(e) =>
                    setSettings({ ...settings, academyNameAr: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">الشعار النصي</label>
                <input
                  value={settings.slogan}
                  onChange={(e) =>
                    setSettings({ ...settings, slogan: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">العنوان الترحيبي (Hero)</label>
                <input
                  value={settings.heroTitle}
                  onChange={(e) =>
                    setSettings({ ...settings, heroTitle: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">صورة الواجهة الترحيبية أو صورة الأستاذ</label>
                <div className="flex gap-2">
                  <input
                    value={settings.teacherPhoto}
                    onChange={(e) =>
                      setSettings({ ...settings, teacherPhoto: e.target.value })
                    }
                    placeholder="رابط صورة الأستاذ محمد الفقي"
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent"
                  />
                  <label className="cursor-pointer px-3 py-2 rounded-xl bg-[#0A192F] text-[#F3D778] font-bold">
                    رفع صورة الأستاذ
                    <input
                      type="file"
                      accept=".png,.jpg,.jpeg,.webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f)
                          uploadFile(f, (url) =>
                            setSettings({ ...settings, teacherPhoto: url })
                          );
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">النبذة التعريفية</label>
                <textarea
                  rows={2}
                  value={settings.teacherBio}
                  onChange={(e) =>
                    setSettings({ ...settings, teacherBio: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">
                  المؤهلات والخبرات (تُضاف وتُعدّل بواسطتك فقط):
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    value={newQualification}
                    onChange={(e) => setNewQualification(e.target.value)}
                    placeholder="أضف مؤهلًا أو خبرة جديدة..."
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newQualification.trim()) return;
                      setSettings({
                        ...settings,
                        teacherQualifications: [
                          ...settings.teacherQualifications,
                          newQualification.trim(),
                        ],
                      });
                      setNewQualification("");
                    }}
                    className="px-3 py-2 rounded-xl bg-[#14B8A6] text-white font-bold"
                  >
                    إضافة
                  </button>
                </div>
                <div className="space-y-1">
                  {settings.teacherQualifications.map((q, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between px-3 py-1.5 rounded-lg surface-muted"
                    >
                      <span>{q}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSettings({
                            ...settings,
                            teacherQualifications: settings.teacherQualifications.filter(
                              (_, idx) => idx !== i
                            ),
                          })
                        }
                        className="text-rose-500 font-bold"
                      >
                        حذف
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">رسالة الأستاذ للطلاب</label>
                <textarea
                  rows={2}
                  value={settings.teacherMessage}
                  onChange={(e) =>
                    setSettings({ ...settings, teacherMessage: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent"
                />
              </div>

              <button
                type="button"
                onClick={async () => {
                  const res = await fetch("/api/admin/settings", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(settings),
                  });
                  if (res.ok) flash("تم حفظ إعدادات الصفحة الرئيسية والهوية");
                }}
                className="w-full py-3 rounded-xl bg-gradient-to-l from-[#D4AF37] to-[#B8911E] text-[#0A192F] font-extrabold"
              >
                حفظ كافة التعديلات
              </button>
            </div>
          </div>

          {/* Announcements, Testimonials & Contact Inbox */}
          <div className="space-y-6">
            <div className="surface-card rounded-3xl p-6 space-y-3">
              <h2 className="font-extrabold text-lg flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#14B8A6]" />
                <span>إرسال إعلان أو تنبيه عام للطلاب وأولياء الأمور</span>
              </h2>
              <input
                value={notifTitle}
                onChange={(e) => setNotifTitle(e.target.value)}
                placeholder="عنوان الإعلان..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
              <textarea
                value={notifBody}
                onChange={(e) => setNotifBody(e.target.value)}
                rows={2}
                placeholder="نص التنبيه..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!notifTitle.trim() || !notifBody.trim()) return;
                  await fetch("/api/notifications", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ title: notifTitle, body: notifBody }),
                  });
                  setNotifTitle("");
                  setNotifBody("");
                  flash("تم إرسال التنبيه للجميع");
                }}
                className="px-5 py-2.5 rounded-xl bg-[#0A192F] text-[#F3D778] font-bold text-xs"
              >
                إرسال الإشعار
              </button>
            </div>

            <div className="surface-card rounded-3xl p-6 space-y-3">
              <h2 className="font-extrabold text-lg">إدارة آراء الطلاب</h2>
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={testiAuthor}
                  onChange={(e) => setTestiAuthor(e.target.value)}
                  placeholder="اسم الطالب أو ولي الأمر"
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                />
                <input
                  value={testiRole}
                  onChange={(e) => setTestiRole(e.target.value)}
                  placeholder="الصفة / المرحلة"
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                />
              </div>
              <textarea
                value={testiContent}
                onChange={(e) => setTestiContent(e.target.value)}
                rows={2}
                placeholder="نص الرأي..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!testiAuthor.trim() || !testiContent.trim()) return;
                  await fetch("/api/admin/testimonials", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      author_name: testiAuthor,
                      author_role: testiRole,
                      content: testiContent,
                    }),
                  });
                  setTestiAuthor("");
                  setTestiContent("");
                  flash("تمت إضافة الرأي");
                  refreshAll();
                }}
                className="px-4 py-2 rounded-xl bg-[#0D9488] text-white font-bold text-xs"
              >
                نشر الرأي
              </button>
              <div className="space-y-1.5 pt-2">
                {testimonials.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between p-2 rounded-xl surface-muted text-xs"
                  >
                    <span className="truncate">{t.author_name}: {t.content}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/testimonials?id=${t.id}`, {
                          method: "DELETE",
                        });
                        refreshAll();
                      }}
                      className="text-rose-500 shrink-0 mr-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {overview && overview.contactMessages.length > 0 && (
              <div className="surface-card rounded-3xl p-6 space-y-3">
                <h2 className="font-extrabold text-lg flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[#D4AF37]" />
                  <span>رسائل تواصل معنا الواردة</span>
                </h2>
                <div className="space-y-2 max-h-48 overflow-y-auto text-xs">
                  {overview.contactMessages.map((m) => (
                    <div key={m.id} className="p-3 rounded-xl surface-muted">
                      <div className="font-bold">
                        {m.name} ({m.email}) — {m.subject}
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 mt-1">
                        {m.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 7: THEME SWITCHER & WORDPRESS SYNC */}
      {tab === "themes_wp" && settings && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Theme / Template Switcher */}
          <div className="surface-card rounded-3xl p-6 space-y-5">
            <h2 className="font-extrabold text-lg flex items-center gap-2">
              <Palette className="w-5 h-5 text-[#D4AF37]" />
              <span>مبدّل القوالب والمظهر الفوري</span>
            </h2>
            <p className="text-xs text-slate-500">
              اختر القالب البصري ونوع الخط وتصميم الواجهة وأقسام الصفحة الرئيسية في أي وقت بضغطة زر.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  {
                    id: "royal-navy",
                    name: "القالب الملكي (كحلي وذهبي)",
                    colors: ["#0A192F", "#D4AF37", "#14B8A6"],
                  },
                  {
                    id: "modern-turquoise",
                    name: "قالب التركواز العصري",
                    colors: ["#062C30", "#0D9488", "#D4AF37"],
                  },
                  {
                    id: "classic-scholar",
                    name: "القالب الأكاديمي الكلاسيكي",
                    colors: ["#33251A", "#D4AF37", "#FDFBF7"],
                  },
                  {
                    id: "emerald-tech",
                    name: "قالب التميز الرقمي الزمردي",
                    colors: ["#064E3B", "#0F766E", "#F3D778"],
                  },
                ] as { id: ThemePresetId; name: string; colors: string[] }[]
              ).map((preset) => {
                const active = (settings.themePreset || "royal-navy") === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      setSettings({ ...settings, themePreset: preset.id })
                    }
                    className={`p-4 rounded-2xl border-2 text-right transition space-y-2 ${
                      active
                        ? "border-[#D4AF37] bg-[#D4AF37]/10"
                        : "border-slate-200 dark:border-slate-800 hover:border-[#14B8A6]"
                    }`}
                  >
                    <div className="font-extrabold text-xs">{preset.name}</div>
                    <div className="flex items-center gap-1.5">
                      {preset.colors.map((c, idx) => (
                        <span
                          key={idx}
                          className="w-5 h-5 rounded-full border border-slate-300"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold block mb-1">خط المنصة</label>
                <select
                  value={settings.fontStyle || "cairo"}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      fontStyle: e.target.value as "cairo" | "tajawal" | "amiri",
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A]"
                >
                  <option value="cairo">Cairo (عصري فخم)</option>
                  <option value="tajawal">Tajawal (ناعم ومريح)</option>
                  <option value="amiri">Amiri (أكاديمي كلاسيكي)</option>
                </select>
              </div>
              <div>
                <label className="font-bold block mb-1">تخطيط الواجهة الترحيبية</label>
                <select
                  value={settings.heroLayout || "split"}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      heroLayout: e.target.value as "split" | "centered",
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A]"
                >
                  <option value="split">عمودان (نص + مشهد بصري)</option>
                  <option value="centered">متمركز في المنتصف</option>
                </select>
              </div>
            </div>

            <div className="p-4 rounded-2xl surface-muted space-y-2 text-xs">
              <div className="font-bold mb-1">إظهار / إخفاء أقسام الصفحة الرئيسية:</div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  ["showStages", "المراحل التعليمية"],
                  ["showWhyUs", "لماذا تختار أكاديميتنا"],
                  ["showCourses", "الدورات الأكثر مشاهدة"],
                  ["showTeacher", "تعرف على الأستاذ محمد الفقي"],
                  ["showStats", "الإحصائيات"],
                  ["showLatest", "آخر الإضافات"],
                  ["showTestimonials", "آراء الطلاب"],
                  ["showFaq", "الأسئلة الشائعة"],
                ].map(([key, label]) => {
                  const hs = settings.homeSections || {
                    showStages: true,
                    showWhyUs: true,
                    showCourses: true,
                    showTeacher: true,
                    showStats: true,
                    showLatest: true,
                    showTestimonials: true,
                    showFaq: true,
                  };
                  const checked = hs[key as keyof typeof hs];
                  return (
                    <label key={key} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            homeSections: { ...hs, [key]: e.target.checked },
                          })
                        }
                      />
                      <span>{label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={async () => {
                const res = await fetch("/api/admin/settings", {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(settings),
                });
                if (res.ok) {
                  flash("تم تطبيق القالب الجديد بنجاح! أعد تحميل الصفحة الرئيسية لمعاينة التغيير.");
                }
              }}
              className="w-full py-3 rounded-xl bg-gradient-to-l from-[#D4AF37] to-[#B8911E] text-[#0A192F] font-extrabold text-xs"
            >
              تطبيق وحفظ القالب المختار
            </button>
          </div>

          {/* WordPress Headless CMS Lesson Sync */}
          <div className="surface-card rounded-3xl p-6 space-y-5">
            <h2 className="font-extrabold text-lg flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-[#14B8A6]" />
              <span>الربط والنشر من ووردبريس (WordPress Sync)</span>
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              انشر دروسك من لوحة ووردبريس (سواء موقع ووردبريس مجاني على WordPress.com أو ووردبريس على استضافتك) وستُجلب وتُحدّث تلقائيًا في هذه المنصة.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">
                  رابط موقع ووردبريس (مثال: https://myacademy.wordpress.com)
                </label>
                <input
                  dir="ltr"
                  value={settings.wordpressConfig?.siteUrl || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      wordpressConfig: {
                        ...settings.wordpressConfig!,
                        siteUrl: e.target.value,
                      },
                    })
                  }
                  placeholder="https://example.wordpress.com"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">مسار REST API</label>
                  <input
                    dir="ltr"
                    value={settings.wordpressConfig?.endpoint || "/wp-json/wp/v2/posts"}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        wordpressConfig: {
                          ...settings.wordpressConfig!,
                          endpoint: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">الوحدة الافتراضية للدروس المستوردة</label>
                  <select
                    value={String(settings.wordpressConfig?.defaultUnitId || units[0]?.id || 1)}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        wordpressConfig: {
                          ...settings.wordpressConfig!,
                          defaultUnitId: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A]"
                  >
                    {units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await fetch("/api/admin/wordpress", {
                      method: "PUT",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(settings.wordpressConfig),
                    });
                    flash("تم حفظ إعدادات الربط مع ووردبريس");
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#0A192F] text-[#F3D778] font-bold"
                >
                  حفظ الإعدادات
                </button>
                <button
                  type="button"
                  disabled={wpSyncing}
                  onClick={async () => {
                    setWpSyncing(true);
                    try {
                      const res = await fetch("/api/admin/wordpress", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          siteUrl: settings.wordpressConfig?.siteUrl,
                          endpoint: settings.wordpressConfig?.endpoint,
                          unitId: settings.wordpressConfig?.defaultUnitId,
                        }),
                      });
                      const data = await res.json();
                      if (!res.ok) {
                        flash(data.error || "فشلت المزامنة مع ووردبريس");
                      } else {
                        flash(
                          `تمت المزامنة بنجاح: ${data.imported} دروس جديدة، ${data.updated} محدّثة`
                        );
                        const listRes = await fetch("/api/admin/wordpress").then((r) =>
                          r.json()
                        );
                        setWpSyncedList(listRes.synced || []);
                        refreshAll();
                      }
                    } finally {
                      setWpSyncing(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0D9488] text-white font-bold"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${wpSyncing ? "animate-spin" : ""}`} />
                  <span>
                    {wpSyncing ? "جاري الجلب..." : "جلب ومزامنة الدروس من ووردبريس الآن"}
                  </span>
                </button>
              </div>

              <div className="p-4 rounded-2xl surface-muted space-y-1.5">
                <div className="font-bold text-[#0A192F] dark:text-[#F3D778]">
                  رابط النشر التلقائي الفوري (Webhook) وإضافة ووردبريس المجانية:
                </div>
                <p className="text-[11px] text-slate-500">
                  عند استخدام الإضافة المجانية المرفقة (<code>docs/wp-plugin/elfeky-academy-sync.php</code>) داخل ووردبريس، اضبط عنوان Webhook التالي:
                </p>
                <code className="block p-2 rounded-lg bg-slate-900 text-emerald-300 text-[11px] overflow-x-auto" dir="ltr">
                  /api/webhooks/wordpress?secret={settings.wordpressConfig?.webhookSecret || "elfeky-wp-sync-2026"}
                </code>
              </div>

              {wpSyncedList.length > 0 && (
                <div className="space-y-1">
                  <div className="font-bold">آخر الدروس المستوردة من ووردبريس:</div>
                  {wpSyncedList.map((s) => (
                    <div key={s.wp_post_id} className="p-2 rounded-lg surface-muted">
                      WP #{s.wp_post_id} ← {s.title}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
