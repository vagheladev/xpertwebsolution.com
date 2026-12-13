const mysql = require('mysql2/promise');

async function inspectSeo() {
  const pool = mysql.createPool({
    host: '127.0.0.1',
    user: 'pma_admin',
    password: 'MyNewStrongPass123!',
    database: 'xwsai_db',
  });

  const [seoRows] = await pool.query("SELECT * FROM seo_smo_settings");
  console.log("seo_smo_settings count:", seoRows.length);
  console.log(JSON.stringify(seoRows, null, 2));

  const [settings] = await pool.query("SELECT setting_key, setting_value, setting_group FROM system_settings WHERE setting_group LIKE '%seo%' OR setting_key LIKE '%seo%' OR setting_key LIKE '%analytics%' OR setting_key LIKE '%google%'");
  console.log("SEO-related system_settings:", settings);

  await pool.end();
}

inspectSeo().catch(console.error);
