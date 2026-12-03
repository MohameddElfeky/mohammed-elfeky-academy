"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, ShieldCheck, KeyRound, Mail, AlertCircle } from "lucide-react";
import { AcademyLogo } from "@/components/AcademyLogo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "فشل تسجيل الدخول");
        setLoading(false);
        return;
      }
      const role = data.user.role;
      const target =
        role === "admin" || role === "teacher"
          ? "/dashboard/admin"
          : role === "parent"
          ? "/dashboard/parent"
          : "/dashboard/student";
      router.push(target);
      router.refresh();
    } catch {
      setError("حدث خطأ في الاتصال بالخادم");
      setLoading(false);
    }
  }

  function fillDemo(demoEmail: string, demoPass: string) {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError("");
  }

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md surface-card rounded-3xl p-8 shadow-xl">
        <div className="flex flex-col items-center text-center mb-8">
          <AcademyLogo />
          <h1 className="text-2xl font-extrabold text-[#0A192F] dark:text-white mt-5">
            تسجيل الدخول إلى الأكاديمية
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            بوابة الطالب وولي الأمر والإدارة — أكاديمية الأستاذ محمد الفقي
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold mb-1.5">
              البريد الإلكتروني
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:border-[#14B8A6]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold mb-1.5">كلمة المرور</label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:border-[#14B8A6]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0A192F] text-[#F3D778] dark:bg-[#D4AF37] dark:text-[#0A192F] font-extrabold text-sm hover:opacity-95 transition shadow-md"
          >
            <LogIn className="w-4 h-4" />
            <span>{loading ? "جاري التحقق..." : "دخول آمن"}</span>
          </button>
        </form>

        {/* Demo Testing Accounts */}
        <div className="mt-7 pt-5 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0D9488] mb-3">
            <ShieldCheck className="w-4 h-4" />
            <span>حسابات تجريبية لاختبار الصلاحيات (Demo):</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() =>
                fillDemo("admin@elfeky-academy.com", "Admin@2026")
              }
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#D4AF37] font-bold text-right"
            >
              لوحة الإدارة (أ. محمد الفقي)
            </button>
            <button
              type="button"
              onClick={() =>
                fillDemo("student@elfeky-academy.com", "Student@2026")
              }
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#14B8A6] font-bold text-right"
            >
              حساب طالب تجريبي
            </button>
            <button
              type="button"
              onClick={() =>
                fillDemo("parent@elfeky-academy.com", "Parent@2026")
              }
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#14B8A6] font-bold text-right"
            >
              حساب ولي أمر تجريبي
            </button>
            <button
              type="button"
              onClick={() =>
                fillDemo("teacher@elfeky-academy.com", "Teacher@2026")
              }
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#14B8A6] font-bold text-right"
            >
              حساب معلم تجريبي
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-300">
          ليس لديك حساب بعد؟{" "}
          <Link href="/register" className="text-[#0D9488] font-extrabold hover:underline">
            إنشاء حساب جديد
          </Link>
        </p>
      </div>
    </div>
  );
}
