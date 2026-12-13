const mysql = require('mysql2/promise');

async function inspect() {
  const pool = mysql.createPool({
    host: '127.0.0.1',
    user: 'root',
    password: 'mysql',
    database: 'xwsai_db',
  });

  try {
    const [tables] = await pool.query('SHOW TABLES');
    console.log('TABLES IN xwsai_db:');
    const tableNames = tables.map(t => Object.values(t)[0]);
    console.log(tableNames.join(', '));

    const checkList = ['enquiries', 'enquiry_notes', 'services', 'site_settings', 'leads', 'contact_inquiries', 'projects', 'users'];
    for (const t of checkList) {
      try {
        const [cols] = await pool.query('DESCRIBE ' + t);
        console.log(`\n=== Columns of ${t} (${cols.length}) ===`);
        cols.forEach(c => {
          console.log(`  ${c.Field}: ${c.Type} | Null: ${c.Null} | Default: ${c.Default}`);
        });
      } catch (e) {
        console.log(`\nTABLE ${t} DOES NOT EXIST`);
      }
    }
  } catch (err) {
    console.error('Inspect error:', err);
  } finally {
    await pool.end();
  }
}

inspect();
