import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const type = (formData.get("type") as string) || "photo"; // "photo" or "resume"

    if (!file) {
      return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Determine subfolder and sanitized filename
    const isResume = type === "resume" || file.type.includes("pdf") || file.name.endsWith(".pdf") || file.name.endsWith(".docx");
    const subfolder = isResume ? "public/uploads/resumes" : "public/uploads/team";
    const publicUrlPrefix = isResume ? "/uploads/resumes" : "/uploads/team";

    const uploadDir = path.join(process.cwd(), subfolder);
    await fs.mkdir(uploadDir, { recursive: true });

    // Clean filename with timestamp to prevent collisions
    const ext = path.extname(file.name) || (isResume ? ".pdf" : ".jpg");
    const baseName = path
      .basename(file.name, ext)
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "-");
    const uniqueFileName = `${baseName}-${Date.now()}${ext}`;
    const filePath = path.join(uploadDir, uniqueFileName);

    await fs.writeFile(filePath, buffer);

    const publicUrl = `${publicUrlPrefix}/${uniqueFileName}`;
    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName: uniqueFileName,
      originalName: file.name,
      size: file.size,
    });
  } catch (error: any) {
    console.error("POST /api/team/upload error:", error.message);
    return NextResponse.json(
      { success: false, error: "File upload failed", details: error.message },
      { status: 500 }
    );
  }
}
