import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import type { ExamRecord, QuestionBankRecord } from "@/lib/types";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const examId = Number(id);
  const user = await getCurrentUser();
  const body = (await req.json()) as {
    answers: Record<string, string>;
    started_at?: string;
  };

  const db = getDb();
  const exam = db
    .prepare("SELECT * FROM exams WHERE id = ?")
    .get(examId) as ExamRecord | undefined;
  if (!exam) {
    return NextResponse.json({ error: "الاختبار غير موجود" }, { status: 404 });
  }

  const questions = db
    .prepare(
      `SELECT qb.* FROM exam_questions eq
       JOIN question_bank qb ON qb.id = eq.question_id
       WHERE eq.exam_id = ?
       ORDER BY eq.order_index ASC`
    )
    .all(examId) as unknown as QuestionBankRecord[];

  let score = 0;
  let maxScore = 0;
  const skillBreakdown: Record<string, { correct: number; total: number }> = {};
  const detailedResults: {
    questionId: number;
    question: string;
    userAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    explanation: string;
    skillTag: string;
  }[] = [];

  for (const q of questions) {
    maxScore += q.points;
    const correctVal = String(JSON.parse(q.correct_answer_json || '""')).trim();
    const userVal = String(body.answers?.[String(q.id)] ?? "").trim();
    const isCorrect =
      userVal.toLowerCase() === correctVal.toLowerCase() && userVal !== "";

    if (isCorrect) score += q.points;

    if (!skillBreakdown[q.skill_tag]) {
      skillBreakdown[q.skill_tag] = { correct: 0, total: 0 };
    }
    skillBreakdown[q.skill_tag].total += 1;
    if (isCorrect) skillBreakdown[q.skill_tag].correct += 1;

    detailedResults.push({
      questionId: q.id,
      question: q.question,
      userAnswer: userVal,
      correctAnswer: correctVal,
      isCorrect,
      explanation: q.explanation,
      skillTag: q.skill_tag,
    });
  }

  const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;

  // Save attempt if user is logged in
  if (user) {
    db.prepare(
      `INSERT INTO exam_attempts (exam_id, user_id, answers_json, score, max_score, percentage, skill_breakdown_json, started_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      examId,
      user.id,
      JSON.stringify(body.answers || {}),
      score,
      maxScore,
      percentage,
      JSON.stringify(skillBreakdown),
      body.started_at || new Date().toISOString()
    );

    // Award points and gamification badges
    const bonusPoints = Math.max(5, Math.round(percentage / 4));
    const newPoints = user.points + bonusPoints;
    const newLevel = Math.max(1, Math.floor(newPoints / 100) + 1);
    const badges: string[] = JSON.parse(user.badges_json || "[]");
    if (percentage >= 85 && !badges.includes("بطل الاختبارات")) {
      badges.push("بطل الاختبارات");
    }
    db.prepare(
      "UPDATE users SET points = ?, level = ?, badges_json = ? WHERE id = ?"
    ).run(newPoints, newLevel, JSON.stringify(badges), user.id);

    // Issue certificate automatically on passing comprehensive/final/semester exam >= 80%
    if (
      percentage >= 80 &&
      ["comprehensive", "semester", "final_review"].includes(exam.exam_type)
    ) {
      const code = `FEKY-${new Date().getFullYear()}-${user.id}${examId}`;
      db.prepare(
        "INSERT OR IGNORE INTO certificates (user_id, title, course_or_subject, code) VALUES (?, ?, ?, ?)"
      ).run(user.id, `شهادة تفوق في ${exam.title}`, exam.title, code);
    }

    db.prepare(
      "INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)"
    ).run(user.id, "exam_submit", `أداء اختبار (${exam.title}) بنسبة ${percentage}%`);
  }

  return NextResponse.json({
    score,
    maxScore,
    percentage,
    passed: percentage >= exam.pass_score,
    skillBreakdown,
    detailedResults,
    savedToAccount: Boolean(user),
  });
}
