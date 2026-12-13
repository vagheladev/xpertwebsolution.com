import mysql from 'mysql2/promise';

const DB_CONFIG = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'mysql',
  database: process.env.DB_NAME || 'xwsai_db',
};

async function inspectTable() {
  const conn = await mysql.createConnection(DB_CONFIG);
  const [cols] = await conn.query('DESCRIBE team_members');
  console.log('Columns:');
  console.table(cols);

  const [rows] = await conn.query('SELECT * FROM team_members');
  console.log('Rows count:', rows.length);
  console.log(JSON.stringify(rows, null, 2));
  await conn.end();
}

inspectTable();
