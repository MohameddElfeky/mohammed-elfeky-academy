"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Mail,
  Phone,
  Send,
  CheckCircle2,
  MessageCircle,
} from "lucide-react";
import { YoutubeIcon, InstagramIcon, TiktokIcon } from "./SocialIcons";
import { AcademyLogo } from "./AcademyLogo";
import type { AcademyProfileSettings } from "@/lib/types";

export function Footer({ settings }: { settings: AcademyProfileSettings }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );

  async function handleNewsletter(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setStatus("done");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <footer className="luxury-gradient text-slate-200 border-t border-[#D4AF37]/30 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Brand */}
            <div className="space-y-4">
              <AcademyLogo lightText academyName={settings.academyNameAr} />
              <p className="text-sm text-slate-300 leading-relaxed">
                {settings.academyNameEn} — منصة تعليمية رقمية متطورة تجمع بين الشرح المتميز والتعلم التفاعلي والاختبارات الذكية.
              </p>
              <div className="flex items-center gap-3 pt-1">
                <a
                  href={settings.socialLinks.youtube}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="يوتيوب"
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-[#D4AF37] hover:text-[#0A192F] transition"
                >
                  <YoutubeIcon className="w-4 h-4" />
                </a>
                <a
                  href={settings.socialLinks.tiktok}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="تيك توك"
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-[#14B8A6] hover:text-white transition"
                >
                  <TiktokIcon className="w-4 h-4" />
                </a>
                <a
                  href={settings.socialLinks.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="إنستغرام"
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-[#D4AF37] hover:text-[#0A192F] transition"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
                <a
                  href={settings.socialLinks.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="واتساب"
                  className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500 hover:text-white transition"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-base font-bold text-[#F3D778] mb-4">
                روابط الأكاديمية
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link href="/stages" className="hover:text-[#14B8A6] transition">
                    المراحل التعليمية والصفوف
                  </Link>
                </li>
                <li>
                  <Link href="/subjects" className="hover:text-[#14B8A6] transition">
                    المواد الدراسية
                  </Link>
                </li>
                <li>
                  <Link href="/courses" className="hover:text-[#14B8A6] transition">
                    الدورات التدريبية
                  </Link>
                </li>
                <li>
                  <Link href="/exams" className="hover:text-[#14B8A6] transition">
                    الاختبارات الإلكترونية
                  </Link>
                </li>
                <li>
                  <Link href="/library" className="hover:text-[#14B8A6] transition">
                    المكتبة التعليمية
                  </Link>
                </li>
                <li>
                  <Link href="/subscriptions" className="hover:text-[#14B8A6] transition">
                    العضوية المجانية والباقات
                  </Link>
                </li>
                {settings.wordpressConfig?.siteUrl && (
                  <li>
                    <a
                      href={settings.wordpressConfig.siteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-[#14B8A6] transition"
                    >
                      موقع ووردبريس لنشر الدروس
                    </a>
                  </li>
                )}
              </ul>
            </div>

            {/* Legal & Portals */}
            <div>
              <h3 className="text-base font-bold text-[#F3D778] mb-4">
                البوابات والمعلومات
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link href="/about" className="hover:text-[#14B8A6] transition">
                    من نحن
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#14B8A6] transition">
                    تواصل معنا
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-[#14B8A6] transition">
                    بوابة الدخول (طالب / ولي أمر / إدارة)
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-[#14B8A6] transition">
                    سياسة الخصوصية
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-[#14B8A6] transition">
                    الشروط والأحكام
                  </Link>
                </li>
              </ul>
              <div className="mt-4 pt-3 border-t border-white/10 space-y-1.5 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>{settings.socialLinks.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#14B8A6]" />
                  <span dir="ltr">{settings.socialLinks.phone}</span>
                </div>
              </div>
            </div>

            {/* Newsletter */}
            <div>
              <h3 className="text-base font-bold text-[#F3D778] mb-4">
                النشرة التعليمية البريدية
              </h3>
              <p className="text-xs text-slate-300 mb-3 leading-relaxed">
                اشترك ليصلك أحدث الدروس والملخصات ومواعيد الاختبارات والمراجعات النهائية.
              </p>
              <form onSubmit={handleNewsletter} className="space-y-2.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="أدخل بريدك الإلكتروني..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#D4AF37]"
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-l from-[#D4AF37] to-[#B8911E] text-[#0A192F] font-bold text-sm hover:brightness-105 transition"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {status === "loading" ? "جاري الاشتراك..." : "اشترك الآن"}
                  </span>
                </button>
                {status === "done" && (
                  <p className="text-xs text-emerald-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    تم تسجيل اشتراكك في النشرة بنجاح.
                  </p>
                )}
              </form>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>
              © {new Date().getFullYear()} {settings.academyNameAr} ({settings.academyNameEn}). جميع الحقوق محفوظة.
            </p>
            <p className="text-[#F3D778] font-semibold">{settings.slogan}</p>
          </div>
        </div>
      </footer>

      {/* Direct WhatsApp Floating Action Button */}
      <a
        href={settings.socialLinks.whatsapp}
        target="_blank"
        rel="noreferrer"
        aria-label="تواصل مباشر عبر واتساب"
        className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl shadow-emerald-950/30 transition transform hover:scale-105 no-print"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline text-sm font-bold">واتساب الأكاديمية</span>
      </a>
    </>
  );
}
