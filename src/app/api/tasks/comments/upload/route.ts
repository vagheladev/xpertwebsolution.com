import fs from "fs";
import path from "path";
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

const ALLOWED_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".txt",
  ".csv",
  ".zip",
]);

const MAX_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ success: false, message: "No file uploaded." }, { status: 400 });
    }
    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, message: "File exceeds 15 MB limit." },
        { status: 400 }
      );
    }

    const origName = file.name || "attachment";
    const ext = path.extname(origName).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        {
          success: false,
          message: `Unsupported file type (${ext || "unknown"}). Allowed: images, PDF, DOC/DOCX, XLS/XLSX, TXT, CSV, ZIP.`,
        },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads", "task-comments");
    fs.mkdirSync(uploadDir, { recursive: true });

    const safeBase = path
      .basename(origName, ext)
      .replace(/[^a-zA-Z0-9._-]+/g, "_")
      .slice(0, 60);
    const storedName = `${Date.now()}_${crypto.randomBytes(4).toString("hex")}_${safeBase}${ext}`;
    const fullPath = path.join(uploadDir, storedName);

    const bytes = await file.arrayBuffer();
    fs.writeFileSync(fullPath, Buffer.from(bytes));

    return NextResponse.json({
      success: true,
      attachment: {
        name: origName,
        url: `/uploads/task-comments/${storedName}`,
        mimeType: file.type || "application/octet-stream",
        size: file.size,
      },
    });
  } catch (err: any) {
    console.error("POST /api/tasks/comments/upload error:", err);
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
