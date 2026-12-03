import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./auth";
import { syncLessonsFromWordPress } from "./wp-sync";
import type { AcademyProfileSettings } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");
const DB_PATH = path.join(DATA_DIR, "academy.db");

declare global {
  var __academyDb: DatabaseSync | undefined;
  var __academyDbSeeded: boolean | undefined;
}

export function getDb(): DatabaseSync {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

  if (!globalThis.__academyDb) {
    const db = new DatabaseSync(DB_PATH);
    db.exec("PRAGMA journal_mode = WAL;");
    db.exec("PRAGMA foreign_keys = ON;");
    initSchema(db);
    globalThis.__academyDb = db;
  }

  if (!globalThis.__academyDbSeeded) {
    seedInitialData(globalThis.__academyDb);
    // Ensure all courses are free per academy policy
    globalThis.__academyDb
      .prepare("UPDATE courses SET price = 0, is_free = 1")
      .run();
    // Ensure default WordPress site is persisted in existing DB if still empty
    try {
      const row = globalThis.__academyDb
        .prepare("SELECT value_json FROM site_settings WHERE key = 'profile'")
        .get() as { value_json: string } | undefined;
      if (row) {
        const parsed = JSON.parse(row.value_json);
        if (!parsed.wordpressConfig?.siteUrl) {
          parsed.wordpressConfig = {
            ...DEFAULT_PROFILE_SETTINGS.wordpressConfig,
            ...(parsed.wordpressConfig || {}),
            enabled: true,
            siteUrl: "https://elfekyacademy.wordpress.com",
          };
          globalThis.__academyDb
            .prepare("UPDATE site_settings SET value_json = ? WHERE key = 'profile'")
            .run(JSON.stringify(parsed));
        }
      }
    } catch {}
    // Auto-sync lessons in background from configured WordPress site on startup
    try {
      const cfgRow = globalThis.__academyDb
        .prepare("SELECT value_json FROM site_settings WHERE key = 'profile'")
        .get() as { value_json: string } | undefined;
      const cfg = cfgRow ? JSON.parse(cfgRow.value_json) : null;
      if (cfg?.wordpressConfig?.enabled && cfg?.wordpressConfig?.siteUrl) {
        syncLessonsFromWordPress(
          globalThis.__academyDb,
          cfg.wordpressConfig.siteUrl,
          cfg.wordpressConfig.endpoint || "/wp-json/wp/v2/posts",
          cfg.wordpressConfig.defaultUnitId || 1
        ).catch(() => {});
      }
    } catch {}

    globalThis.__academyDbSeeded = true;
  }

  return globalThis.__academyDb;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin','teacher','student','parent')) DEFAULT 'student',
      grade_id INTEGER,
      parent_id INTEGER,
      avatar TEXT,
      points INTEGER NOT NULL DEFAULT 0,
      level INTEGER NOT NULL DEFAULT 1,
      badges_json TEXT NOT NULL DEFAULT '[]',
      bio TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS stages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      icon TEXT NOT NULL DEFAULT 'BookOpen',
      curriculum_country TEXT NOT NULL DEFAULT 'عام / قابل للتخصيص',
      order_index INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS grades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      stage_id INTEGER NOT NULL REFERENCES stages(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      order_index INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      grade_id INTEGER NOT NULL REFERENCES grades(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      slug TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      icon TEXT NOT NULL DEFAULT 'BookMarked',
      color TEXT NOT NULL DEFAULT '#14B8A6',
      semester TEXT NOT NULL DEFAULT 'الفصل الدراسي الأول',
      curriculum_system TEXT NOT NULL DEFAULT 'المنهج العام',
      order_index INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS units (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      semester TEXT NOT NULL DEFAULT 'الفصل الدراسي الأول',
      order_index INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS lessons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      unit_id INTEGER NOT NULL REFERENCES units(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      objectives_json TEXT NOT NULL DEFAULT '[]',
      video_url TEXT NOT NULL DEFAULT '',
      summary TEXT NOT NULL DEFAULT '',
      examples_json TEXT NOT NULL DEFAULT '[]',
      attachments_json TEXT NOT NULL DEFAULT '[]',
      is_free INTEGER NOT NULL DEFAULT 1,
      duration_minutes INTEGER NOT NULL DEFAULT 15,
      order_index INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lesson_id INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
      type TEXT NOT NULL CHECK(type IN ('mcq','true_false','fill_blank','drag_drop','order_words','match_columns','highlight_correct','analytical')),
      question TEXT NOT NULL,
      options_json TEXT NOT NULL DEFAULT '{}',
      correct_answer_json TEXT NOT NULL DEFAULT '""',
      hint TEXT NOT NULL DEFAULT '',
      explanation TEXT NOT NULL DEFAULT '',
      points INTEGER NOT NULL DEFAULT 10,
      order_index INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS question_bank (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
      grade_id INTEGER REFERENCES grades(id) ON DELETE SET NULL,
      skill_tag TEXT NOT NULL DEFAULT 'الفهم والاستيعاب',
      difficulty TEXT NOT NULL DEFAULT 'medium',
      type TEXT NOT NULL CHECK(type IN ('mcq','true_false','fill_blank','analytical')) DEFAULT 'mcq',
      question TEXT NOT NULL,
      options_json TEXT NOT NULL DEFAULT '[]',
      correct_answer_json TEXT NOT NULL DEFAULT '""',
      hint TEXT NOT NULL DEFAULT '',
      explanation TEXT NOT NULL DEFAULT '',
      points INTEGER NOT NULL DEFAULT 5
    );

    CREATE TABLE IF NOT EXISTS exams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
      grade_id INTEGER REFERENCES grades(id) ON DELETE SET NULL,
      lesson_id INTEGER REFERENCES lessons(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      exam_type TEXT NOT NULL CHECK(exam_type IN ('placement','short','comprehensive','unit','semester','final_review')) DEFAULT 'short',
      duration_minutes INTEGER NOT NULL DEFAULT 20,
      shuffle_questions INTEGER NOT NULL DEFAULT 0,
      pass_score INTEGER NOT NULL DEFAULT 60,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS exam_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exam_id INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
      question_id INTEGER NOT NULL REFERENCES question_bank(id) ON DELETE CASCADE,
      order_index INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS exam_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exam_id INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      answers_json TEXT NOT NULL DEFAULT '{}',
      score REAL NOT NULL DEFAULT 0,
      max_score REAL NOT NULL DEFAULT 0,
      percentage REAL NOT NULL DEFAULT 0,
      skill_breakdown_json TEXT NOT NULL DEFAULT '{}',
      started_at TEXT NOT NULL DEFAULT (datetime('now')),
      submitted_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS lesson_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_id INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
      completed INTEGER NOT NULL DEFAULT 0,
      watched_percent INTEGER NOT NULL DEFAULT 0,
      activity_score INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, lesson_id)
    );

    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      item_type TEXT NOT NULL CHECK(item_type IN ('lesson','course','library')),
      item_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, item_type, item_id)
    );

    CREATE TABLE IF NOT EXISTS certificates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      course_or_subject TEXT NOT NULL,
      issue_date TEXT NOT NULL DEFAULT (date('now')),
      code TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      cover_image TEXT NOT NULL DEFAULT '',
      instructor_name TEXT NOT NULL DEFAULT 'الأستاذ محمد الفقي',
      level TEXT NOT NULL DEFAULT 'جميع المستويات',
      duration_hours INTEGER NOT NULL DEFAULT 10,
      price REAL NOT NULL DEFAULT 0,
      is_free INTEGER NOT NULL DEFAULT 1,
      category TEXT NOT NULL DEFAULT 'اللغة العربية',
      lessons_json TEXT NOT NULL DEFAULT '[]',
      views_count INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS course_enrollments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      progress_percent INTEGER NOT NULL DEFAULT 0,
      enrolled_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, course_id)
    );

    CREATE TABLE IF NOT EXISTS library_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL CHECK(category IN ('book','summary','worksheet','exam','pdf','ppt','final_review','activity')),
      stage_id INTEGER REFERENCES stages(id) ON DELETE SET NULL,
      grade_id INTEGER REFERENCES grades(id) ON DELETE SET NULL,
      subject_id INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
      semester TEXT NOT NULL DEFAULT 'الفصل الدراسي الأول',
      topic TEXT NOT NULL DEFAULT 'عام',
      file_url TEXT NOT NULL DEFAULT '',
      file_type TEXT NOT NULL DEFAULT 'PDF',
      downloads_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS subscription_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      period TEXT NOT NULL CHECK(period IN ('free','monthly','quarterly','annual')),
      price REAL NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'SAR',
      features_json TEXT NOT NULL DEFAULT '[]',
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS discount_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      discount_percent INTEGER NOT NULL DEFAULT 10,
      max_uses INTEGER NOT NULL DEFAULT 100,
      used_count INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      plan_id INTEGER REFERENCES subscription_plans(id) ON DELETE SET NULL,
      amount REAL NOT NULL DEFAULT 0,
      discount_code TEXT,
      status TEXT NOT NULL DEFAULT 'pending_gateway',
      payment_method TEXT NOT NULL DEFAULT 'جاهز للربط ببوابة الدفع',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author_name TEXT NOT NULL,
      author_role TEXT NOT NULL,
      content TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5,
      is_approved INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      action TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS wp_sync_map (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      wp_post_id INTEGER NOT NULL UNIQUE,
      lesson_id INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
      wp_modified TEXT,
      synced_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

export const DEFAULT_PROFILE_SETTINGS: AcademyProfileSettings = {
  academyNameAr: "أكاديمية الأستاذ محمد الفقي",
  academyNameEn: "Mohammed El-Feky Academy",
  slogan: "نرتقي بالعلم، ونصنع التميز.",
  heroTitle: "رحلتك نحو التفوق تبدأ من هنا!",
  heroSubtitle:
    "مرحبًا بك في أكاديمية الأستاذ محمد الفقي، منصتك التعليمية المتكاملة التي تجمع بين الشرح المتميز والتعلم التفاعلي والتدريب المستمر، لنساعدك على اكتساب المعرفة وتحقيق التفوق في جميع المراحل التعليمية.",
  heroImage: "",
  themePreset: "royal-navy",
  customColors: {
    primary: "#0A192F",
    accent: "#D4AF37",
    secondary: "#14B8A6",
  },
  heroLayout: "split",
  fontStyle: "cairo",
  homeSections: {
    showStages: true,
    showWhyUs: true,
    showCourses: true,
    showTeacher: true,
    showStats: true,
    showLatest: true,
    showTestimonials: true,
    showFaq: true,
  },
  wordpressConfig: {
    enabled: true,
    siteUrl: "https://elfekyacademy.wordpress.com",
    endpoint: "/wp-json/wp/v2/posts",
    defaultUnitId: 1,
    webhookSecret: "elfeky-wp-sync-2026",
    lastSyncAt: null,
    lastSyncCount: 0,
  },
  teacherName: "الأستاذ محمد الفقي",
  teacherPhoto: "",
  teacherBio:
    "مؤسس أكاديمية الأستاذ محمد الفقي التعليمية، نسعى من خلال هذه المنصة إلى تقديم تعليم رقمي متطور يجمع بين أصالة المحتوى العربي وأساليب التعلم التفاعلي الحديثة.",
  teacherSpecializations: [
    "اللغة العربية",
    "النحو والصرف",
    "البلاغة والتعبير",
    "القراءة والفهم القرائي",
    "القرآن الكريم ومهارات الإملاء",
  ],
  teacherQualifications: [],
  teacherMessage:
    "أبنائي وبناتي الطلاب، العلم رحلة ممتعة متى وجدتم من يضيء لكم طريقها بالشرح الواضح والتدريب الذكي والمتابعة الصادقة. معًا نرتقي بالعلم، ونصنع التميز.",
  socialLinks: {
    whatsapp: "https://wa.me/201000000000",
    youtube: "https://youtube.com",
    tiktok: "https://tiktok.com",
    instagram: "https://instagram.com",
    email: "info@elfeky-academy.com",
    phone: "+20 100 000 0000",
  },
  paymentConfig: {
    enabled: false,
    provider: "بوابة الدفع الإلكتروني (قيد التجهيز - Stripe / Paymob / Moyasar)",
    publicKeyConfigured: false,
    currency: "SAR",
  },
  faqs: [
    {
      question: "كيف أبدأ الدراسة في أكاديمية الأستاذ محمد الفقي؟",
      answer:
        "يمكنك إنشاء حساب طالب مجاني في دقائق، ثم اختيار مرحلتك الدراسية والصف الدراسي للوصول المباشر إلى المواد والدروس التفاعلية والاختبارات.",
    },
    {
      question: "هل تتوفر أنشطة تفاعلية وتصحيح فوري للطلاب؟",
      answer:
        "نعم، يحتوي كل درس على أنشطة تفاعلية متنوعة (اختيار من متعدد، صح وخطأ، سحب وإفلات، ترتيب الكلمات، وصل العمودين، وأسئلة استنتاج) مع تعزيز صوتي وتشجيعي فوري.",
    },
    {
      question: "كيف يتابع ولي الأمر مستوى ابنه في الأكاديمية؟",
      answer:
        "توفر الأكاديمية لوحة مستقلة لولي الأمر تعرض الدرجات، الدروس المكتملة، نسبة الإنجاز، تحليل المهارات، وتنبيهات التقدم.",
    },
    {
      question: "هل يمكن إضافة مناهج ومواد ودروس جديدة من لوحة التحكم؟",
      answer:
        "بالتأكيد، تم تصميم لوحة تحكم الأستاذ محمد الفقي لتكون شاملة وسهلة الاستخدام دون أي خبرة برمجية، مع دعم كامل لرفع ملفات الفيديو وPDF وPowerPoint.",
    },
  ],
};

function seedInitialData(db: DatabaseSync) {
  const userCount = (
    db.prepare("SELECT COUNT(*) as cnt FROM users").get() as { cnt: number }
  ).cnt;
  if (userCount > 0) return;

  // 1. Site Settings
  db.prepare(
    "INSERT OR IGNORE INTO site_settings (key, value_json) VALUES (?, ?)"
  ).run("profile", JSON.stringify(DEFAULT_PROFILE_SETTINGS));

  // 2. Stages & Grades (Primary 1-6, Middle 1-3, High 1-3)
  const insertStage = db.prepare(
    "INSERT INTO stages (name, slug, description, icon, curriculum_country, order_index) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const insertGrade = db.prepare(
    "INSERT INTO grades (stage_id, name, slug, order_index) VALUES (?, ?, ?, ?)"
  );

  const s1 = Number(
    insertStage.run(
      "المرحلة الابتدائية",
      "primary",
      "بناء الأساس اللغوي والعلمي المتين بأسلوب ممتع وتفاعلي يناسب طلاب الصفوف الأولية والعليا.",
      "Sparkles",
      "قابل للتخصيص حسب الدولة والنظام التعليمي",
      1
    ).lastInsertRowid
  );
  const s2 = Number(
    insertStage.run(
      "المرحلة المتوسطة",
      "middle",
      "ترسيخ قواعد النحو والصرف والفهم القرائي وبناء مهارات التحليل والاستنتاج.",
      "Compass",
      "قابل للتخصيص حسب الدولة والنظام التعليمي",
      2
    ).lastInsertRowid
  );
  const s3 = Number(
    insertStage.run(
      "المرحلة الثانوية",
      "secondary",
      "تأهيل شامل للاختبارات النهائية وإتقان البلاغة والنحو والتعبير بأعلى مستوى احترافي.",
      "Award",
      "قابل للتخصيص حسب الدولة والنظام التعليمي",
      3
    ).lastInsertRowid
  );

  const primaryNames = [
    "الصف الأول الابتدائي",
    "الصف الثاني الابتدائي",
    "الصف الثالث الابتدائي",
    "الصف الرابع الابتدائي",
    "الصف الخامس الابتدائي",
    "الصف السادس الابتدائي",
  ];
  const primaryIds: number[] = [];
  primaryNames.forEach((name, idx) => {
    const id = Number(
      insertGrade.run(s1, name, `primary-${idx + 1}`, idx + 1).lastInsertRowid
    );
    primaryIds.push(id);
  });

  const middleNames = [
    "الصف الأول المتوسط",
    "الصف الثاني المتوسط",
    "الصف الثالث المتوسط",
  ];
  const middleIds: number[] = [];
  middleNames.forEach((name, idx) => {
    const id = Number(
      insertGrade.run(s2, name, `middle-${idx + 1}`, idx + 1).lastInsertRowid
    );
    middleIds.push(id);
  });

  const highNames = [
    "الصف الأول الثانوي",
    "الصف الثاني الثانوي",
    "الصف الثالث الثانوي",
  ];
  const highIds: number[] = [];
  highNames.forEach((name, idx) => {
    const id = Number(
      insertGrade.run(s3, name, `secondary-${idx + 1}`, idx + 1).lastInsertRowid
    );
    highIds.push(id);
  });

  // 3. Users (Admin + Demo Teacher + Demo Parent + Demo Student linked to Parent)
  const insertUser = db.prepare(
    "INSERT INTO users (name, email, phone, password_hash, role, grade_id, parent_id, points, level, badges_json, bio) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );

  // Admin: الأستاذ محمد الفقي
  insertUser.run(
    "الأستاذ محمد الفقي",
    "admin@elfeky-academy.com",
    "01000000000",
    hashPassword("Admin@2026"),
    "admin",
    null,
    null,
    0,
    10,
    JSON.stringify(["مدير الأكاديمية"]),
    "مؤسس ومدير أكاديمية الأستاذ محمد الفقي"
  );

  // Demo Teacher
  insertUser.run(
    "معلم تجريبي (مشرف مادة)",
    "teacher@elfeky-academy.com",
    "01011111111",
    hashPassword("Teacher@2026"),
    "teacher",
    null,
    null,
    0,
    5,
    JSON.stringify(["معلم معتمد"]),
    "حساب معلم تجريبي لاختبار الصلاحيات"
  );

  // Demo Parent
  const parentId = Number(
    insertUser.run(
      "ولي أمر تجريبي",
      "parent@elfeky-academy.com",
      "01022222222",
      hashPassword("Parent@2026"),
      "parent",
      null,
      null,
      0,
      1,
      JSON.stringify([]),
      "حساب ولي أمر تجريبي لمتابعة الأبناء"
    ).lastInsertRowid
  );

  // Demo Student (Grade 6 Primary or Grade 1 Middle -> middleIds[0])
  const studentId = Number(
    insertUser.run(
      "أحمد (طالب تجريبي)",
      "student@elfeky-academy.com",
      "01033333333",
      hashPassword("Student@2026"),
      "student",
      middleIds[0],
      parentId,
      240,
      3,
      JSON.stringify(["الطالب المتميز", "نجم الأسبوع", "متقن المهارات"]),
      "حساب طالب تجريبي لاستعراض التجربة التعليمية"
    ).lastInsertRowid
  );

  // 4. Subjects (8 core subjects across representative grades + all 8 core subjects on middle-1 and primary-6 and secondary-3)
  const coreSubjects = [
    {
      name: "اللغة العربية",
      slug: "arabic",
      description:
        "منهج متكامل يجمع بين القراءة والتعبير والقواعد اللغوية بأسلوب تفاعلي شيّق.",
      icon: "BookOpen",
      color: "#0F2342",
    },
    {
      name: "القرآن الكريم",
      slug: "quran",
      description:
        "تلاوة وتدبر وحفظ مع شرح معاني المفردات وأحكام التجويد الميسرة.",
      icon: "Sparkles",
      color: "#D4AF37",
    },
    {
      name: "النحو والصرف",
      slug: "nahw",
      description:
        "تبسيط القواعد النحوية والصرفية عبر الخرائط الذهنية والتطبيقات الإعرابية التفاعلية.",
      icon: "Layers",
      color: "#14B8A6",
    },
    {
      name: "القراءة والفهم القرائي",
      slug: "reading",
      description:
        "تنمية مهارات القراءة السريعة والفهم العميق واستنتاج الأفكار الرئيسة والضمنية.",
      icon: "BookOpenCheck",
      color: "#0D9488",
    },
    {
      name: "الإملاء",
      slug: "imla",
      description:
        "إتقان قواعد الرسم الإملائي والهمزات وعلامات الترقيم بتدريبات تطبيقية فورية.",
      icon: "PenTool",
      color: "#1E3A8A",
    },
    {
      name: "التعبير والكتابة",
      slug: "writing",
      description:
        "مهارات الكتابة الإبداعية والوظيفية وبناء الفقرات والمقالات بأسلوب أدبي رفيع.",
      icon: "Feather",
      color: "#B45309",
    },
    {
      name: "البلاغة",
      slug: "balagha",
      description:
        "تذوق الجماليات البيانية والبديعية والمعاني البلاغية بأمثلة واضحة وتطبيقات ممتعة.",
      icon: "Award",
      color: "#7C3AED",
    },
    {
      name: "مهارات اللغة العربية",
      slug: "arabic-skills",
      description:
        "تطوير الاستماع والتحدث والقراءة والكتابة والتفكير اللغوي الشامل.",
      icon: "Compass",
      color: "#0F766E",
    },
  ];

  const insertSubject = db.prepare(
    "INSERT INTO subjects (grade_id, name, slug, description, icon, color, semester, curriculum_system, order_index) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );

  // Seed all 8 subjects for primary-4, primary-6, middle-1, secondary-1, secondary-3, and primary-1 core
  const targetGradesForAll = [
    primaryIds[3],
    primaryIds[5],
    middleIds[0],
    middleIds[2],
    highIds[0],
    highIds[2],
  ];

  let featuredArabicSubjectId = 0;
  let featuredNahwSubjectId = 0;

  for (const gId of targetGradesForAll) {
    coreSubjects.forEach((subj, i) => {
      const id = Number(
        insertSubject.run(
          gId,
          subj.name,
          `${subj.slug}-${gId}`,
          subj.description,
          subj.icon,
          subj.color,
          "الفصل الدراسي الأول",
          "المنهج العام",
          i + 1
        ).lastInsertRowid
      );
      if (gId === middleIds[0] && subj.slug === "arabic") {
        featuredArabicSubjectId = id;
      }
      if (gId === middleIds[0] && subj.slug === "nahw") {
        featuredNahwSubjectId = id;
      }
    });
  }

  // Also add starter core subjects to remaining grades so no grade is ever empty
  const remainingGrades = [
    primaryIds[0],
    primaryIds[1],
    primaryIds[2],
    primaryIds[4],
    middleIds[1],
    highIds[1],
  ];
  for (const gId of remainingGrades) {
    coreSubjects.slice(0, 4).forEach((subj, i) => {
      insertSubject.run(
        gId,
        subj.name,
        `${subj.slug}-${gId}`,
        subj.description,
        subj.icon,
        subj.color,
        "الفصل الدراسي الأول",
        "المنهج العام",
        i + 1
      );
    });
  }

  // 5. Units & Rich Interactive Lessons
  const insertUnit = db.prepare(
    "INSERT INTO units (subject_id, title, description, semester, order_index) VALUES (?, ?, ?, ?, ?)"
  );
  const insertLesson = db.prepare(
    "INSERT INTO lessons (unit_id, title, objectives_json, video_url, summary, examples_json, attachments_json, is_free, duration_minutes, order_index) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );
  const insertActivity = db.prepare(
    "INSERT INTO activities (lesson_id, type, question, options_json, correct_answer_json, hint, explanation, points, order_index) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );

  const unit1Id = Number(
    insertUnit.run(
      featuredNahwSubjectId,
      "الوحدة الأولى: الجملة الاسمية وأركانها",
      "التعرف على المبتدأ والخبر وأنواعهما وأثر النواسخ في الجملة الاسمية.",
      "الفصل الدراسي الأول",
      1
    ).lastInsertRowid
  );
  const unit2Id = Number(
    insertUnit.run(
      featuredNahwSubjectId,
      "الوحدة الثانية: الجملة الفعلية والإعراب",
      "إتقان الفعل والفاعل والمفعول به وعلامات الإعراب الأصلية والفرعية.",
      "الفصل الدراسي الأول",
      2
    ).lastInsertRowid
  );
  const unitArabic1Id = Number(
    insertUnit.run(
      featuredArabicSubjectId,
      "الوحدة الأولى: مهارات الفهم القرائي والتذوق الأدبي",
      "قراءة النصوص الأدبية وتحليل الفكرة الرئيسة والأساليب اللغوية.",
      "الفصل الدراسي الأول",
      1
    ).lastInsertRowid
  );

  const lesson1Id = Number(
    insertLesson.run(
      unit1Id,
      "الدرس الأول: المبتدأ والخبر وعلامات رفعهما",
      JSON.stringify([
        "أن يميز الطالب بين المبتدأ والخبر في الجملة الاسمية.",
        "أن يحدد علامة الرفع الصحيحة للمفرد والمثنى والجمع.",
        "أن يركّب الطالب جملًا اسمية صحيحة نحوياً.",
      ]),
      "https://www.youtube.com/embed/dQw4w9WgXcQ",
      "الجملة الاسمية هي التي تبدأ باسم، وتتكون من ركنين أساسيين هما: المبتدأ (الاسم المتحدث عنه) والخبر (الجزء الذي يتمم الفائدة). وكلاهما مرفوع دائمًا: بالضمة للمفرد وجمع التكسير وجمع المؤنث السالم، وبالألف للمثنى، وبالواو لجمع المذكر السالم والأسماء الخمسة.",
      JSON.stringify([
        {
          title: "مثال (1) المفرد",
          body: "العلمُ نورٌ",
          note: "العلمُ: مبتدأ مرفوع وعلامة رفعه الضمة. نورٌ: خبر مرفوع وعلامة رفعه الضمة.",
        },
        {
          title: "مثال (2) المثنى",
          body: "الطالبان مجتهدان",
          note: "الطالبان: مبتدأ مرفوع وعلامة رفعه الألف لأنه مثنى.",
        },
        {
          title: "مثال (3) جمع المذكر السالم",
          body: "المعلمون مخلصون",
          note: "المعلمون: مبتدأ مرفوع وعلامة رفعه الواو لأنه جمع مذكر سالم.",
        },
      ]),
      JSON.stringify([
        {
          name: "ملخص الجملة الاسمية (نسخة للطباعة)",
          url: "/api/library/sample-summary?topic=nominal-sentence",
          type: "summary",
        },
      ]),
      1,
      18,
      1
    ).lastInsertRowid
  );

  insertLesson.run(
    unit1Id,
    "الدرس الثاني: أنواع الخبر (مفرد، جملة، شبه جملة)",
    JSON.stringify([
      "أن يعدد الطالب أنواع الخبر الثلاثة.",
      "أن يحول الخبر المفرد إلى خبر جملة والعكس.",
    ]),
    "",
    "يأتي الخبر على ثلاثة أنواع: خبر مفرد (ما ليس جملة ولا شبه جملة)، وخبر جملة (اسمية أو فعلية بشرط وجود رابط يعود على المبتدأ)، وخبر شبه جملة (جار ومجرور أو ظرف).",
    JSON.stringify([
      {
        title: "خبر مفرد",
        body: "القراءةُ مفيدةٌ",
        note: "مفيدةٌ: كلمة واحدة دلت على الخبر.",
      },
      {
        title: "خبر جملة فعلية",
        body: "الطالبُ يقرأُ الدرسَ",
        note: "الجملة الفعلية (يقرأ الدرس) في محل رفع خبر.",
      },
    ]),
    JSON.stringify([]),
    1,
    20,
    2
  );

  insertLesson.run(
    unit2Id,
    "الدرس الأول: الفاعل وعلامات رفعه",
    JSON.stringify([
      "أن يستخرج الطالب الفاعل من الجملة الفعلية.",
      "أن يفرق بين الفاعل الظاهر والضمير المستتر.",
    ]),
    "",
    "الفاعل اسم مرفوع يدل على من قام بالفعل أو اتصف به، ويأتي بعد فعل مبني للمعلوم.",
    JSON.stringify([
      {
        title: "مثال تطبيقي",
        body: "أبدعَ الطلابُ في المسابقةِ",
        note: "الطلابُ: فاعل مرفوع وعلامة رفعه الضمة.",
      },
    ]),
    JSON.stringify([]),
    1,
    16,
    1
  );

  insertLesson.run(
    unitArabic1Id,
    "مفاتيح الفهم القرائي واستنتاج الأفكار",
    JSON.stringify([
      "أن يحدد الطالب الفكرة الرئيسة في الفقرة.",
      "أن يستنتج المعنى السياقي للمفردات الجديدة.",
    ]),
    "",
    "الفهم القرائي يبدأ بقراءة النص قراءة استطلاعية، ثم تحديد الكلمات المفتاحية، والربط بين الجمل لاستنتاج الفكرة الرئيسة والأفكار الفرعية.",
    JSON.stringify([
      {
        title: "خطوات القراءة العميقة",
        body: "التصفح السريع ← طرح الأسئلة ← القراءة المتأنية ← التلخيص.",
      },
    ]),
    JSON.stringify([]),
    1,
    15,
    1
  );

  // All 8 Interactive Activity Types for Lesson 1!
  insertActivity.run(
    lesson1Id,
    "mcq",
    "ما علامة رفع المبتدأ في جملة: (المجتهدون متفوقون)؟",
    JSON.stringify(["الضمة الظاهرة", "الألف", "الواو", "ثبوت النون"]),
    JSON.stringify("الواو"),
    "انظر إلى نوع كلمة (المجتهدون): هل هي مفرد أم مثنى أم جمع مذكر سالم؟",
    "أحسنت! كلمة (المجتهدون) جمع مذكر سالم، وجمع المذكر السالم يُرفع بالواو.",
    10,
    1
  );

  insertActivity.run(
    lesson1Id,
    "true_false",
    "الخبر في الجملة الاسمية يكون منصوبًا دائمًا.",
    JSON.stringify(["صح", "خطأ"]),
    JSON.stringify("خطأ"),
    "تذكر قاعدة ركني الجملة الاسمية الأساسية قبل دخول النواسخ.",
    "ممتاز! المبتدأ والخبر مرفوعان دائمًا في الجملة الاسمية المجردة من النواسخ.",
    10,
    2
  );

  insertActivity.run(
    lesson1Id,
    "fill_blank",
    "أكمل الجملة التالية بخبر مناسب مرفوع: (العلمُ ____ في حياة الأمم).",
    JSON.stringify(["سلاحٌ", "سلاحًا", "سلاحٍ"]),
    JSON.stringify("سلاحٌ"),
    "تذكر أن الخبر يأتي مرفوعًا بتنوين الضم إذا كان مفردًا.",
    "رائع! (سلاحٌ) خبر مرفوع وعلامة رفعه الضمة الظاهرة.",
    10,
    3
  );

  insertActivity.run(
    lesson1Id,
    "drag_drop",
    "اسحب وأفلت كل كلمة إلى التصنيف النحوي الصحيح (مبتدأ / خبر) في جملة: (الأكاديميةُ منارةُ العلمِ)",
    JSON.stringify({
      items: ["الأكاديميةُ", "منارةُ"],
      targets: ["المبتدأ", "الخبر"],
    }),
    JSON.stringify({
      الأكاديميةُ: "المبتدأ",
      منارةُ: "الخبر",
    }),
    "المبتدأ هو الاسم الذي نبدأ به الجملة ونخبر عنه.",
    "إبداع! (الأكاديميةُ) مبتدأ بدأنا به الجملة، و(منارةُ) خبر أتمّ المعنى.",
    15,
    4
  );

  insertActivity.run(
    lesson1Id,
    "order_words",
    "رتب الكلمات التالية لتكوين جملة اسمية مفيدة وصحيحة:",
    JSON.stringify(["نحو", "التفوق", "بالمثابرة", "طريقٌ", "الاجتهادُ"]),
    JSON.stringify(["الاجتهادُ", "طريقٌ", "نحو", "التفوق", "بالمثابرة"]),
    "ابدأ بالاسم المرفوع الذي يصلح أن يكون مبتدأ.",
    "أحسنت التركيب! (الاجتهادُ طريقٌ نحو التفوق بالمثابرة) جملة اسمية متكاملة المعنى.",
    15,
    5
  );

  insertActivity.run(
    lesson1Id,
    "match_columns",
    "صِل بين الكلمة في العمود الأول وعلامة رفعها المناسبة في العمود الثاني:",
    JSON.stringify({
      left: ["الطالبُ", "المتفوقان", "المعلمون"],
      right: ["الضمة", "الألف", "الواو"],
    }),
    JSON.stringify({
      الطالبُ: "الضمة",
      المتفوقان: "الألف",
      المعلمون: "الواو",
    }),
    "اربط كل كلمة بعددها: المفرد بالضمة، والمثنى بالألف، وجمع المذكر السالم بالواو.",
    "ممتاز! أتقنت التمييز بين علامات الرفع الأصلية والفرعية.",
    15,
    6
  );

  insertActivity.run(
    lesson1Id,
    "highlight_correct",
    "حدد الكلمة التي تمثل الخبر في الجملة الآتية: (الكتابُ الصادقُ خيرُ جليسٍ).",
    JSON.stringify(["الكتابُ", "الصادقُ", "خيرُ", "جليسٍ"]),
    JSON.stringify("خيرُ"),
    "اسأل نفسك: ما الذي أخبرنا به عن (الكتاب الصادق)؟",
    "دقة رائعة! كلمة (الصادقُ) صفة، أما الخبر الذي أتم الفائدة فهو (خيرُ).",
    10,
    7
  );

  insertActivity.run(
    lesson1Id,
    "analytical",
    "سؤال تفكير واستنتاج: لماذا نرفع كلمة (أخوك) بالواو في جملة (أخوك مهذبٌ)؟",
    JSON.stringify([
      "لأنها جمع مذكر سالم",
      "لأنها من الأسماء الخمسة المرفوعة بالواو",
      "لأنها مثنى",
    ]),
    JSON.stringify("لأنها من الأسماء الخمسة المرفوعة بالواو"),
    "تأمل الأسماء الخمسة: أبو، أخو، حمو، فو، ذو.",
    "تحليل لغوي متميز! (أخوك) من الأسماء الخمسة، فتُرفع بالواو نيابة عن الضمة.",
    15,
    8
  );

  // 6. Question Bank & Exams
  const insertQuestion = db.prepare(
    "INSERT INTO question_bank (subject_id, grade_id, skill_tag, difficulty, type, question, options_json, correct_answer_json, hint, explanation, points) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );

  const q1 = Number(
    insertQuestion.run(
      featuredNahwSubjectId,
      middleIds[0],
      "إعراب المبتدأ والخبر",
      "easy",
      "mcq",
      "في جملة (السماءُ صافيةٌ)، إعراب كلمة (صافيةٌ) هو:",
      JSON.stringify(["مبتدأ مرفوع", "خبر مرفوع", "فاعل مرفوع", "مفعول به"]),
      JSON.stringify("خبر مرفوع"),
      "أسندنا الصفة إلى السماء لإتمام المعنى.",
      "(صافيةٌ) خبر مرفوع وعلامة رفعه الضمة الظاهرة.",
      10
    ).lastInsertRowid
  );
  const q2 = Number(
    insertQuestion.run(
      featuredNahwSubjectId,
      middleIds[0],
      "علامات الرفع الفرعية",
      "medium",
      "mcq",
      "الجملة الصحيحة نحوياً من بين الجمل التالية هي:",
      JSON.stringify([
        "الطالبين مجتهدين",
        "الطالبان مجتهدين",
        "الطالبان مجتهدان",
        "الطالبين مجتهدان",
      ]),
      JSON.stringify("الطالبان مجتهدان"),
      "المثنى يرفع بالألف في المبتدأ والخبر معًا.",
      "الصحيح (الطالبان مجتهدان) لأن كليهما مرفوع بالألف.",
      10
    ).lastInsertRowid
  );
  const q3 = Number(
    insertQuestion.run(
      featuredNahwSubjectId,
      middleIds[0],
      "أنواع الجملة",
      "easy",
      "true_false",
      "تبدأ الجملة الاسمية دائمًا بفعل ماضٍ أو مضارع.",
      JSON.stringify(["صح", "خطأ"]),
      JSON.stringify("خطأ"),
      "انظر إلى اسمها: الجملة الاسمية!",
      "الجملة الاسمية تبدأ باسم، بينما الجملة الفعلية تبدأ بفعل.",
      10
    ).lastInsertRowid
  );
  const q4 = Number(
    insertQuestion.run(
      featuredArabicSubjectId,
      middleIds[0],
      "الفهم القرائي والاستنتاج",
      "medium",
      "analytical",
      "إذا قرأت نصًا يتحدث عن أهمية القراءة في بناء العقول وتطوير المجتمعات، فما أنسب عنوان له؟",
      JSON.stringify([
        "القراءة غذاء العقل وبناء الحضارة",
        "تاريخ صناعة الورق",
        "أسماء المكتبات القديمة",
      ]),
      JSON.stringify("القراءة غذاء العقل وبناء الحضارة"),
      "اختر العنوان الشامل الذي يعبر عن الفكرة الكلية.",
      "العنوان الجيد يجمع الفكرتين الرئيسيتين: بناء العقول وتطوير المجتمعات.",
      10
    ).lastInsertRowid
  );

  const insertExam = db.prepare(
    "INSERT INTO exams (subject_id, grade_id, lesson_id, title, description, exam_type, duration_minutes, shuffle_questions, pass_score) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );
  const exam1Id = Number(
    insertExam.run(
      featuredNahwSubjectId,
      middleIds[0],
      lesson1Id,
      "الاختبار القصير الأول: الجملة الاسمية وعلامات الرفع",
      "اختبار تفاعلي لقياس إتقان مهارات المبتدأ والخبر وعلامات الرفع الأصلية والفرعية.",
      "short",
      15,
      1,
      60
    ).lastInsertRowid
  );
  const exam2Id = Number(
    insertExam.run(
      featuredArabicSubjectId,
      middleIds[0],
      null,
      "اختبار تحديد المستوى في اللغة العربية",
      "اختبار تشخيصي لقياس المهارات الأساسية في النحو والفهم القرائي.",
      "placement",
      20,
      0,
      60
    ).lastInsertRowid
  );

  const insertExamQ = db.prepare(
    "INSERT INTO exam_questions (exam_id, question_id, order_index) VALUES (?, ?, ?)"
  );
  insertExamQ.run(exam1Id, q1, 1);
  insertExamQ.run(exam1Id, q2, 2);
  insertExamQ.run(exam1Id, q3, 3);
  insertExamQ.run(exam2Id, q1, 1);
  insertExamQ.run(exam2Id, q2, 2);
  insertExamQ.run(exam2Id, q4, 3);

  // Sample completed attempt for Demo Student so dashboards show real metrics
  db.prepare(
    "INSERT INTO exam_attempts (exam_id, user_id, answers_json, score, max_score, percentage, skill_breakdown_json) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(
    exam1Id,
    studentId,
    JSON.stringify({ [q1]: "خبر مرفوع", [q2]: "الطالبان مجتهدان", [q3]: "خطأ" }),
    30,
    30,
    100,
    JSON.stringify({
      "إعراب المبتدأ والخبر": { correct: 1, total: 1 },
      "علامات الرفع الفرعية": { correct: 1, total: 1 },
      "أنواع الجملة": { correct: 1, total: 1 },
    })
  );

  db.prepare(
    "INSERT INTO lesson_progress (user_id, lesson_id, completed, watched_percent, activity_score) VALUES (?, ?, ?, ?, ?)"
  ).run(studentId, lesson1Id, 1, 100, 90);

  db.prepare(
    "INSERT INTO certificates (user_id, title, course_or_subject, code) VALUES (?, ?, ?, ?)"
  ).run(
    studentId,
    "شهادة إتقان مهارات الجملة الاسمية (نموذج تجريبي)",
    "النحو والصرف - الصف الأول المتوسط",
    "FEKY-2026-1001"
  );

  // 7. Courses
  const insertCourse = db.prepare(
    "INSERT INTO courses (title, slug, description, cover_image, instructor_name, level, duration_hours, price, is_free, category, lessons_json, views_count) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );
  insertCourse.run(
    "دورة التأسيس الشامل في النحو والصرف",
    "nahw-foundation",
    "انطلاقة قوية لفهم قواعد اللغة العربية من الصفر حتى الإتقان الإعرابي بتطبيقات عملية ممتعة.",
    "",
    "الأستاذ محمد الفقي",
    "تأسيسي - جميع المراحل",
    12,
    0,
    1,
    "دورات النحو والصرف",
    JSON.stringify([
      { title: "مقدمة في أقسام الكلمة", duration: "20 دقيقة" },
      { title: "الجملة الاسمية وأركانها", duration: "25 دقيقة" },
      { title: "الجملة الفعلية والفاعل والمفعول", duration: "30 دقيقة" },
      { title: "الإعراب والبناء في الأسماء والأفعال", duration: "25 دقيقة" },
    ]),
    1420
  );
  insertCourse.run(
    "دورة تنمية مهارات القراءة السريعة والفهم القرائي",
    "reading-comprehension",
    "تطوير سرعة القراءة والاستيعاب واستخراج الأفكار الرئيسة والاستنتاج التحليلي للنصوص.",
    "",
    "الأستاذ محمد الفقي",
    "ابتدائي ومتوسط",
    8,
    0,
    1,
    "دورات تنمية مهارات القراءة والكتابة",
    JSON.stringify([
      { title: "استراتيجيات القراءة النشطة", duration: "18 دقيقة" },
      { title: "فهم المعاني من السياق", duration: "22 دقيقة" },
      { title: "التحليل والاستنتاج النقدي", duration: "24 دقيقة" },
    ]),
    980
  );
  insertCourse.run(
    "دورة إتقان البلاغة والتذوق الأدبي للمرحلة الثانوية",
    "balagha-mastery",
    "شرح مبسط لعلم البيان والبديع والمعاني مع تدريبات تطبيقية تحاكي اختبارات المرحلة الثانوية.",
    "",
    "الأستاذ محمد الفقي",
    "المرحلة الثانوية",
    15,
    0,
    1,
    "دورات اللغة العربية",
    JSON.stringify([
      { title: "التشبيه وأنواعه وأثره الجمالي", duration: "30 دقيقة" },
      { title: "الاستعارة المكنية والتصريحية", duration: "35 دقيقة" },
      { title: "المحسنات البديعية اللفظية والمعنوية", duration: "28 دقيقة" },
    ]),
    1150
  );
  insertCourse.run(
    "دورة التأسيس اللغوي والإملائي",
    "imla-skills",
    "تخلص من الأخطاء الإملائية الشائعة وأتقن قواعد الهمزات والألف اللينة وعلامات الترقيم.",
    "",
    "الأستاذ محمد الفقي",
    "جميع المستويات",
    6,
    0,
    1,
    "دورات التأسيس اللغوي",
    JSON.stringify([
      { title: "همزة الوصل وهمزة القطع", duration: "18 دقيقة" },
      { title: "الهمزة المتوسطة والمتطرفة", duration: "24 دقيقة" },
      { title: "الألف اللينة وعلامات الترقيم", duration: "20 دقيقة" },
    ]),
    870
  );

  // 8. Library Items
  const insertLib = db.prepare(
    "INSERT INTO library_items (title, description, category, stage_id, grade_id, subject_id, semester, topic, file_url, file_type, downloads_count) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );
  insertLib.run(
    "ملخص الجملة الاسمية وأنواع الخبر",
    "ملف مراجعة منظم يشمل الخرائط الذهنية وأهم الأمثلة الإعرابية.",
    "summary",
    s2,
    middleIds[0],
    featuredNahwSubjectId,
    "الفصل الدراسي الأول",
    "الجملة الاسمية",
    "/api/library/sample-summary?topic=nominal-sentence",
    "PDF",
    124
  );
  insertLib.run(
    "ورقة عمل تفاعلية: علامات الإعراب الأصلية والفرعية",
    "تدريبات متنوعة لترسيخ مهارة تحديد علامة الإعراب في المفرد والمثنى والجمع.",
    "worksheet",
    s2,
    middleIds[0],
    featuredNahwSubjectId,
    "الفصل الدراسي الأول",
    "الإعراب",
    "/api/library/sample-summary?topic=grammar-marks",
    "PDF",
    95
  );
  insertLib.run(
    "مذكرة قواعد الإملاء الشاملة",
    "دليل مبسط لقواعد الهمزات والتاء المربوطة والمفتوحة وعلامات الترقيم.",
    "book",
    s1,
    primaryIds[5],
    null,
    "الفصل الدراسي الأول",
    "الإملاء",
    "/api/library/sample-summary?topic=imla-guide",
    "PDF",
    210
  );
  insertLib.run(
    "مراجعة ليلة الاختبار في الفهم القرائي والبلاغة",
    "نصوص تطبيقية محلولة وأسئلة استنتاج شاملة للمرحلة الثانوية.",
    "final_review",
    s3,
    highIds[2],
    null,
    "الفصل الدراسي الأول",
    "المراجعة النهائية",
    "/api/library/sample-summary?topic=final-review",
    "PPT",
    168
  );

  // 9. Subscription Plans & Discount Codes
  const insertPlan = db.prepare(
    "INSERT INTO subscription_plans (name, period, price, currency, features_json) VALUES (?, ?, ?, ?, ?)"
  );
  insertPlan.run(
    "الباقة المجانية",
    "free",
    0,
    "SAR",
    JSON.stringify([
      "الوصول إلى الدروس المجانية المفتوحة",
      "اختبارات تحديد المستوى التجريبية",
      "مكتبة الملخصات المجانية",
      "لوحة متابعة الطالب الأساسية",
    ])
  );
  insertPlan.run(
    "الباقة الشهرية",
    "monthly",
    79,
    "SAR",
    JSON.stringify([
      "فتح جميع الدروس والفيديوهات والأنشطة",
      "جميع الاختبارات الإلكترونية وتحليل المهارات",
      "تحميل كافة ملفات PDF وPowerPoint",
      "شهادات الإتمام ولوحة ولي الأمر الكاملة",
    ])
  );
  insertPlan.run(
    "الباقة الفصلية",
    "quarterly",
    199,
    "SAR",
    JSON.stringify([
      "كامل مميزات الباقة الشهرية طوال الفصل الدراسي",
      "بنوك الأسئلة والمراجعات النهائية الشاملة",
      "خصم إضافي على الدورات التخصصية",
      "تقارير أداء دورية لولي الأمر",
    ])
  );
  insertPlan.run(
    "الباقة السنوية الذهبية",
    "annual",
    499,
    "SAR",
    JSON.stringify([
      "وصول غير محدود لجميع المراحل والمواد والدورات طوال العام",
      "جميع المراجعات النهائية وبنوك الأسئلة",
      "أولوية الدعم والمتابعة التعليمية",
      "توفير أكثر من 45% مقارنة بالاشتراك الشهري",
    ])
  );

  db.prepare(
    "INSERT INTO discount_codes (code, discount_percent, max_uses) VALUES (?, ?, ?)"
  ).run("ELFEKY20", 20, 500);

  // 10. Notifications
  db.prepare(
    "INSERT INTO notifications (user_id, title, body) VALUES (?, ?, ?)"
  ).run(
    null,
    "مرحبًا بكم في العام الدراسي الجديد بأكاديمية الأستاذ محمد الفقي",
    "تم افتتاح وحدات اللغة العربية والنحو والفهم القرائي مع الأنشطة التفاعلية والتعزيز الصوتي الفوري."
  );

  // 11. Sample Testimonials (explicitly marked as starter template pending real student reviews from Admin)
  const insertTestimonial = db.prepare(
    "INSERT INTO testimonials (author_name, author_role, content, rating, is_approved) VALUES (?, ?, ?, ?, ?)"
  );
  insertTestimonial.run(
    "نموذج رأي ولي أمر (قابل للتعديل)",
    "ولي أمر طالب بالمرحلة المتوسطة",
    "منصة منظمة جدًا؛ أصبحت أتابع تقدم ابني في الدروس والاختبارات بسهولة، والأنشطة التفاعلية حببته في مادة النحو.",
    5,
    1
  );
  insertTestimonial.run(
    "نموذج رأي طالب (قابل للتعديل)",
    "طالب بالصف الأول الثانوي",
    "الشرح مبسط ومنسق، والتعزيز الفوري في التدريبات يشجعني على حل المزيد من الأسئلة دون ملل.",
    5,
    1
  );
}
