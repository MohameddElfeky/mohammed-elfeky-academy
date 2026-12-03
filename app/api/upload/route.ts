import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { hasRole } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!hasRole(user, ["admin", "teacher"])) {
      return NextResponse.json(
        { error: "غير مصرح برفع الملفات" },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "لم يتم اختيار ملف" }, { status: 400 });
    }

    const maxBytes = 100 * 1024 * 1024; // 100 MB
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: "حجم الملف يتجاوز الحد الأقصى المسموح (100 ميجابايت)" },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase();
    const allowed = [
      ".pdf",
      ".ppt",
      ".pptx",
      ".doc",
      ".docx",
      ".mp4",
      ".webm",
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".svg",
    ];
    if (!allowed.includes(ext)) {
      return NextResponse.json(
        { error: `صيغة الملف غير مدعومة (${ext})` },
        { status: 400 }
      );
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    const targetPath = path.join(uploadsDir, safeName);
    const arrayBuffer = await file.arrayBuffer();
    fs.writeFileSync(targetPath, Buffer.from(arrayBuffer));

    return NextResponse.json({
      url: `/uploads/${safeName}`,
      name: file.name,
      size: file.size,
      ext: ext.replace(".", "").toUpperCase(),
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: "حدث خطأ أثناء رفع الملف" },
      { status: 500 }
    );
  }
}
