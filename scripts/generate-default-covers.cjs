const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, '..', 'public', 'img', 'insights');
fs.mkdirSync(publicDir, { recursive: true });

function createSvg({ title, category, reviewer = "Devsinh Vaghela" }) {
  const width = 1200;
  const height = 630;
  const words = title.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length <= 32) {
      cur = (cur + ' ' + w).trim();
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  const displayLines = lines.slice(0, 3);

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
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
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bgGrad)" />
  <rect width="${width}" height="${height}" fill="url(#neuralGlow)" />
  <g opacity="0.05" stroke="#FFFFFF" stroke-width="1">
    <line x1="0" y1="157" x2="${width}" y2="157" />
    <line x1="0" y1="315" x2="${width}" y2="315" />
    <line x1="0" y1="472" x2="${width}" y2="472" />
    <line x1="300" y1="0" x2="300" y2="${height}" />
    <line x1="600" y1="0" x2="600" y2="${height}" />
    <line x1="900" y1="0" x2="900" y2="${height}" />
  </g>
  <g transform="translate(940, 80)" opacity="0.35">
    <circle cx="100" cy="100" r="85" stroke="url(#textGrad)" stroke-width="2" fill="none" />
    <circle cx="100" cy="100" r="55" stroke="#38BDF8" stroke-width="1.5" stroke-dasharray="8 6" fill="none" />
    <polygon points="100,25 175,145 25,145" stroke="#818CF8" stroke-width="1.5" fill="none" />
    <circle cx="100" cy="100" r="14" fill="#38BDF8" />
  </g>
  <g transform="translate(70, 65)">
    <rect width="280" height="38" rx="19" fill="#0B132B" stroke="#38BDF8" stroke-width="1.5" opacity="0.95" />
    <circle cx="20" cy="19" r="5" fill="#38BDF8" />
    <text x="36" y="24" fill="#38BDF8" font-family="system-ui, sans-serif" font-size="12" font-weight="800" letter-spacing="2">
      ${category.toUpperCase()}
    </text>
  </g>
  <g transform="translate(70, 230)">
    ${displayLines.map((line, idx) => `
      <text x="0" y="${idx * 48}" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="40" font-weight="900" letter-spacing="-0.5">
        ${line.replace(/&/g, '&amp;')}
      </text>
    `).join('')}
    <text x="0" y="${displayLines.length * 48 + 24}" fill="url(#textGrad)" font-family="system-ui, sans-serif" font-size="18" font-weight="700" letter-spacing="1">
      ENTERPRISE ARCHITECTURE &amp; PRODUCTION BLUEPRINT
    </text>
  </g>
  <g transform="translate(0, ${height - 90})">
    <rect width="${width}" height="90" fill="#030611" opacity="0.92" />
    <line x1="0" y1="0" x2="${width}" y2="0" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="1" />
    <g transform="translate(70, 26)">
      <text x="0" y="20" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="16" font-weight="900" letter-spacing="0.5">
        XPERT WEB SOLUTION
      </text>
      <text x="0" y="38" fill="#94A3B8" font-family="monospace" font-size="12">
        xpertwebsolution.com/insights
      </text>
    </g>
    <g transform="translate(${width - 450}, 24)">
      <rect width="380" height="42" rx="8" fill="#0B132B" stroke="#4F46E5" stroke-width="1" />
      <text x="20" y="21" fill="#38BDF8" font-family="system-ui, sans-serif" font-size="11" font-weight="800" letter-spacing="1">
        VERIFIED TECHNICAL REVIEW
      </text>
      <text x="20" y="35" fill="#E2E8F0" font-family="system-ui, sans-serif" font-size="12" font-weight="700">
        ${reviewer} • Founder &amp; Project Lead
      </text>
    </g>
  </g>
</svg>
`.trim();
}

const defaults = [
  { file: 'agentic-ai.svg', title: 'Architecting Autonomous Multi-Agent Swarms for Complex Enterprise Workflows', category: 'Agentic AI' },
  { file: 'enterprise-rag.svg', title: 'Zero-Hallucination Enterprise RAG: Hybrid Vector Search & Re-Ranking', category: 'Enterprise AI & RAG' },
  { file: 'web-perf.svg', title: 'Next.js 15 Turbopack Architecture: Benchmarking High-Concurrency Portals', category: 'Web Engineering' },
  { file: 'pharmacy-erp.svg', title: 'Cloud Pharmacy ERP Software: Automated FEFO & Schedule H1 Architecture', category: 'Cloud Pharmacy ERP' },
  { file: 'erp-architecture.svg', title: 'Modernizing Monoliths into Cloud-Native Enterprise Resource Planning', category: 'Enterprise ERP' },
];

for (const d of defaults) {
  const content = createSvg(d);
  fs.writeFileSync(path.join(publicDir, d.file), content, 'utf8');
  console.log(`Generated: public/img/insights/${d.file}`);
}
