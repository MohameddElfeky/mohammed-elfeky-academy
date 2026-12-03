import React from "react";

interface AcademyLogoProps {
  compact?: boolean;
  lightText?: boolean;
  academyName?: string;
}

export function AcademyLogo({
  compact = false,
  lightText = false,
  academyName = "أكاديمية الأستاذ محمد الفقي",
}: AcademyLogoProps) {
  return (
    <div className="inline-flex items-center gap-2 sm:gap-3 select-none min-w-0">
      {/* Luxury Navy + Gold + Turquoise Academic Crest */}
      <svg
        width={compact ? 34 : 40}
        height={compact ? 34 : 40}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label={academyName}
        className="shrink-0 drop-shadow-sm sm:w-11 sm:h-11"
      >
        <defs>
          <linearGradient id="crestNavy" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0A192F" />
            <stop offset="100%" stopColor="#14325D" />
          </linearGradient>
          <linearGradient id="crestGold" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5DC84" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#B88E14" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#crestNavy)" stroke="url(#crestGold)" strokeWidth="2.5" />
        {/* Open Book */}
        <path
          d="M15 24C21 21 27 22 32 26C37 22 43 21 49 24V44C43 41 37 42 32 46C27 42 21 41 15 44V24Z"
          fill="#0F2342"
          stroke="url(#crestGold)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M32 26V46" stroke="url(#crestGold)" strokeWidth="2" />
        {/* Pen Nib / Beacon of Excellence */}
        <path
          d="M32 12L36.5 20.5L32 24L27.5 20.5L32 12Z"
          fill="#14B8A6"
          stroke="#F5DC84"
          strokeWidth="1.4"
        />
        <circle cx="32" cy="18" r="1.5" fill="#FFFFFF" />
      </svg>

      <div className="flex flex-col leading-tight min-w-0">
        <span
          className={`font-extrabold tracking-tight truncate ${
            compact ? "text-xs sm:text-sm" : "text-xs sm:text-sm 2xl:text-base"
          } ${lightText ? "text-white" : "text-[#0A192F] dark:text-white"}`}
        >
          {academyName}
        </span>
        {!compact && (
          <span className="hidden 2xl:block text-[11px] font-medium text-[#B8911E] dark:text-[#F3D778] truncate">
            نرتقي بالعلم، ونصنع التميز.
          </span>
        )}
      </div>
    </div>
  );
}
