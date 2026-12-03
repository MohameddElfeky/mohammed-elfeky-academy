import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "يرجى تسجيل الدخول أولًا" }, { status: 401 });
  }
  const body = (await req.json()) as {
    lesson_id?: number;
    completed?: boolean;
    watched_percent?: number;
    activity_score?: number;
    points_earned?: number;
  };
  if (!body.lesson_id) {
    return NextResponse.json({ error: "معرف الدرس مطلوب" }, { status: 400 });
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM lesson_progress WHERE user_id = ? AND lesson_id = ?")
    .get(user.id, body.lesson_id) as
    | { completed: number; activity_score: number }
    | undefined;

  db.prepare(
    `INSERT INTO lesson_progress (user_id, lesson_id, completed, watched_percent, activity_score, updated_at)
     VALUES (?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(user_id, lesson_id) DO UPDATE SET
       completed = MAX(completed, excluded.completed),
       watched_percent = MAX(watched_percent, excluded.watched_percent),
       activity_score = MAX(activity_score, excluded.activity_score),
       updated_at = datetime('now')`
  ).run(
    user.id,
    body.lesson_id,
    body.completed ? 1 : 0,
    body.watched_percent ?? (body.completed ? 100 : 50),
    body.activity_score ?? 0
  );

  // Award points & gamification badges when newly completed or points earned
  const bonus = body.points_earned || (!existing?.completed && body.completed ? 20 : 0);
  if (bonus > 0) {
    const newPoints = user.points + bonus;
    const newLevel = Math.max(1, Math.floor(newPoints / 100) + 1);
    const badges: string[] = JSON.parse(user.badges_json || "[]");
    if (newPoints >= 100 && !badges.includes("الطالب المتميز")) {
      badges.push("الطالب المتميز");
    }
    if (newPoints >= 200 && !badges.includes("متقن المهارات")) {
      badges.push("متقن المهارات");
    }
    if (newPoints >= 300 && !badges.includes("نجم الأسبوع")) {
      badges.push("نجم الأسبوع");
    }
    db.prepare(
      "UPDATE users SET points = ?, level = ?, badges_json = ? WHERE id = ?"
    ).run(newPoints, newLevel, JSON.stringify(badges), user.id);

    db.prepare(
      "INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)"
    ).run(user.id, "lesson_progress", `تقدم في الدرس رقم ${body.lesson_id} (+${bonus} نقطة)`);
  }

  return NextResponse.json({ ok: true });
}
