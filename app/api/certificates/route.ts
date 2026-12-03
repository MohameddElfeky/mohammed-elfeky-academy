import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin", "teacher"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const { user_id, title, course_or_subject } = (await req.json()) as {
    user_id?: number;
    title?: string;
    course_or_subject?: string;
  };
  if (!user_id || !title?.trim() || !course_or_subject?.trim()) {
    return NextResponse.json({ error: "بيانات الشهادة ناقصة" }, { status: 400 });
  }
  const db = getDb();
  const code = `FEKY-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  db.prepare(
    "INSERT INTO certificates (user_id, title, course_or_subject, code) VALUES (?, ?, ?, ?)"
  ).run(user_id, title.trim(), course_or_subject.trim(), code);

  db.prepare(
    "INSERT INTO notifications (user_id, title, body) VALUES (?, ?, ?)"
  ).run(
    user_id,
    "تهانينا! صدرت لك شهادة جديدة",
    `تم إصدار (${title.trim()}) برقم توثيق ${code}. يمكنك عرضها وطباعتها من لوحة الطالب.`
  );

  return NextResponse.json({ code }, { status: 201 });
}
