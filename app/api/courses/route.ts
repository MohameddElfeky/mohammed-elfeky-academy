import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";

export async function GET() {
  const db = getDb();
  const courses = db
    .prepare("SELECT * FROM courses WHERE is_published = 1 ORDER BY id DESC")
    .all();
  return NextResponse.json({ courses });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "يرجى تسجيل الدخول" }, { status: 401 });
  }
  const body = (await req.json()) as {
    action?: "enroll" | "create";
    course_id?: number;
    title?: string;
    description?: string;
    category?: string;
    level?: string;
    duration_hours?: number;
    price?: number;
    is_free?: boolean;
    cover_image?: string;
  };

  const db = getDb();

  if (body.action === "enroll" && body.course_id) {
    db.prepare(
      "INSERT OR IGNORE INTO course_enrollments (user_id, course_id, progress_percent) VALUES (?, ?, ?)"
    ).run(user.id, body.course_id, 10);
    db.prepare(
      "UPDATE courses SET views_count = views_count + 1 WHERE id = ?"
    ).run(body.course_id);
    return NextResponse.json({ enrolled: true });
  }

  if (!hasRole(user, ["admin", "teacher"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }

  if (!body.title?.trim()) {
    return NextResponse.json({ error: "عنوان الدورة مطلوب" }, { status: 400 });
  }

  const slug = `course-${Date.now()}`;
  const res = db
    .prepare(
      `INSERT INTO courses (title, slug, description, cover_image, instructor_name, level, duration_hours, price, is_free, category)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      body.title.trim(),
      slug,
      body.description?.trim() || "",
      body.cover_image?.trim() || "",
      "الأستاذ محمد الفقي",
      body.level || "جميع المستويات",
      body.duration_hours || 8,
      body.is_free === false ? Number(body.price || 0) : 0,
      body.is_free === false ? 0 : 1,
      body.category || "دورات اللغة العربية"
    );

  return NextResponse.json({ id: Number(res.lastInsertRowid) }, { status: 201 });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  const db = getDb();
  db.prepare("DELETE FROM courses WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
