const mysql = require('mysql2/promise');

async function main() {
  const conn = await mysql.createConnection({
    host: '127.0.0.1',
    user: 'pma_admin',
    password: 'MyNewStrongPass123!',
    database: 'xwsai_db'
  });

  const [tables] = await conn.query('SHOW TABLES');
  console.log('Tables:', tables.map(t => Object.values(t)[0]));

  try {
    const [prods] = await conn.query('SELECT id, slug, name, updated_at FROM products LIMIT 5');
    console.log('Products sample:', prods);
  } catch (e) {
    console.log('No products table or query failed:', e.message);
  }

  try {
    const [settings] = await conn.query('SELECT setting_key, setting_value FROM system_settings WHERE setting_key LIKE "%seo%" OR setting_key LIKE "%robots%"');
    console.log('Existing settings:', settings);
  } catch (e) {
    console.log('System settings query error:', e.message);
  }

  try {
    const [seoPages] = await conn.query('SELECT page_key, locale, path, robots_index, is_published, updated_at FROM seo_pages');
    console.log('SEO pages count:', seoPages.length);
    console.log('Sample SEO pages:', seoPages.slice(0, 6));
  } catch (e) {
    console.log('SEO pages error:', e.message);
  }

  await conn.end();
}

main().catch(console.error);
