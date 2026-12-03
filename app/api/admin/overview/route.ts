import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin", "teacher"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const db = getDb();
  const counts = {
    students: (
      db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'student'").get() as { c: number }
    ).c,
    teachers: (
      db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'teacher'").get() as { c: number }
    ).c,
    parents: (
      db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'parent'").get() as { c: number }
    ).c,
    lessons: (db.prepare("SELECT COUNT(*) as c FROM lessons").get() as { c: number }).c,
    exams: (db.prepare("SELECT COUNT(*) as c FROM exams").get() as { c: number }).c,
    courses: (db.prepare("SELECT COUNT(*) as c FROM courses").get() as { c: number }).c,
    library: (db.prepare("SELECT COUNT(*) as c FROM library_items").get() as { c: number }).c,
    invoices: (db.prepare("SELECT COUNT(*) as c FROM invoices").get() as { c: number }).c,
    avgScore: Math.round(
      (
        db.prepare("SELECT COALESCE(AVG(percentage), 0) as a FROM exam_attempts").get() as {
          a: number;
        }
      ).a
    ),
    completedLessons: (
      db
        .prepare("SELECT COUNT(*) as c FROM lesson_progress WHERE completed = 1")
        .get() as { c: number }
    ).c,
  };

  const recentAttempts = db
    .prepare(
      `SELECT ea.*, u.name as student_name, e.title as exam_title
       FROM exam_attempts ea
       JOIN users u ON u.id = ea.user_id
       JOIN exams e ON e.id = ea.exam_id
       ORDER BY ea.id DESC LIMIT 20`
    )
    .all();

  const contactMessages = db
    .prepare("SELECT * FROM contact_messages ORDER BY id DESC LIMIT 20")
    .all();

  const invoices = db
    .prepare(
      `SELECT i.*, u.name as user_name, p.name as plan_name
       FROM invoices i
       JOIN users u ON u.id = i.user_id
       LEFT JOIN subscription_plans p ON p.id = i.plan_id
       ORDER BY i.id DESC LIMIT 20`
    )
    .all();

  return NextResponse.json({ counts, recentAttempts, contactMessages, invoices });
}
