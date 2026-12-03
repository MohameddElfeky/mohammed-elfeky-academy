"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, CreditCard, ShieldCheck, Tag } from "lucide-react";

interface Plan {
  id: number;
  name: string;
  period: string;
  price: number;
  currency: string;
  features_json: string;
}

interface Invoice {
  id: number;
  plan_name: string;
  amount: number;
  discount_code: string | null;
  status: string;
  payment_method: string;
  created_at: string;
}

export default function SubscriptionsPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [discountCode, setDiscountCode] = useState("");
  const [feedback, setFeedback] = useState("");

  async function load() {
    const res = await fetch("/api/subscriptions");
    const data = await res.json();
    setPlans(data.plans || []);
    setInvoices(data.invoices || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function subscribe(planId: number) {
    setFeedback("");
    const res = await fetch("/api/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan_id: planId, discount_code: discountCode }),
    });
    const data = await res.json();
    if (res.status === 401) {
      window.location.href = "/login";
      return;
    }
    if (!res.ok) {
      setFeedback(data.error || "تعذر إتمام الطلب");
      return;
    }
    setFeedback(data.message);
    load();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="luxury-gradient text-white rounded-3xl p-8 sm:p-10">
        <span className="text-xs font-bold text-[#F3D778]">
          أكاديمية الأستاذ محمد الفقي
        </span>
        <h1 className="text-3xl font-extrabold mt-1">
          العضوية المجانية والباقات المستقبلية
        </h1>
        <p className="text-slate-200 text-sm sm:text-base mt-2 max-w-2xl">
          جميع الدروس التفاعلية، الدورات التدريبية، الاختبارات الإلكترونية، والمكتبة الرقمية متاحة مجانًا 100% لجميع الطلاب. البنية مجهزة أيضًا لدعم باقات اختيارية مستقبلًا عند الحاجة.
        </p>
      </div>

      {/* Discount Code & Gateway Notice */}
      <div className="surface-card rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-[#0D9488] font-bold">
          <ShieldCheck className="w-5 h-5 shrink-0" />
          <span>
            بوابة الدفع في وضع الإعداد الآمن (لا يتم خصم مبالغ فعلية قبل تفعيل مفاتيح الربط). جرّب كود الخصم التجريبي: <code className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">ELFEKY20</code>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-[#D4AF37]" />
          <input
            value={discountCode}
            onChange={(e) => setDiscountCode(e.target.value)}
            placeholder="أدخل كود الخصم..."
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs font-bold"
          />
        </div>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-400 text-emerald-800 dark:text-emerald-200 text-sm font-bold">
          {feedback}
        </div>
      )}

      {/* Plans Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map((plan) => {
          const features: string[] = JSON.parse(plan.features_json || "[]");
          const featured = plan.period === "annual";
          return (
            <div
              key={plan.id}
              className={`rounded-3xl p-6 flex flex-col justify-between space-y-6 ${
                featured
                  ? "luxury-gradient text-white border-2 border-[#D4AF37] shadow-xl"
                  : "surface-card"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-extrabold">{plan.name}</h2>
                  {featured && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#D4AF37] text-[#0A192F] text-[10px] font-extrabold">
                      الأكثر توفيرًا
                    </span>
                  )}
                </div>
                <div className="text-3xl font-extrabold text-[#D4AF37]">
                  {plan.price === 0 ? "مجانًا" : `${plan.price} ${plan.currency}`}
                </div>
                <ul className="space-y-2.5 text-xs leading-relaxed">
                  {features.map((f, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#14B8A6] shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => subscribe(plan.id)}
                className={`w-full py-3 rounded-xl font-extrabold text-sm transition ${
                  featured
                    ? "bg-[#D4AF37] text-[#0A192F]"
                    : "bg-[#0A192F] text-[#F3D778]"
                }`}
              >
                {plan.price === 0 ? "تفعيل الباقة المجانية" : "إنشاء طلب اشتراك"}
              </button>
            </div>
          );
        })}
      </div>

      {/* Invoices Table */}
      {invoices.length > 0 && (
        <div className="surface-card rounded-3xl p-6 space-y-4">
          <h2 className="font-extrabold text-lg flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#14B8A6]" />
            <span>سجل الفواتير والمدفوعات</span>
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-right">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-2">رقم الفاتورة</th>
                  <th className="py-2">الباقة</th>
                  <th className="py-2">المبلغ</th>
                  <th className="py-2">كود الخصم</th>
                  <th className="py-2">الحالة / بوابة الدفع</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="py-2.5 font-mono">#{inv.id}</td>
                    <td className="py-2.5 font-bold">{inv.plan_name}</td>
                    <td className="py-2.5">{inv.amount} ر.س</td>
                    <td className="py-2.5">{inv.discount_code || "—"}</td>
                    <td className="py-2.5 text-xs text-[#0D9488] font-bold">
                      {inv.payment_method}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
