import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getAcademySettings, getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";
import { syncLessonsFromWordPress } from "@/lib/wp-sync";

export async function GET() {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin", "teacher"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const settings = getAcademySettings();
  const db = getDb();
  const synced = db
    .prepare(
      `SELECT w.wp_post_id, w.lesson_id, w.synced_at, l.title
       FROM wp_sync_map w
       JOIN lessons l ON l.id = w.lesson_id
       ORDER BY w.id DESC LIMIT 30`
    )
    .all();
  return NextResponse.json({
    wordpressConfig: settings.wordpressConfig,
    synced,
  });
}

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin"])) {
    return NextResponse.json({ error: "متاح لمدير الأكاديمية فقط" }, { status: 403 });
  }
  const body = (await req.json()) as {
    enabled?: boolean;
    siteUrl?: string;
    endpoint?: string;
    defaultUnitId?: number | null;
    webhookSecret?: string;
  };
  const current = getAcademySettings();
  const nextSettings = {
    ...current,
    wordpressConfig: {
      enabled: body.enabled ?? current.wordpressConfig?.enabled ?? false,
      siteUrl: (body.siteUrl ?? current.wordpressConfig?.siteUrl ?? "").replace(/\/+$/, ""),
      endpoint: body.endpoint ?? current.wordpressConfig?.endpoint ?? "/wp-json/wp/v2/posts",
      defaultUnitId: body.defaultUnitId ?? current.wordpressConfig?.defaultUnitId ?? 1,
      webhookSecret: body.webhookSecret ?? current.wordpressConfig?.webhookSecret ?? "elfeky-wp-sync-2026",
      lastSyncAt: current.wordpressConfig?.lastSyncAt ?? null,
      lastSyncCount: current.wordpressConfig?.lastSyncCount ?? 0,
    },
  };
  const db = getDb();
  db.prepare(
    `INSERT INTO site_settings (key, value_json, updated_at)
     VALUES ('profile', ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = datetime('now')`
  ).run(JSON.stringify(nextSettings));
  return NextResponse.json({ wordpressConfig: nextSettings.wordpressConfig });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin", "teacher"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await req.json().catch(() => ({}))) as {
    siteUrl?: string;
    endpoint?: string;
    unitId?: number;
  };
  const settings = getAcademySettings();
  const siteUrl = (
    body.siteUrl ||
    settings.wordpressConfig?.siteUrl ||
    ""
  ).replace(/\/+$/, "");
  const endpoint =
    body.endpoint ||
    settings.wordpressConfig?.endpoint ||
    "/wp-json/wp/v2/posts";

  if (!siteUrl) {
    return NextResponse.json(
      { error: "يرجى إدخال رابط موقع ووردبريس أولًا (مثل https://elfekyacademy.wordpress.com)" },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const { imported, updated, total } = await syncLessonsFromWordPress(
      db,
      siteUrl,
      endpoint,
      body.unitId || settings.wordpressConfig?.defaultUnitId
    );

    const updatedSettings = {
      ...settings,
      wordpressConfig: {
        ...settings.wordpressConfig!,
        enabled: true,
        siteUrl,
        endpoint,
        defaultUnitId: body.unitId || settings.wordpressConfig?.defaultUnitId || 1,
        lastSyncAt: new Date().toISOString(),
        lastSyncCount: imported + updated,
      },
    };
    db.prepare(
      "UPDATE site_settings SET value_json = ?, updated_at = datetime('now') WHERE key = 'profile'"
    ).run(JSON.stringify(updatedSettings));

    return NextResponse.json({
      ok: true,
      imported,
      updated,
      total,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg.startsWith("WP_HTTP_")) {
      return NextResponse.json(
        {
          error: `تعذر الاتصال بواجهة ووردبريس (رمز ${msg.replace("WP_HTTP_", "")}). تأكد من الرابط وتفعيل REST API.`,
        },
        { status: 502 }
      );
    }
    console.error("WP sync error:", err);
    return NextResponse.json(
      { error: "حدث خطأ أثناء الاتصال بموقع ووردبريس" },
      { status: 500 }
    );
  }
}
