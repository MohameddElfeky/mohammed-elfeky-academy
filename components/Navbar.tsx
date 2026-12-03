"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  Sun,
  Moon,
  Globe,
  LogIn,
  UserPlus,
  LayoutDashboard,
  LogOut,
  Volume2,
  VolumeX,
} from "lucide-react";
import { AcademyLogo } from "./AcademyLogo";
import { useAcademyTheme } from "./ThemeProvider";
import type { UserRecord } from "@/lib/types";

export function Navbar({
  user,
  academyName,
}: {
  user: UserRecord | null;
  academyName: string;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const {
    dark,
    toggleTheme,
    toggleLocale,
    t,
    soundMuted,
    setSoundMuted,
  } = useAcademyTheme();

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/stages", label: t.nav.stages },
    { href: "/subjects", label: t.nav.subjects },
    { href: "/courses", label: t.nav.courses },
    { href: "/exams", label: t.nav.exams },
    { href: "/library", label: t.nav.library },
    { href: "/about", label: t.nav.about },
    { href: "/contact", label: t.nav.contact },
  ];

  const dashboardHref =
    user?.role === "admin" || user?.role === "teacher"
      ? "/dashboard/admin"
      : user?.role === "parent"
      ? "/dashboard/parent"
      : "/dashboard/student";

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-[#0A192F]/95 backdrop-blur-md no-print overflow-x-clip">
      {/* Top subtle gold accent bar */}
      <div className="h-1 w-full gold-shimmer" />

      <div className="max-w-[1400px] mx-auto px-3 sm:px-5">
        <div className="flex items-center justify-between h-16 sm:h-18 py-2 gap-2">
          <Link href="/" className="shrink-0">
            <AcademyLogo academyName={academyName} />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-0.5">
            {navLinks.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-1.5 2xl:px-2.5 py-1.5 rounded-xl text-[11px] 2xl:text-sm font-semibold whitespace-nowrap transition-all ${
                    active
                      ? "bg-[#0A192F] text-[#F3D778] dark:bg-[#D4AF37] dark:text-[#0A192F] shadow-sm"
                      : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-[#0D9488]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Controls + Auth */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSoundMuted(!soundMuted)}
              title={soundMuted ? "تشغيل الصوت التفاعلي" : "كتم الصوت التفاعلي"}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#14B8A6] hover:text-[#14B8A6] transition"
            >
              {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              title={dark ? t.lightMode : t.darkMode}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#D4AF37] hover:text-[#D4AF37] transition"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={toggleLocale}
              title="تغيير اللغة"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#14B8A6] transition"
            >
              <Globe className="w-3.5 h-3.5 text-[#14B8A6]" />
              <span>{t.switchLang}</span>
            </button>

            {user ? (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  href={dashboardHref}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A192F] text-[#F3D778] dark:bg-[#D4AF37] dark:text-[#0A192F] text-sm font-bold hover:opacity-95 transition shadow-sm"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>{user.name.split(" ")[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title={t.nav.logout}
                  className="p-2 rounded-xl border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-1">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl border border-[#0A192F]/20 dark:border-slate-700 text-[11px] 2xl:text-sm font-bold whitespace-nowrap text-[#0A192F] dark:text-white hover:border-[#14B8A6] transition"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#14B8A6]" />
                  <span>{t.nav.login}</span>
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-gradient-to-l from-[#D4AF37] to-[#B8911E] text-[#0A192F] text-[11px] 2xl:text-sm font-extrabold whitespace-nowrap shadow-sm hover:brightness-105 transition"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{t.nav.register}</span>
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="xl:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
              aria-label="القائمة"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A192F] px-4 py-4 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2.5 rounded-xl text-sm font-semibold text-center ${
                  pathname === item.href
                    ? "bg-[#0A192F] text-[#F3D778]"
                    : "bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl bg-[#0A192F] text-[#F3D778] font-bold text-sm"
                >
                  {t.nav.dashboard} ({user.name})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 font-bold text-sm"
                >
                  {t.nav.logout}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-sm"
                >
                  {t.nav.login}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl bg-[#D4AF37] text-[#0A192F] font-extrabold text-sm"
                >
                  {t.nav.register}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
