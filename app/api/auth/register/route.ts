import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  hashPassword,
  sanitizeUser,
  setSessionCookie,
  signSessionToken,
} from "@/lib/auth";
import type { UserRecord } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      password?: string;
      role?: "student" | "parent";
      grade_id?: number | null;
      child_email?: string;
    };

    const name = body.name?.trim() || "";
    const email = body.email?.trim().toLowerCase() || "";
    const password = body.password || "";
    const role = body.role === "parent" ? "parent" : "student";

    if (name.length < 3 || !email.includes("@") || password.length < 6) {
      return NextResponse.json(
        {
          error:
            "يرجى إدخال الاسم الكامل وبريد إلكتروني صحيح وكلمة مرور لا تقل عن 6 أحرف",
        },
        { status: 400 }
      );
    }

    const db = getDb();
    const exists = db
      .prepare("SELECT id FROM users WHERE lower(email) = lower(?)")
      .get(email);
    if (exists) {
      return NextResponse.json(
        { error: "هذا البريد الإلكتروني مسجل مسبقًا" },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(password);
    const result = db
      .prepare(
        "INSERT INTO users (name, email, phone, password_hash, role, grade_id, badges_json) VALUES (?, ?, ?, ?, ?, ?, ?)"
      )
      .run(
        name,
        email,
        body.phone?.trim() || null,
        passwordHash,
        role,
        role === "student" ? body.grade_id || null : null,
        JSON.stringify(role === "student" ? ["طالب جديد"] : [])
      );

    const newUserId = Number(result.lastInsertRowid);

    // If parent provided child_email, link existing student
    if (role === "parent" && body.child_email?.trim()) {
      db.prepare(
        "UPDATE users SET parent_id = ? WHERE lower(email) = lower(?) AND role = 'student'"
      ).run(newUserId, body.child_email.trim());
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    db.prepare(
      "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, datetime('now', '+14 days'))"
    ).run(rawToken, newUserId);

    db.prepare(
      "INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)"
    ).run(newUserId, "register", `إنشاء حساب جديد (${role})`);

    await setSessionCookie(signSessionToken(rawToken));

    const user = db
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(newUserId) as unknown as UserRecord & { password_hash?: string };

    return NextResponse.json({ user: sanitizeUser(user) }, { status: 201 });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "تعذر إنشاء الحساب حاليًا" },
      { status: 500 }
    );
  }
}
