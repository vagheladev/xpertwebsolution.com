import mysql from 'mysql2/promise';

const DB_CONFIG = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'mysql',
  database: process.env.DB_NAME || 'xwsai_db',
};

async function migrate() {
  console.log('Connecting to MySQL xwsai_db...');
  const conn = await mysql.createConnection(DB_CONFIG);

  console.log('Creating hosting_plans table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS hosting_plans (
      id INT AUTO_INCREMENT PRIMARY KEY,
      plan_id VARCHAR(50) NOT NULL UNIQUE,
      name VARCHAR(150) NOT NULL,
      tagline VARCHAR(255) NULL,
      price_annual DECIMAL(12,2) NOT NULL DEFAULT 14999.00,
      original_price_annual DECIMAL(12,2) NULL,
      badge VARCHAR(50) NULL,
      popular TINYINT(1) NOT NULL DEFAULT 0,
      domain_inclusion VARCHAR(150) NOT NULL DEFAULT 'Domain Registration Available (₹3,500/yr)',
      ssl_cdn_feature VARCHAR(150) NOT NULL DEFAULT 'Cloudflare CDN & Free SSL Certificate',
      storage VARCHAR(100) NOT NULL DEFAULT '5 GB High-Speed NVMe SSD',
      bandwidth VARCHAR(100) NOT NULL DEFAULT 'High-Bandwidth 1 Gbps Port',
      email_accounts VARCHAR(100) NOT NULL DEFAULT '3 Custom Business Emails',
      databases_count VARCHAR(100) NOT NULL DEFAULT '5 MySQL Databases',
      ssl_certificate VARCHAR(100) NOT NULL DEFAULT 'Free Wildcard SSL Certificate',
      backup_frequency VARCHAR(100) NOT NULL DEFAULT 'Weekly Automated Cloud Backups',
      support_level VARCHAR(100) NOT NULL DEFAULT 'Priority 24-Hour Resolution Support',
      uptime_sla VARCHAR(50) NOT NULL DEFAULT '99.95% High-Availability Uptime',
      features JSON NOT NULL,
      image VARCHAR(255) NOT NULL DEFAULT '/img/hosting/standard-hosting.jpg',
      display_order INT NOT NULL DEFAULT 1,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  const initialPlans = [
    {
      plan_id: 'basic',
      name: 'Basic Plan (Starter Hosting)',
      tagline: 'Ideal for personal websites, landing pages, and emerging local businesses.',
      price_annual: 12999.00,
      original_price_annual: 15999.00,
      badge: 'STARTER',
      popular: 0,
      domain_inclusion: 'Domain Registration (₹3,500/yr)',
      ssl_cdn_feature: 'Cloudflare CDN & Free SSL Certificate',
      storage: '1 GB NVMe SSD Storage',
      bandwidth: 'Unmetered Fair-Usage Bandwidth',
      email_accounts: '1 Custom Business Email',
      databases_count: '1 MySQL Database',
      ssl_certificate: 'Free Let\'s Encrypt SSL Certificate',
      backup_frequency: 'Weekly Automated Backups',
      support_level: 'Standard Business Hours Support',
      uptime_sla: '99.9% Uptime Guarantee',
      features: JSON.stringify([
        'Domain Registration & DNS Management',
        'Cloudflare CDN & Free SSL Certificate',
        '1 Hosted Website / Domain',
        '1 GB High-Speed NVMe Storage',
        '1 Custom Corporate Webmail Account',
        'cPanel / DirectAdmin Control Access',
        'Anti-DDoS Attack Shielding',
        'Daily Malware & Security Scans',
      ]),
      image: '/img/hosting/basic-hosting.jpg',
      display_order: 1,
      is_active: 1,
    },
    {
      plan_id: 'standard',
      name: 'Standard Plan (Cloud Hosting)',
      tagline: 'Best value for established companies, corporate portals, and growing platforms.',
      price_annual: 14999.00,
      original_price_annual: 18999.00,
      badge: 'MOST POPULAR',
      popular: 1,
      domain_inclusion: 'Free 1st Year Domain Included (or custom domain)',
      ssl_cdn_feature: 'Cloudflare CDN & Free SSL Certificate',
      storage: '5 GB High-Speed NVMe SSD',
      bandwidth: 'High-Bandwidth 1 Gbps Port',
      email_accounts: '3 Custom Business Emails',
      databases_count: '5 MySQL Databases',
      ssl_certificate: 'Free Wildcard SSL Certificate',
      backup_frequency: 'Weekly Automated Cloud Backups',
      support_level: 'Priority 24-Hour Resolution Support',
      uptime_sla: '99.95% High-Availability Uptime',
      features: JSON.stringify([
        'Free 1st Year Domain Included',
        'Cloudflare CDN & Free SSL Certificate',
        'Standard Plan (Cloud Hosting) Architecture',
        'Host Up to 3 Domains / Websites',
        '5 GB Ultra-Fast NVMe SSD Storage',
        '3 Custom Corporate Webmail Accounts',
        'Free Automated SSL Renewal',
        'Weekly Backups with 1-Click Restore',
        'WordPress & Node.js 1-Click Staging',
      ]),
      image: '/img/hosting/standard-hosting.jpg',
      display_order: 2,
      is_active: 1,
    },
    {
      plan_id: 'premium',
      name: 'Premium Plan (Enterprise Cloud + DB)',
      tagline: 'Engineered for high-traffic applications, AI systems, and e-commerce portals.',
      price_annual: 19999.00,
      original_price_annual: 24999.00,
      badge: 'ENTERPRISE',
      popular: 0,
      domain_inclusion: 'Free Domain Included with DNS Anycast',
      ssl_cdn_feature: 'Cloudflare CDN & Free SSL Certificate',
      storage: '10 GB - 50 GB NVMe Enterprise Storage',
      bandwidth: 'Unlimited Unmetered 10 Gbps Pipeline',
      email_accounts: 'Unlimited Corporate Emails',
      databases_count: 'Unlimited Databases & Redis Cache',
      ssl_certificate: 'Enterprise EV / Wildcard SSL',
      backup_frequency: 'Daily Automated Snapshot Backups',
      support_level: '24/7 Dedicated Server Engineer Access',
      uptime_sla: '99.99% Enterprise SLA',
      features: JSON.stringify([
        'Free Domain Registration Included',
        'Cloudflare CDN & Free SSL Certificate',
        'Unlimited Domains & Subdomains',
        '10 GB+ Dedicated High-IOPS NVMe Storage',
        'Unlimited Professional Email Accounts',
        'Unlimited MySQL / PostgreSQL Databases',
        '24/7 Dedicated SRE & Infrastructure Support',
        'Daily Backups with Zero-Downtime Rollback',
      ]),
      image: '/img/hosting/premium-hosting.jpg',
      display_order: 3,
      is_active: 1,
    },
    {
      plan_id: 'reseller',
      name: 'Reseller Multi-cPanel Cloud Hosting',
      tagline: 'Complete white-label cloud infrastructure for web agencies and developers.',
      price_annual: 24999.00,
      original_price_annual: 29999.00,
      badge: 'AGENCY PACK',
      popular: 0,
      domain_inclusion: 'Free Domain & Private Nameservers',
      ssl_cdn_feature: 'Cloudflare CDN & Free SSL Certificate',
      storage: '100 GB High-Speed NVMe Storage',
      bandwidth: 'Unlimited Agency Bandwidth',
      email_accounts: 'Unlimited cPanel Webmail',
      databases_count: 'Unlimited MySQL Databases',
      ssl_certificate: 'Wildcard SSL for All Client Accounts',
      backup_frequency: 'Daily Automated Multi-cPanel Snapshots',
      support_level: 'Dedicated VIP Agency Engineer',
      uptime_sla: '99.99% Cloud SLA',
      features: JSON.stringify([
        'Free Domain & Private Nameservers',
        'Cloudflare CDN & Free SSL Certificate',
        '50 Independent cPanel Client Accounts',
        'WHM Root Reseller Control Panel',
        '100 GB High-Speed NVMe Storage',
        'Automated Billing & WHMCS Compatible',
        'Custom White-Label Client Portals',
        'Priority 24/7 Agency Technical Escalation',
      ]),
      image: '/img/hosting/reseller-hosting.jpg',
      display_order: 4,
      is_active: 1,
    },
  ];

  for (const p of initialPlans) {
    const [chk] = await conn.query('SELECT id FROM hosting_plans WHERE plan_id = ?', [p.plan_id]);
    if (chk.length === 0) {
      console.log(`Inserting hosting plan: ${p.name}...`);
      await conn.query(
        `INSERT INTO hosting_plans (
          plan_id, name, tagline, price_annual, original_price_annual, badge, popular,
          domain_inclusion, ssl_cdn_feature, storage, bandwidth, email_accounts, databases_count,
          ssl_certificate, backup_frequency, support_level, uptime_sla, features, image, display_order, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.plan_id, p.name, p.tagline, p.price_annual, p.original_price_annual, p.badge, p.popular,
          p.domain_inclusion, p.ssl_cdn_feature, p.storage, p.bandwidth, p.email_accounts, p.databases_count,
          p.ssl_certificate, p.backup_frequency, p.support_level, p.uptime_sla, p.features, p.image, p.display_order, p.is_active
        ]
      );
    } else {
      console.log(`Updating existing hosting plan: ${p.name}...`);
      await conn.query(
        `UPDATE hosting_plans SET
          name = ?, tagline = ?, price_annual = ?, original_price_annual = ?, badge = ?, popular = ?,
          domain_inclusion = ?, ssl_cdn_feature = ?, storage = ?, bandwidth = ?, email_accounts = ?, databases_count = ?,
          ssl_certificate = ?, backup_frequency = ?, support_level = ?, uptime_sla = ?, features = ?, image = ?, display_order = ?, is_active = ?
        WHERE plan_id = ?`,
        [
          p.name, p.tagline, p.price_annual, p.original_price_annual, p.badge, p.popular,
          p.domain_inclusion, p.ssl_cdn_feature, p.storage, p.bandwidth, p.email_accounts, p.databases_count,
          p.ssl_certificate, p.backup_frequency, p.support_level, p.uptime_sla, p.features, p.image, p.display_order, p.is_active,
          p.plan_id
        ]
      );
    }
  }

  const [allPlans] = await conn.query('SELECT id, plan_id, name, price_annual, domain_inclusion, ssl_cdn_feature, is_active FROM hosting_plans ORDER BY display_order ASC');
  console.table(allPlans);
  await conn.end();
  console.log('Migration completed successfully!');
}

migrate().catch(console.error);
