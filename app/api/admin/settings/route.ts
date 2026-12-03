import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getAcademySettings, getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";
import type { AcademyProfileSettings } from "@/lib/types";

export async function GET() {
  const settings = getAcademySettings();
  return NextResponse.json({ settings });
}

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!hasRole(user, ["admin"])) {
    return NextResponse.json({ error: "متاح لمدير الأكاديمية فقط" }, { status: 403 });
  }
  const incoming = (await req.json()) as Partial<AcademyProfileSettings>;
  const current = getAcademySettings();
  const merged: AcademyProfileSettings = {
    ...current,
    ...incoming,
    socialLinks: {
      ...current.socialLinks,
      ...(incoming.socialLinks || {}),
    },
    paymentConfig: {
      ...current.paymentConfig,
      ...(incoming.paymentConfig || {}),
    },
  };

  const db = getDb();
  db.prepare(
    `INSERT INTO site_settings (key, value_json, updated_at)
     VALUES ('profile', ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = datetime('now')`
  ).run(JSON.stringify(merged));

  return NextResponse.json({ settings: merged });
}
