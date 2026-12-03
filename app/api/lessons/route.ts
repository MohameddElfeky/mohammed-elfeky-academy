import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const unitId = searchParams.get("unitId");
  const db = getDb();
  const lessons = unitId
    ? db
        .prepare("SELECT * FROM lessons WHERE unit_id = ? ORDER BY order_index ASC, id ASC")
        .all(Number(unitId))
    : db
        .prepare(
          `SELECT l.*, u.title as unit_title, s.name as subject_name
           FROM lessons l
           JOIN units u ON u.id = l.unit_id
           JOIN subjects s ON s.id = u.subject_id
           ORDER BY l.id DESC`
        )
        .all();
  return NextResponse.json({ lessons });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin", "teacher"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await req.json()) as {
    unit_id?: number;
    title?: string;
    objectives?: string[];
    video_url?: string;
    summary?: string;
    examples?: { title: string; body: string; note?: string }[];
    attachments?: { name: string; url: string; type: string }[];
    is_free?: boolean;
    duration_minutes?: number;
  };
  if (!body.unit_id || !body.title?.trim()) {
    return NextResponse.json({ error: "البيانات ناقصة" }, { status: 400 });
  }
  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO lessons (unit_id, title, objectives_json, video_url, summary, examples_json, attachments_json, is_free, duration_minutes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      body.unit_id,
      body.title.trim(),
      JSON.stringify(body.objectives || []),
      body.video_url?.trim() || "",
      body.summary?.trim() || "",
      JSON.stringify(body.examples || []),
      JSON.stringify(body.attachments || []),
      body.is_free === false ? 0 : 1,
      body.duration_minutes || 15
    );
  return NextResponse.json({ id: Number(res.lastInsertRowid) }, { status: 201 });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin", "teacher"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  const db = getDb();
  db.prepare("DELETE FROM lessons WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
