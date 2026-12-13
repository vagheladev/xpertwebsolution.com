import { NextRequest, NextResponse } from "next/server";
import { generateAndSaveMarketingImage } from "@/lib/marketing-images";
import { createMarketingImage } from "@/lib/marketing-db";
import { logAudit } from "@/lib/db";
import { ImageAspectRatio } from "@/types/marketing";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const actorName = request.headers.get("x-actor-name") || "Admin";

    const title = body.title || "Next-Gen Agentic AI & Custom Enterprise Systems";
    const category = body.category || "ENTERPRISE AI";
    const ratio = (body.aspectRatio as ImageAspectRatio | "both") || "both";
    const themeStyle = body.themeStyle || "cyber_neural";
    const contentId = body.contentId ? parseInt(body.contentId, 10) : undefined;

    const generatedImages: any[] = [];

    if (ratio === "1:1" || ratio === "both") {
      const imgSquare = await generateAndSaveMarketingImage({
        contentId,
        title,
        category,
        aspectRatio: "1:1",
        themeStyle,
      });
      const newId = await createMarketingImage(imgSquare);
      generatedImages.push({ id: newId, ...imgSquare });
    }

    if (ratio === "16:9" || ratio === "both") {
      const imgLandscape = await generateAndSaveMarketingImage({
        contentId,
        title,
        category,
        aspectRatio: "16:9",
        themeStyle,
      });
      const newId = await createMarketingImage(imgLandscape);
      generatedImages.push({ id: newId, ...imgLandscape });
    }

    await logAudit({
      userName: actorName,
      action: "GENERATE_MARKETING_IMAGE",
      module: "ai_marketing",
      details: `Generated ${generatedImages.length} branded visual assets for: "${title}"`,
    });

    return NextResponse.json({
      success: true,
      message: `Generated ${generatedImages.length} image asset(s) successfully`,
      images: generatedImages,
    });
  } catch (error: any) {
    console.error("POST /api/marketing/images/generate error:", error);
    return NextResponse.json(
      { success: false, error: "Image generation failed", details: error.message },
      { status: 500 }
    );
  }
}
