import { promises as fs } from "fs";
import path from "path";

export interface GenerateArticleCoverOptions {
  title: string;
  slug: string;
  category?: string;
  reviewedBy?: string;
  reviewerRole?: string;
}

/**
 * Generates an authoritative, 1200x630 vector-sharp SVG cover banner
 * tailored for enterprise CTOs, OpenGraph previews, and Google Discover cards.
 */
export function createArticleCoverSvg({
  title,
  category = "AGENTIC AI & SWARMS",
  reviewedBy = "Devsinh Vaghela",
  reviewerRole = "Founder & Project Lead",
}: {
  title: string;
  category?: string;
  reviewedBy?: string;
  reviewerRole?: string;
}): string {
  const width = 1200;
  const height = 630;

  // Split title into clean lines (max 3 lines, ~32 characters each)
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

  const cleanCategory = category.toUpperCase().replace(/&/g, "&amp;");
  const cleanReviewer = reviewedBy.replace(/&/g, "&amp;");
  const cleanRole = reviewerRole.replace(/&/g, "&amp;");

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <!-- Dark Tech Canvas Gradients -->
    <radialGradient id="neuralGlow" cx="75%" cy="20%" r="70%">
      <stop offset="0%" stop-color="#4F46E5" stop-opacity="0.45" />
      <stop offset="50%" stop-color="#0284C7" stop-opacity="0.2" />
      <stop offset="100%" stop-color="#030611" stop-opacity="0" />
    </radialGradient>

    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#030611" />
      <stop offset="50%" stop-color="#070C1E" />
      <stop offset="100%" stop-color="#0B132B" />
    </linearGradient>

    <linearGradient id="textGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#38BDF8" />
      <stop offset="50%" stop-color="#818CF8" />
      <stop offset="100%" stop-color="#C084FC" />
    </linearGradient>

    <filter id="cardShadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#000000" flood-opacity="0.6" />
    </filter>
  </defs>

  <!-- Canvas Background -->
  <rect width="${width}" height="${height}" fill="url(#bgGrad)" />
  <rect width="${width}" height="${height}" fill="url(#neuralGlow)" />

  <!-- Subtle Architectural Grid Pattern -->
  <g opacity="0.05" stroke="#FFFFFF" stroke-width="1">
    <line x1="0" y1="157" x2="${width}" y2="157" />
    <line x1="0" y1="315" x2="${width}" y2="315" />
    <line x1="0" y1="472" x2="${width}" y2="472" />
    <line x1="300" y1="0" x2="300" y2="${height}" />
    <line x1="600" y1="0" x2="600" y2="${height}" />
    <line x1="900" y1="0" x2="900" y2="${height}" />
  </g>

  <!-- Technical Circuit & Graph Nodes Motif -->
  <g transform="translate(940, 80)" opacity="0.35">
    <circle cx="100" cy="100" r="85" stroke="url(#textGrad)" stroke-width="2" fill="none" />
    <circle cx="100" cy="100" r="55" stroke="#38BDF8" stroke-width="1.5" stroke-dasharray="8 6" fill="none" />
    <polygon points="100,25 175,145 25,145" stroke="#818CF8" stroke-width="1.5" fill="none" />
    <circle cx="100" cy="100" r="14" fill="#38BDF8" />
    <line x1="100" y1="25" x2="100" y2="100" stroke="#38BDF8" stroke-width="2" />
    <line x1="100" y1="100" x2="175" y2="145" stroke="#818CF8" stroke-width="2" />
    <line x1="100" y1="100" x2="25" y2="145" stroke="#C084FC" stroke-width="2" />
  </g>

  <!-- Top Category Pill -->
  <g transform="translate(70, 65)">
    <rect width="280" height="38" rx="19" fill="#0B132B" stroke="#38BDF8" stroke-width="1.5" opacity="0.95" />
    <circle cx="20" cy="19" r="5" fill="#38BDF8" />
    <text x="36" y="24" fill="#38BDF8" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" letter-spacing="2">
      ${cleanCategory}
    </text>
  </g>

  <!-- Main Headline Typography -->
  <g transform="translate(70, 230)">
    ${displayLines
      .map(
        (line, idx) => `
      <text x="0" y="${idx * 48}" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="40" font-weight="900" letter-spacing="-0.5">
        ${line.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}
      </text>
    `
      )
      .join("")}

    <!-- Secondary Architectural Subhead -->
    <text x="0" y="${displayLines.length * 48 + 24}" fill="url(#textGrad)" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="700" letter-spacing="1">
      ENTERPRISE ARCHITECTURE &amp; PRODUCTION BLUEPRINT
    </text>
  </g>

  <!-- Bottom E-E-A-T Reviewer & Corporate Footer -->
  <g transform="translate(0, ${height - 90})">
    <rect width="${width}" height="90" fill="#030611" opacity="0.92" />
    <line x1="0" y1="0" x2="${width}" y2="0" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="1" />

    <!-- Left: Company Identity -->
    <g transform="translate(70, 26)">
      <text x="0" y="20" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="900" letter-spacing="0.5">
        XPERT WEB SOLUTION
      </text>
      <text x="0" y="38" fill="#94A3B8" font-family="monospace" font-size="12">
        xpertwebsolution.com/insights
      </text>
    </g>

    <!-- Right: Verified Reviewer (E-E-A-T Compliance Badge) -->
    <g transform="translate(${width - 450}, 24)">
      <rect width="380" height="42" rx="8" fill="#0B132B" stroke="#4F46E5" stroke-width="1" />
      <!-- Shield Icon SVG -->
      <path d="M 22 13 L 30 16 L 30 25 C 30 30 22 34 22 34 C 22 34 14 30 14 25 L 14 16 Z" fill="none" stroke="#38BDF8" stroke-width="1.8" />
      <text x="38" y="21" fill="#38BDF8" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="800" letter-spacing="1">
        VERIFIED TECHNICAL REVIEW
      </text>
      <text x="38" y="35" fill="#E2E8F0" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700">
        ${cleanReviewer} • ${cleanRole}
      </text>
    </g>
  </g>
</svg>
`.trim();
}

/**
 * Synthesizes and writes the 1200x630 branded SVG cover to public/img/insights/[slug].svg
 * Returns the public asset URL path.
 */
export async function generateAndSaveArticleCover(
  options: GenerateArticleCoverOptions
): Promise<string> {
  const publicDir = path.join(process.cwd(), "public", "img", "insights");
  await fs.mkdir(publicDir, { recursive: true });

  const svgContent = createArticleCoverSvg({
    title: options.title,
    category: options.category || "TECHNOLOGY INSIGHTS",
    reviewedBy: options.reviewedBy || "Devsinh Vaghela",
    reviewerRole: options.reviewerRole || "Founder & Project Lead",
  });

  const fileName = `${options.slug}.svg`;
  const filePath = path.join(publicDir, fileName);

  await fs.writeFile(filePath, svgContent, "utf8");

  return `/img/insights/${fileName}`;
}
