import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const topic = searchParams.get("topic") || "summary";

  const titles: Record<string, { title: string; body: string }> = {
    "nominal-sentence": {
      title: "ملخص الجملة الاسمية وأنواع الخبر — أكاديمية الأستاذ محمد الفقي",
      body: "تتكون الجملة الاسمية من المبتدأ والخبر. المبتدأ اسم مرفوع يُبدأ به الكلام، والخبر يتمم المعنى. علامات الرفع: الضمة للمفرد وجمع التكسير وجمع المؤنث السالم، الألف للمثنى، الواو لجمع المذكر السالم والأسماء الخمسة.",
    },
    "grammar-marks": {
      title: "ورقة عمل: علامات الإعراب الأصلية والفرعية — أكاديمية الأستاذ محمد الفقي",
      body: "العلامات الأصلية: الضمة للرفع، الفتحة للنصب، الكسرة للجر، السكون للجزم. العلامات الفرعية: الألف والواو وثبوت النون في الرفع، الياء والألف والكسرة في النصب، الياء والفتحة في الجر.",
    },
    "imla-guide": {
      title: "مذكرة قواعد الإملاء الشاملة — أكاديمية الأستاذ محمد الفقي",
      body: "همزة القطع تُنطق وتُكتب دائمًا (أ، إ)، أما همزة الوصل فتُكتب ألفًا بلا همزة (ا). عند كتابة الهمزة المتوسطة نوازن بين حركتها وحركة ما قبلها وفق سلم الحركات: الكسرة ← الضمة ← الفتحة ← السكون.",
    },
    "final-review": {
      title: "المراجعة النهائية في الفهم القرائي والبلاغة — أكاديمية الأستاذ محمد الفقي",
      body: "تعتمد مهارة الفهم القرائي على تحديد الفكرة الرئيسة واستنتاج العلاقات السببية والضمنية، بينما يرتكز التذوق البلاغي على فهم التشبيه والاستعارة والكناية والمحسنات البديعية.",
    },
  };

  const doc = titles[topic] || titles["nominal-sentence"];
  const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<title>${doc.title}</title>
<style>
  body { font-family: 'Segoe UI', Tahoma, sans-serif; padding: 40px; max-width: 820px; margin: auto; color: #0A192F; line-height: 1.9; }
  .header { border-bottom: 3px solid #D4AF37; padding-bottom: 16px; margin-bottom: 24px; }
  .brand { color: #0D9488; font-weight: bold; font-size: 14px; }
  h1 { margin: 8px 0 0; font-size: 24px; }
  .box { background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 12px; padding: 24px; }
  .print-btn { margin-top: 24px; background: #0A192F; color: #F3D778; border: 0; padding: 10px 20px; border-radius: 8px; cursor: pointer; font-weight: bold; }
  @media print { .print-btn { display: none; } }
</style>
</head>
<body>
  <div class="header">
    <div class="brand">أكاديمية الأستاذ محمد الفقي • نرتقي بالعلم، ونصنع التميز</div>
    <h1>${doc.title}</h1>
  </div>
  <div class="box">${doc.body}</div>
  <button class="print-btn" onclick="window.print()">طباعة / حفظ كـ PDF</button>
</body>
</html>`;

  return new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
