import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const q = searchParams.get("q")?.trim();
  const db = getDb();

  let sql = `
    SELECT l.*, st.name as stage_name, g.name as grade_name, s.name as subject_name
    FROM library_items l
    LEFT JOIN stages st ON st.id = l.stage_id
    LEFT JOIN grades g ON g.id = l.grade_id
    LEFT JOIN subjects s ON s.id = l.subject_id
    WHERE 1=1
  `;
  const params: (string | number)[] = [];
  if (category && category !== "all") {
    sql += " AND l.category = ?";
    params.push(category);
  }
  if (q) {
    sql += " AND (l.title LIKE ? OR l.topic LIKE ? OR l.description LIKE ?)";
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  sql += " ORDER BY l.id DESC";

  const items = db.prepare(sql).all(...params);
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin", "teacher"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await req.json()) as {
    title?: string;
    description?: string;
    category?: string;
    stage_id?: number | null;
    grade_id?: number | null;
    subject_id?: number | null;
    semester?: string;
    topic?: string;
    file_url?: string;
    file_type?: string;
  };
  if (!body.title?.trim() || !body.file_url?.trim()) {
    return NextResponse.json(
      { error: "العنوان ورابط/ملف المورد مطلوبان" },
      { status: 400 }
    );
  }
  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO library_items (title, description, category, stage_id, grade_id, subject_id, semester, topic, file_url, file_type)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      body.title.trim(),
      body.description?.trim() || "",
      body.category || "pdf",
      body.stage_id || null,
      body.grade_id || null,
      body.subject_id || null,
      body.semester || "الفصل الدراسي الأول",
      body.topic?.trim() || "عام",
      body.file_url.trim(),
      body.file_type || "PDF"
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
  db.prepare("DELETE FROM library_items WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
