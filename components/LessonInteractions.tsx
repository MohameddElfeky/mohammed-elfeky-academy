"use client";

import React, { useState } from "react";
import { CheckCircle2, Heart, Share2 } from "lucide-react";

export function LessonInteractions({
  lessonId,
  initialCompleted,
  initialFavorited,
  isLoggedIn,
}: {
  lessonId: number;
  initialCompleted: boolean;
  initialFavorited: boolean;
  isLoggedIn: boolean;
}) {
  const [completed, setCompleted] = useState(initialCompleted);
  const [favorited, setFavorited] = useState(initialFavorited);
  const [copied, setCopied] = useState(false);

  async function toggleComplete() {
    if (!isLoggedIn) {
      alert("سجّل دخولك أولًا لحفظ تقدمك وكسب النقاط والأوسمة!");
      return;
    }
    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lesson_id: lessonId,
        completed: true,
        watched_percent: 100,
      }),
    });
    if (res.ok) setCompleted(true);
  }

  async function toggleFavorite() {
    if (!isLoggedIn) {
      alert("سجّل دخولك أولًا لإضافة الدرس إلى المفضلة.");
      return;
    }
    const res = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ item_type: "lesson", item_id: lessonId }),
    });
    const data = await res.json();
    if (res.ok) setFavorited(Boolean(data.favorited));
  }

  function handleShare() {
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(window.location.href).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={toggleComplete}
        className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold transition ${
          completed
            ? "bg-emerald-600 text-white"
            : "bg-[#0A192F] text-[#F3D778] hover:opacity-95"
        }`}
      >
        <CheckCircle2 className="w-4 h-4" />
        <span>{completed ? "مكتمل ✓" : "إتمام الدرس (+20 نقطة)"}</span>
      </button>

      <button
        type="button"
        onClick={toggleFavorite}
        className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-bold transition ${
          favorited
            ? "border-rose-400 bg-rose-50 dark:bg-rose-950/30 text-rose-600"
            : "border-slate-200 dark:border-slate-700 hover:border-rose-400"
        }`}
      >
        <Heart className={`w-4 h-4 ${favorited ? "fill-current" : ""}`} />
        <span>{favorited ? "في المفضلة" : "أضف للمفضلة"}</span>
      </button>

      <button
        type="button"
        onClick={handleShare}
        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold hover:border-[#14B8A6]"
      >
        <Share2 className="w-4 h-4 text-[#14B8A6]" />
        <span>{copied ? "تم نسخ الرابط!" : "مشاركة الدرس"}</span>
      </button>
    </div>
  );
}
