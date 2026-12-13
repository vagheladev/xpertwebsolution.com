const fs = require('fs');
const mysql = require('mysql2/promise');

const SERVICES_DATA = [
  {
    page_key: "service_agentic_ai",
    path: "/services/agentic-ai",
    meta_title: "Agentic AI Development Services | Autonomous Multi-Agent Systems",
    meta_description: "Enterprise Agentic AI development: autonomous multi-agent systems, cyclic task graphs, tool-calling agents, and zero-hallucination enterprise automation.",
    canonical_url: "https://xpertwebsolution.com/services/agentic-ai",
    focus_keyword: "Agentic AI Development",
    secondary_keywords: ["Autonomous AI Agents", "Multi-Agent Swarms", "LangGraph Engineering", "Enterprise RAG"],
    schema_type: "Service"
  },
  {
    page_key: "service_ai_automation",
    path: "/services/ai-automation",
    meta_title: "Enterprise AI Automation Services | Workflow & Document Automation",
    meta_description: "Transform business operations with end-to-end AI automation services: intelligent document extraction, automated reconciliation, and API orchestration.",
    canonical_url: "https://xpertwebsolution.com/services/ai-automation",
    focus_keyword: "AI Automation Services",
    secondary_keywords: ["Intelligent Document Processing", "Workflow Automation", "Robotic Process Automation", "Business Process Automation"],
    schema_type: "Service"
  },
  {
    page_key: "service_custom_software",
    path: "/services/custom-software",
    meta_title: "Custom Software Development Services | Enterprise Software Engineering",
    meta_description: "Enterprise custom software engineering: mission-critical SaaS platforms, high-throughput microservices, real-time analytics, and secure cloud architectures.",
    canonical_url: "https://xpertwebsolution.com/services/custom-software",
    focus_keyword: "Custom Software Development",
    secondary_keywords: ["Bespoke Software Engineering", "Cloud Native Software", "Enterprise SaaS Development", "Custom Business Applications"],
    schema_type: "Service"
  },
  {
    page_key: "service_pharmacy_erp",
    path: "/services/pharmacy-erp",
    meta_title: "Cloud Pharmacy ERP Software | Billing, Expiry & Batch Management",
    meta_description: "Next-generation cloud Pharmacy ERP software: automated batch & expiry tracking, Schedule H1 drug compliance, multi-branch POS, and wholesale billing.",
    canonical_url: "https://xpertwebsolution.com/services/pharmacy-erp",
    focus_keyword: "Pharmacy ERP Software",
    secondary_keywords: ["Pharmacy Management System", "Medical Store Billing Software", "Batch Expiry Tracking", "Pharma Inventory Software"],
    schema_type: "Service"
  },
  {
    page_key: "service_erp_development",
    path: "/services/erp-development",
    meta_title: "Enterprise ERP Software Development | Custom Cloud ERP Systems",
    meta_description: "Custom ERP software development for manufacturing, retail, and healthcare: unified inventory, financial ledgers, HRMS, and supply chain automation.",
    canonical_url: "https://xpertwebsolution.com/services/erp-development",
    focus_keyword: "ERP Software Development",
    secondary_keywords: ["Custom ERP Systems", "Enterprise Resource Planning", "Cloud ERP Solutions", "Manufacturing ERP"],
    schema_type: "Service"
  },
  {
    page_key: "service_ai_chatbots",
    path: "/services/ai-chatbots",
    meta_title: "AI Chatbot Development Services | Conversational AI & WhatsApp Bots",
    meta_description: "Enterprise conversational AI & chatbot engineering: context-grounded customer service agents, WhatsApp bot integrations, and CRM-connected assistants.",
    canonical_url: "https://xpertwebsolution.com/services/ai-chatbots",
    focus_keyword: "AI Chatbot Development",
    secondary_keywords: ["Conversational AI", "WhatsApp Business Bot", "Customer Support AI", "LLM Chatbot Integration"],
    schema_type: "Service"
  },
  {
    page_key: "service_dedicated_developers",
    path: "/services/dedicated-developers",
    meta_title: "Hire Dedicated Software Developers | Full Stack & AI Engineers",
    meta_description: "Hire vetted dedicated full-stack developers, AI engineers, and cloud architects: flexible engagement models, agile sprints, and seamless team augmentation.",
    canonical_url: "https://xpertwebsolution.com/services/dedicated-developers",
    focus_keyword: "Hire Dedicated Developers",
    secondary_keywords: ["Dedicated Software Engineers", "Hire AI Developers", "Staff Augmentation", "Remote Developers India"],
    schema_type: "Service"
  },
  {
    page_key: "service_web_development",
    path: "/services/web-development",
    meta_title: "Enterprise Web Application Development | Next.js & React SaaS",
    meta_description: "High-performance web application development: Next.js App Router, reactive React platforms, distributed databases, and lightning-fast Core Web Vitals.",
    canonical_url: "https://xpertwebsolution.com/services/web-development",
    focus_keyword: "Web Application Development",
    secondary_keywords: ["Next.js Web Development", "Enterprise Web Apps", "Custom SaaS Applications", "Full Stack Web Development"],
    schema_type: "Service"
  }
];

async function main() {
  console.log("=== Seeding Step 10: 8 Dedicated Service Landing Pages into MySQL ===");

  const envContent = fs.readFileSync('/var/www/xpertwebsolution.com/.env', 'utf8');
  const env = Object.fromEntries(
    envContent.split('\n')
      .map(l => l.trim())
      .filter(l => l && !l.startsWith('#') && l.includes('='))
      .map(l => {
        const idx = l.indexOf('=');
        return [l.substring(0, idx).trim(), l.substring(idx + 1).trim().replace(/^["']|["']$/g, '')];
      })
  );

  const connection = await mysql.createConnection({
    host: env.DB_HOST || '127.0.0.1',
    user: env.DB_USER || 'pma_admin',
    password: env.DB_PASSWORD,
    database: env.DB_NAME || 'xwsai_db'
  });

  for (const item of SERVICES_DATA) {
    await connection.query(
      `INSERT INTO seo_pages
         (page_key, locale, path, meta_title, meta_description, canonical_url, focus_keyword, secondary_keywords, schema_type, robots_index, robots_follow, is_published)
       VALUES (?, 'en', ?, ?, ?, ?, ?, ?, ?, 1, 1, 1)
       ON DUPLICATE KEY UPDATE
         meta_title = VALUES(meta_title),
         meta_description = VALUES(meta_description),
         canonical_url = VALUES(canonical_url),
         focus_keyword = VALUES(focus_keyword),
         secondary_keywords = VALUES(secondary_keywords),
         is_published = 1`,
      [
        item.page_key,
        item.path,
        item.meta_title,
        item.meta_description,
        item.canonical_url,
        item.focus_keyword,
        JSON.stringify(item.secondary_keywords),
        item.schema_type
      ]
    );

    // Also register into seo_keywords if not already present
    await connection.query(
      `INSERT INTO seo_keywords (keyword, target_page, search_intent, priority, status)
       VALUES (?, ?, 'commercial', 5, 'active')
       ON DUPLICATE KEY UPDATE target_page = VALUES(target_page)`,
      [item.focus_keyword, item.path]
    );

    console.log(`✓ Seeded service page: ${item.path} ("${item.focus_keyword}")`);
  }

  const [count] = await connection.query("SELECT COUNT(*) as total_pages FROM seo_pages WHERE is_published = 1");
  console.log(`\nTotal Published SEO Pages in Database: ${count[0].total_pages}`);

  await connection.end();
  console.log("Step 10 MySQL seeding completed successfully!");
}

main().catch(err => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
