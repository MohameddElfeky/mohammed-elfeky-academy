"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, AlertCircle } from "lucide-react";
import { AcademyLogo } from "@/components/AcademyLogo";

interface GradeItem {
  id: number;
  name: string;
  stage_id: number;
}

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"student" | "parent">("student");
  const [gradeId, setGradeId] = useState<string>("");
  const [childEmail, setChildEmail] = useState("");
  const [grades, setGrades] = useState<GradeItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/stages")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.grades)) {
          setGrades(data.grades);
          if (data.grades[0]) setGradeId(String(data.grades[0].id));
        }
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          role,
          grade_id: role === "student" && gradeId ? Number(gradeId) : null,
          child_email: role === "parent" ? childEmail : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "تعذر إنشاء الحساب");
        setLoading(false);
        return;
      }
      router.push(role === "parent" ? "/dashboard/parent" : "/dashboard/student");
      router.refresh();
    } catch {
      setError("حدث خطأ أثناء إنشاء الحساب");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg surface-card rounded-3xl p-8 shadow-xl">
        <div className="flex flex-col items-center text-center mb-7">
          <AcademyLogo />
          <h1 className="text-2xl font-extrabold text-[#0A192F] dark:text-white mt-5">
            إنشاء حساب جديد
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            انضم إلى أكاديمية الأستاذ محمد الفقي وابدأ رحلة التفوق
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-700 dark:text-rose-300 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole("student")}
              className={`py-2.5 rounded-xl border text-sm font-extrabold transition ${
                role === "student"
                  ? "bg-[#0A192F] text-[#F3D778] border-[#0A192F]"
                  : "border-slate-200 dark:border-slate-700"
              }`}
            >
              حساب طالب
            </button>
            <button
              type="button"
              onClick={() => setRole("parent")}
              className={`py-2.5 rounded-xl border text-sm font-extrabold transition ${
                role === "parent"
                  ? "bg-[#0A192F] text-[#F3D778] border-[#0A192F]"
                  : "border-slate-200 dark:border-slate-700"
              }`}
            >
              حساب ولي أمر
            </button>
          </div>

          <div>
            <label className="block text-sm font-bold mb-1">الاسم الكامل</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: سيف الدين محمد"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:border-[#14B8A6]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-bold mb-1">
                البريد الإلكتروني
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@email.com"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:border-[#14B8A6]"
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">رقم الجوال</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="010xxxxxxxx"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:border-[#14B8A6]"
              />
            </div>
          </div>

          {role === "student" ? (
            <div>
              <label className="block text-sm font-bold mb-1">الصف الدراسي</label>
              <select
                value={gradeId}
                onChange={(e) => setGradeId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-sm focus:outline-none focus:border-[#14B8A6]"
              >
                {grades.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-bold mb-1">
                البريد الإلكتروني للطالب (اختياري للربط المباشر)
              </label>
              <input
                type="email"
                value={childEmail}
                onChange={(e) => setChildEmail(e.target.value)}
                placeholder="student@email.com"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:border-[#14B8A6]"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-bold mb-1">
              كلمة المرور (6 أحرف على الأقل)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:border-[#14B8A6]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-l from-[#D4AF37] to-[#B8911E] text-[#0A192F] font-extrabold text-sm hover:brightness-105 transition shadow-md"
          >
            <UserPlus className="w-4 h-4" />
            <span>{loading ? "جاري إنشاء الحساب..." : "إنشاء الحساب الآن"}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-300">
          لديك حساب بالفعل؟{" "}
          <Link href="/login" className="text-[#0D9488] font-extrabold hover:underline">
            تسجيل الدخول
          </Link>
        </p>
      </div>
    </div>
  );
}
