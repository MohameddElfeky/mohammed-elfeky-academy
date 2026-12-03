import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lessonId = searchParams.get("lessonId");
  const db = getDb();
  const activities = lessonId
    ? db
        .prepare("SELECT * FROM activities WHERE lesson_id = ? ORDER BY order_index ASC, id ASC")
        .all(Number(lessonId))
    : db.prepare("SELECT * FROM activities ORDER BY id DESC LIMIT 100").all();
  return NextResponse.json({ activities });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin", "teacher"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await req.json()) as {
    lesson_id?: number;
    type?: string;
    question?: string;
    options?: unknown;
    correct_answer?: unknown;
    hint?: string;
    explanation?: string;
    points?: number;
  };
  if (!body.lesson_id || !body.type || !body.question?.trim()) {
    return NextResponse.json({ error: "يرجى استكمال بيانات النشاط" }, { status: 400 });
  }
  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO activities (lesson_id, type, question, options_json, correct_answer_json, hint, explanation, points)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      body.lesson_id,
      body.type,
      body.question.trim(),
      JSON.stringify(body.options ?? []),
      JSON.stringify(body.correct_answer ?? ""),
      body.hint?.trim() || "اقرأ السؤال بتأنٍ وحاول مجددًا.",
      body.explanation?.trim() || "",
      body.points || 10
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
  db.prepare("DELETE FROM activities WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
