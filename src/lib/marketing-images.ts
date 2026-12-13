import { promises as fs } from "fs";
import path from "path";
import { ImageAspectRatio, MarketingImage, MarketingSettings } from "@/types/marketing";
import { getMarketingSettings } from "@/lib/marketing-db";

export interface GenerateImageOptions {
  contentId?: number;
  title: string;
  category?: string;
  aspectRatio: ImageAspectRatio;
  themeStyle?: "cyber_neural" | "enterprise_blue" | "aurora_tech" | "minimal_dark";
}

// Generates high-DPI, vector-sharp SVG graphic with exact company branding
export function createSvgMarketingGraphic({
  title,
  category = "AGENTIC AI",
  aspectRatio,
  settings,
  themeStyle = "cyber_neural",
}: {
  title: string;
  category?: string;
  aspectRatio: ImageAspectRatio;
  settings: MarketingSettings;
  themeStyle?: string;
}): string {
  const isSquare = aspectRatio === "1:1";
  const width = isSquare ? 1080 : 1200;
  const height = isSquare ? 1080 : 630;

  // Split title into clean lines (max 3 lines, ~32 chars each)
  const words = title.split(" ");
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    if ((currentLine + " " + word).trim().length <= 32) {
      currentLine = (currentLine + " " + word).trim();
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);
  const displayLines = lines.slice(0, 3);

  // Theme palettes
  let gradientDef = `
    <radialGradient id="mesh" cx="20%" cy="15%" r="75%">
      <stop offset="0%" stop-color="#0284C7" stop-opacity="0.45" />
      <stop offset="45%" stop-color="#38BDF8" stop-opacity="0.15" />
      <stop offset="100%" stop-color="#030611" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="primaryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#030611" />
      <stop offset="50%" stop-color="#0B132B" />
      <stop offset="100%" stop-color="#070C1E" />
    </linearGradient>
    <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#38BDF8" />
      <stop offset="100%" stop-color="#818CF8" />
    </linearGradient>
  `;

  if (themeStyle === "aurora_tech") {
    gradientDef = `
      <radialGradient id="mesh" cx="80%" cy="20%" r="80%">
        <stop offset="0%" stop-color="#8B5CF6" stop-opacity="0.4" />
        <stop offset="50%" stop-color="#3B82F6" stop-opacity="0.2" />
        <stop offset="100%" stop-color="#030611" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="primaryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#050814" />
        <stop offset="100%" stop-color="#0D1129" />
      </linearGradient>
      <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#A855F7" />
        <stop offset="100%" stop-color="#60A5FA" />
      </linearGradient>
    `;
  }

  // Watermark coordinates
  const isBottom = settings.watermark_position.includes("bottom");
  const isRight = settings.watermark_position.includes("right");
  const wmX = isRight ? width - 220 : 50;
  const wmY = isBottom ? height - 70 : 60;

  // Title vertical centering
  const titleStartY = isSquare ? 420 : 250;
  const titleLineHeight = isSquare ? 54 : 46;
  const titleFontSize = isSquare ? 44 : 38;

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    ${gradientDef}
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="30" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>

  <!-- Background Base -->
  <rect width="${width}" height="${height}" fill="url(#primaryGrad)" />
  <rect width="${width}" height="${height}" fill="url(#mesh)" />

  <!-- Subtle Architectural Grid Pattern -->
  <g opacity="0.06" stroke="#FFFFFF" stroke-width="1">
    <line x1="0" y1="${height * 0.25}" x2="${width}" y2="${height * 0.25}" />
    <line x1="0" y1="${height * 0.5}" x2="${width}" y2="${height * 0.5}" />
    <line x1="0" y1="${height * 0.75}" x2="${width}" y2="${height * 0.75}" />
    <line x1="${width * 0.25}" y1="0" x2="${width * 0.25}" y2="${height}" />
    <line x1="${width * 0.5}" y1="0" x2="${width * 0.5}" y2="${height}" />
    <line x1="${width * 0.75}" y1="0" x2="${width * 0.75}" y2="${height}" />
  </g>

  <!-- Top Decorative Category Pill -->
  <g transform="translate(60, 60)">
    <rect width="260" height="36" rx="18" fill="#0B132B" stroke="#38BDF8" stroke-width="1.5" opacity="0.9" />
    <circle cx="20" cy="18" r="5" fill="#38BDF8" />
    <text x="36" y="23" fill="#38BDF8" font-family="${settings.font_family}" font-size="12" font-weight="800" letter-spacing="2">
      ${category.toUpperCase()}
    </text>
  </g>

  <!-- High-Tech Geometric Graphic Motif -->
  <g transform="translate(${width - 240}, ${isSquare ? 200 : 90})" opacity="0.25">
    <circle cx="100" cy="100" r="90" stroke="url(#accentGrad)" stroke-width="2" fill="none" />
    <circle cx="100" cy="100" r="60" stroke="#38BDF8" stroke-width="1" stroke-dasharray="8 6" fill="none" />
    <polygon points="100,30 170,140 30,140" stroke="#FFFFFF" stroke-width="1.5" fill="none" />
    <circle cx="100" cy="100" r="14" fill="#38BDF8" />
  </g>

  <!-- Main Headline Typography -->
  <g transform="translate(60, ${titleStartY})">
    ${displayLines
      .map(
        (line, idx) => `
      <text x="0" y="${idx * titleLineHeight}" fill="#FFFFFF" font-family="${settings.font_family}" font-size="${titleFontSize}" font-weight="900" letter-spacing="-0.5">
        ${line.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}
      </text>
    `
      )
      .join("")}

    <!-- Secondary Tagline -->
    <text x="0" y="${displayLines.length * titleLineHeight + 25}" fill="url(#accentGrad)" font-family="${settings.font_family}" font-size="18" font-weight="700" letter-spacing="1">
      ENTERPRISE ARCHITECTURE &amp; AUTOMATION
    </text>
  </g>

  <!-- Bottom Corporate Footer Overlay -->
  <g transform="translate(0, ${height - 90})">
    <!-- Footer Bar Background -->
    <rect width="${width}" height="90" fill="#030611" opacity="0.88" />
    <line x1="0" y1="0" x2="${width}" y2="0" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="1" />

    <!-- Left: Company Identity -->
    <g transform="translate(60, 26)">
      <text x="0" y="20" fill="#FFFFFF" font-family="${settings.font_family}" font-size="16" font-weight="900" letter-spacing="0.5">
        ${settings.company_name}
      </text>
      <text x="0" y="38" fill="#94A3B8" font-family="monospace" font-size="12">
        ${settings.website_url.replace(/^https?:\/\//, "").replace(/\/$/, "")}
      </text>
    </g>

    <!-- Center: Verified Phone (IST) -->
    <g transform="translate(${width * 0.45}, 26)">
      <text x="0" y="20" fill="#38BDF8" font-family="${settings.font_family}" font-size="11" font-weight="800" letter-spacing="1">
        SUPPORT &amp; CONSULTING
      </text>
      <text x="0" y="38" fill="#F8FAFC" font-family="monospace" font-size="13" font-weight="700">
        ${settings.contact_phone}
      </text>
    </g>
  </g>

  <!-- Watermark Badge (if enabled) -->
  ${
    settings.watermark_enabled
      ? `
  <g transform="translate(${wmX}, ${wmY})" opacity="${settings.watermark_opacity}">
    <rect width="180" height="42" rx="10" fill="#0B132B" stroke="#FFFFFF" stroke-opacity="0.2" stroke-width="1" />
    <text x="14" y="26" fill="#38BDF8" font-family="${settings.font_family}" font-size="12" font-weight="800" letter-spacing="1">
      XPERT WEB SOLUTION
    </text>
  </g>
  `
      : ""
  }
</svg>
`.trim();
}

export async function generateAndSaveMarketingImage(
  options: GenerateImageOptions
): Promise<Omit<MarketingImage, "id" | "created_at">> {
  const settings = await getMarketingSettings();
  const isSquare = options.aspectRatio === "1:1";
  const width = isSquare ? 1080 : 1200;
  const height = isSquare ? 1080 : 630;

  const svgContent = createSvgMarketingGraphic({
    title: options.title,
    category: options.category || "AI SOFTWARE",
    aspectRatio: options.aspectRatio,
    settings,
    themeStyle: options.themeStyle || "cyber_neural",
  });

  // Ensure public/uploads/marketing exists
  const uploadDir = path.join(process.cwd(), "public", "uploads", "marketing");
  await fs.mkdir(uploadDir, { recursive: true });

  const timestamp = Date.now();
  const slug = options.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 30);
  const ratioLabel = isSquare ? "1x1" : "16x9";
  const fileName = `marketing-${ratioLabel}-${slug}-${timestamp}.svg`;
  const filePathOnDisk = path.join(uploadDir, fileName);

  await fs.writeFile(filePathOnDisk, svgContent, "utf8");

  const publicUrl = `/uploads/marketing/${fileName}`;
  const fileSize = Buffer.byteLength(svgContent, "utf8");

  return {
    content_id: options.contentId || null,
    title: `${options.title} (${options.aspectRatio})`,
    prompt: `Theme: ${options.themeStyle || "cyber_neural"} | Category: ${options.category || "AI Software"}`,
    aspect_ratio: options.aspectRatio,
    width,
    height,
    file_path: publicUrl,
    thumbnail_url: publicUrl,
    has_watermark: settings.watermark_enabled,
    has_brand_overlay: true,
    file_size_bytes: fileSize,
    mime_type: "image/svg+xml",
    is_approved: false,
  };
}
