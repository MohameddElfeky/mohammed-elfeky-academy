import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";

export async function GET() {
  const db = getDb();
  const questions = db
    .prepare(
      `SELECT qb.*, s.name as subject_name, g.name as grade_name
       FROM question_bank qb
       LEFT JOIN subjects s ON s.id = qb.subject_id
       LEFT JOIN grades g ON g.id = qb.grade_id
       ORDER BY qb.id DESC`
    )
    .all();
  return NextResponse.json({ questions });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin", "teacher"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await req.json()) as {
    subject_id?: number | null;
    grade_id?: number | null;
    skill_tag?: string;
    difficulty?: string;
    type?: string;
    question?: string;
    options?: string[];
    correct_answer?: string;
    hint?: string;
    explanation?: string;
    points?: number;
  };
  if (!body.question?.trim()) {
    return NextResponse.json({ error: "نص السؤال مطلوب" }, { status: 400 });
  }
  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO question_bank (subject_id, grade_id, skill_tag, difficulty, type, question, options_json, correct_answer_json, hint, explanation, points)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      body.subject_id || null,
      body.grade_id || null,
      body.skill_tag || "الفهم والاستيعاب",
      body.difficulty || "medium",
      body.type || "mcq",
      body.question.trim(),
      JSON.stringify(body.options || []),
      JSON.stringify(body.correct_answer || ""),
      body.hint || "",
      body.explanation || "",
      body.points || 5
    );
  return NextResponse.json({ id: Number(res.lastInsertRowid) }, { status: 201 });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin", "teacher"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  const db = getDb();
  db.prepare("DELETE FROM question_bank WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
