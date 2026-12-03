export type UserRole = "admin" | "teacher" | "student" | "parent";

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  grade_id: number | null;
  parent_id: number | null;
  avatar: string | null;
  points: number;
  level: number;
  badges_json: string;
  bio: string | null;
  is_active: number;
  created_at: string;
}

export interface StageRecord {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
  curriculum_country: string;
  order_index: number;
  is_active: number;
}

export interface GradeRecord {
  id: number;
  stage_id: number;
  name: string;
  slug: string;
  order_index: number;
  is_active: number;
}

export interface SubjectRecord {
  id: number;
  grade_id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  semester: string;
  curriculum_system: string;
  order_index: number;
  is_active: number;
}

export interface UnitRecord {
  id: number;
  subject_id: number;
  title: string;
  description: string;
  semester: string;
  order_index: number;
}

export interface LessonAttachment {
  name: string;
  url: string;
  type: "pdf" | "ppt" | "worksheet" | "summary" | "other";
}

export interface LessonExample {
  title: string;
  body: string;
  note?: string;
}

export interface LessonRecord {
  id: number;
  unit_id: number;
  title: string;
  objectives_json: string;
  video_url: string;
  summary: string;
  examples_json: string;
  attachments_json: string;
  is_free: number;
  duration_minutes: number;
  order_index: number;
  created_at: string;
}

export type ActivityType =
  | "mcq"
  | "true_false"
  | "fill_blank"
  | "drag_drop"
  | "order_words"
  | "match_columns"
  | "highlight_correct"
  | "analytical";

export interface ActivityRecord {
  id: number;
  lesson_id: number;
  type: ActivityType;
  question: string;
  options_json: string;
  correct_answer_json: string;
  hint: string;
  explanation: string;
  points: number;
  order_index: number;
}

export type ExamType =
  | "placement"
  | "short"
  | "comprehensive"
  | "unit"
  | "semester"
  | "final_review";

export interface ExamRecord {
  id: number;
  subject_id: number | null;
  grade_id: number | null;
  lesson_id: number | null;
  title: string;
  description: string;
  exam_type: ExamType;
  duration_minutes: number;
  shuffle_questions: number;
  pass_score: number;
  is_published: number;
  created_at: string;
}

export interface QuestionBankRecord {
  id: number;
  subject_id: number | null;
  grade_id: number | null;
  skill_tag: string;
  difficulty: "easy" | "medium" | "hard";
  type: "mcq" | "true_false" | "fill_blank" | "analytical";
  question: string;
  options_json: string;
  correct_answer_json: string;
  hint: string;
  explanation: string;
  points: number;
}

export interface CourseRecord {
  id: number;
  title: string;
  slug: string;
  description: string;
  cover_image: string;
  instructor_name: string;
  level: string;
  duration_hours: number;
  price: number;
  is_free: number;
  category: string;
  lessons_json: string;
  views_count: number;
  is_published: number;
  created_at: string;
}

export interface LibraryItemRecord {
  id: number;
  title: string;
  description: string;
  category:
    | "book"
    | "summary"
    | "worksheet"
    | "exam"
    | "pdf"
    | "ppt"
    | "final_review"
    | "activity";
  stage_id: number | null;
  grade_id: number | null;
  subject_id: number | null;
  semester: string;
  topic: string;
  file_url: string;
  file_type: string;
  downloads_count: number;
  created_at: string;
}

export type ThemePresetId =
  | "royal-navy"
  | "modern-turquoise"
  | "classic-scholar"
  | "emerald-tech";

export interface AcademyProfileSettings {
  academyNameAr: string;
  academyNameEn: string;
  slogan: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  themePreset?: ThemePresetId;
  customColors?: {
    primary: string;
    accent: string;
    secondary: string;
  };
  heroLayout?: "split" | "centered";
  fontStyle?: "cairo" | "tajawal" | "amiri";
  homeSections?: {
    showStages: boolean;
    showWhyUs: boolean;
    showCourses: boolean;
    showTeacher: boolean;
    showStats: boolean;
    showLatest: boolean;
    showTestimonials: boolean;
    showFaq: boolean;
  };
  wordpressConfig?: {
    enabled: boolean;
    siteUrl: string;
    endpoint: string;
    defaultUnitId: number | null;
    webhookSecret: string;
    lastSyncAt: string | null;
    lastSyncCount: number;
  };
  teacherName: string;
  teacherPhoto: string;
  teacherBio: string;
  teacherSpecializations: string[];
  teacherQualifications: string[];
  teacherMessage: string;
  socialLinks: {
    whatsapp: string;
    youtube: string;
    tiktok: string;
    instagram: string;
    email: string;
    phone: string;
  };
  paymentConfig: {
    enabled: boolean;
    provider: string;
    publicKeyConfigured: boolean;
    currency: string;
  };
  faqs: { question: string; answer: string }[];
}
