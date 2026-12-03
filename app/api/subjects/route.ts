import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const gradeId = searchParams.get("gradeId");
  const db = getDb();
  const subjects = gradeId
    ? db
        .prepare(
          "SELECT s.*, g.name as grade_name FROM subjects s JOIN grades g ON g.id = s.grade_id WHERE s.grade_id = ? AND s.is_active = 1 ORDER BY s.order_index ASC"
        )
        .all(Number(gradeId))
    : db
        .prepare(
          "SELECT s.*, g.name as grade_name FROM subjects s JOIN grades g ON g.id = s.grade_id WHERE s.is_active = 1 ORDER BY g.id ASC, s.order_index ASC"
        )
        .all();
  return NextResponse.json({ subjects });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin", "teacher"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await req.json()) as {
    grade_id?: number;
    name?: string;
    description?: string;
    semester?: string;
    curriculum_system?: string;
    color?: string;
  };
  if (!body.grade_id || !body.name?.trim()) {
    return NextResponse.json({ error: "يرجى تحديد الصف واسم المادة" }, { status: 400 });
  }
  const db = getDb();
  const slug = `subj-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const res = db
    .prepare(
      "INSERT INTO subjects (grade_id, name, slug, description, color, semester, curriculum_system) VALUES (?, ?, ?, ?, ?, ?, ?)"
    )
    .run(
      body.grade_id,
      body.name.trim(),
      slug,
      body.description?.trim() || "",
      body.color || "#14B8A6",
      body.semester || "الفصل الدراسي الأول",
      body.curriculum_system || "المنهج العام"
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
  if (!id) return NextResponse.json({ error: "معرف غير صالح" }, { status: 400 });
  const db = getDb();
  db.prepare("DELETE FROM subjects WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
