import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const subjectId = searchParams.get("subjectId");
  const db = getDb();
  const units = subjectId
    ? db
        .prepare("SELECT * FROM units WHERE subject_id = ? ORDER BY order_index ASC, id ASC")
        .all(Number(subjectId))
    : db.prepare("SELECT * FROM units ORDER BY id DESC").all();
  return NextResponse.json({ units });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin", "teacher"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await req.json()) as {
    subject_id?: number;
    title?: string;
    description?: string;
    semester?: string;
  };
  if (!body.subject_id || !body.title?.trim()) {
    return NextResponse.json({ error: "يرجى إدخال المادة وعنوان الوحدة" }, { status: 400 });
  }
  const db = getDb();
  const res = db
    .prepare(
      "INSERT INTO units (subject_id, title, description, semester) VALUES (?, ?, ?, ?)"
    )
    .run(
      body.subject_id,
      body.title.trim(),
      body.description?.trim() || "",
      body.semester || "الفصل الدراسي الأول"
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
  db.prepare("DELETE FROM units WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
