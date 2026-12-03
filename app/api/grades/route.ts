import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const stageId = searchParams.get("stageId");
  const db = getDb();
  const grades = stageId
    ? db
        .prepare(
          "SELECT * FROM grades WHERE stage_id = ? AND is_active = 1 ORDER BY order_index ASC"
        )
        .all(Number(stageId))
    : db
        .prepare("SELECT * FROM grades WHERE is_active = 1 ORDER BY order_index ASC")
        .all();
  return NextResponse.json({ grades });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await req.json()) as {
    stage_id?: number;
    name?: string;
    slug?: string;
    order_index?: number;
  };
  if (!body.stage_id || !body.name?.trim()) {
    return NextResponse.json({ error: "البيانات ناقصة" }, { status: 400 });
  }
  const db = getDb();
  const slug =
    body.slug?.trim() || `grade-${Date.now()}-${Math.floor(Math.random() * 100)}`;
  const res = db
    .prepare(
      "INSERT INTO grades (stage_id, name, slug, order_index) VALUES (?, ?, ?, ?)"
    )
    .run(body.stage_id, body.name.trim(), slug, body.order_index || 99);
  return NextResponse.json({ id: Number(res.lastInsertRowid) }, { status: 201 });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "معرف غير صالح" }, { status: 400 });
  const db = getDb();
  db.prepare("DELETE FROM grades WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
