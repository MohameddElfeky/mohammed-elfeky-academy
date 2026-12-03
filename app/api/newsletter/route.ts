import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { email } = (await req.json()) as { email?: string };
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "البريد الإلكتروني غير صالح" },
        { status: 400 }
      );
    }
    const db = getDb();
    db.prepare(
      "INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)"
    ).run(email.trim().toLowerCase());
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "تعذر الاشتراك حاليًا" },
      { status: 500 }
    );
  }
}
