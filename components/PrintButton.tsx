"use client";

import React from "react";
import { Printer } from "lucide-react";

export function PrintButton({ label = "طباعة" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A192F] text-[#F3D778] font-bold text-sm hover:opacity-95 transition"
    >
      <Printer className="w-4 h-4" />
      <span>{label}</span>
    </button>
  );
}
