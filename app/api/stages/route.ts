import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";

export async function GET() {
  const db = getDb();
  const stages = db
    .prepare("SELECT * FROM stages WHERE is_active = 1 ORDER BY order_index ASC")
    .all();
  const grades = db
    .prepare("SELECT * FROM grades WHERE is_active = 1 ORDER BY order_index ASC")
    .all();
  return NextResponse.json({ stages, grades });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await req.json()) as {
    name?: string;
    description?: string;
    curriculum_country?: string;
  };
  if (!body.name?.trim()) {
    return NextResponse.json({ error: "اسم المرحلة مطلوب" }, { status: 400 });
  }
  const db = getDb();
  const slug = `stage-${Date.now()}`;
  const res = db
    .prepare(
      "INSERT INTO stages (name, slug, description, curriculum_country, order_index) VALUES (?, ?, ?, ?, ?)"
    )
    .run(
      body.name.trim(),
      slug,
      body.description?.trim() || "",
      body.curriculum_country?.trim() || "المنهج العام",
      99
    );
  return NextResponse.json({ id: Number(res.lastInsertRowid) }, { status: 201 });
}

