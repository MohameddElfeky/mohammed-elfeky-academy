import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";

export async function GET() {
  const db = getDb();
  const exams = db
    .prepare(
      `SELECT e.*, s.name as subject_name, g.name as grade_name,
        (SELECT COUNT(*) FROM exam_questions eq WHERE eq.exam_id = e.id) as questions_count
       FROM exams e
       LEFT JOIN subjects s ON s.id = e.subject_id
       LEFT JOIN grades g ON g.id = e.grade_id
       ORDER BY e.id DESC`
    )
    .all();
  return NextResponse.json({ exams });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin", "teacher"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await req.json()) as {
    title?: string;
    description?: string;
    subject_id?: number | null;
    grade_id?: number | null;
    lesson_id?: number | null;
    exam_type?: string;
    duration_minutes?: number;
    shuffle_questions?: boolean;
    pass_score?: number;
    question_ids?: number[];
  };
  if (!body.title?.trim()) {
    return NextResponse.json({ error: "عنوان الاختبار مطلوب" }, { status: 400 });
  }
  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO exams (subject_id, grade_id, lesson_id, title, description, exam_type, duration_minutes, shuffle_questions, pass_score)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      body.subject_id || null,
      body.grade_id || null,
      body.lesson_id || null,
      body.title.trim(),
      body.description?.trim() || "",
      body.exam_type || "short",
      body.duration_minutes || 20,
      body.shuffle_questions ? 1 : 0,
      body.pass_score || 60
    );
  const examId = Number(res.lastInsertRowid);
  if (Array.isArray(body.question_ids)) {
    const ins = db.prepare(
      "INSERT INTO exam_questions (exam_id, question_id, order_index) VALUES (?, ?, ?)"
    );
    body.question_ids.forEach((qid, idx) => ins.run(examId, qid, idx + 1));
  }
  return NextResponse.json({ id: examId }, { status: 201 });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin", "teacher"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  const db = getDb();
  db.prepare("DELETE FROM exams WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
