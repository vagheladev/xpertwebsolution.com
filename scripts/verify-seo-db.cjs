const mysql = require('mysql2/promise');

async function verify() {
  const conn = await mysql.createConnection({
    host: '127.0.0.1',
    user: 'pma_admin',
    password: 'MyNewStrongPass123!',
    database: 'xwsai_db',
  });

  const [p] = await conn.query('SELECT count(*) as count FROM seo_pages');
  const [k] = await conn.query('SELECT count(*) as count FROM seo_keywords');
  const [i] = await conn.query('SELECT count(*) as count FROM seo_integrations');

  console.log('✓ seo_pages count:', p[0].count);
  console.log('✓ seo_keywords count:', k[0].count);
  console.log('✓ seo_integrations count:', i[0].count);

  const [sample] = await conn.query('SELECT page_key, locale, meta_title, focus_keyword FROM seo_pages LIMIT 5');
  console.log('\nSample Seeded Pages:');
  console.table(sample);

  await conn.end();
}

verify().catch(console.error);
