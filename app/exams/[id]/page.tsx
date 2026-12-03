import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import { ExamPlayer } from "@/components/ExamPlayer";
import type { ExamRecord, QuestionBankRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ExamTakePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const examId = Number(id);
  const db = getDb();

  const rawExam = db
    .prepare("SELECT * FROM exams WHERE id = ?")
    .get(examId) as ExamRecord | undefined;

  if (!rawExam) notFound();
  const exam = { ...rawExam };

  const rawQuestions = db
    .prepare(
      `SELECT qb.* FROM exam_questions eq
       JOIN question_bank qb ON qb.id = eq.question_id
       WHERE eq.exam_id = ?
       ORDER BY eq.order_index ASC`
    )
    .all(examId) as unknown as QuestionBankRecord[];
  const questions = rawQuestions.map((q) => ({ ...q }));

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
        <Link href="/exams" className="hover:text-[#0D9488]">
          الاختبارات
        </Link>
        <span>/</span>
        <span className="text-[#0A192F] dark:text-[#F3D778]">{exam.title}</span>
      </div>

      <div className="luxury-gradient text-white rounded-3xl p-7">
        <h1 className="text-2xl sm:text-3xl font-extrabold">{exam.title}</h1>
        <p className="text-sm text-slate-200 mt-2">{exam.description}</p>
      </div>

      <ExamPlayer exam={exam} questions={questions} />
    </div>
  );
}
