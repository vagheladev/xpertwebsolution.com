/**
 * Phase 3 - Module 4: Database Migration Script for Lead Generation & CRM Pipeline
 * Creates tables:
 * - leads
 * - estimator_submissions
 * - lead_activities
 * - follow_up_reminders
 * - crm_settings
 * Also safely migrates historical inquiries into leads and seeds default CRM settings.
 */

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

function getDbConfig() {
  const envPath = fs.existsSync('/var/www/xpertwebsolution.com/.env')
    ? '/var/www/xpertwebsolution.com/.env'
    : path.resolve(__dirname, '../.env');

  let env = {};
  if (fs.existsSync(envPath)) {
    const raw = fs.readFileSync(envPath, 'utf8');
    raw.split('\n').forEach(line => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
        const idx = trimmed.indexOf('=');
        const key = trimmed.substring(0, idx).trim();
        const val = trimmed.substring(idx + 1).trim().replace(/^["']|["']$/g, '');
        env[key] = val;
      }
    });
  }

  return {
    host: process.env.DB_HOST || env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || env.DB_PORT) || 3306,
    user: process.env.DB_USER || env.DB_USER || 'pma_admin',
    password: process.env.DB_PASSWORD || env.DB_PASSWORD || 'MyNewStrongPass123!',
    database: process.env.DB_NAME || env.DB_NAME || 'xwsai_db',
  };
}

