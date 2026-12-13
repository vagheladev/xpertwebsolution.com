const mysql = require('mysql2/promise');

async function inspectAll() {
  const pool = mysql.createPool({
    host: '127.0.0.1',
    user: 'pma_admin',
    password: 'MyNewStrongPass123!',
    database: 'xwsai_db',
  });

  const [tables] = await pool.query("SHOW TABLES");
  const tableNames = tables.map(t => Object.values(t)[0]);
  console.log("ALL TABLES IN xwsai_db:", tableNames);

  for (const t of tableNames) {
    const [cols] = await pool.query(`DESCRIBE \`${t}\``);
    console.log(`\nTABLE [${t}]:`);
    console.log(cols.map(c => `${c.Field} (${c.Type})`).join(', '));
  }

  await pool.end();
}

inspectAll().catch(console.error);
