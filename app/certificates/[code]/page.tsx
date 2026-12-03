import React from "react";
import { notFound } from "next/navigation";
import { Award } from "lucide-react";
import { getDb } from "@/lib/db";
import { PrintButton } from "@/components/PrintButton";

export const dynamic = "force-dynamic";

export default async function CertificateViewPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const db = getDb();

  const cert = db
    .prepare(
      `SELECT c.*, u.name as student_name
       FROM certificates c
       JOIN users u ON u.id = c.user_id
       WHERE c.code = ?`
    )
    .get(code) as
    | {
        title: string;
        course_or_subject: string;
        issue_date: string;
        code: string;
        student_name: string;
      }
    | undefined;

  if (!cert) notFound();

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <div className="flex justify-end no-print">
        <PrintButton label="طباعة / حفظ الشهادة PDF" />
      </div>

      <div className="rounded-3xl border-8 border-double border-[#D4AF37] bg-white text-[#0A192F] p-10 sm:p-16 text-center shadow-2xl space-y-6">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#0A192F] text-[#D4AF37] flex items-center justify-center">
          <Award className="w-9 h-9" />
        </div>
        <div className="text-sm font-extrabold text-[#0D9488] tracking-wide">
          أكاديمية الأستاذ محمد الفقي • نرتقي بالعلم، ونصنع التميز
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold font-serif">
          {cert.title}
        </h1>
        <p className="text-base text-slate-600">
          تشهد إدارة أكاديمية الأستاذ محمد الفقي بأن الطالب / الطالبة:
        </p>
        <div className="text-3xl font-extrabold text-[#B8911E]">
          {cert.student_name}
        </div>
        <p className="text-base text-slate-700 max-w-xl mx-auto leading-relaxed">
          قد أتم متطلبات الإتقان والنجاح في: <strong>{cert.course_or_subject}</strong> بكل جدارة وتميز.
        </p>

        <div className="pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600">
          <div>
            <div className="font-bold">تاريخ الإصدار</div>
            <div className="mt-1">{cert.issue_date}</div>
          </div>
          <div>
            <div className="font-bold">اعتماد الأكاديمية</div>
            <div className="mt-1 font-extrabold text-[#0A192F]">
              الأستاذ محمد الفقي
            </div>
          </div>
          <div>
            <div className="font-bold">رمز التحقق</div>
            <div className="mt-1 font-mono font-bold" dir="ltr">
              {cert.code}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
