/**
 * Phase 3 - Module 5: Database Migration Script for Revenue, Packages & Client Subscriptions
 * Creates tables:
 * - service_packages
 * - client_subscriptions
 * - invoices
 * - invoice_items
 * - payment_transactions
 * - billing_settings
 * Also seeds verified hosting/AI packages, default billing settings, and initial subscriptions.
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
    // 1. Create service_packages table
    console.log('1. Creating `service_packages` table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS service_packages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        package_id VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(150) NOT NULL,
        category VARCHAR(50) NOT NULL DEFAULT 'hosting',
        tagline VARCHAR(255) NULL,
        price DECIMAL(12, 2) NOT NULL,
        original_price DECIMAL(12, 2) NULL,
        currency VARCHAR(10) NOT NULL DEFAULT 'INR',
        billing_cycle ENUM('annual', 'monthly', 'quarterly', 'one_time') NOT NULL DEFAULT 'annual',
        badge VARCHAR(50) NULL,
        popular TINYINT(1) NOT NULL DEFAULT 0,
        features JSON NOT NULL,
        specifications JSON NULL,
        display_order INT NOT NULL DEFAULT 1,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_category (category),
        INDEX idx_active (is_active)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 2. Create client_subscriptions table
    console.log('2. Creating `client_subscriptions` table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS client_subscriptions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        client_name VARCHAR(150) NOT NULL,
        company_name VARCHAR(150) NULL,
        client_email VARCHAR(255) NOT NULL,
        client_phone VARCHAR(50) NOT NULL,
        domain_or_url VARCHAR(255) NOT NULL,
        package_id INT NULL,
        package_name VARCHAR(150) NOT NULL,
        billing_cycle ENUM('annual', 'monthly', 'quarterly', 'one_time') NOT NULL DEFAULT 'annual',
        amount DECIMAL(12, 2) NOT NULL,
        currency VARCHAR(10) NOT NULL DEFAULT 'INR',
        start_date DATE NOT NULL,
        expiry_date DATE NOT NULL,
        auto_renew TINYINT(1) NOT NULL DEFAULT 1,
        billing_status ENUM('active', 'expiring_soon', 'expired', 'suspended') NOT NULL DEFAULT 'active',
        last_reminder_sent DATETIME NULL,
        reminders_sent_count INT NOT NULL DEFAULT 0,
        notes TEXT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_expiry_status (expiry_date, billing_status),
        INDEX idx_client_email (client_email),
        FOREIGN KEY (package_id) REFERENCES service_packages(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 3. Create invoices table
    console.log('3. Creating `invoices` table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS invoices (
        id INT AUTO_INCREMENT PRIMARY KEY,
        invoice_type ENUM('proforma', 'tax_invoice') NOT NULL DEFAULT 'proforma',
        invoice_number VARCHAR(50) NOT NULL UNIQUE,
        proforma_ref VARCHAR(50) NULL,
        subscription_id INT NULL,
        lead_id INT NULL,
        project_id INT NULL,
        client_name VARCHAR(150) NOT NULL,
        client_company VARCHAR(150) NULL,
        client_email VARCHAR(255) NOT NULL,
        client_phone VARCHAR(50) NULL,
        client_address TEXT NULL,
        client_gstin VARCHAR(50) NULL,
        issue_date DATE NOT NULL,
        due_date DATE NOT NULL,
        subtotal DECIMAL(12, 2) NOT NULL,
        gst_rate DECIMAL(5, 2) NOT NULL DEFAULT 18.00,
        gst_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        total_amount DECIMAL(12, 2) NOT NULL,
        currency VARCHAR(10) NOT NULL DEFAULT 'INR',
        payment_status ENUM('unpaid', 'partially_paid', 'paid', 'refunded') NOT NULL DEFAULT 'unpaid',
        paid_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        payment_method VARCHAR(50) NULL,
        payment_ref VARCHAR(100) NULL,
        paid_at DATETIME NULL,
        bank_details JSON NULL,
        terms_conditions TEXT NULL,
        notes TEXT NULL,
        pdf_path VARCHAR(255) NULL,
        email_sent_at DATETIME NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_payment_status (payment_status),
        INDEX idx_issue_date (issue_date),
        INDEX idx_type (invoice_type),
        FOREIGN KEY (subscription_id) REFERENCES client_subscriptions(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 4. Create invoice_items table
    console.log('4. Creating `invoice_items` table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS invoice_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        invoice_id INT NOT NULL,
        description VARCHAR(255) NOT NULL,
        period VARCHAR(100) NULL,
        quantity DECIMAL(8, 2) NOT NULL DEFAULT 1.00,
        unit_price DECIMAL(12, 2) NOT NULL,
        amount DECIMAL(12, 2) NOT NULL,
        INDEX idx_invoice_id (invoice_id),
        FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 5. Create payment_transactions table
    console.log('5. Creating `payment_transactions` table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS payment_transactions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        invoice_id INT NOT NULL,
        transaction_number VARCHAR(100) NOT NULL UNIQUE,
        payment_gateway ENUM('bank_transfer', 'upi', 'razorpay', 'stripe', 'manual') NOT NULL DEFAULT 'bank_transfer',
        gateway_order_id VARCHAR(100) NULL,
        gateway_payment_id VARCHAR(100) NULL,
        amount DECIMAL(12, 2) NOT NULL,
        currency VARCHAR(10) NOT NULL DEFAULT 'INR',
        status VARCHAR(50) NOT NULL DEFAULT 'success',
        payment_notes TEXT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_invoice_id (invoice_id),
        FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 6. Create billing_settings table
    console.log('6. Creating `billing_settings` table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS billing_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        company_name VARCHAR(150) NOT NULL DEFAULT 'XPERT WEB SOLUTION',
        company_address TEXT NOT NULL,
        company_email VARCHAR(150) NOT NULL DEFAULT 'dev@xpertwebsolution.com',
        company_phone VARCHAR(50) NOT NULL DEFAULT '+91 8488899089',
        company_gstin VARCHAR(50) NULL,
        company_pan VARCHAR(50) NULL,
        bank_name VARCHAR(100) NOT NULL DEFAULT 'Punjab National Bank',
        bank_account_no VARCHAR(100) NOT NULL DEFAULT '9192000100012502',
        bank_account_name VARCHAR(150) NOT NULL DEFAULT 'VAGHELA DIPALI DHARMENDRASINH',
        bank_ifsc VARCHAR(50) NOT NULL DEFAULT 'PUNB0919200',
        bank_branch VARCHAR(100) NOT NULL DEFAULT 'TARSALI, VADODARA',
        bank_upi_id VARCHAR(100) NULL DEFAULT '8488899089@upi',
        default_gst_percent DECIMAL(5, 2) NOT NULL DEFAULT 18.00,
        enable_gst_by_default TINYINT(1) NOT NULL DEFAULT 1,
        default_terms TEXT NOT NULL,
        auto_email_invoice TINYINT(1) NOT NULL DEFAULT 1,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 7. Seed Default Billing Settings if not present
    console.log('7. Seeding default `billing_settings`...');
    const [existingSettings] = await pool.query(`SELECT id FROM billing_settings LIMIT 1`);
    if (existingSettings.length === 0) {
      const defaultTerms = `1. All payments are strictly payable to 'VAGHELA DIPALI DHARMENDRASINH' via Punjab National Bank or authorized UPI.\n2. Invoices are due within 7 days from the issue date.\n3. Hosting & AMC services are renewed automatically upon receipt of renewal payment.\n4. Service interruption or suspension may occur if renewal is not received within 7 days of expiry.\n5. Standard 18% GST applies to Indian domestic entities.`;
      const defaultAddress = `505 - VALAM HUB, THE BUSINESS HARBOUR, NEAR KAPURAI CHOWKDI, NH-8, VADODARA - 390024 GUJARAT STATE, INDIA`;
      
      await pool.query(`
        INSERT INTO billing_settings (
          company_name, company_address, company_email, company_phone,
          company_gstin, company_pan, bank_name, bank_account_no,
          bank_account_name, bank_ifsc, bank_branch, bank_upi_id,
          default_gst_percent, enable_gst_by_default, default_terms, auto_email_invoice
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        'XPERT WEB SOLUTION',
        defaultAddress,
        'dev@xpertwebsolution.com',
        '+91 8488899089',
        null,
        null,
        'Punjab National Bank',
        '9192000100012502',
        'VAGHELA DIPALI DHARMENDRASINH',
        'PUNB0919200',
        'TARSALI, VADODARA',
        '8488899089@upi',
        18.00,
        1,
        defaultTerms,
        1
      ]);
      console.log('  -> Default billing settings seeded successfully.');
    } else {
      console.log('  -> Billing settings already exist. Skipping seed.');
    }

    // 8. Seed Default Service Packages
    console.log('8. Seeding productized `service_packages`...');
    const packagesToSeed = [
      {
        package_id: 'hosting-basic',
        name: 'Basic Hosting Plan',
        category: 'hosting',
        tagline: 'Ideal for starter business websites and portfolio showcases requiring dependable speed.',
        price: 12999.00,
        original_price: 15999.00,
        currency: 'INR',
        billing_cycle: 'annual',
        badge: 'Starter',
        popular: 0,
        display_order: 1,
        features: JSON.stringify([
          '20 GB NVMe High-Speed SSD Storage',
          'Unlimited Monthly Bandwidth',
          '5 Professional Business Email Accounts',
          'Free Auto-Renewing SSL Certificate',
          'Weekly Automated Off-Site Backups',
          '99.9% Uptime Guarantee SLA',
          'Direct WhatsApp Support (+91 8488899089)',
          'cPanel / DirectAdmin Control Panel Access'
        ]),
        specifications: JSON.stringify({
          storage: '20 GB NVMe',
          ram: '2 GB Dedicated',
          bandwidth: 'Unmetered',
          emails: '5 Accounts',
          backup_frequency: 'Weekly',
          ssl: 'Included Free'
        })
      },
      {
        package_id: 'hosting-standard',
        name: 'Standard Hosting Plan',
        category: 'hosting',
        tagline: 'Engineered for growing SMEs, commercial portals, and high-traffic corporate platforms.',
        price: 14999.00,
        original_price: 18999.00,
        currency: 'INR',
        billing_cycle: 'annual',
        badge: 'Most Popular',
        popular: 1,
        display_order: 2,
        features: JSON.stringify([
          '50 GB NVMe Ultra-Fast SSD Storage',
          'LiteSpeed Web Server with LSCache Integration',
          '15 Professional Business Email Accounts',
          'Free Wildcard SSL & HTTP/3 Protocol',
          'Daily Automated Cloud Backups (30-day retention)',
          'Staging Environment for 1-Click Testing',
          '99.95% High-Availability Uptime SLA',
          'Priority WhatsApp & Remote Technical Support'
        ]),
        specifications: JSON.stringify({
          storage: '50 GB NVMe',
          ram: '4 GB Dedicated',
          bandwidth: 'Unmetered',
          emails: '15 Accounts',
          backup_frequency: 'Daily (30 Days)',
          ssl: 'Wildcard HTTP/3'
        })
      },
      {
        package_id: 'hosting-premium',
        name: 'Premium Hosting + Database Plan',
        category: 'hosting',
        tagline: 'Enterprise-grade hosting with dedicated managed MySQL/PostgreSQL instances for heavy workloads.',
        price: 19999.00,
        original_price: 24999.00,
        currency: 'INR',
        billing_cycle: 'annual',
        badge: 'Enterprise Performance',
        popular: 0,
        display_order: 3,
        features: JSON.stringify([
          '100 GB NVMe Enterprise Storage',
          'Dedicated Managed MySQL / PostgreSQL Instance',
          'Unlimited Business Email Inboxes',
          'Cloudflare Enterprise Edge CDN & WAF Protection',
          'Hourly Automated Backups with Instant Rollback',
          'AI-Powered Automated Malware & DDoS Shield',
          '99.99% Mission-Critical SLA',
          'Direct Dedicated Technical Lead Access'
        ]),
        specifications: JSON.stringify({
          storage: '100 GB NVMe Enterprise',
          ram: '8 GB Dedicated',
          bandwidth: 'Unmetered Gigabit',
          emails: 'Unlimited',
          backup_frequency: 'Hourly',
          ssl: 'Cloudflare Enterprise WAF'
        })
      },
      {
        package_id: 'ai-workflow-starter',
        name: 'Agentic AI Starter Package',
        category: 'ai_services',
        tagline: 'Custom autonomous AI workflow, document RAG chatbot, or CRM lead intelligence integration.',
        price: 49999.00,
        original_price: 65000.00,
        currency: 'INR',
        billing_cycle: 'one_time',
        badge: 'AI Transformation',
        popular: 0,
        display_order: 4,
        features: JSON.stringify([
          'Custom Multi-Agent or RAG Knowledge Base Architecture',
          'Integration with WhatsApp, CRM, or Internal ERP',
          'Vector Database Setup (Pinecone / pgvector)',
          'Tailored Prompt Engineering & Hallucination Guardrails',
          'Admin Audit Log & Conversation Analytics Dashboard',
          '30 Days Post-Deployment Hypercare & Optimization'
        ]),
        specifications: JSON.stringify({
          delivery_time: '14 Days',
          technology: 'Next.js 15, Gemini / OpenAI API, Vector DB',
          support: '30 Days Hypercare',
          training: 'Included for Team'
        })
      },
      {
        package_id: 'devops-web-amc',
        name: '24/7 DevOps & Web AMC',
        category: 'amc',
        tagline: 'Continuous monitoring, core security patching, database optimization, and developer standby hours.',
        price: 24999.00,
        original_price: 29999.00,
        currency: 'INR',
        billing_cycle: 'monthly',
        badge: 'Zero Downtime',
        popular: 0,
        display_order: 5,
        features: JSON.stringify([
          'Proactive 24/7 Server & Application Uptime Monitoring',
          'Weekly Security Audit & Dependency CVE Patching',
          'Database Query Optimization & Storage Pruning',
          '10 Dedicated Monthly Developer Support Hours',
          'Guaranteed 1-Hour Critical Incident Response SLA',
          'Monthly Technical Health & Performance Executive Brief'
        ]),
        specifications: JSON.stringify({
          sla_response: '1 Hour Critical',
          developer_hours: '10 Hours/Month',
          health_reports: 'Monthly Executive',
          uptime_monitoring: '24/7 Pingdom/UptimeRobot'
        })
      }
    ];

    for (const pkg of packagesToSeed) {
      const [existing] = await pool.query(`SELECT id FROM service_packages WHERE package_id = ?`, [pkg.package_id]);
      if (existing.length === 0) {
        await pool.query(`
          INSERT INTO service_packages (
            package_id, name, category, tagline, price, original_price,
            currency, billing_cycle, badge, popular, features, specifications, display_order, is_active
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
        `, [
          pkg.package_id, pkg.name, pkg.category, pkg.tagline, pkg.price, pkg.original_price,
          pkg.currency, pkg.billing_cycle, pkg.badge, pkg.popular, pkg.features, pkg.specifications, pkg.display_order
        ]);
        console.log(`  -> Inserted package: ${pkg.name} (₹${pkg.price})`);
      } else {
        console.log(`  -> Package already exists: ${pkg.name}. Skipping.`);
      }
    }

    // 9. Seed Sample Client Subscriptions if table is empty
    console.log('9. Checking and seeding initial `client_subscriptions`...');
    const [existingSubs] = await pool.query(`SELECT id FROM client_subscriptions LIMIT 1`);
    if (existingSubs.length === 0) {
      const [pkgRows] = await pool.query(`SELECT id, package_id, name, price FROM service_packages`);
      const pkgMap = {};
      pkgRows.forEach(p => { pkgMap[p.package_id] = p; });

      const subsToSeed = [
        {
          client_name: 'Apex Healthcare Solutions',
          company_name: 'Apex Healthcare Pvt Ltd',
          client_email: 'admin@apexhealthcare.in',
          client_phone: '+91 98250 12345',
          domain_or_url: 'apexhealthcare.in',
          pkg_ref: 'hosting-premium',
          start_date: '2026-03-01',
          expiry_date: '2027-03-01',
          billing_status: 'active',
          notes: 'Enterprise client with critical health records database.'
        },
        {
          client_name: 'Baroda Pharma Logistics',
          company_name: 'Baroda Pharma Chem Ltd',
          client_email: 'procurement@barodapharma.com',
          client_phone: '+91 94260 54321',
          domain_or_url: 'barodapharma.com',
          pkg_ref: 'hosting-standard',
          start_date: '2025-12-15',
          expiry_date: '2026-12-15',
          billing_status: 'expiring_soon',
          notes: 'Approaching 1-year mark. Automated reminder sequence active.'
        },
        {
          client_name: 'Shreenathji Engineering Works',
          company_name: 'Shreenathji Eng Works',
          client_email: 'contact@shreenathjieng.co.in',
          client_phone: '+91 97123 98765',
          domain_or_url: 'shreenathjieng.co.in',
          pkg_ref: 'hosting-basic',
          start_date: '2025-11-20',
          expiry_date: '2026-11-20',
          billing_status: 'expired',
          notes: 'Expired 7 days ago. In grace period with pending bank transfer.'
        }
      ];

      for (const s of subsToSeed) {
        const p = pkgMap[s.pkg_ref] || { id: null, name: 'Standard Hosting', price: 14999 };
        await pool.query(`
          INSERT INTO client_subscriptions (
            client_name, company_name, client_email, client_phone, domain_or_url,
            package_id, package_name, billing_cycle, amount, currency,
            start_date, expiry_date, auto_renew, billing_status, notes
          ) VALUES (?, ?, ?, ?, ?, ?, ?, 'annual', ?, 'INR', ?, ?, 1, ?, ?)
        `, [
          s.client_name, s.company_name, s.client_email, s.client_phone, s.domain_or_url,
          p.id, p.name, p.price, s.start_date, s.expiry_date, s.billing_status, s.notes
        ]);
        console.log(`  -> Seeded subscription for: ${s.client_name} (${s.domain_or_url}) - ${s.billing_status}`);
      }
    } else {
      console.log('  -> Subscriptions table already populated. Skipping seed.');
    }

    console.log('\n=== Module 5 Database Migration & Seeding COMPLETED Successfully ===\n');
  } catch (error) {
    console.error('Migration failed with error:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrate();
