import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  clearSessionCookie,
  getRawSessionTokenFromCookies,
} from "@/lib/auth";

export async function POST() {
  try {
    const rawToken = await getRawSessionTokenFromCookies();
    if (rawToken) {
      const db = getDb();
      db.prepare("DELETE FROM sessions WHERE token = ?").run(rawToken);
    }
    await clearSessionCookie();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
