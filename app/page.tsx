import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  FileCheck2,
  GraduationCap,
  Layers,
  PlayCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  UserCheck,
  MessageCircle,
} from "lucide-react";
import { YoutubeIcon, InstagramIcon, TiktokIcon } from "@/components/SocialIcons";
import { getDb } from "@/lib/db";
import { getAcademySettings } from "@/lib/session";
import { HomeFaqAccordion } from "@/components/HomeFaqAccordion";
import type { CourseRecord, StageRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const db = getDb();
  const settings = getAcademySettings();

  const stages = db
    .prepare(
      "SELECT * FROM stages WHERE is_active = 1 ORDER BY order_index ASC"
    )
    .all() as unknown as StageRecord[];

  const stageGradeCounts = db
    .prepare(
      "SELECT stage_id, COUNT(*) as cnt FROM grades WHERE is_active = 1 GROUP BY stage_id"
    )
    .all() as { stage_id: number; cnt: number }[];
  const gradeCountMap = new Map(
    stageGradeCounts.map((r) => [r.stage_id, r.cnt])
  );

  const topCourses = db
    .prepare(
      "SELECT * FROM courses WHERE is_published = 1 ORDER BY views_count DESC LIMIT 4"
    )
    .all() as unknown as CourseRecord[];

  const latestLessons = db
    .prepare(
      `SELECT l.id, l.title, l.duration_minutes, l.is_free, s.name as subject_name, g.name as grade_name
       FROM lessons l
       JOIN units u ON u.id = l.unit_id
       JOIN subjects s ON s.id = u.subject_id
       JOIN grades g ON g.id = s.grade_id
       ORDER BY l.id DESC LIMIT 4`
    )
    .all() as {
    id: number;
    title: string;
    duration_minutes: number;
    is_free: number;
    subject_name: string;
    grade_name: string;
  }[];

  const testimonials = db
    .prepare(
      "SELECT * FROM testimonials WHERE is_approved = 1 ORDER BY id DESC LIMIT 4"
    )
    .all() as {
    id: number;
    author_name: string;
    author_role: string;
    content: string;
    rating: number;
  }[];

  const stats = {
    grades: (
      db.prepare("SELECT COUNT(*) as c FROM grades WHERE is_active = 1").get() as {
        c: number;
      }
    ).c,
    subjects: (
      db.prepare("SELECT COUNT(*) as c FROM subjects WHERE is_active = 1").get() as {
        c: number;
      }
    ).c,
    lessons: (
      db.prepare("SELECT COUNT(*) as c FROM lessons").get() as { c: number }
    ).c,
    activities: (
      db.prepare("SELECT COUNT(*) as c FROM activities").get() as { c: number }
    ).c,
    exams: (
      db.prepare("SELECT COUNT(*) as c FROM exams WHERE is_published = 1").get() as {
        c: number;
      }
    ).c,
    courses: (
      db.prepare("SELECT COUNT(*) as c FROM courses WHERE is_published = 1").get() as {
        c: number;
      }
    ).c,
  };

  const whyChooseFeatures = [
    {
      title: "شرح مبسط ومتميز",
      desc: "تبسيط المفاهيم اللغوية والعلمية بأسلوب واضح يناسب جميع المستويات.",
      icon: Sparkles,
    },
    {
      title: "محتوى تعليمي منظم",
      desc: "تدرج منهجي عبر المراحل والصفوف والوحدات والدروس مع ملخصات مركزة.",
      icon: Layers,
    },
    {
      title: "اختبارات تفاعلية",
      desc: "تصحيح إلكتروني فوري وتحليل دقيق لنقاط القوة والمهارات المستهدفة.",
      icon: FileCheck2,
    },
    {
      title: "متابعة مستوى الطالب",
      desc: "لوحة ذكية للطالب وولي الأمر لمتابعة الإنجاز والدرجات والشهادات.",
      icon: TrendingUp,
    },
    {
      title: "تعلم في أي وقت ومن أي مكان",
      desc: "منصة سريعة ومتجاوبة تعمل بسلاسة على الحاسوب والتابلت والهاتف.",
      icon: Clock,
    },
    {
      title: "أنشطة تعليمية ممتعة",
      desc: "8 أنماط من التدريبات التفاعلية مع تعزيز صوتي وبصري محفز للطلاب.",
      icon: Award,
    },
    {
      title: "محتوى متجدد باستمرار",
      desc: "تحديث مستمر للدروس وأوراق العمل والمراجعات النهائية عبر لوحة الإدارة.",
      icon: RefreshCw,
    },
  ];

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
  const isCenteredHero = settings.heroLayout === "centered";

  return (
    <div className="overflow-x-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative luxury-gradient text-white overflow-hidden">
        {/* Decorative geometric glows */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#14B8A6]/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#D4AF37]/15 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 relative z-10">
          <div
            className={
              isCenteredHero
                ? "max-w-3xl mx-auto text-center space-y-6"
                : "grid grid-cols-1 lg:grid-cols-12 gap-12 items-center"
            }
          >
            <div className={isCenteredHero ? "space-y-6" : "lg:col-span-7 space-y-6"}>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-[#D4AF37]/40 text-[#F3D778] text-xs sm:text-sm font-bold">
                <Sparkles className="w-4 h-4 text-[#14B8A6]" />
                <span>
                  {settings.academyNameAr} — {settings.slogan}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight">
                {settings.heroTitle}
              </h1>

              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
                {settings.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-l from-[#D4AF37] to-[#B8911E] text-[#0A192F] font-extrabold text-base shadow-lg shadow-amber-950/30 hover:brightness-105 transition"
                >
                  <span>ابدأ رحلتك التعليمية</span>
                  <ArrowLeft className="w-5 h-5" />
                </Link>
                <Link
                  href="/stages"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-white/10 border border-white/20 text-white font-bold text-base hover:bg-white/15 hover:border-[#14B8A6] transition"
                >
                  <Compass className="w-5 h-5 text-[#14B8A6]" />
                  <span>اكتشف المراحل الدراسية</span>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 max-w-xl">
                <div>
                  <div className="text-2xl font-extrabold text-[#F3D778]">
                    {stats.grades}+
                  </div>
                  <div className="text-xs text-slate-300">صفًا دراسيًا منظمًا</div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-[#14B8A6]">
                    {stats.subjects}+
                  </div>
                  <div className="text-xs text-slate-300">مادة تعليمية متاحة</div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-white">
                    8 أنماط
                  </div>
                  <div className="text-xs text-slate-300">أنشطة وتقييم تفاعلي</div>
                </div>
              </div>
            </div>

            {/* Modern EdTech Visual Showcase / Replaceable Portrait */}
            {!isCenteredHero && (
              <div className="lg:col-span-5">
              <div className="relative rounded-3xl p-1 bg-gradient-to-br from-[#D4AF37]/60 via-[#14B8A6]/40 to-white/10 shadow-2xl">
                <div className="rounded-[22px] bg-[#0B1B34] p-6 sm:p-8 space-y-6">
                  {settings.heroImage ? (
                    <img
                      src={settings.heroImage}
                      alt={settings.academyNameAr}
                      className="w-full h-72 object-cover rounded-2xl border border-white/10"
                    />
                  ) : (
                    <div className="relative rounded-2xl bg-gradient-to-br from-[#0F274A] to-[#081529] border border-white/10 p-6 overflow-hidden">
                      <div className="flex items-center justify-between mb-5">
                        <span className="px-3 py-1 rounded-full bg-[#14B8A6]/20 text-[#5EEAD4] text-xs font-bold">
                          بيئة تعلم ذكية
                        </span>
                        <span className="text-xs text-[#F3D778] font-semibold">
                          تفاعلي • صوتي • معتمد
                        </span>
                      </div>
                      {/* Custom EdTech Vector Illustration */}
                      <svg
                        viewBox="0 0 360 200"
                        className="w-full h-44"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <rect x="20" y="20" width="320" height="160" rx="18" fill="#0A192F" stroke="#D4AF37" strokeOpacity="0.4" />
                        <rect x="40" y="42" width="165" height="14" rx="7" fill="#D4AF37" fillOpacity="0.85" />
                        <rect x="40" y="68" width="130" height="10" rx="5" fill="#94A3B8" fillOpacity="0.45" />
                        <rect x="40" y="96" width="145" height="28" rx="8" fill="#14B8A6" fillOpacity="0.22" stroke="#14B8A6" />
                        <rect x="40" y="134" width="145" height="28" rx="8" fill="#FFFFFF" fillOpacity="0.06" stroke="#FFFFFF" strokeOpacity="0.15" />
                        <circle cx="268" cy="96" r="42" fill="#14B8A6" fillOpacity="0.15" stroke="#D4AF37" strokeWidth="2" />
                        <path d="M256 80L288 96L256 112V80Z" fill="#F3D778" />
                      </svg>
                      <div className="mt-4 flex items-center justify-between text-xs text-slate-300">
                        <span>شرح مرئي + أنشطة فورية</span>
                        <span className="text-emerald-400 font-bold">
                          ✓ جاهز للتخصيص بصورة الأستاذ
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
                      <div className="text-xs text-slate-400">نظام التحفيز</div>
                      <div className="text-sm font-bold text-[#F3D778] mt-1">
                        أوسمة ونقاط وشهادات
                      </div>
                    </div>
                    <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
                      <div className="text-xs text-slate-400">متابعة الأسرة</div>
                      <div className="text-sm font-bold text-[#5EEAD4] mt-1">
                        لوحة مستقلة لولي الأمر
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. EDUCATIONAL STAGES */}
      {hs.showStages && (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0D9488]">
              مسارات تعليمية متدرجة
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A192F] dark:text-white mt-1">
              المراحل التعليمية في الأكاديمية
            </h2>
          </div>
          <Link
            href="/stages"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0D9488] hover:underline"
          >
            <span>عرض جميع المراحل والصفوف</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stages.map((stage, index) => {
            const count = gradeCountMap.get(stage.id) || 0;
            const accents = [
              "from-[#0A192F] to-[#163663]",
              "from-[#0D9488] to-[#0F766E]",
              "from-[#B8911E] to-[#8C6A0B]",
            ];
            return (
              <Link
                key={stage.id}
                href={`/stages/${stage.slug}`}
                className="group surface-card rounded-3xl p-7 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${
                      accents[index % accents.length]
                    } text-white flex items-center justify-center shadow-md mb-5`}
                  >
                    <GraduationCap className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-extrabold text-[#0A192F] dark:text-white group-hover:text-[#0D9488] transition">
                    {stage.name}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                    {stage.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm font-bold">
                  <span className="text-[#B8911E] dark:text-[#F3D778]">
                    {count} صفوف دراسية
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#0D9488]">
                    استعراض الصفوف
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
      )}

      {/* 3. WHY CHOOSE OUR ACADEMY */}
      {hs.showWhyUs && (
      <section className="bg-slate-100/70 dark:bg-[#091426] py-16 border-y border-slate-200/70 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold text-[#B8911E] dark:text-[#F3D778]">
              الجودة والتميز التعليمي
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A192F] dark:text-white mt-2">
              لماذا تختار أكاديمية الأستاذ محمد الفقي؟
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {whyChooseFeatures.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div
                  key={idx}
                  className="surface-card rounded-2xl p-6 hover:border-[#D4AF37]/60 transition"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#0A192F]/5 dark:bg-white/10 text-[#0D9488] dark:text-[#5EEAD4] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-extrabold text-base text-[#0A192F] dark:text-white mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* 4. MOST VIEWED COURSES */}
      {hs.showCourses && (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-extrabold text-[#0D9488]">
              برامج تدريبية متخصصة
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A192F] dark:text-white mt-1">
              الدورات الأكثر مشاهدة
            </h2>
          </div>
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0D9488] hover:underline"
          >
            <span>تصفح جميع الدورات</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {topCourses.map((course) => (
            <Link
              key={course.id}
              href={`/courses/${course.id}`}
              className="group surface-card rounded-3xl overflow-hidden hover:shadow-xl transition flex flex-col"
            >
              <div className="h-40 luxury-gradient p-5 flex flex-col justify-between relative">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full bg-white/15 text-white text-xs font-bold">
                    {course.level}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${
                      course.is_free
                        ? "bg-[#14B8A6] text-white"
                        : "bg-[#D4AF37] text-[#0A192F]"
                    }`}
                  >
                    {course.is_free ? "مجانية" : `${course.price} ر.س`}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[#F3D778] text-xs font-semibold">
                  <PlayCircle className="w-4 h-4" />
                  <span>{course.duration_hours} ساعات تدريبية</span>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-bold text-[#0D9488] mb-1">
                    {course.category}
                  </div>
                  <h3 className="font-extrabold text-base text-[#0A192F] dark:text-white group-hover:text-[#0D9488] transition">
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-3 leading-relaxed">
                    {course.description}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>{course.instructor_name}</span>
                  <span className="text-[#0D9488]">عرض التفاصيل ←</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
      )}

      {/* 5. MEET MR. MOHAMMED EL-FEKY */}
      {hs.showTeacher && (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-3xl luxury-gradient text-white p-8 sm:p-12 border border-[#D4AF37]/30 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-4 flex flex-col items-center text-center">
              <div className="w-52 h-52 rounded-3xl border-2 border-[#D4AF37] bg-[#0B1D39] overflow-hidden flex items-center justify-center shadow-2xl">
                {settings.teacherPhoto ? (
                  <img
                    src={settings.teacherPhoto}
                    alt={settings.teacherName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="p-6 flex flex-col items-center gap-3 text-slate-300">
                    <UserCheck className="w-16 h-16 text-[#D4AF37]" />
                    <span className="text-xs">
                      صورة {settings.teacherName} (قابلة للرفع من لوحة الإدارة)
                    </span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2.5 mt-5">
                <a
                  href={settings.socialLinks.youtube}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-[#D4AF37] hover:text-[#0A192F] transition"
                  aria-label="YouTube"
                >
                  <YoutubeIcon className="w-4 h-4" />
                </a>
                <a
                  href={settings.socialLinks.tiktok}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-[#14B8A6] transition"
                  aria-label="TikTok"
                >
                  <TiktokIcon className="w-4 h-4" />
                </a>
                <a
                  href={settings.socialLinks.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-[#D4AF37] hover:text-[#0A192F] transition"
                  aria-label="Instagram"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
                <a
                  href={settings.socialLinks.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500 hover:text-white transition"
                  aria-label="WhatsApp"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-5">
              <div>
                <span className="text-xs font-bold text-[#5EEAD4]">
                  المؤسس والمشرف العام على الأكاديمية
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-[#F3D778] mt-1">
                  تعرف على {settings.teacherName}
                </h2>
              </div>

              <p className="text-slate-200 leading-relaxed text-base">
                {settings.teacherBio}
              </p>

              {/* Specializations */}
              <div>
                <h3 className="text-sm font-bold text-[#F3D778] mb-2">
                  التخصصات التعليمية:
                </h3>
                <div className="flex flex-wrap gap-2">
                  {settings.teacherSpecializations.map((spec, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-xl bg-white/10 border border-white/15 text-xs font-semibold text-white"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              {/* Qualifications — strictly only what the Academy Owner enters! */}
              <div>
                <h3 className="text-sm font-bold text-[#F3D778] mb-2">
                  الخبرات والمؤهلات:
                </h3>
                {settings.teacherQualifications.length > 0 ? (
                  <ul className="space-y-1.5 text-sm text-slate-200">
                    {settings.teacherQualifications.map((q, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#14B8A6] shrink-0" />
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-300 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5">
                    لم تُضف مؤهلات أو خبرات إضافية بعد — يمكن للأستاذ محمد الفقي إضافتها وتحديثها مباشرة من{" "}
                    <Link
                      href="/dashboard/admin"
                      className="text-[#F3D778] underline font-bold"
                    >
                      لوحة تحكم الإدارة
                    </Link>
                    .
                  </p>
                )}
              </div>

              {/* Teacher Message */}
              <blockquote className="rounded-2xl bg-white/10 border-r-4 border-[#D4AF37] p-4 text-sm text-slate-100 leading-relaxed">
                <span className="block text-xs font-bold text-[#F3D778] mb-1">
                  رسالة الأستاذ للطلاب:
                </span>
                &ldquo;{settings.teacherMessage}&rdquo;
              </blockquote>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* 6. LIVE ACADEMY STATS */}
      {hs.showStats && (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: "الصفوف الدراسية", val: stats.grades },
            { label: "المواد التعليمية", val: stats.subjects },
            { label: "الدروس المشروحة", val: stats.lessons },
            { label: "الأنشطة التفاعلية", val: stats.activities },
            { label: "الاختبارات المتاحة", val: stats.exams },
            { label: "الدورات التدريبية", val: stats.courses },
          ].map((item, idx) => (
            <div
              key={idx}
              className="surface-card rounded-2xl p-5 text-center"
            >
              <div className="text-3xl font-extrabold text-[#0A192F] dark:text-[#F3D778]">
                {item.val}
              </div>
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300 mt-1">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </section>
      )}

      {/* 7. LATEST ADDITIONS + TESTIMONIALS */}
      {(hs.showLatest || hs.showTestimonials) && (
      <section className="bg-slate-100/70 dark:bg-[#091426] py-16 border-y border-slate-200/70 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Latest Lessons */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-extrabold text-[#0A192F] dark:text-white">
                آخر الإضافات التعليمية
              </h2>
              <Link
                href="/subjects"
                className="text-sm font-bold text-[#0D9488] hover:underline"
              >
                عرض الكل
              </Link>
            </div>
            <div className="space-y-3">
              {latestLessons.map((lesson) => (
                <Link
                  key={lesson.id}
                  href={`/lessons/${lesson.id}`}
                  className="surface-card rounded-2xl p-4 flex items-center justify-between gap-4 hover:border-[#14B8A6] transition"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#0A192F] text-[#F3D778] flex items-center justify-center shrink-0">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-[#0A192F] dark:text-white">
                        {lesson.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {lesson.subject_name} • {lesson.grade_name} •{" "}
                        {lesson.duration_minutes} دقيقة
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#14B8A6]/15 text-[#0D9488] shrink-0">
                    {lesson.is_free ? "مجاني" : "للمشتركين"}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Testimonials */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-extrabold text-[#0A192F] dark:text-white">
                آراء الطلاب وأولياء الأمور
              </h2>
              <span className="text-xs text-slate-500">
                تُدار من لوحة الإدارة
              </span>
            </div>
            <div className="space-y-3">
              {testimonials.map((t) => (
                <div key={t.id} className="surface-card rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <div className="font-bold text-sm text-[#0A192F] dark:text-white">
                        {t.author_name}
                      </div>
                      <div className="text-xs text-[#0D9488] font-semibold">
                        {t.author_role}
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 text-[#D4AF37]">
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    &ldquo;{t.content}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      )}

      {/* 8. FAQ & FINAL CTA */}
      {hs.showFaq && (
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A192F] dark:text-white">
            الأسئلة الشائعة
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
            إجابات سريعة حول آلية التعلم والاشتراك والمتابعة في أكاديمية الأستاذ محمد الفقي
          </p>
        </div>
        <HomeFaqAccordion faqs={settings.faqs} />
      </section>
      )}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="rounded-3xl bg-gradient-to-l from-[#0A192F] via-[#102A4F] to-[#0D9488] text-white p-8 sm:p-12 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-center lg:text-right">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#F3D778]">
              <ShieldCheck className="w-4 h-4" />
              <span>بيئة تعليمية آمنة وموثوقة لجميع المراحل</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              جاهز لتجربة تعليمية استثنائية مع {settings.academyNameAr}؟
            </h2>
            <p className="text-sm text-slate-200">
              أنشئ حسابك الآن مجانًا واستكشف الدروس التفاعلية والاختبارات والباقات المتنوعة.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/register"
              className="px-6 py-3.5 rounded-2xl bg-[#D4AF37] text-[#0A192F] font-extrabold text-sm hover:brightness-105 transition"
            >
              إنشاء حساب مجاني
            </Link>
            <Link
              href="/subscriptions"
              className="px-6 py-3.5 rounded-2xl bg-white/15 border border-white/25 text-white font-bold text-sm hover:bg-white/20 transition"
            >
              استعراض الباقات
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
