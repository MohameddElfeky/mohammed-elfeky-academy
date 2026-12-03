import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getAcademySettings } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const settings = getAcademySettings();
    const expectedSecret =
      process.env.WP_SYNC_SECRET ||
      settings.wordpressConfig?.webhookSecret ||
      "elfeky-wp-sync-2026";

    const url = new URL(req.url);
    const providedSecret =
      req.headers.get("x-academy-secret") || url.searchParams.get("secret");

    if (providedSecret !== expectedSecret) {
      return NextResponse.json({ error: "مفتاح المزامنة غير صحيح" }, { status: 401 });
    }

    const body = (await req.json()) as {
      wp_post_id?: number;
      title?: string;
      summary?: string;
      video_url?: string;
      unit_id?: number;
      objectives?: string[];
    };

    if (!body.wp_post_id || !body.title?.trim()) {
      return NextResponse.json({ error: "بيانات الدرس ناقصة" }, { status: 400 });
    }

    const db = getDb();
    const existing = db
      .prepare("SELECT lesson_id FROM wp_sync_map WHERE wp_post_id = ?")
      .get(body.wp_post_id) as { lesson_id: number } | undefined;

    if (existing) {
      db.prepare(
        "UPDATE lessons SET title = ?, summary = ?, video_url = ? WHERE id = ?"
      ).run(
        body.title.trim(),
        body.summary?.trim() || "",
        body.video_url?.trim() || "",
        existing.lesson_id
      );
      return NextResponse.json({
        ok: true,
        action: "updated",
        lessonId: existing.lesson_id,
      });
    }

    const fallbackUnit = db
      .prepare("SELECT id FROM units ORDER BY id ASC LIMIT 1")
      .get() as { id: number } | undefined;
    const targetUnit =
      body.unit_id ||
      settings.wordpressConfig?.defaultUnitId ||
      fallbackUnit?.id ||
      1;

    const res = db
      .prepare(
        `INSERT INTO lessons (unit_id, title, objectives_json, video_url, summary, is_free, duration_minutes)
         VALUES (?, ?, ?, ?, ?, 1, 15)`
      )
      .run(
        targetUnit,
        body.title.trim(),
        JSON.stringify(body.objectives || ["درس منشور من ووردبريس"]),
        body.video_url?.trim() || "",
        body.summary?.trim() || ""
      );

    const lessonId = Number(res.lastInsertRowid);
    db.prepare(
      "INSERT INTO wp_sync_map (wp_post_id, lesson_id) VALUES (?, ?)"
    ).run(body.wp_post_id, lessonId);

    return NextResponse.json({ ok: true, action: "created", lessonId }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "تعذر معالجة Webhook ووردبريس" }, { status: 500 });
  }
}
