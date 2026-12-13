const fs = require('fs');
const mysql = require('mysql2/promise');

async function inspect() {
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

  const db = await mysql.createConnection({
    host: env.DB_HOST || '127.0.0.1',
    user: env.DB_USER || 'pma_admin',
    password: env.DB_PASSWORD,
    database: env.DB_NAME || 'xwsai_db',
  });

  const [tables] = await db.query("SHOW TABLES");
  const tableNames = tables.map(t => Object.values(t)[0]);
  console.log("=== ALL TABLES IN xwsai_db ===");
  console.log(tableNames.join(', '));

  console.log("\n=== CHECKING SPECIFIC TABLES ===");
  const targetTables = [
    'articles',
    'article_translations',
    'categories',
    'tags',
    'marketing_topics',
    'seo_metadata',
    'media',
    'seo_pages',
    'seo_keywords'
  ];

  for (const t of targetTables) {
    if (tableNames.includes(t)) {
      const [cols] = await db.query(`DESCRIBE \`${t}\``);
      console.log(`\nTable '${t}' FOUND (${cols.length} columns):`);
      console.log(cols.map(c => `  - ${c.Field}: ${c.Type} ${c.Null === 'YES' ? 'NULL' : 'NOT NULL'}`).join('\n'));
    } else {
      console.log(`Table '${t}' NOT FOUND.`);
    }
  }

  await db.end();
}

inspect().catch(console.error);
