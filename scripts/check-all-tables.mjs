import mysql from 'mysql2/promise';

const DB_CONFIG = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'mysql',
  database: process.env.DB_NAME || 'xwsai_db',
};

async function inspectAll() {
  const conn = await mysql.createConnection(DB_CONFIG);
  const [tables] = await conn.query('SHOW TABLES');
  console.log('Tables in xwsai_db:');
  console.table(tables);

  for (const t of tables) {
    const tableName = Object.values(t)[0];
    const [cols] = await conn.query(`DESCRIBE \`${tableName}\``);
    console.log(`\n=== Table: ${tableName} ===`);
    console.table(cols.map(c => ({ Field: c.Field, Type: c.Type, Null: c.Null, Key: c.Key })));
  }

  await conn.end();
}

inspectAll();
