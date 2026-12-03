import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { hasRole, hashPassword } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin", "teacher"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const db = getDb();
  const users = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.phone, u.role, u.grade_id, u.parent_id, u.points, u.level, u.is_active, u.created_at, g.name as grade_name
       FROM users u
       LEFT JOIN grades g ON g.id = u.grade_id
       ORDER BY u.id DESC`
    )
    .all();
  return NextResponse.json({ users });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin"])) {
    return NextResponse.json({ error: "متاح لمدير الأكاديمية فقط" }, { status: 403 });
  }
  const body = (await req.json()) as {
    name?: string;
    email?: string;
    phone?: string;
    password?: string;
    role?: "admin" | "teacher" | "student" | "parent";
    grade_id?: number | null;
    parent_id?: number | null;
  };
  if (!body.name?.trim() || !body.email?.includes("@") || !body.password) {
    return NextResponse.json({ error: "بيانات المستخدم ناقصة" }, { status: 400 });
  }
  const db = getDb();
  const exists = db
    .prepare("SELECT id FROM users WHERE lower(email) = lower(?)")
    .get(body.email.trim());
  if (exists) {
    return NextResponse.json({ error: "البريد مسجل مسبقًا" }, { status: 409 });
  }
  const res = db
    .prepare(
      "INSERT INTO users (name, email, phone, password_hash, role, grade_id, parent_id) VALUES (?, ?, ?, ?, ?, ?, ?)"
    )
    .run(
      body.name.trim(),
      body.email.trim().toLowerCase(),
      body.phone?.trim() || null,
      hashPassword(body.password),
      body.role || "student",
      body.grade_id || null,
      body.parent_id || null
    );
  return NextResponse.json({ id: Number(res.lastInsertRowid) }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin"])) {
    return NextResponse.json({ error: "متاح لمدير الأكاديمية فقط" }, { status: 403 });
  }
  const { id, role, is_active } = (await req.json()) as {
    id?: number;
    role?: string;
    is_active?: number;
  };
  if (!id) return NextResponse.json({ error: "معرف غير صالح" }, { status: 400 });
  const db = getDb();
  if (role) {
    db.prepare("UPDATE users SET role = ? WHERE id = ?").run(role, id);
  }
  if (typeof is_active === "number") {
    db.prepare("UPDATE users SET is_active = ? WHERE id = ?").run(is_active, id);
  }
  return NextResponse.json({ ok: true });
}
