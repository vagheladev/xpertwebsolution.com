import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".xls",
  ".xlsx",
  ".csv",
  ".txt",
  ".rtf",
  ".odt",
  ".ppt",
  ".pptx",
  ".zip",
]);

const BLOCKED_EXTENSIONS = new Set([
  ".exe",
  ".bat",
  ".cmd",
  ".sh",
  ".ps1",
  ".msi",
  ".dll",
  ".js",
  ".mjs",
  ".cjs",
  ".php",
  ".py",
  ".rb",
]);

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No resume file was uploaded." },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ext || BLOCKED_EXTENSIONS.has(ext) || !ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        {
          success: false,
          error: `Unsupported file format (${ext || "unknown"}). Allowed formats: .pdf, .doc, .docx, .jpg, .png, .webp, .xls, .xlsx, .csv, .txt, .rtf, .odt, .zip`,
        },
        { status: 400 }
      );
    }

    const MAX_SIZE = 25 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error: "File size exceeds the 25MB limit. Please upload a smaller file.",
        },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = path.join(process.cwd(), "public/uploads/resumes");
    await fs.mkdir(uploadDir, { recursive: true });

    const baseName = path
      .basename(file.name, ext)
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "-")
      .slice(0, 50);

    const uniqueFileName = `${baseName || "resume"}-${Date.now()}${ext}`;
    const filePath = path.join(uploadDir, uniqueFileName);

    await fs.writeFile(filePath, buffer);

    const publicUrl = `/uploads/resumes/${uniqueFileName}`;

    let formattedSize = `${(file.size / 1024).toFixed(1)} KB`;
    if (file.size >= 1024 * 1024) {
      formattedSize = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;
    }

    let docType = "Document";
    if (ext === ".pdf") docType = "PDF";
    else if (ext === ".doc" || ext === ".docx" || ext === ".odt" || ext === ".rtf")
      docType = "Word";
    else if ([".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext))
      docType = "Image";
    else if ([".xls", ".xlsx", ".csv"].includes(ext)) docType = "Excel";

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName: uniqueFileName,
      originalName: file.name,
      extension: ext,
      docType,
      size: file.size,
      formattedSize,
    });
  } catch (error: any) {
    console.error("POST /api/career/upload error:", error.message);
    return NextResponse.json(
      { success: false, error: "Resume upload failed: " + error.message },
      { status: 500 }
    );
  }
}
