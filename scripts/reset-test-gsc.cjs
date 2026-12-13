const fs = require('fs');
const mysql = require('mysql2/promise');

async function main() {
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
    database: env.DB_NAME || 'xwsai_db'
  });

  await db.query(
    "UPDATE seo_integrations SET client_id = NULL, client_secret_encrypted = NULL, property_id = 'https://xpertwebsolution.com/', property_name = 'Xpert Web Solution', is_connected = 0, sync_status = 'idle' WHERE provider = 'google_search_console'"
  );

  console.log("Successfully reset GSC credentials in MySQL to clean production state.");
  await db.end();
}

main().catch(err => {
  console.error("Reset failed:", err);
  process.exit(1);
});
