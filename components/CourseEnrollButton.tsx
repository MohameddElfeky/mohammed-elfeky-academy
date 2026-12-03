"use client";

import React, { useState } from "react";
import { CheckCircle2, PlayCircle } from "lucide-react";

export function CourseEnrollButton({
  courseId,
  initialEnrolled,
  isFree,
  isLoggedIn,
}: {
  courseId: number;
  initialEnrolled: boolean;
  isFree: boolean;
  isLoggedIn: boolean;
}) {
  const [enrolled, setEnrolled] = useState(initialEnrolled);
  const [loading, setLoading] = useState(false);

  async function handleEnroll() {
    if (!isLoggedIn) {
      window.location.href = "/login";
      return;
    }
    setLoading(true);
    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "enroll", course_id: courseId }),
    });
    if (res.ok) setEnrolled(true);
    setLoading(false);
  }

  return enrolled ? (
    <div className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 text-white font-extrabold text-sm">
      <CheckCircle2 className="w-5 h-5" />
      <span>أنت مسجل في هذه الدورة ✓</span>
    </div>
  ) : (
    <button
      type="button"
      disabled={loading}
      onClick={handleEnroll}
      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-l from-[#D4AF37] to-[#B8911E] text-[#0A192F] font-extrabold text-sm shadow-lg hover:brightness-105 transition"
    >
      <PlayCircle className="w-5 h-5" />
      <span>
        {loading
          ? "جاري التسجيل..."
          : isFree
          ? "التسجيل المجاني في الدورة"
          : "طلب الاشتراك في الدورة"}
      </span>
    </button>
  );
}
