import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  const db = getDb();
  const user = await getCurrentUser();
  const plans = db
    .prepare("SELECT * FROM subscription_plans WHERE is_active = 1 ORDER BY price ASC")
    .all();
  const invoices = user
    ? db
        .prepare(
          `SELECT i.*, p.name as plan_name FROM invoices i
           LEFT JOIN subscription_plans p ON p.id = i.plan_id
           WHERE i.user_id = ? ORDER BY i.id DESC`
        )
        .all(user.id)
    : [];
  return NextResponse.json({ plans, invoices });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "يرجى تسجيل الدخول أولًا" }, { status: 401 });
  }
  const { plan_id, discount_code } = (await req.json()) as {
    plan_id?: number;
    discount_code?: string;
  };
  if (!plan_id) {
    return NextResponse.json({ error: "اختر الباقة أولًا" }, { status: 400 });
  }

  const db = getDb();
  const plan = db
    .prepare("SELECT * FROM subscription_plans WHERE id = ?")
    .get(plan_id) as { id: number; name: string; price: number } | undefined;
  if (!plan) {
    return NextResponse.json({ error: "الباقة غير موجودة" }, { status: 404 });
  }

  let finalAmount = plan.price;
  let appliedCode: string | null = null;
  if (discount_code?.trim()) {
    const dc = db
      .prepare(
        "SELECT * FROM discount_codes WHERE upper(code) = upper(?) AND is_active = 1 AND used_count < max_uses"
      )
      .get(discount_code.trim()) as
      | { id: number; code: string; discount_percent: number }
      | undefined;
    if (!dc) {
      return NextResponse.json(
        { error: "كود الخصم غير صالح أو منتهي" },
        { status: 400 }
      );
    }
    finalAmount = Math.max(
      0,
      Math.round(plan.price * (1 - dc.discount_percent / 100))
    );
    appliedCode = dc.code;
    db.prepare(
      "UPDATE discount_codes SET used_count = used_count + 1 WHERE id = ?"
    ).run(dc.id);
  }

  const status =
    finalAmount === 0
      ? "active_free"
      : "pending_gateway_setup";

  const res = db
    .prepare(
      `INSERT INTO invoices (user_id, plan_id, amount, discount_code, status, payment_method)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      user.id,
      plan.id,
      finalAmount,
      appliedCode,
      status,
      finalAmount === 0
        ? "تفعيل مجاني"
        : "بانتظار تفعيل بوابة الدفع من الإدارة (لم يتم خصم أي مبلغ)"
    );

  return NextResponse.json({
    invoiceId: Number(res.lastInsertRowid),
    amount: finalAmount,
    status,
    message:
      finalAmount === 0
        ? "تم تفعيل الباقة المجانية بنجاح."
        : "تم إنشاء فاتورة الطلب بنجاح. بوابة الدفع الحقيقية مجهزة للربط ومُعطلة حاليًا لحين إضافة مفاتيح التشغيل من الإدارة.",
  });
}
