const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

function loadEnv() {
  const envPath = fs.existsSync('/var/www/xpertwebsolution.com/.env')
    ? '/var/www/xpertwebsolution.com/.env'
    : path.resolve(__dirname, '../.env');
  const env = {};
  if (fs.existsSync(envPath)) {
    fs.readFileSync(envPath, 'utf8').split('\n').forEach((line) => {
      const t = line.trim();
      if (t && !t.startsWith('#') && t.includes('=')) {
        const i = t.indexOf('=');
        env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, '');
      }
    });
  }
  return env;
}

async function syncHostingPricing() {
  console.log('=== HOSTING PLANS & PRICING SYNC MIGRATION ===');
  const env = loadEnv();

  const pool = mysql.createPool({
    host: process.env.DB_HOST || env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || env.DB_PORT) || 3306,
    user: process.env.DB_USER || env.DB_USER || 'pma_admin',
    password: process.env.DB_PASSWORD || env.DB_PASSWORD || 'MyNewStrongPass123!',
    database: process.env.DB_NAME || env.DB_NAME || 'xwsai_db',
    waitForConnections: true,
    connectionLimit: 5,
  });

  const conn = await pool.getConnection();
  try {
    const [existing] = await conn.query(
      `SELECT id, plan_id, name FROM hosting_plans WHERE plan_id IN ('premium', 'hosting-premium') LIMIT 1`
    );

    if (existing.length === 0) {
      const features = [
        '100 GB NVMe Enterprise Storage',
        'Dedicated Managed MySQL / PostgreSQL Instance',
        'Unlimited Business Email Inboxes',
        'Cloudflare Enterprise Edge CDN & WAF Protection',
        'Hourly Automated Backups with Instant Rollback',
        'AI-Powered Automated Malware & DDoS Shield',
        '99.99% Mission-Critical SLA',
        'Direct Dedicated Technical Lead Access',
      ];
      await conn.query(
        `INSERT INTO hosting_plans (
          plan_id, name, tagline, price_annual, original_price_annual, badge, popular,
          domain_inclusion, ssl_cdn_feature, storage, bandwidth, email_accounts, databases_count,
          ssl_certificate, backup_frequency, support_level, uptime_sla, features, image, display_order, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          'premium',
          'Premium Hosting + Database Plan',
          'Enterprise-grade hosting with dedicated managed MySQL/PostgreSQL instances for heavy workloads.',
          19999.0,
          24999.0,
          'Enterprise Performance',
          0,
          'Free 1st Year .COM / .IN Domain Included',
          'Cloudflare Enterprise Edge CDN & WAF Protection',
          '100 GB NVMe Enterprise Storage',
          'Unmetered Gigabit Port',
          'Unlimited Business Email Inboxes',
          'Dedicated Managed MySQL / PostgreSQL',
          'Cloudflare Enterprise SSL & HTTP/3',
          'Hourly Instant Cloud Snapshots',
          'Dedicated Technical Lead Access',
          '99.99% Mission-Critical SLA',
          JSON.stringify(features),
          '/img/hosting/standard-hosting.jpg',
          3,
        ]
      );
      console.log('✅ Seeded missing hosting plan: Premium Hosting + Database Plan (₹19,999/yr)');
    } else {
      console.log('ℹ️  Premium Hosting plan already exists in hosting_plans:', existing[0].name);
    }

    const [allRows] = await conn.query(
      `SELECT id, plan_id, name, price_annual, is_active FROM hosting_plans ORDER BY display_order ASC, id ASC`
    );
    console.log('Total hosting_plans rows:', allRows.length);
  } finally {
    conn.release();
    await pool.end();
  }
}

syncHostingPricing().catch((err) => {
  console.error('❌ Migration failed:', err);
  process.exit(1);
});
