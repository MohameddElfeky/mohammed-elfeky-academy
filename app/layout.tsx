import type { Metadata } from "next";
import { Cairo, Tajawal, Amiri } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCurrentUser, getAcademySettings } from "@/lib/session";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-cairo",
});

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
  variable: "--font-tajawal",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
});

export const metadata: Metadata = {
  title: {
    default: "أكاديمية الأستاذ محمد الفقي | نرتقي بالعلم، ونصنع التميز",
    template: "%s | أكاديمية الأستاذ محمد الفقي",
  },
  description:
    "منصة أكاديمية الأستاذ محمد الفقي التعليمية (Mohammed El-Feky Academy) - تعليم تفاعلي، دروس مشروحة، اختبارات إلكترونية ذكية، ومتابعة مستمرة لجميع المراحل الدراسية.",
  keywords: [
    "أكاديمية الأستاذ محمد الفقي",
    "Mohammed El-Feky Academy",
    "منصة تعليمية",
    "اللغة العربية",
    "النحو والصرف",
    "اختبارات إلكترونية",
    "دروس تفاعلية",
  ],
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();
  const settings = getAcademySettings();

  const themePreset = settings.themePreset || "royal-navy";
  const fontStyle = settings.fontStyle || "cairo";
  const customStyle = {
    "--brand-primary": settings.customColors?.primary || "#0A192F",
    "--brand-accent": settings.customColors?.accent || "#D4AF37",
    "--brand-secondary": settings.customColors?.secondary || "#14B8A6",
  } as React.CSSProperties;

  return (
    <html
      lang="ar"
      dir="rtl"
      data-theme-preset={themePreset}
      data-font-style={fontStyle}
      style={customStyle}
      suppressHydrationWarning
      className={`${cairo.variable} ${tajawal.variable} ${amiri.variable}`}
    >
      <body className="min-h-screen flex flex-col antialiased">
        <ThemeProvider>
          <Navbar user={user} academyName={settings.academyNameAr} />
          <main className="flex-1">{children}</main>
          <Footer settings={settings} />
        </ThemeProvider>
      </body>
    </html>
  );
}
