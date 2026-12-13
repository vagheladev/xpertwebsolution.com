const mysql = require('mysql2/promise');

async function verify() {
  const pool = mysql.createPool({
    host: '127.0.0.1',
    user: 'pma_admin',
    password: 'MyNewStrongPass123!',
    database: 'xwsai_db',
  });

  const [settings] = await pool.query("SELECT * FROM marketing_settings WHERE id = 1");
  console.log("MARKETING SETTINGS ROW 1:", settings[0]);

  const [tables] = await pool.query("SHOW TABLES LIKE 'marketing_%'");
  console.log("COUNT OF MARKETING TABLES:", tables.length);

  await pool.end();
}

verify().catch(console.error);
