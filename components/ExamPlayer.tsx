"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Send,
  Sparkles,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { useAcademyTheme } from "./ThemeProvider";
import { playEncouragingSound, playPositiveSound } from "@/lib/audio";
import type { ExamRecord, QuestionBankRecord } from "@/lib/types";

interface SubmitResponse {
  score: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  skillBreakdown: Record<string, { correct: number; total: number }>;
  detailedResults: {
    questionId: number;
    question: string;
    userAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    explanation: string;
    skillTag: string;
  }[];
  savedToAccount: boolean;
}

export function ExamPlayer({
  exam,
  questions,
}: {
  exam: ExamRecord;
  questions: QuestionBankRecord[];
}) {
  const { soundMuted, soundVolume } = useAcademyTheme();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(
    (exam.duration_minutes || 15) * 60
  );
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResponse | null>(null);
  const [startedAt] = useState(() => new Date().toISOString());

  const orderedQuestions = useMemo(() => {
    if (!exam.shuffle_questions) return questions;
    return [...questions].sort((a, b) => ((a.id * 37) % 13) - ((b.id * 37) % 13));
  }, [questions, exam.shuffle_questions]);

  useEffect(() => {
    if (result) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [result]);

  async function handleSubmit() {
    if (submitting || result) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/exams/${exam.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, started_at: startedAt }),
      });
      const data = (await res.json()) as SubmitResponse;
      setResult(data);
      if (data.passed) {
        playPositiveSound(soundVolume, soundMuted);
      } else {
        playEncouragingSound(soundVolume, soundMuted);
      }
    } finally {
      setSubmitting(false);
    }
  }

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  if (result) {
    return (
      <div className="space-y-8 animate-pop-celebrate">
        <div
          className={`rounded-3xl p-8 text-white shadow-xl ${
            result.passed
              ? "bg-gradient-to-l from-[#0A192F] via-[#0F3254] to-[#0D9488]"
              : "luxury-gradient"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#F3D778]">
                <Sparkles className="w-4 h-4" />
                <span>نتيجة التصحيح الإلكتروني الفوري</span>
              </div>
              <h2 className="text-3xl font-extrabold">
                {result.passed
                  ? "مبارك لك التفوق والنجاح! 🎉"
                  : "محاولة جيدة، يمكنك المراجعة والتحسن! 💪"}
              </h2>
              <p className="text-sm text-slate-200">
                الدرجة: {result.score} من {result.maxScore} (درجة الاجتياز:{" "}
                {exam.pass_score}%)
              </p>
              {!result.savedToAccount && (
                <p className="text-xs text-[#F3D778]">
                  ملاحظة: سجل الدخول لحفظ نتائجك في لوحة الطالب وإصدار الشهادات.
                </p>
              )}
            </div>
            <div className="w-32 h-32 rounded-full border-4 border-[#D4AF37] bg-white/10 flex flex-col items-center justify-center shrink-0">
              <span className="text-3xl font-extrabold text-[#F3D778]">
                {result.percentage}%
              </span>
              <span className="text-xs text-slate-200">النسبة المئوية</span>
            </div>
          </div>
        </div>

        {/* Skill Breakdown */}
        <div className="surface-card rounded-3xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 font-extrabold text-xl">
            <TrendingUp className="w-5 h-5 text-[#14B8A6]" />
            <h3>تحليل نقاط القوة والضعف وإتقان المهارات</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Object.entries(result.skillBreakdown).map(([skill, stat]) => {
              const pct = Math.round((stat.correct / stat.total) * 100);
              return (
                <div
                  key={skill}
                  className="p-4 rounded-2xl surface-muted border border-slate-200 dark:border-slate-700 space-y-2"
                >
                  <div className="flex items-center justify-between text-sm font-bold">
                    <span>{skill}</span>
                    <span
                      className={
                        pct >= 70 ? "text-emerald-600" : "text-amber-600"
                      }
                    >
                      {pct}% ({stat.correct}/{stat.total})
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pct >= 70 ? "bg-emerald-500" : "bg-amber-500"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Detailed Answers */}
        <div className="surface-card rounded-3xl p-6 sm:p-8 space-y-4">
          <h3 className="font-extrabold text-xl">مراجعة الإجابات والتفسير</h3>
          <div className="space-y-4">
            {result.detailedResults.map((item, idx) => (
              <div
                key={item.questionId}
                className={`p-5 rounded-2xl border-2 ${
                  item.isCorrect
                    ? "border-emerald-300 bg-emerald-50/60 dark:bg-emerald-950/20"
                    : "border-rose-300 bg-rose-50/60 dark:bg-rose-950/20"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="font-bold text-base">
                    {idx + 1}. {item.question}
                  </div>
                  {item.isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                </div>
                <div className="mt-2 text-xs space-y-1">
                  <div>
                    إجابتك:{" "}
                    <span className="font-bold">
                      {item.userAnswer || "لم يتم اختيار إجابة"}
                    </span>
                  </div>
                  {!item.isCorrect && (
                    <div className="text-emerald-700 dark:text-emerald-300 font-bold">
                      الإجابة الصحيحة: {item.correctAnswer}
                    </div>
                  )}
                  {item.explanation && (
                    <p className="text-slate-600 dark:text-slate-300 pt-1">
                      التوضيح: {item.explanation}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-4">
            <Link
              href="/exams"
              className="px-5 py-2.5 rounded-xl bg-[#0A192F] text-[#F3D778] font-bold text-sm"
            >
              العودة إلى قائمة الاختبارات
            </Link>
            <Link
              href="/dashboard/student"
              className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-sm"
            >
              عرض سجل الدرجات في لوحة الطالب
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Timer Bar */}
      <div className="surface-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 sticky top-20 z-30 shadow-sm">
        <div className="text-sm font-bold">
          عدد الأسئلة: {orderedQuestions.length}{" "}
          {exam.shuffle_questions ? "• (ترتيب عشوائي مفعل)" : ""}
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-[#0A192F] text-[#F3D778] font-extrabold text-sm">
          <Clock className="w-4 h-4" />
          <span dir="ltr">
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </span>
        </div>
      </div>

      {orderedQuestions.length === 0 ? (
        <div className="surface-card rounded-3xl p-8 text-center text-sm text-slate-500">
          لم تُضف أسئلة لهذا الاختبار بعد — يمكن إضافتها من بنك الأسئلة في لوحة الإدارة.
        </div>
      ) : (
        <div className="space-y-5">
          {orderedQuestions.map((q, idx) => {
            const opts: string[] = JSON.parse(q.options_json || "[]");
            return (
              <div key={q.id} className="surface-card rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0D9488]">
                  <span>
                    السؤال {idx + 1} • المهارة: {q.skill_tag}
                  </span>
                  <span>{q.points} درجات</span>
                </div>
                <h3 className="font-extrabold text-base sm:text-lg text-[#0A192F] dark:text-white">
                  {q.question}
                </h3>
                {q.type === "fill_blank" && opts.length === 0 ? (
                  <input
                    type="text"
                    value={answers[String(q.id)] || ""}
                    onChange={(e) =>
                      setAnswers((prev) => ({
                        ...prev,
                        [String(q.id)]: e.target.value,
                      }))
                    }
                    placeholder="اكتب إجابتك هنا..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
                  />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {opts.map((opt, i) => {
                      const active = answers[String(q.id)] === opt;
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              [String(q.id)]: opt,
                            }))
                          }
                          className={`p-3.5 rounded-2xl border-2 text-right text-sm font-bold transition ${
                            active
                              ? "border-[#14B8A6] bg-[#14B8A6]/10"
                              : "border-slate-200 dark:border-slate-700 hover:border-[#D4AF37]"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex justify-end">
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-l from-[#D4AF37] to-[#B8911E] text-[#0A192F] font-extrabold text-base shadow-lg hover:brightness-105 transition"
            >
              <Send className="w-4 h-4" />
              <span>
                {submitting ? "جاري التصحيح..." : "إنهاء الاختبار وعرض النتيجة"}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
