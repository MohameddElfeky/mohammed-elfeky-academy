import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin"])) {
    return NextResponse.json({ error: "متاح لمدير الأكاديمية فقط" }, { status: 403 });
  }
  const db = getDb();
  const tables = [
    "site_settings",
    "stages",
    "grades",
    "subjects",
    "units",
    "lessons",
    "activities",
    "question_bank",
    "exams",
    "exam_questions",
    "courses",
    "library_items",
    "subscription_plans",
    "discount_codes",
    "testimonials",
    "notifications",
  ];
  const backup: Record<string, unknown[]> = {};
  for (const t of tables) {
    backup[t] = db.prepare(`SELECT * FROM ${t}`).all();
  }
  return new NextResponse(
    JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        academy: "أكاديمية الأستاذ محمد الفقي",
        data: backup,
      },
      null,
      2
    ),
    {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="elfeky-academy-backup-${Date.now()}.json"`,
      },
    }
  );
}
