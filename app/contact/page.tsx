"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, MessageCircle, Phone, Send } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, subject, message }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "تعذر إرسال الرسالة");
      return;
    }
    setSent(true);
    setName("");
    setEmail("");
    setPhone("");
    setSubject("");
    setMessage("");
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="luxury-gradient text-white rounded-3xl p-8 sm:p-10">
        <h1 className="text-3xl font-extrabold">تواصل مع أكاديمية الأستاذ محمد الفقي</h1>
        <p className="text-slate-200 text-sm sm:text-base mt-2">
          يسعدنا استقبال استفسارات الطلاب وأولياء الأمور واقتراحاتكم عبر النموذج المباشر أو قنوات التواصل الرسمية.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="surface-card rounded-3xl p-6 space-y-4">
            <h2 className="font-extrabold text-xl">قنوات التواصل السريع</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3 p-3 rounded-2xl surface-muted">
                <Mail className="w-5 h-5 text-[#D4AF37]" />
                <span>info@elfeky-academy.com</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-2xl surface-muted">
                <Phone className="w-5 h-5 text-[#14B8A6]" />
                <span dir="ltr">+20 100 000 0000</span>
              </div>
              <a
                href="https://wa.me/201000000000"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 p-3.5 rounded-2xl bg-emerald-600 text-white font-bold hover:bg-emerald-500 transition"
              >
                <MessageCircle className="w-5 h-5" />
                <span>محادثة مباشرة عبر واتساب</span>
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 surface-card rounded-3xl p-7 sm:p-8">
          <h2 className="font-extrabold text-xl mb-5">نموذج المراسلة المباشر</h2>
          {sent && (
            <div className="mb-5 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-400 text-emerald-700 dark:text-emerald-200 text-sm font-bold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              <span>تم استلام رسالتك بنجاح، وستصل إلى لوحة الإدارة فورًا.</span>
            </div>
          )}
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-700 text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="الاسم الكامل"
                className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="البريد الإلكتروني"
                className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="رقم الجوال (اختياري)"
                className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
              />
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="موضوع الرسالة"
                className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
              />
            </div>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="اكتب رسالتك هنا..."
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#0A192F] text-[#F3D778] font-extrabold text-sm hover:opacity-95 transition"
            >
              <Send className="w-4 h-4" />
              <span>إرسال الرسالة</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
