const mysql = require('mysql2/promise');
async function run() {
  const pool = mysql.createPool({
    host: '127.0.0.1',
    user: 'pma_admin',
    password: 'MyNewStrongPass123!',
    database: 'xwsai_db',
  });
  const [cols] = await pool.query("DESCRIBE marketing_analytics");
  console.log("COLUMNS IN marketing_analytics:", cols.map(c => `${c.Field} (${c.Type})`));
  await pool.end();
}
run().catch(console.error);
