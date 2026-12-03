import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { name, email, phone, subject, message } = (await req.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      subject?: string;
      message?: string;
    };
    if (!name?.trim() || !email?.includes("@") || !message?.trim()) {
      return NextResponse.json(
        { error: "يرجى تعبئة الاسم والبريد الإلكتروني والرسالة" },
        { status: 400 }
      );
    }
    const db = getDb();
    db.prepare(
      "INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)"
    ).run(
      name.trim(),
      email.trim(),
      phone?.trim() || "",
      subject?.trim() || "استفسار عام",
      message.trim()
    );
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "تعذر إرسال الرسالة" }, { status: 500 });
  }
}
