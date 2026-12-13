const mysql = require('mysql2/promise');

async function migrateSeoTables() {
  console.log("=== PHASE 3 MODULE 1: SEO DATABASE INITIALIZATION ===");

  const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'pma_admin',
    password: process.env.DB_PASSWORD || 'MyNewStrongPass123!',
    database: process.env.DB_NAME || 'xwsai_db',
    waitForConnections: true,
    connectionLimit: 5,
  });

  const connection = await pool.getConnection();

  try {
    console.log("Connected to MySQL database. Creating isolated SEO tables...");

    // 1. seo_pages
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`seo_pages\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`page_key\` VARCHAR(100) NOT NULL,
        \`locale\` VARCHAR(10) NOT NULL DEFAULT 'en',
        \`path\` VARCHAR(255) NOT NULL,
        \`meta_title\` VARCHAR(255) NOT NULL,
        \`meta_description\` TEXT NOT NULL,
        \`canonical_url\` VARCHAR(255) DEFAULT NULL,
        \`focus_keyword\` VARCHAR(150) DEFAULT NULL,
        \`secondary_keywords\` JSON DEFAULT NULL,
        \`og_title\` VARCHAR(255) DEFAULT NULL,
        \`og_description\` TEXT DEFAULT NULL,
        \`og_image\` VARCHAR(255) DEFAULT '/og-image.png',
        \`twitter_card\` VARCHAR(50) DEFAULT 'summary_large_image',
        \`robots_index\` TINYINT(1) DEFAULT 1,
        \`robots_follow\` TINYINT(1) DEFAULT 1,
        \`schema_type\` VARCHAR(100) DEFAULT 'WebPage',
        \`custom_schema\` JSON DEFAULT NULL,
        \`is_published\` TINYINT(1) DEFAULT 1,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY \`uq_page_locale\` (\`page_key\`, \`locale\`),
        INDEX \`idx_locale\` (\`locale\`),
        INDEX \`idx_path\` (\`path\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log("✓ Table seo_pages created / verified.");

    // 2. seo_keywords
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`seo_keywords\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`keyword\` VARCHAR(255) NOT NULL UNIQUE,
        \`search_intent\` ENUM('informational', 'commercial', 'transactional', 'navigational') DEFAULT 'commercial',
        \`target_country\` VARCHAR(10) DEFAULT 'IN',
        \`target_language\` VARCHAR(10) DEFAULT 'en',
        \`target_page\` VARCHAR(255) DEFAULT NULL,
        \`priority\` INT DEFAULT 1,
        \`status\` ENUM('active', 'tracking', 'ranking', 'paused') DEFAULT 'active',
        \`notes\` TEXT DEFAULT NULL,
        \`last_reviewed_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log("✓ Table seo_keywords created / verified.");

    // 3. seo_keyword_pages
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`seo_keyword_pages\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`keyword_id\` INT NOT NULL,
        \`page_key\` VARCHAR(100) NOT NULL,
        \`relevance_score\` INT DEFAULT 100,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY \`uq_kw_page\` (\`keyword_id\`, \`page_key\`),
        FOREIGN KEY (\`keyword_id\`) REFERENCES \`seo_keywords\`(\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log("✓ Table seo_keyword_pages created / verified.");

    // 4. seo_redirects
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`seo_redirects\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`source_url\` VARCHAR(255) NOT NULL UNIQUE,
        \`destination_url\` VARCHAR(255) NOT NULL,
        \`http_status\` INT DEFAULT 301,
        \`is_active\` TINYINT(1) DEFAULT 1,
        \`hit_count\` INT DEFAULT 0,
        \`notes\` TEXT DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX \`idx_source\` (\`source_url\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log("✓ Table seo_redirects created / verified.");

    // 5. seo_audit_runs
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`seo_audit_runs\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`run_timestamp\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`total_pages_checked\` INT DEFAULT 0,
        \`passed_checks\` INT DEFAULT 0,
        \`warnings_count\` INT DEFAULT 0,
        \`critical_count\` INT DEFAULT 0,
        \`score\` INT DEFAULT 100,
        \`audit_summary\` JSON DEFAULT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log("✓ Table seo_audit_runs created / verified.");

    // 6. seo_audit_issues
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`seo_audit_issues\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`run_id\` INT NOT NULL,
        \`page_url\` VARCHAR(255) NOT NULL,
        \`issue_type\` VARCHAR(100) NOT NULL,
        \`severity\` ENUM('critical', 'warning', 'recommendation', 'passed') DEFAULT 'warning',
        \`description\` TEXT NOT NULL,
        \`recommendation\` TEXT DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (\`run_id\`) REFERENCES \`seo_audit_runs\`(\`id\`) ON DELETE CASCADE,
        INDEX \`idx_run_severity\` (\`run_id\`, \`severity\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log("✓ Table seo_audit_issues created / verified.");

    // 7. seo_integrations
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`seo_integrations\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`provider\` VARCHAR(50) NOT NULL UNIQUE,
        \`property_id\` VARCHAR(100) DEFAULT NULL,
        \`property_name\` VARCHAR(150) DEFAULT NULL,
        \`client_id\` VARCHAR(255) DEFAULT NULL,
        \`client_secret_encrypted\` TEXT DEFAULT NULL,
        \`access_token_encrypted\` TEXT DEFAULT NULL,
        \`refresh_token_encrypted\` TEXT DEFAULT NULL,
        \`token_expiry\` DATETIME DEFAULT NULL,
        \`is_connected\` TINYINT(1) DEFAULT 0,
        \`last_synced_at\` DATETIME DEFAULT NULL,
        \`sync_status\` VARCHAR(50) DEFAULT 'idle',
        \`last_error\` TEXT DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log("✓ Table seo_integrations created / verified.");

    // 8. seo_conversion_events
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`seo_conversion_events\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`event_name\` VARCHAR(100) NOT NULL,
        \`page_path\` VARCHAR(255) NOT NULL,
        \`traffic_source\` VARCHAR(100) DEFAULT 'organic',
        \`utm_source\` VARCHAR(100) DEFAULT NULL,
        \`utm_medium\` VARCHAR(100) DEFAULT NULL,
        \`utm_campaign\` VARCHAR(100) DEFAULT NULL,
        \`session_id\` VARCHAR(100) DEFAULT NULL,
        \`ip_address\` VARCHAR(50) DEFAULT NULL,
        \`payload\` JSON DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX \`idx_event_time\` (\`event_name\`, \`created_at\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log("✓ Table seo_conversion_events created / verified.");

    // =========================================================================
    // SEED INITIAL SEO PAGES (English, Hindi, Gujarati)
    // =========================================================================
    console.log("Seeding core SEO metadata records into seo_pages...");

    const initialPages = [
      {
        page_key: "home",
        locale: "en",
        path: "/",
        meta_title: "XPERT WEB SOLUTION — AI Development | Agentic AI | Custom Software",
        meta_description: "We help businesses transform ideas into intelligent digital products through AI development, Agentic AI, custom software engineering, and business automation.",
        canonical_url: "https://xpertwebsolution.com/",
        focus_keyword: "AI Development",
        secondary_keywords: ["Agentic AI", "Custom Software Development", "Enterprise Automation"],
        schema_type: "Organization",
      },
      {
        page_key: "home",
        locale: "hi",
        path: "/hi",
        meta_title: "XPERT WEB SOLUTION — एआई विकास | एजेंटिक एआई | कस्टम सॉफ्टवेयर",
        meta_description: "हम व्यवसायों को एआई विकास, एजेंटिक एआई, कस्टम सॉफ्टवेयर इंजीनियरिंग और स्वचालन के माध्यम से बुद्धिमान उत्पादों में बदलने में मदद करते हैं।",
        canonical_url: "https://xpertwebsolution.com/hi",
        focus_keyword: "एआई विकास",
        secondary_keywords: ["एजेंटिक एआई", "कस्टम सॉफ्टवेयर", "बिजनेस ऑटोमेशन"],
        schema_type: "Organization",
      },
      {
        page_key: "home",
        locale: "gu",
        path: "/gu",
        meta_title: "XPERT WEB SOLUTION — એઆઈ ડેવલપમેન્ટ | એજેન્ટિક એઆઈ | સોફ્ટવેર એન્જિનિયરિંગ",
        meta_description: "અમે આર્ટિફિશિયલ ઇન્ટેલિજન્સ, એજેન્ટિક એઆઈ, કસ્ટમ સોફ્ટવેર અને બિઝનેસ ઓટોમેશન દ્વારા વ્યવસાયોને સશક્ત બનાવીએ છીએ.",
        canonical_url: "https://xpertwebsolution.com/gu",
        focus_keyword: "એઆઈ ડેવલપમેન્ટ",
        secondary_keywords: ["એજેન્ટિક એઆઈ", "સોફ્ટવેર કંપની", "બિઝનેસ ઓટોમેશન"],
        schema_type: "Organization",
      },
      {
        page_key: "ai_solutions",
        locale: "en",
        path: "/ai-solutions",
        meta_title: "AI & Agentic AI Solutions — Autonomous Swarms, Enterprise RAG & Automation",
        meta_description: "Explore enterprise Agentic AI development, multi-agent systems, zero-hallucination RAG pipelines, intelligent document processing, and custom LLM engineering.",
        canonical_url: "https://xpertwebsolution.com/ai-solutions",
        focus_keyword: "Agentic AI Development",
        secondary_keywords: ["Multi-Agent Swarms", "Enterprise RAG", "Intelligent Document Processing"],
        schema_type: "Service",
      },
      {
        page_key: "services",
        locale: "en",
        path: "/services",
        meta_title: "Enterprise AI & Custom Software Engineering Services | XPERT WEB SOLUTION",
        meta_description: "Comprehensive software engineering: Autonomous Agentic Workflows, Enterprise RAG, Next.js Web Platforms, Cloud ERPs, and Cloud Hosting.",
        canonical_url: "https://xpertwebsolution.com/services",
        focus_keyword: "Custom Software Engineering Services",
        secondary_keywords: ["Web Application Development", "ERP Development", "DevOps Services"],
        schema_type: "Service",
      },
      {
        page_key: "products",
        locale: "en",
        path: "/products",
        meta_title: "Enterprise Software Products & ERP Systems | XPERT WEB SOLUTION",
        meta_description: "Ready-to-deploy, customizable ERP, CRM, hospital HMS, school campus suite, and pharmacy billing software platforms.",
        canonical_url: "https://xpertwebsolution.com/products",
        focus_keyword: "Enterprise Software Products",
        secondary_keywords: ["School ERP", "Pharmacy Management Software", "Enterprise CRM"],
        schema_type: "SoftwareApplication",
      },
      {
        page_key: "projects",
        locale: "en",
        path: "/projects",
        meta_title: "Software & AI Case Studies Portfolio | XPERT WEB SOLUTION",
        meta_description: "Explore real-world software platforms, autonomous AI integrations, and enterprise web applications engineered and deployed worldwide.",
        canonical_url: "https://xpertwebsolution.com/projects",
        focus_keyword: "Software Development Portfolio",
        secondary_keywords: ["AI Case Studies", "Enterprise Web Apps"],
        schema_type: "WebPage",
      },
      {
        page_key: "insights",
        locale: "en",
        path: "/insights",
        meta_title: "Technology Insights & AI Engineering Research | XPERT WEB SOLUTION",
        meta_description: "In-depth technical research, engineering architecture blueprints, and insights on Agentic AI, Enterprise RAG, and Next.js platforms.",
        canonical_url: "https://xpertwebsolution.com/insights",
        focus_keyword: "AI Engineering Research",
        secondary_keywords: ["Agentic AI Swarms", "Enterprise RAG Architecture"],
        schema_type: "Article",
      },
      {
        page_key: "contact",
        locale: "en",
        path: "/contact",
        meta_title: "Contact Us & Project Architecture Consultation | XPERT WEB SOLUTION",
        meta_description: "Connect directly with senior software architects for technical feasibility evaluations, project scoping, and enterprise milestone quotes.",
        canonical_url: "https://xpertwebsolution.com/contact",
        focus_keyword: "Contact Software Engineers",
        secondary_keywords: ["Request Software Quote", "AI Architecture Consultation"],
        schema_type: "ContactPage",
      },
      {
        page_key: "about",
        locale: "en",
        path: "/about",
        meta_title: "About Us & Engineering Leadership | XPERT WEB SOLUTION",
        meta_description: "Meet the senior architects, AI engineers, and technology leaders behind XPERT WEB SOLUTION. Engineering scalable digital platforms worldwide.",
        canonical_url: "https://xpertwebsolution.com/about",
        focus_keyword: "About Xpert Web Solution",
        secondary_keywords: ["Software Company Leadership", "Senior Software Architects"],
        schema_type: "AboutPage",
      },
      // 8 Service Landing Pages
      {
        page_key: "service_agentic_ai",
        locale: "en",
        path: "/services/agentic-ai",
        meta_title: "Agentic AI Development Services | Autonomous Agents & Swarms",
        meta_description: "Architect goal-driven autonomous AI agents with LangGraph orchestration, schema-validated tool calling, and human-in-the-loop escalation.",
        canonical_url: "https://xpertwebsolution.com/services/agentic-ai",
        focus_keyword: "Agentic AI Development Services",
        secondary_keywords: ["Autonomous AI Agents", "Multi-Agent Systems", "LangGraph Engineering"],
        schema_type: "Service",
      },
      {
        page_key: "service_ai_automation",
        locale: "en",
        path: "/services/ai-automation",
        meta_title: "AI Business Automation Services | Intelligent Workflows & OCR",
        meta_description: "Eliminate manual operational bottlenecks with intelligent document parsing, automated financial reconciliation, and decision engines.",
        canonical_url: "https://xpertwebsolution.com/services/ai-automation",
        focus_keyword: "AI Business Automation Services",
        secondary_keywords: ["Intelligent Workflow Automation", "AI Document Processing"],
        schema_type: "Service",
      },
      {
        page_key: "service_custom_software",
        locale: "en",
        path: "/services/custom-software",
        meta_title: "Custom Software Development Company | Enterprise Platforms",
        meta_description: "Tailored software engineering for high-concurrency enterprise workflows, modern microservices, and low-latency databases.",
        canonical_url: "https://xpertwebsolution.com/services/custom-software",
        focus_keyword: "Custom Software Development Company",
        secondary_keywords: ["Bespoke Enterprise Software", "Software Architecture"],
        schema_type: "Service",
      },
      {
        page_key: "service_pharmacy_erp",
        locale: "en",
        path: "/services/pharmacy-erp",
        meta_title: "Pharmacy ERP Software Development | Medical Store & Billing POS",
        meta_description: "Specialized pharmacy software with batch number tracking, expiry date alerts, wholesale billing, and GST compliance.",
        canonical_url: "https://xpertwebsolution.com/services/pharmacy-erp",
        focus_keyword: "Pharmacy ERP Software",
        secondary_keywords: ["Medical Store Billing Software", "Pharmacy Inventory POS"],
        schema_type: "SoftwareApplication",
      },
      {
        page_key: "service_erp_development",
        locale: "en",
        path: "/services/erp-development",
        meta_title: "Custom ERP Software Development Services | Enterprise Systems",
        meta_description: "Build integrated ERP suites for multi-branch inventory, general ledgers, human resource payroll, and supply chains.",
        canonical_url: "https://xpertwebsolution.com/services/erp-development",
        focus_keyword: "Custom ERP Software Development",
        secondary_keywords: ["Enterprise ERP Systems", "Cloud ERP Solutions"],
        schema_type: "Service",
      },
      {
        page_key: "service_ai_chatbots",
        locale: "en",
        path: "/services/ai-chatbots",
        meta_title: "Contextual AI Chatbot Development | WhatsApp & Web Assistants",
        meta_description: "Deploy omnichannel conversational bots powered by private LLMs, WhatsApp Cloud API, and live enterprise database lookup.",
        canonical_url: "https://xpertwebsolution.com/services/ai-chatbots",
        focus_keyword: "AI Chatbot Development Services",
        secondary_keywords: ["WhatsApp AI Bot", "Customer Support Chatbot"],
        schema_type: "Service",
      },
      {
        page_key: "service_dedicated_developers",
        locale: "en",
        path: "/services/dedicated-developers",
        meta_title: "Hire Dedicated Software Developers & AI Engineers | Full-Stack Pods",
        meta_description: "Scale your engineering team with dedicated senior full-stack Next.js, Python AI, and cloud architects working in your timezone.",
        canonical_url: "https://xpertwebsolution.com/services/dedicated-developers",
        focus_keyword: "Hire Dedicated Software Developers",
        secondary_keywords: ["Hire AI Engineers", "Dedicated Development Team"],
        schema_type: "Service",
      },
      {
        page_key: "service_web_development",
        locale: "en",
        path: "/services/web-development",
        meta_title: "Next.js Web Application Development Services | React & Edge SSR",
        meta_description: "High-speed, SEO-optimized web applications engineered with Next.js App Router, React 19, TypeScript, and sub-second edge rendering.",
        canonical_url: "https://xpertwebsolution.com/services/web-development",
        focus_keyword: "Next.js Web Application Development",
        secondary_keywords: ["React Web Apps", "Full-Stack Web Engineering"],
        schema_type: "Service",
      },
    ];

    for (const p of initialPages) {
      await connection.query(`
        INSERT INTO \`seo_pages\` (
          \`page_key\`, \`locale\`, \`path\`, \`meta_title\`, \`meta_description\`,
          \`canonical_url\`, \`focus_keyword\`, \`secondary_keywords\`, \`schema_type\`, \`is_published\`
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
        ON DUPLICATE KEY UPDATE
          \`path\` = VALUES(\`path\`),
          \`meta_title\` = VALUES(\`meta_title\`),
          \`meta_description\` = VALUES(\`meta_description\`),
          \`canonical_url\` = VALUES(\`canonical_url\`),
          \`focus_keyword\` = VALUES(\`focus_keyword\`),
          \`secondary_keywords\` = VALUES(\`secondary_keywords\`),
          \`schema_type\` = VALUES(\`schema_type\`)
      `, [
        p.page_key,
        p.locale,
        p.path,
        p.meta_title,
        p.meta_description,
        p.canonical_url,
        p.focus_keyword,
        JSON.stringify(p.secondary_keywords),
        p.schema_type,
      ]);
    }
    console.log(`✓ Seeded ${initialPages.length} SEO page records.`);

    // =========================================================================
    // SEED INITIAL TARGET KEYWORDS
    // =========================================================================
    console.log("Seeding core target keywords into seo_keywords...");

    const initialKeywords = [
      { keyword: "AI Development Company", search_intent: "commercial", target_country: "IN", target_page: "/ai-solutions", priority: 5 },
      { keyword: "Agentic AI Development", search_intent: "transactional", target_country: "IN", target_page: "/services/agentic-ai", priority: 5 },
      { keyword: "Custom Software Development Services", search_intent: "commercial", target_country: "IN", target_page: "/services/custom-software", priority: 5 },
      { keyword: "Pharmacy ERP Software", search_intent: "transactional", target_country: "IN", target_page: "/services/pharmacy-erp", priority: 4 },
      { keyword: "School Management ERP", search_intent: "commercial", target_country: "IN", target_page: "/products/school-erp", priority: 4 },
      { keyword: "Next.js Web Development Services", search_intent: "commercial", target_country: "IN", target_page: "/services/web-development", priority: 4 },
      { keyword: "Hire Dedicated Developers India", search_intent: "transactional", target_country: "IN", target_page: "/services/dedicated-developers", priority: 5 },
      { keyword: "Enterprise RAG Systems", search_intent: "informational", target_country: "IN", target_page: "/ai-solutions", priority: 4 },
    ];

    for (const kw of initialKeywords) {
      await connection.query(`
        INSERT INTO \`seo_keywords\` (\`keyword\`, \`search_intent\`, \`target_country\`, \`target_page\`, \`priority\`, \`status\`)
        VALUES (?, ?, ?, ?, ?, 'active')
        ON DUPLICATE KEY UPDATE
          \`search_intent\` = VALUES(\`search_intent\`),
          \`target_page\` = VALUES(\`target_page\`),
          \`priority\` = VALUES(\`priority\`)
      `, [kw.keyword, kw.search_intent, kw.target_country, kw.target_page, kw.priority]);
    }
    console.log(`✓ Seeded ${initialKeywords.length} target keywords.`);

    // =========================================================================
    // SEED INITIAL INTEGRATIONS PLACEHOLDERS
    // =========================================================================
    await connection.query(`
      INSERT INTO \`seo_integrations\` (\`provider\`, \`property_name\`, \`is_connected\`, \`sync_status\`)
      VALUES
        ('google_search_console', 'https://xpertwebsolution.com/', 0, 'idle'),
        ('google_analytics_4', 'Xpert Web Solution GA4', 0, 'idle')
      ON DUPLICATE KEY UPDATE \`property_name\` = VALUES(\`property_name\`);
    `);
    console.log("✓ Seeded SEO integration providers.");

    console.log("=== PHASE 3 MODULE 1 DATABASE INITIALIZATION COMPLETED SUCCESSFULLY ===");
  } catch (error) {
    console.error("Migration error:", error);
    process.exit(1);
  } finally {
    connection.release();
    await pool.end();
  }
}

migrateSeoTables();
