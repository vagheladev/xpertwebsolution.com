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

async function runSeoFixesMigration() {
  console.log('=== SEO CANONICALS, SNIPPETS, GSC & HERO/TOPICS FIX MIGRATION ===');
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
    // 1. Standardize all seo_pages.canonical_url to https://www.xpertwebsolution.com
    const [canonRes] = await conn.query(
      `UPDATE seo_pages
       SET canonical_url = REPLACE(canonical_url, 'https://xpertwebsolution.com', 'https://www.xpertwebsolution.com')
       WHERE canonical_url LIKE 'https://xpertwebsolution.com%'`
    );
    console.log(`✅ Standardized canonical_url on ${canonRes.affectedRows} seo_pages rows to https://www.xpertwebsolution.com`);

    // 2. Deduplicate duplicate (page_key, locale) rows in seo_pages keeping latest ID
    const [dups] = await conn.query(`
      SELECT a.id FROM seo_pages a
      INNER JOIN seo_pages b
      ON a.page_key = b.page_key AND a.locale = b.locale AND a.id < b.id
    `);
    if (dups.length > 0) {
      const dupIds = dups.map((d) => d.id);
      await conn.query(`DELETE FROM seo_pages WHERE id IN (?)`, [dupIds]);
      console.log(`✅ Removed ${dupIds.length} duplicate seo_pages rows`);
    }

    // 3. Optimize core English pages: 50-60 char titles, 135-155 char descriptions, focus keywords present
    const optimizedPages = [
      {
        page_key: 'home',
        path: '/',
        meta_title: 'AI Development & Custom Software | Xpert Web Solution',
        meta_description: 'Building intelligent digital solutions through AI development, Agentic AI, custom software engineering, and business automation by XWS.',
        focus_keyword: 'AI Development',
      },
      {
        page_key: 'about',
        path: '/about',
        meta_title: 'About Xpert Web Solution | AI & Software Architects',
        meta_description: 'About Xpert Web Solution: Meet our 12+ year senior software architects, AI engineers, and technology leaders delivering enterprise systems globally.',
        focus_keyword: 'About Xpert Web Solution',
      },
      {
        page_key: 'contact',
        path: '/contact',
        meta_title: 'Contact Software Engineers | Xpert Web Solution Team',
        meta_description: 'Contact Software Engineers at Xpert Web Solution (+91 84888 99089) for technical discovery, project scoping, and custom AI or ERP quotes.',
        focus_keyword: 'Contact Software Engineers',
      },
      {
        page_key: 'projects',
        path: '/projects',
        meta_title: 'Software Development Portfolio | Xpert Web Solution',
        meta_description: 'Explore our Software Development Portfolio: enterprise ERP platforms, autonomous Agentic AI systems, and scalable Next.js apps built by XWS.',
        focus_keyword: 'Software Development Portfolio',
      },
      {
        page_key: 'services',
        path: '/services',
        meta_title: 'Custom Software & AI Services | Xpert Web Solution',
        meta_description: 'Custom Software Engineering Services: autonomous Agentic AI workflows, Enterprise RAG, Next.js web apps, cloud ERPs & DevOps by Xpert Web.',
        focus_keyword: 'Custom Software Engineering Services',
      },
      {
        page_key: 'ai_solutions',
        path: '/ai-solutions',
        meta_title: 'Enterprise Agentic AI Development | Xpert Web Solution',
        meta_description: 'Agentic AI Development by Xpert Web Solution: autonomous multi-agent swarms, zero-hallucination Enterprise RAG, and custom LLM pipelines.',
        focus_keyword: 'Agentic AI Development',
      },
      {
        page_key: 'products',
        path: '/products',
        meta_title: 'Enterprise Software Products | Xpert Web Solution ERP',
        meta_description: 'Enterprise Software Products ready to deploy: School ERP, Pharmacy ERP, Hospital HMS, Sales CRM, and Bank Ledger suites tailored to your team.',
        focus_keyword: 'Enterprise Software Products',
      },
      {
        page_key: 'insights',
        path: '/insights',
        meta_title: 'AI Engineering Research & Guides | Xpert Web Solution',
        meta_description: 'Read AI Engineering Research, technical architecture blueprints, and production case guides on Agentic AI, RAG, and Next.js by Xpert Web Solution.',
        focus_keyword: 'AI Engineering Research',
      },
      {
        page_key: 'service_dedicated_developers',
        path: '/services/dedicated-developers',
        meta_title: 'Hire Dedicated Developers India | Xpert Web Solution',
        meta_description: 'Hire Dedicated Developers for AI engineering, Next.js, React, and custom ERP delivery. Flexible monthly sprint pods managed by senior architects.',
        focus_keyword: 'Hire Dedicated Developers',
      },
    ];

    for (const p of optimizedPages) {
      const canonical = p.path === '/' ? 'https://www.xpertwebsolution.com' : `https://www.xpertwebsolution.com${p.path}`;
      const [res] = await conn.query(
        `UPDATE seo_pages
         SET meta_title = ?, meta_description = ?, focus_keyword = ?, canonical_url = ?
         WHERE page_key = ? AND locale = 'en'`,
        [p.meta_title, p.meta_description, p.focus_keyword, canonical, p.page_key]
      );
      if (res.affectedRows === 0) {
        await conn.query(
          `INSERT INTO seo_pages (page_key, locale, path, meta_title, meta_description, focus_keyword, canonical_url, robots_index, robots_follow, is_published)
           VALUES (?, 'en', ?, ?, ?, ?, ?, 1, 1, 1)`,
          [p.page_key, p.path, p.meta_title, p.meta_description, p.focus_keyword, canonical]
        );
      }
    }
    console.log('✅ Updated core English seo_pages titles (50-60 chars), descriptions (135-155 chars), focus keywords & www canonicals');

    // Trim any remaining seo_pages meta_title > 60 chars cleanly (removing duplicated suffix if present)
    const [longTitles] = await conn.query(`SELECT id, page_key, meta_title, meta_description FROM seo_pages WHERE CHAR_LENGTH(meta_title) > 60 OR CHAR_LENGTH(meta_description) > 160`);
    for (const row of longTitles) {
      let t = String(row.meta_title || '');
      t = t.replace(/\s*\|\s*XPERT WEB SOLUTION\s*$/i, '').trim();
      if (t.length <= 48 && !t.toLowerCase().includes('xpert')) {
        t = `${t} | XWS`;
      }
      if (t.length > 60) t = t.slice(0, 57).trim() + '...';

      let d = String(row.meta_description || '');
      if (d.length > 158) d = d.slice(0, 155).trim() + '...';

      await conn.query(`UPDATE seo_pages SET meta_title = ?, meta_description = ? WHERE id = ?`, [t, d, row.id]);
    }
    console.log(`✅ Trimmed ${longTitles.length} oversized seo_pages title/description entries`);

    // 4. Fix seo_robots_config sitemapUrl in system_settings
    const [robRows] = await conn.query(`SELECT setting_value FROM system_settings WHERE setting_key = 'seo_robots_config' LIMIT 1`);
    if (robRows.length > 0 && robRows[0].setting_value) {
      try {
        const cfg = JSON.parse(robRows[0].setting_value);
        cfg.sitemapUrl = 'https://www.xpertwebsolution.com/sitemap.xml';
        await conn.query(`UPDATE system_settings SET setting_value = ? WHERE setting_key = 'seo_robots_config'`, [JSON.stringify(cfg)]);
        console.log('✅ Updated seo_robots_config.sitemapUrl -> https://www.xpertwebsolution.com/sitemap.xml');
      } catch {}
    }

    // 5. Fix Google Search Console property_id (was accidentally set to callback URL)
    const [gscRes] = await conn.query(
      `UPDATE seo_integrations
       SET property_id = 'https://www.xpertwebsolution.com/'
       WHERE provider = 'google_search_console' AND (property_id LIKE '%callback%' OR property_id = 'https://xpertwebsolution.com/')`
    );
    console.log(`✅ Updated GSC property_id (${gscRes.affectedRows} row(s)) -> https://www.xpertwebsolution.com/`);

    // 6. Update Hero Variation #1 in hero_headlines to requested exact headline & subtitle
    const [heroRows] = await conn.query(`SELECT id, title_prefix, title_highlight FROM hero_headlines ORDER BY display_order ASC, id ASC LIMIT 1`);
    if (heroRows.length > 0) {
      await conn.query(
        `UPDATE hero_headlines
         SET title_prefix = ?, title_highlight = ?, subtitle = ?
         WHERE id = ?`,
        [
          'Building Intelligent ',
          'Digital Solutions for Tomorrow.',
          'We help businesses transform their ideas into intelligent digital products through AI development, Agentic AI, custom software engineering and business automation.',
          heroRows[0].id,
        ]
      );
      console.log(`✅ Updated Hero Variation #${heroRows[0].id} headline & subtitle`);
    }
  } finally {
    conn.release();
    await pool.end();
  }
}

runSeoFixesMigration().catch((err) => {
  console.error('❌ SEO fixes migration failed:', err);
  process.exit(1);
});
