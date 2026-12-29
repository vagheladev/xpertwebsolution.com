import { queryDb, executeDb } from '@/lib/db';

let schemaInitialized = false;

export async function ensureVoiceAssistantSchema(): Promise<void> {
  if (schemaInitialized) return;

  // 1. ai_assistant_settings
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_assistant_settings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      ai_enabled TINYINT(1) DEFAULT 1,
      voice_enabled TINYINT(1) DEFAULT 1,
      text_enabled TINYINT(1) DEFAULT 1,
      auto_welcome_display TINYINT(1) DEFAULT 1,
      auto_audio_after_interaction TINYINT(1) DEFAULT 1,
      welcome_message TEXT NULL,
      welcome_voice VARCHAR(120) DEFAULT 'default',
      ai_voice_selection VARCHAR(120) DEFAULT 'en-IN',
      ai_voice_speed DECIMAL(4,2) DEFAULT 1.00,
      ai_voice_pitch DECIMAL(4,2) DEFAULT 1.00,
      default_language VARCHAR(20) DEFAULT 'en',
      supported_languages_json JSON NULL,
      response_length VARCHAR(30) DEFAULT 'concise',
      response_tone VARCHAR(50) DEFAULT 'professional_friendly',
      enable_lead_collection TINYINT(1) DEFAULT 1,
      enable_conversation_storage TINYINT(1) DEFAULT 1,
      enable_audio_recording TINYINT(1) DEFAULT 1,
      enable_transcript_storage TINYINT(1) DEFAULT 1,
      enable_email_reports TINYINT(1) DEFAULT 1,
      enable_word_export TINYINT(1) DEFAULT 1,
      session_timeout_minutes INT DEFAULT 30,
      max_conversation_minutes INT DEFAULT 60,
      audio_retention_days INT DEFAULT 90,
      conversation_retention_days INT DEFAULT 365,
      default_email_recipient VARCHAR(180) DEFAULT 'dev@xpertwebsolution.com',
      cc_emails VARCHAR(500) NULL,
      bcc_emails VARCHAR(500) NULL,
      email_send_mode VARCHAR(30) DEFAULT 'session_end',
      ai_provider_config_json TEXT NULL,
      stt_provider_config_json TEXT NULL,
      tts_provider_config_json TEXT NULL,
      status VARCHAR(30) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL DEFAULT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 2. ai_company_profiles
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_company_profiles (
      id INT AUTO_INCREMENT PRIMARY KEY,
      company_name VARCHAR(180) NOT NULL,
      website_url VARCHAR(255) NOT NULL,
      profile TEXT NULL,
      background TEXT NULL,
      experience VARCHAR(255) NULL,
      services_summary TEXT NULL,
      development_capabilities TEXT NULL,
      technologies_used TEXT NULL,
      vision TEXT NULL,
      mission TEXT NULL,
      business_locations TEXT NULL,
      contact_info TEXT NULL,
      official_emails TEXT NULL,
      status VARCHAR(30) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL DEFAULT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 3. ai_owner_profiles
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_owner_profiles (
      id INT AUTO_INCREMENT PRIMARY KEY,
      owner_name VARCHAR(180) NOT NULL,
      designation VARCHAR(180) NULL,
      professional_background TEXT NULL,
      software_dev_experience TEXT NULL,
      technical_expertise TEXT NULL,
      business_experience TEXT NULL,
      company_responsibilities TEXT NULL,
      management_profile TEXT NULL,
      approved_biography TEXT NULL,
      status VARCHAR(30) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL DEFAULT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 4. ai_services
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_services (
      id INT AUTO_INCREMENT PRIMARY KEY,
      service_name VARCHAR(180) NOT NULL,
      description TEXT NULL,
      features_json JSON NULL,
      technologies_json JSON NULL,
      benefits TEXT NULL,
      project_examples TEXT NULL,
      service_url VARCHAR(255) NULL,
      faqs_json JSON NULL,
      is_active TINYINT(1) DEFAULT 1,
      status VARCHAR(30) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL DEFAULT NULL,
      INDEX idx_ai_services_active (is_active)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 5. ai_projects
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_projects (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_name VARCHAR(180) NOT NULL,
      description TEXT NULL,
      category VARCHAR(120) NULL,
      technologies_json JSON NULL,
      features_json JSON NULL,
      project_url VARCHAR(255) NULL,
      client_industry VARCHAR(120) NULL,
      project_status VARCHAR(60) DEFAULT 'completed',
      public_info TEXT NULL,
      is_active TINYINT(1) DEFAULT 1,
      status VARCHAR(30) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL DEFAULT NULL,
      INDEX idx_ai_projects_active (is_active)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 6. ai_faqs
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_faqs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      category VARCHAR(120) DEFAULT 'General',
      sort_order INT DEFAULT 0,
      is_active TINYINT(1) DEFAULT 1,
      status VARCHAR(30) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL DEFAULT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 7. ai_knowledge_base
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_knowledge_base (
      id INT AUTO_INCREMENT PRIMARY KEY,
      source_type ENUM('company','owner','service','project','faq','custom') NOT NULL DEFAULT 'custom',
      source_id INT NULL,
      title VARCHAR(255) NOT NULL,
      content TEXT NOT NULL,
      keywords TEXT NULL,
      embedding_or_search_vector TEXT NULL,
      is_active TINYINT(1) DEFAULT 1,
      status VARCHAR(30) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL DEFAULT NULL,
      INDEX idx_ai_kb_source (source_type, source_id),
      INDEX idx_ai_kb_active (is_active)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 8. ai_visitor_sessions
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_visitor_sessions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      session_id VARCHAR(64) NOT NULL UNIQUE,
      visitor_id VARCHAR(100) NOT NULL,
      ip_address VARCHAR(64) NULL,
      country VARCHAR(100) NULL,
      region_state VARCHAR(120) NULL,
      city VARCHAR(120) NULL,
      browser VARCHAR(120) NULL,
      os VARCHAR(120) NULL,
      device_type VARCHAR(60) NULL,
      entry_page VARCHAR(500) NULL,
      pages_visited_json JSON NULL,
      referrer_url VARCHAR(500) NULL,
      visitor_language VARCHAR(30) DEFAULT 'en',
      communication_type ENUM('voice','text','mixed') DEFAULT 'text',
      session_start_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      session_end_at TIMESTAMP NULL DEFAULT NULL,
      last_activity_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      duration_seconds INT DEFAULT 0,
      consent_status VARCHAR(60) DEFAULT 'pending',
      lead_status VARCHAR(60) DEFAULT 'none',
      session_status ENUM('active','completed','timed_out') DEFAULT 'active',
      status VARCHAR(30) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL DEFAULT NULL,
      INDEX idx_ai_vs_visitor (visitor_id),
      INDEX idx_ai_vs_status (session_status),
      INDEX idx_ai_vs_start (session_start_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 9. ai_conversations
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_conversations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      session_id VARCHAR(64) NOT NULL,
      visitor_id VARCHAR(100) NOT NULL,
      ai_intent VARCHAR(180) NULL,
      requirement_summary TEXT NULL,
      total_visitor_messages INT DEFAULT 0,
      total_ai_responses INT DEFAULT 0,
      language VARCHAR(20) DEFAULT 'en',
      status VARCHAR(40) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL DEFAULT NULL,
      INDEX idx_ai_conv_session (session_id),
      CONSTRAINT fk_ai_conv_session FOREIGN KEY (session_id) REFERENCES ai_visitor_sessions(session_id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 10. ai_conversation_messages
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_conversation_messages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      conversation_id INT NOT NULL,
      session_id VARCHAR(64) NOT NULL,
      sequence_number INT NOT NULL,
      sender ENUM('visitor','ai') NOT NULL,
      message_type ENUM('voice','text') NOT NULL DEFAULT 'text',
      message_text TEXT NOT NULL,
      kb_source_references_json JSON NULL,
      message_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      status VARCHAR(30) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL DEFAULT NULL,
      INDEX idx_ai_msg_conv (conversation_id, sequence_number),
      INDEX idx_ai_msg_session (session_id, sequence_number),
      CONSTRAINT fk_ai_msg_conv FOREIGN KEY (conversation_id) REFERENCES ai_conversations(id) ON DELETE CASCADE,
      CONSTRAINT fk_ai_msg_session FOREIGN KEY (session_id) REFERENCES ai_visitor_sessions(session_id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 11. ai_conversation_transcripts
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_conversation_transcripts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      message_id INT NOT NULL,
      session_id VARCHAR(64) NOT NULL,
      original_transcript TEXT NOT NULL,
      corrected_transcript TEXT NULL,
      corrected_by_user_id INT NULL,
      corrected_at TIMESTAMP NULL DEFAULT NULL,
      status VARCHAR(30) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL DEFAULT NULL,
      INDEX idx_ai_tr_msg (message_id),
      INDEX idx_ai_tr_session (session_id),
      CONSTRAINT fk_ai_tr_msg FOREIGN KEY (message_id) REFERENCES ai_conversation_messages(id) ON DELETE CASCADE,
      CONSTRAINT fk_ai_tr_session FOREIGN KEY (session_id) REFERENCES ai_visitor_sessions(session_id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 12. ai_conversation_audio
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_conversation_audio (
      id INT AUTO_INCREMENT PRIMARY KEY,
      message_id INT NOT NULL,
      session_id VARCHAR(64) NOT NULL,
      speaker ENUM('visitor','ai') NOT NULL,
      storage_path VARCHAR(500) NOT NULL,
      mime_type VARCHAR(100) DEFAULT 'audio/webm',
      duration_seconds DECIMAL(8,2) DEFAULT 0.00,
      is_original_recording TINYINT(1) DEFAULT 1,
      is_reconstructed TINYINT(1) DEFAULT 0,
      retention_expires_at TIMESTAMP NULL DEFAULT NULL,
      status VARCHAR(30) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL DEFAULT NULL,
      INDEX idx_ai_audio_msg (message_id),
      INDEX idx_ai_audio_session (session_id),
      CONSTRAINT fk_ai_audio_msg FOREIGN KEY (message_id) REFERENCES ai_conversation_messages(id) ON DELETE CASCADE,
      CONSTRAINT fk_ai_audio_session FOREIGN KEY (session_id) REFERENCES ai_visitor_sessions(session_id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 13. ai_customer_leads
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_customer_leads (
      id INT AUTO_INCREMENT PRIMARY KEY,
      session_id VARCHAR(64) NOT NULL,
      visitor_name VARCHAR(160) NULL,
      visitor_email VARCHAR(180) NULL,
      visitor_phone VARCHAR(60) NULL,
      company_name VARCHAR(180) NULL,
      industry VARCHAR(120) NULL,
      project_type VARCHAR(150) NULL,
      platform_needed VARCHAR(150) NULL,
      existing_website VARCHAR(255) NULL,
      expected_timeline VARCHAR(120) NULL,
      budget_notes TEXT NULL,
      lead_status VARCHAR(60) DEFAULT 'new',
      follow_up_status VARCHAR(60) DEFAULT 'pending',
      assigned_staff_id INT NULL,
      tags_json JSON NULL,
      status VARCHAR(30) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL DEFAULT NULL,
      INDEX idx_ai_lead_session (session_id),
      INDEX idx_ai_lead_status (lead_status, follow_up_status),
      CONSTRAINT fk_ai_lead_session FOREIGN KEY (session_id) REFERENCES ai_visitor_sessions(session_id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 14. ai_customer_requirements
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_customer_requirements (
      id INT AUTO_INCREMENT PRIMARY KEY,
      session_id VARCHAR(64) NOT NULL,
      lead_id INT NULL,
      requirement_summary TEXT NOT NULL,
      structured_requirements_json JSON NULL,
      visitor_confirmed_consent TINYINT(1) DEFAULT 0,
      status VARCHAR(30) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL DEFAULT NULL,
      INDEX idx_ai_req_session (session_id),
      CONSTRAINT fk_ai_req_session FOREIGN KEY (session_id) REFERENCES ai_visitor_sessions(session_id) ON DELETE CASCADE,
      CONSTRAINT fk_ai_req_lead FOREIGN KEY (lead_id) REFERENCES ai_customer_leads(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 15. ai_admin_notes
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_admin_notes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      session_id VARCHAR(64) NOT NULL,
      lead_id INT NULL,
      admin_user_id INT NULL,
      note_text TEXT NOT NULL,
      status VARCHAR(30) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL DEFAULT NULL,
      INDEX idx_ai_notes_session (session_id),
      CONSTRAINT fk_ai_notes_session FOREIGN KEY (session_id) REFERENCES ai_visitor_sessions(session_id) ON DELETE CASCADE,
      CONSTRAINT fk_ai_notes_lead FOREIGN KEY (lead_id) REFERENCES ai_customer_leads(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 16. ai_email_reports
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_email_reports (
      id INT AUTO_INCREMENT PRIMARY KEY,
      session_id VARCHAR(64) NOT NULL UNIQUE,
      recipient_email VARCHAR(180) NOT NULL,
      cc_emails VARCHAR(500) NULL,
      bcc_emails VARCHAR(500) NULL,
      subject VARCHAR(255) NOT NULL,
      body_html LONGTEXT NULL,
      docx_file_path VARCHAR(500) NULL,
      audio_attached TINYINT(1) DEFAULT 0,
      send_mode ENUM('immediate','session_end','daily_summary','manual_resend') DEFAULT 'session_end',
      delivery_status VARCHAR(40) DEFAULT 'pending',
      status VARCHAR(30) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL DEFAULT NULL,
      CONSTRAINT fk_ai_er_session FOREIGN KEY (session_id) REFERENCES ai_visitor_sessions(session_id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 17. ai_email_delivery_logs
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_email_delivery_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email_report_id INT NOT NULL,
      attempt_number INT NOT NULL DEFAULT 1,
      status ENUM('sent','failed','retrying') NOT NULL,
      error_message TEXT NULL,
      sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_ai_edl_report FOREIGN KEY (email_report_id) REFERENCES ai_email_reports(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 18. ai_conversation_audit_logs
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_conversation_audit_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      entity_type VARCHAR(80) NOT NULL,
      entity_id VARCHAR(100) NOT NULL,
      action ENUM('create','edit','transcript_correction','delete','export','resend_email') NOT NULL,
      performed_by_user_id INT NULL,
      old_data_json JSON NULL,
      new_data_json JSON NULL,
      status VARCHAR(30) DEFAULT 'logged',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_ai_audit_entity (entity_type, entity_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 19. ai_consent_records
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_consent_records (
      id INT AUTO_INCREMENT PRIMARY KEY,
      session_id VARCHAR(64) NOT NULL,
      visitor_id VARCHAR(100) NOT NULL,
      transcript_storage_consent TINYINT(1) DEFAULT 0,
      audio_recording_consent TINYINT(1) DEFAULT 0,
      lead_submission_consent TINYINT(1) DEFAULT 0,
      consent_text_version VARCHAR(40) DEFAULT 'v1.0',
      withdrawn_at TIMESTAMP NULL DEFAULT NULL,
      ip_address VARCHAR(64) NULL,
      status VARCHAR(30) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_ai_consent_session (session_id),
      CONSTRAINT fk_ai_consent_session FOREIGN KEY (session_id) REFERENCES ai_visitor_sessions(session_id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 20. ai_data_retention_logs
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_data_retention_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      action_type VARCHAR(80) NOT NULL,
      target_table VARCHAR(100) NOT NULL,
      records_deleted_count INT DEFAULT 0,
      audio_files_deleted_count INT DEFAULT 0,
      executed_by VARCHAR(120) DEFAULT 'system',
      executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      status VARCHAR(30) DEFAULT 'completed'
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 21. ai_dev_suggestions (Self-upgrade & daily improvement suggestions for Dev)
  await executeDb(`
    CREATE TABLE IF NOT EXISTS ai_dev_suggestions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      category ENUM('knowledge_gap','feature_idea','ux_improvement','google_trend') NOT NULL DEFAULT 'knowledge_gap',
      priority ENUM('high','medium','low') NOT NULL DEFAULT 'medium',
      source_question TEXT NULL,
      status ENUM('new','in_progress','implemented','dismissed') NOT NULL DEFAULT 'new',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_ai_dev_sug_status (status, priority)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await seedInitialVoiceAssistantData();
  schemaInitialized = true;
}

async function seedInitialVoiceAssistantData(): Promise<void> {
  // Seed default settings
  const settingsRows: any[] = await queryDb(`SELECT id FROM ai_assistant_settings LIMIT 1`);
  if (settingsRows.length === 0) {
    const defaultWelcome =
      "Welcome to Xpert Web Solution! We're delighted to have you here. I'm your AI-powered virtual assistant, and I'm here to help you explore our services, software development solutions, AI technologies, and business projects. You can ask me anything about our company, our services, our projects, or how we can help your business grow. You can speak to me or type your questions. How may I help you today?";
    await executeDb(
      `INSERT INTO ai_assistant_settings
       (welcome_message, supported_languages_json, default_email_recipient)
       VALUES (?, ?, ?)`,
      [defaultWelcome, JSON.stringify(['en', 'hi', 'gu']), 'dev@xpertwebsolution.com']
    );
  }

  // Seed company profile
  const companyRows: any[] = await queryDb(`SELECT id FROM ai_company_profiles LIMIT 1`);
  if (companyRows.length === 0) {
    await executeDb(
      `INSERT INTO ai_company_profiles
       (company_name, website_url, profile, background, experience, services_summary, development_capabilities, technologies_used, vision, mission, business_locations, contact_info, official_emails)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'Xpert Web Solution',
        'https://www.xpertwebsolution.com',
        'Xpert Web Solution is a full-stack software engineering, AI application development, and digital automation company delivering scalable web platforms, business ERPs, and intelligent customer workflows.',
        'Founded to bridge practical business operations with modern web and AI engineering, Xpert Web Solution serves businesses across India and global markets.',
        '12+ years of enterprise software architecture, web engineering, and AI automation experience.',
        'Website Development, Custom Software Development, AI Application Development, AI Automation, Business ERP, Pharmacy ERP, Database Apps, API Development, E-Commerce, Web Apps, SEO Solutions, Digital Marketing Automation, Workflow Automation, CRM, Cloud Apps, Maintenance & Support, and Custom Business Solutions.',
        'End-to-end architecture, Next.js/React frontend, Node.js/Python backends, MySQL/PostgreSQL databases, Agentic AI workflows, REST/GraphQL APIs, and Cloud DevOps.',
        'Next.js, React, TypeScript, Node.js, Python, MySQL, PostgreSQL, OpenAI, Google Gemini, Tailwind CSS, Docker, Nginx.',
        'To empower organizations of every size with intelligent, reliable, and scalable digital systems.',
        'Build practical, high-performance software and AI automation that measurably improves business efficiency.',
        '505 - Valam Hub, The Business Harbour, Near Kapurai Chowkdi, NH-8, Vadodara - 390024, Gujarat, India (Serving Global Clients)',
        'Phone: +91 84888 99089 | WhatsApp: +91 84888 99089',
        'dev@xpertwebsolution.com, sales@xpertwebsolution.com, hr@xpertwebsolution.com',
      ]
    );
  }

  // Seed owner profile (editable by Super Admin only)
  const ownerRows: any[] = await queryDb(`SELECT id FROM ai_owner_profiles LIMIT 1`);
  if (ownerRows.length === 0) {
    await executeDb(
      `INSERT INTO ai_owner_profiles
       (owner_name, designation, professional_background, software_dev_experience, technical_expertise, business_experience, company_responsibilities, management_profile, approved_biography)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'Dharmendrasinh Vaghela (Dev)',
        'Founder & Proprietor — Xpert Web Solution',
        'Senior Software Architect & AI Systems Engineer leading Xpert Web Solution in Vadodara, Gujarat, India.',
        '12+ years designing and delivering full-stack web applications, ERP platforms, database architectures, and AI-powered business automation.',
        'Full-Stack Architecture, Next.js, Node.js, MySQL, Cloud Infrastructure, AI Agents, SEO Intelligence Systems.',
        '12+ years managing client delivery, software consulting, and long-term enterprise support.',
        'Overall technical architecture, product strategy, client consulting, and engineering leadership.',
        'Hands-on technology leader focused on practical, maintainable business software.',
        'Dharmendrasinh Vaghela is the Founder & Proprietor of Xpert Web Solution, leading web, custom software, ERP, and AI automation projects from Vadodara, India.',
      ]
    );
  }

  // Seed the 17 required services
  const servicesRows: any[] = await queryDb(`SELECT id FROM ai_services LIMIT 1`);
  if (servicesRows.length === 0) {
    const requiredServices = [
      ['Website Development', 'Modern, fast, SEO-friendly corporate and business websites tailored to your brand.', ['Responsive UI', 'SEO Ready', 'Fast Load Speed'], ['Next.js', 'React', 'Tailwind CSS']],
      ['Custom Software Development', 'Tailor-made software applications built around your exact business workflows.', ['Custom Architecture', 'Role-Based Access', 'Scalable DB'], ['TypeScript', 'Node.js', 'MySQL']],
      ['AI Application Development', 'Production AI applications including RAG knowledge bases, voice assistants, and smart tools.', ['AI Chat & Voice', 'Document Intelligence', 'API Integration'], ['OpenAI', 'Gemini', 'Python']],
      ['AI Automation', 'Automated AI workflows that reduce manual operations across sales, support, and reporting.', ['Lead Triage', 'Automated Reports', 'Smart Notifications'], ['Node.js', 'AI Agents', 'Webhooks']],
      ['Business ERP', 'End-to-end Enterprise Resource Planning for billing, inventory, HR, and operations.', ['Inventory', 'Accounting & Invoicing', 'HR & Tasks'], ['Next.js', 'MySQL', 'PDF/Excel Export']],
      ['Pharmacy ERP', 'Specialized pharmacy software with batch/expiry tracking, GST billing, and stock alerts.', ['Batch & Expiry Tracking', 'GST Billing', 'Supplier Management'], ['Next.js', 'MySQL', 'Barcode Ready']],
      ['Database Apps', 'High-reliability relational database applications, migrations, and reporting portals.', ['Schema Design', 'Query Optimization', 'Automated Backups'], ['MySQL', 'PostgreSQL']],
      ['API Development', 'Secure REST and webhook APIs connecting web, mobile, and third-party platforms.', ['JWT/OAuth2', 'Rate Limiting', 'Swagger Docs'], ['Node.js', 'Next.js API', 'Python']],
      ['E-Commerce', 'Conversion-focused online stores with catalog management, cart, and payment gateways.', ['Product Catalog', 'Payment Gateway', 'Order Tracking'], ['Next.js', 'Razorpay/Stripe', 'MySQL']],
      ['Web Apps', 'Interactive SaaS and internal web portals accessible from desktop and mobile browsers.', ['Multi-Tenant', 'Real-Time Updates', 'Cloud Hosted'], ['React', 'Next.js', 'Tailwind']],
      ['SEO Solutions', 'Data-driven SEO rank tracking, keyword research, Search Console & GA4 reporting.', ['Rank Monitoring', 'Competitor Gap', 'Automated PDF Reports'], ['DataForSEO', 'GSC API', 'GA4']],
      ['Digital Marketing Automation', 'Scheduled campaigns, content calendars, and automated lead nurturing.', ['Content Calendar', 'Approval Workflows', 'Analytics'], ['Next.js', 'SMTP', 'AI']],
      ['Workflow Automation', 'Cron-based background jobs, automated invoicing, backups, and operational alerts.', ['Scheduled Jobs', 'Email & PDF', 'Audit Trails'], ['Node.js', 'Cron', 'Nodemailer']],
      ['CRM', 'Customer Relationship Management with lead capture, follow-up reminders, and activity logs.', ['Lead Pipeline', 'Reminders', 'Communication History'], ['Next.js', 'MySQL']],
      ['Cloud Apps', 'Cloud-hosted applications deployed on Nginx, PM2, Docker, and Linux VPS infrastructure.', ['SSL/HTTPS', 'PM2 Clustering', 'Automated Backups'], ['Ubuntu', 'Nginx', 'PM2']],
      ['Maintenance & Support', 'Ongoing monitoring, security updates, bug fixes, backups, and SLA-backed support.', ['24/7 Monitoring', 'Daily Backups', 'Feature Updates'], ['PM2', 'Linux', 'MySQL']],
      ['Custom Business Solutions', 'Bespoke digital systems engineered for unique industry requirements.', ['Discovery Workshop', 'Custom Modules', 'Training & Handover'], ['Full-Stack', 'AI', 'Cloud']],
    ] as const;

    for (const [name, desc, features, techs] of requiredServices) {
      await executeDb(
        `INSERT INTO ai_services (service_name, description, features_json, technologies_json, service_url, is_active)
         VALUES (?, ?, ?, ?, ?, 1)`,
        [name, desc, JSON.stringify(features), JSON.stringify(techs), '/services']
      );
    }
  }

  // Seed FAQs
  const faqRows: any[] = await queryDb(`SELECT id FROM ai_faqs LIMIT 1`);
  if (faqRows.length === 0) {
    const defaultFaqs = [
      ['What services does Xpert Web Solution provide?', 'Xpert Web Solution provides Website Development, Custom Software Development, AI Application Development, AI Automation, Business ERP, Pharmacy ERP, Database Apps, API Development, E-Commerce, Web Apps, SEO Solutions, CRM, Cloud Apps, and Maintenance & Support.', 'Services', 1],
      ['Can you build custom software for my pharmacy or business?', 'Yes. We build customized Pharmacy ERP and Business ERP systems covering inventory, batch/expiry tracking, billing, reporting, and custom workflows.', 'ERP', 2],
      ['How can I contact the Xpert Web Solution team?', 'You can reach us at dev@xpertwebsolution.com or call/WhatsApp +91 84888 99089. Our office is located at 505 - Valam Hub, The Business Harbour, Near Kapurai Chowkdi, NH-8, Vadodara - 390024, Gujarat, India.', 'Contact', 3],
    ] as const;

    for (const [q, a, cat, order] of defaultFaqs) {
      await executeDb(
        `INSERT INTO ai_faqs (question, answer, category, sort_order, is_active) VALUES (?, ?, ?, ?, 1)`,
        [q, a, cat, order]
      );
    }
  }
}

export async function generateVoiceSessionId(): Promise<string> {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const datePart = `${y}${m}${d}`;
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `XWS-VA-${datePart}-${rand}`;
}

export async function logVoiceAudit(params: {
  entityType: string;
  entityId: string | number;
  action: 'create' | 'edit' | 'transcript_correction' | 'delete' | 'export' | 'resend_email';
  performedByUserId?: number | null;
  oldData?: any;
  newData?: any;
}): Promise<void> {
  try {
    await executeDb(
      `INSERT INTO ai_conversation_audit_logs
       (entity_type, entity_id, action, performed_by_user_id, old_data_json, new_data_json)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        params.entityType,
        String(params.entityId),
        params.action,
        params.performedByUserId ?? null,
        params.oldData ? JSON.stringify(params.oldData) : null,
        params.newData ? JSON.stringify(params.newData) : null,
      ]
    );
  } catch (err) {
    console.error('logVoiceAudit error:', err);
  }
}
