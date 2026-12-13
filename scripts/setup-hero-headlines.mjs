import mysql from 'mysql2/promise';

const DB_CONFIG = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'mysql',
  database: process.env.DB_NAME || 'xwsai_db',
};

async function setupHeroHeadlines() {
  console.log('Connecting to MySQL database xwsai_db...');
  const conn = await mysql.createConnection(DB_CONFIG);

  console.log('Creating hero_headlines table if not exists...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS hero_headlines (
      id INT AUTO_INCREMENT PRIMARY KEY,
      badge_text VARCHAR(255) NOT NULL DEFAULT 'Next-Gen AI & Enterprise Software Engineering • High-Speed Web Hosting',
      title_prefix VARCHAR(255) NOT NULL DEFAULT 'Engineering Intelligent ',
      title_highlight VARCHAR(255) NOT NULL DEFAULT 'Digital Solutions.',
      subtitle TEXT NOT NULL,
      cta_primary_text VARCHAR(100) NOT NULL DEFAULT 'Start Your Project',
      cta_primary_link VARCHAR(255) NOT NULL DEFAULT '/contact',
      cta_secondary_text VARCHAR(100) NOT NULL DEFAULT 'Explore Web Hosting',
      cta_secondary_link VARCHAR(255) NOT NULL DEFAULT '/hosting',
      display_order INT NOT NULL DEFAULT 1,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );
  `);

  const [rows] = await conn.query('SELECT COUNT(*) as count FROM hero_headlines');
  if (rows[0].count === 0) {
    console.log('Seeding 5 default hero headline variations...');
    const defaults = [
      {
        badge_text: 'Next-Gen AI & Enterprise Software Engineering • High-Speed Web Hosting',
        title_prefix: 'Engineering Intelligent ',
        title_highlight: 'Digital Solutions.',
        subtitle: 'We build AI-powered applications, intelligent automation systems, scalable digital products, and high-performance cloud hosting that help businesses and institutions solve real-world challenges.',
        cta_primary_text: 'Start Your Project',
        cta_primary_link: '/contact',
        cta_secondary_text: 'Explore Web Hosting',
        cta_secondary_link: '/hosting',
        display_order: 1,
        is_active: 1,
      },
      {
        badge_text: 'Autonomous AI Pipelines • Zero-Hallucination Enterprise RAG',
        title_prefix: 'Architecting Autonomous ',
        title_highlight: 'AI & Workflow Agents.',
        subtitle: 'We design multi-agent tool orchestration, enterprise retrieval-augmented generation (RAG), and private neural networks that automate complex business operations with precision.',
        cta_primary_text: 'Explore AI Engineering',
        cta_primary_link: '/services#ai-integration',
        cta_secondary_text: 'View AI Case Studies',
        cta_secondary_link: '/projects',
        display_order: 2,
        is_active: 1,
      },
      {
        badge_text: 'Next.js 15 Edge SSR • Microservices & Resilient APIs',
        title_prefix: 'High-Scale Modern ',
        title_highlight: 'Web & Cloud Platforms.',
        subtitle: 'Sub-second React & Next.js 15 edge applications, high-concurrency microservices, and fault-tolerant cloud architectures built to scale with zero downtime.',
        cta_primary_text: 'Build Scalable Web App',
        cta_primary_link: '/contact',
        cta_secondary_text: 'Inspect Tech Stack',
        cta_secondary_link: '/#tech-stack',
        display_order: 3,
        is_active: 1,
      },
      {
        badge_text: '11 Vertical ERPs • Custom Business Automation',
        title_prefix: 'Mission-Critical ',
        title_highlight: 'Enterprise ERP & SaaS.',
        subtitle: 'Custom vertical business suites, automated financial ledgers, school & pharmacy management systems, and omnichannel CRM solutions tailored for high-growth enterprises.',
        cta_primary_text: 'Explore 11 Products',
        cta_primary_link: '/products',
        cta_secondary_text: 'Request ERP Demo',
        cta_secondary_link: '/contact?subject=ERP%20Demo',
        display_order: 4,
        is_active: 1,
      },
      {
        badge_text: 'NVMe SSD Cloud Infrastructure • 99.9% Uptime SLA',
        title_prefix: 'High-Performance ',
        title_highlight: 'NVMe Cloud Hosting.',
        subtitle: 'Ultra-fast NVMe SSD servers, automated 24/7 server monitoring, anti-DDoS attack mitigation, and white-glove migration for mission-critical web applications.',
        cta_primary_text: 'View Hosting Plans',
        cta_primary_link: '/hosting',
        cta_secondary_text: 'Contact Server Ops',
        cta_secondary_link: '/contact',
        display_order: 5,
        is_active: 1,
      },
    ];

    for (const item of defaults) {
      await conn.query(
        `INSERT INTO hero_headlines (badge_text, title_prefix, title_highlight, subtitle, cta_primary_text, cta_primary_link, cta_secondary_text, cta_secondary_link, display_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.badge_text,
          item.title_prefix,
          item.title_highlight,
          item.subtitle,
          item.cta_primary_text,
          item.cta_primary_link,
          item.cta_secondary_text,
          item.cta_secondary_link,
          item.display_order,
          item.is_active,
        ]
      );
    }
    console.log('Seeded 5 default hero headline variations successfully.');
  } else {
    console.log(`Found ${rows[0].count} existing hero headlines.`);
  }

  await conn.end();
  console.log('Done!');
}

setupHeroHeadlines().catch((err) => {
  console.error('Failed to setup hero headlines:', err);
  process.exit(1);
});
