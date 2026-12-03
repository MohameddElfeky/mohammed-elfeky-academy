import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "يرجى تسجيل الدخول أولًا" }, { status: 401 });
  }
  const { item_type, item_id } = (await req.json()) as {
    item_type?: "lesson" | "course" | "library";
    item_id?: number;
  };
  if (!item_type || !item_id) {
    return NextResponse.json({ error: "البيانات غير مكتملة" }, { status: 400 });
  }
  const db = getDb();
  const exists = db
    .prepare(
      "SELECT id FROM favorites WHERE user_id = ? AND item_type = ? AND item_id = ?"
    )
    .get(user.id, item_type, item_id) as { id: number } | undefined;

  if (exists) {
    db.prepare("DELETE FROM favorites WHERE id = ?").run(exists.id);
    return NextResponse.json({ favorited: false });
  } else {
    db.prepare(
      "INSERT INTO favorites (user_id, item_type, item_id) VALUES (?, ?, ?)"
    ).run(user.id, item_type, item_id);
    return NextResponse.json({ favorited: true });
  }
}
