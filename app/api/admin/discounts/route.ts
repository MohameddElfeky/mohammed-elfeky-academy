import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const db = getDb();
  const discounts = db
    .prepare("SELECT * FROM discount_codes ORDER BY id DESC")
    .all();
  return NextResponse.json({ discounts });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin"])) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const { code, discount_percent, max_uses } = (await req.json()) as {
    code?: string;
    discount_percent?: number;
    max_uses?: number;
  };
  if (!code?.trim()) {
    return NextResponse.json({ error: "كود الخصم مطلوب" }, { status: 400 });
  }
  const db = getDb();
  db.prepare(
    "INSERT OR REPLACE INTO discount_codes (code, discount_percent, max_uses) VALUES (?, ?, ?)"
  ).run(code.trim().toUpperCase(), discount_percent || 15, max_uses || 100);
  return NextResponse.json({ ok: true }, { status: 201 });
}
