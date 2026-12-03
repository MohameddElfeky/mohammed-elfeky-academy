import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  const db = getDb();
  const notifications = user
    ? db
        .prepare(
          "SELECT * FROM notifications WHERE user_id IS NULL OR user_id = ? ORDER BY id DESC LIMIT 30"
        )
        .all(user.id)
    : db
        .prepare("SELECT * FROM notifications WHERE user_id IS NULL ORDER BY id DESC LIMIT 10")
        .all();
  return NextResponse.json({ notifications });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin", "teacher"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const { user_id, title, body } = (await req.json()) as {
    user_id?: number | null;
    title?: string;
    body?: string;
  };
  if (!title?.trim() || !body?.trim()) {
    return NextResponse.json({ error: "يرجى كتابة العنوان والنص" }, { status: 400 });
  }
  const db = getDb();
  db.prepare(
    "INSERT INTO notifications (user_id, title, body) VALUES (?, ?, ?)"
  ).run(user_id || null, title.trim(), body.trim());
  return NextResponse.json({ ok: true }, { status: 201 });
}
