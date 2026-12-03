import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getAcademySettings, getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";

function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function extractVideoUrl(html: string): string {
  const ytMatch = html.match(
    /https?:\/\/(?:www\.)?(?:youtube\.com\/(?:embed\/|watch\?v=)|youtu\.be\/)([\w-]{6,})/i
  );
  if (ytMatch?.[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}`;
  }
  const mp4Match = html.match(/https?:\/\/[^\s"'<>]+\.(?:mp4|webm)/i);
  if (mp4Match?.[0]) return mp4Match[0];
  return "";
}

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
      { error: "يرجى إدخال رابط موقع ووردبريس أولًا (مثل https://mysite.wordpress.com)" },
      { status: 400 }
    );
  }

  // Support both free WordPress.com public API and self-hosted WP REST API
  let apiUrl = "";
  const wpComMatch = siteUrl.match(/^https?:\/\/([^/]+\.wordpress\.com)$/i);
  if (wpComMatch && endpoint === "/wp-json/wp/v2/posts") {
    apiUrl = `https://public-api.wordpress.com/wp/v2/sites/${wpComMatch[1]}/posts?per_page=30`;
  } else {
    const cleanEp = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    apiUrl = `${siteUrl}${cleanEp}?per_page=30`;
  }

  try {
    const wpRes = await fetch(apiUrl, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(12000),
    });
    if (!wpRes.ok) {
      return NextResponse.json(
        {
          error: `تعذر الاتصال بواجهة ووردبريس (رمز ${wpRes.status}). تأكد من الرابط وتفعيل REST API.`,
        },
        { status: 502 }
      );
    }

    const posts = (await wpRes.json()) as Array<{
      id: number;
      modified?: string;
      title?: { rendered?: string };
      content?: { rendered?: string };
      excerpt?: { rendered?: string };
      acf?: { video_url?: string; unit_id?: number; objectives?: string };
    }>;

    if (!Array.isArray(posts)) {
      return NextResponse.json(
        { error: "استجابة ووردبريس لم تُرجع قائمة مقالات أو دروس صالحة" },
        { status: 422 }
      );
    }

    const db = getDb();
    const fallbackUnit = db
      .prepare("SELECT id FROM units ORDER BY id ASC LIMIT 1")
      .get() as { id: number } | undefined;
    const targetUnitId =
      body.unitId ||
      settings.wordpressConfig?.defaultUnitId ||
      fallbackUnit?.id ||
      1;

    let imported = 0;
    let updated = 0;

    for (const post of posts) {
      const title = stripHtml(post.title?.rendered || `درس من ووردبريس #${post.id}`);
      const rawContent = post.content?.rendered || "";
      const summary = stripHtml(post.excerpt?.rendered || rawContent).slice(0, 2000);
      const videoUrl = post.acf?.video_url || extractVideoUrl(rawContent);
      const unitId = Number(post.acf?.unit_id || targetUnitId);
      const objectives = post.acf?.objectives
        ? post.acf.objectives.split("\n").map((s) => s.trim()).filter(Boolean)
        : ["درس منشور ومزامن تلقائيًا من ووردبريس"];

      const existing = db
        .prepare("SELECT lesson_id FROM wp_sync_map WHERE wp_post_id = ?")
        .get(post.id) as { lesson_id: number } | undefined;

      if (existing) {
        db.prepare(
          `UPDATE lessons SET title = ?, summary = ?, video_url = CASE WHEN ? != '' THEN ? ELSE video_url END WHERE id = ?`
        ).run(title, summary, videoUrl, videoUrl, existing.lesson_id);
        db.prepare(
          "UPDATE wp_sync_map SET wp_modified = ?, synced_at = datetime('now') WHERE wp_post_id = ?"
        ).run(post.modified || "", post.id);
        updated += 1;
      } else {
        const res = db
          .prepare(
            `INSERT INTO lessons (unit_id, title, objectives_json, video_url, summary, is_free, duration_minutes)
             VALUES (?, ?, ?, ?, ?, 1, 15)`
          )
          .run(unitId, title, JSON.stringify(objectives), videoUrl, summary);
        const lessonId = Number(res.lastInsertRowid);
        db.prepare(
          "INSERT INTO wp_sync_map (wp_post_id, lesson_id, wp_modified) VALUES (?, ?, ?)"
        ).run(post.id, lessonId, post.modified || "");
        imported += 1;
      }
    }

    const updatedSettings = {
      ...settings,
      wordpressConfig: {
        ...settings.wordpressConfig!,
        enabled: true,
        siteUrl,
        endpoint,
        defaultUnitId: targetUnitId,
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
      total: posts.length,
    });
  } catch (err) {
    console.error("WP sync error:", err);
    return NextResponse.json(
      { error: "حدث خطأ أثناء الاتصال بموقع ووردبريس" },
      { status: 500 }
    );
  }
}