async function migrate() {
  const config = getDbConfig();
  console.log(`Connecting to MySQL database [${config.database}] on ${config.host}:${config.port}...`);
  
  let pool;
  try {
    pool = mysql.createPool(config);
  } catch (err) {
    console.warn(`Connection failed with user ${config.user}, trying fallback credentials...`);
    pool = mysql.createPool({ ...config, user: 'root', password: 'mysql' });
  }

  try {
    // 1. Create leads table
    console.log('1. Creating `leads` table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS leads (
        id INT AUTO_INCREMENT PRIMARY KEY,
        lead_number VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        company VARCHAR(150) NULL,
        industry VARCHAR(100) NULL,
        solution_type VARCHAR(100) NULL,
        budget_range VARCHAR(100) NULL,
        estimated_cost_min DECIMAL(12, 2) NULL,
        estimated_cost_max DECIMAL(12, 2) NULL,
        currency VARCHAR(10) NOT NULL DEFAULT 'INR',
        timeline VARCHAR(50) NULL,
        estimated_days INT NULL,
        score ENUM('hot', 'warm', 'cold') NOT NULL DEFAULT 'warm',
        score_points INT NOT NULL DEFAULT 50,
        stage ENUM('new', 'qualified', 'proposal_sent', 'negotiation', 'converted', 'lost') NOT NULL DEFAULT 'new',
        lost_reason TEXT NULL,
        lead_source VARCHAR(50) NOT NULL DEFAULT 'contact_form',
        utm_source VARCHAR(100) NULL,
        utm_medium VARCHAR(100) NULL,
        utm_campaign VARCHAR(100) NULL,
        utm_term VARCHAR(100) NULL,
        utm_content VARCHAR(100) NULL,
        landing_page VARCHAR(255) NULL,
        referrer VARCHAR(255) NULL,
        ip_address VARCHAR(50) NULL,
        assigned_to VARCHAR(100) NOT NULL DEFAULT 'Devsinh Vaghela',
        message TEXT NULL,
        is_contacted TINYINT(1) NOT NULL DEFAULT 0,
        first_contacted_at DATETIME NULL,
        last_activity_at DATETIME NULL,
        next_follow_up_at DATETIME NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_stage (stage),
        INDEX idx_score (score),
        INDEX idx_created (created_at),
        INDEX idx_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 2. Create estimator_submissions table
    console.log('2. Creating `estimator_submissions` table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS estimator_submissions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        lead_id INT NULL,
        industry VARCHAR(100) NOT NULL,
        solution_type VARCHAR(100) NOT NULL,
        selected_features JSON NOT NULL,
        timeline_preference VARCHAR(50) NOT NULL,
        recommended_architecture JSON NOT NULL,
        roi_projection JSON NOT NULL,
        client_name VARCHAR(255) NOT NULL,
        client_email VARCHAR(255) NOT NULL,
        client_phone VARCHAR(50) NOT NULL,
        company_name VARCHAR(150) NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_lead_id (lead_id),
        INDEX idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 3. Create lead_activities table
    console.log('3. Creating `lead_activities` table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS lead_activities (
        id INT AUTO_INCREMENT PRIMARY KEY,
        lead_id INT NOT NULL,
        activity_type ENUM('call', 'email', 'whatsapp', 'note', 'stage_change', 'system_alert') NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT NULL,
        performed_by VARCHAR(100) NOT NULL DEFAULT 'Devsinh Vaghela',
        metadata JSON NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_lead_id (lead_id),
        INDEX idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 4. Create follow_up_reminders table
    console.log('4. Creating `follow_up_reminders` table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS follow_up_reminders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        lead_id INT NOT NULL,
        due_at DATETIME NOT NULL,
        reminder_type ENUM('uncontacted_2h', 'scheduled_followup', 'proposal_checkin', 'custom') NOT NULL DEFAULT 'scheduled_followup',
        reminder_note TEXT NOT NULL,
        is_completed TINYINT(1) NOT NULL DEFAULT 0,
        completed_at DATETIME NULL,
        alert_sent TINYINT(1) NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_due_completed (due_at, is_completed),
        INDEX idx_lead_id (lead_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 5. Create crm_settings table
    console.log('5. Creating `crm_settings` table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS crm_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        instant_ack_email_enabled TINYINT(1) NOT NULL DEFAULT 1,
        instant_ack_from_email VARCHAR(150) NOT NULL DEFAULT 'dev@xpertwebsolution.com',
        admin_alert_email VARCHAR(150) NOT NULL DEFAULT 'dev@xpertwebsolution.com',
        admin_whatsapp_number VARCHAR(30) NOT NULL DEFAULT '918488899089',
        uncontacted_reminder_hours INT NOT NULL DEFAULT 2,
        auto_lead_scoring_enabled TINYINT(1) NOT NULL DEFAULT 1,
        spam_rate_limit_per_hour INT NOT NULL DEFAULT 5,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 6. Seed default crm_settings if empty
    console.log('6. Checking crm_settings seeding...');
    const [settings] = await pool.query('SELECT COUNT(*) as count FROM crm_settings');
    if (settings[0].count === 0) {
      await pool.query(`
        INSERT INTO crm_settings (
          instant_ack_email_enabled, instant_ack_from_email, admin_alert_email,
          admin_whatsapp_number, uncontacted_reminder_hours, auto_lead_scoring_enabled,
          spam_rate_limit_per_hour
        ) VALUES (
          1, 'dev@xpertwebsolution.com', 'dev@xpertwebsolution.com',
          '918488899089', 2, 1, 5
        )
      `);
      console.log('  ✓ Default crm_settings seeded.');
    }

    // 7. Migrate existing inquiries into leads (idempotent)
    console.log('7. Syncing historical `inquiries` to `leads`...');
    try {
      const [inquiries] = await pool.query('SELECT * FROM inquiries');
      let migratedCount = 0;
      for (const inq of inquiries) {
        const leadNum = `LEAD-INQ-${inq.id}`;
        const [existing] = await pool.query('SELECT id FROM leads WHERE lead_number = ?', [leadNum]);
        if (existing.length === 0) {
          await pool.query(`
            INSERT INTO leads (
              lead_number, name, email, phone, solution_type, message,
              lead_source, stage, score, score_points, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, 'contact_form', 'new', 'warm', 50, ?)
          `, [
            leadNum,
            inq.name || 'Anonymous Inquiry',
            inq.email || 'unknown@client.com',
            inq.phone || '+918488899089',
            inq.subject || 'Custom Software Consulting',
            inq.message || '',
            inq.created_at || new Date()
          ]);
          migratedCount++;
        }
      }
      console.log(`  ✓ Synced ${migratedCount} historical inquiries into leads.`);
    } catch (e) {
      console.warn('  Note: No existing inquiries to sync or table not present:', e.message);
    }

    // 8. Seed sample high-value CRM leads if empty
    const [leadCheck] = await pool.query('SELECT COUNT(*) as count FROM leads');
    if (leadCheck[0].count === 0) {
      console.log('8. Seeding sample CRM pipeline leads...');
      const samples = [
        {
          num: 'LEAD-2026-001',
          name: 'Rajesh Singhania',
          email: 'rajesh@singhaniapharma.com',
          phone: '+91 98250 11223',
          company: 'Singhania Pharma Care',
          industry: 'Healthcare/Pharmacy',
          solution: 'Pharmacy & Enterprise ERP',
          budget: '₹4,00,000 - ₹7,50,000',
          minCost: 400000,
          maxCost: 750000,
          timeline: '1 - 2 Months',
          days: 45,
          score: 'hot',
          points: 85,
          stage: 'qualified',
          source: 'pharmacy_erp_demo',
          message: 'Require cloud ERP with batch-wise expiry monitoring, GST automated e-invoicing, and 12-branch distribution synchronizer.',
        },
        {
          num: 'LEAD-2026-002',
          name: 'David Harrison',
          email: 'david@fintechapex.co.uk',
          phone: '+44 7700 900123',
          company: 'Apex Multi-Asset Capital',
          industry: 'FinTech',
          solution: 'Autonomous Agentic AI',
          budget: '$25,000 - $45,000',
          minCost: 2000000,
          maxCost: 3600000,
          timeline: '2 - 3 Months',
          days: 60,
          score: 'hot',
          points: 95,
          stage: 'proposal_sent',
          source: 'ai_estimator',
          message: 'Autonomous RAG agents with multi-hop reasoning over financial market disclosures and SEC regulatory filings.',
        },
        {
          num: 'LEAD-2026-003',
          name: 'Vikram Mehta',
          email: 'vmehta@mehtalogistics.in',
          phone: '+91 98980 44556',
          company: 'Mehta Cargo Logistics',
          industry: 'Logistics',
          solution: 'Custom Next.js Web & Mobile App',
          budget: '₹1,50,000 - ₹3,00,000',
          minCost: 150000,
          maxCost: 300000,
          timeline: '1 Month',
          days: 25,
          score: 'warm',
          points: 65,
          stage: 'new',
          source: 'ai_estimator',
          message: 'Driver delivery confirmation portal with offline caching and GPS telemetry sync.',
        }
      ];

      for (const s of samples) {
        const [res] = await pool.query(`
          INSERT INTO leads (
            lead_number, name, email, phone, company, industry, solution_type,
            budget_range, estimated_cost_min, estimated_cost_max, timeline,
            estimated_days, score, score_points, stage, lead_source, message
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          s.num, s.name, s.email, s.phone, s.company, s.industry, s.solution,
          s.budget, s.minCost, s.maxCost, s.timeline, s.days, s.score,
          s.points, s.stage, s.source, s.message
        ]);

        const leadId = res.insertId;
        await pool.query(`
          INSERT INTO lead_activities (lead_id, activity_type, title, description, performed_by)
          VALUES (?, 'system_alert', 'Lead Ingested', 'Lead generated via ' || ?, 'System')
        `, [leadId, s.source]);
      }
      console.log('  ✓ Sample CRM pipeline leads successfully seeded.');
    }

    console.log('\n========================================================');
    console.log('CRM Database Migration Completed Successfully!');
    console.log('========================================================');
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrate();
