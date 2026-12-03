import type { DatabaseSync } from "node:sqlite";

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

export function buildWordPressApiUrl(siteUrl: string, endpoint: string): string {
  const cleanUrl = siteUrl.replace(/\/+$/, "");
  const wpComMatch = cleanUrl.match(/^https?:\/\/([^/]+\.wordpress\.com)$/i);
  if (wpComMatch && endpoint === "/wp-json/wp/v2/posts") {
    return `https://public-api.wordpress.com/wp/v2/sites/${wpComMatch[1]}/posts?per_page=30`;
  }
  const cleanEp = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  return `${cleanUrl}${cleanEp}?per_page=30`;
}

export async function syncLessonsFromWordPress(
  db: DatabaseSync,
  siteUrl: string,
  endpoint = "/wp-json/wp/v2/posts",
  preferredUnitId?: number | null
) {
  const apiUrl = buildWordPressApiUrl(siteUrl, endpoint);
  const wpRes = await fetch(apiUrl, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(12000),
  });

  if (!wpRes.ok) {
    throw new Error(`WP_HTTP_${wpRes.status}`);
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
    throw new Error("WP_INVALID_PAYLOAD");
  }

  const fallbackUnit = db
    .prepare("SELECT id FROM units ORDER BY id ASC LIMIT 1")
    .get() as { id: number } | undefined;
  const targetUnitId = preferredUnitId || fallbackUnit?.id || 1;

  let imported = 0;
  let updated = 0;

  for (const post of posts) {
    const title = stripHtml(post.title?.rendered || `درس من ووردبريس #${post.id}`);
    const rawContent = post.content?.rendered || "";
    const summary = stripHtml(post.excerpt?.rendered || rawContent).slice(0, 2000);
    const videoUrl = post.acf?.video_url || extractVideoUrl(rawContent);
    const unitId = Number(post.acf?.unit_id || targetUnitId);
    const objectives = post.acf?.objectives
      ? post.acf.objectives
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean)
      : ["درس منشور ومزامن تلقائيًا من ووردبريس"];

    const existing = db
      .prepare("SELECT lesson_id FROM wp_sync_map WHERE wp_post_id = ?")
      .get(post.id) as { lesson_id: number } | undefined;

    if (existing) {
      db.prepare(
        "UPDATE lessons SET title = ?, summary = ?, video_url = CASE WHEN ? != '' THEN ? ELSE video_url END WHERE id = ?"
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

  return { imported, updated, total: posts.length };
}
