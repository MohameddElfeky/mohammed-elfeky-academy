import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";

export async function GET() {
  const db = getDb();
  const testimonials = db
    .prepare("SELECT * FROM testimonials ORDER BY id DESC")
    .all();
  return NextResponse.json({ testimonials });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const { author_name, author_role, content, rating } = (await req.json()) as {
    author_name?: string;
    author_role?: string;
    content?: string;
    rating?: number;
  };
  if (!author_name?.trim() || !content?.trim()) {
    return NextResponse.json({ error: "البيانات ناقصة" }, { status: 400 });
  }
  const db = getDb();
  const res = db
    .prepare(
      "INSERT INTO testimonials (author_name, author_role, content, rating, is_approved) VALUES (?, ?, ?, ?, 1)"
    )
    .run(
      author_name.trim(),
      author_role?.trim() || "طالب في الأكاديمية",
      content.trim(),
      rating || 5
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
  db.prepare("DELETE FROM testimonials WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
