#!/usr/bin/env bash
cd /var/www/xpertwebsolution.com
node -e "
const mysql = require('mysql2/promise');
(async () => {
  const pool = mysql.createPool({
    host: '127.0.0.1',
    user: 'pma_admin',
    password: 'MyNewStrongPass123!',
    database: 'xwsai_db',
  });
  const [tables] = await pool.query('SHOW TABLES');
  console.log('TABLES:', tables.map(t => Object.values(t)[0]).join(', '));
  await pool.end();
})().catch(console.error);
"
