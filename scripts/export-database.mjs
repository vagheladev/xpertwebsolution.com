import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

const DB_CONFIG = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'mysql',
  database: process.env.DB_NAME || 'xwsai_db',
};

async function exportDatabase() {
  console.log('Connecting to MySQL xwsai_db for full export...');
  const conn = await mysql.createConnection(DB_CONFIG);
  console.log('Connected.');

  const [tables] = await conn.query("SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'");
  const tableNames = tables.map((r) => Object.values(r)[0]);

  let sqlOutput = `-- ========================================================\n`;
  sqlOutput += `-- Xpert Web Solution - Database Export (xwsai_db)\n`;
  sqlOutput += `-- Generated: ${new Date().toISOString()}\n`;
  sqlOutput += `-- Target: Ubuntu Server / MySQL 8.x\n`;
  sqlOutput += `-- ========================================================\n\n`;
  sqlOutput += `CREATE DATABASE IF NOT EXISTS \`xwsai_db\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\n`;
  sqlOutput += `USE \`xwsai_db\`;\n\n`;
  sqlOutput += `SET NAMES utf8mb4;\n`;
  sqlOutput += `SET FOREIGN_KEY_CHECKS = 0;\n`;
  sqlOutput += `SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";\n\n`;

  for (const tableName of tableNames) {
    console.log(`Exporting table: ${tableName}...`);
    sqlOutput += `-- --------------------------------------------------------\n`;
    sqlOutput += `-- Structure for table \`${tableName}\`\n`;
    sqlOutput += `-- --------------------------------------------------------\n`;
    sqlOutput += `DROP TABLE IF EXISTS \`${tableName}\`;\n`;

    const [createRows] = await conn.query(`SHOW CREATE TABLE \`${tableName}\``);
    const createTableSql = createRows[0]['Create Table'];
    sqlOutput += `${createTableSql};\n\n`;

    const [rows] = await conn.query(`SELECT * FROM \`${tableName}\``);
    if (rows.length > 0) {
      sqlOutput += `-- Dumping data for table \`${tableName}\` (${rows.length} rows)\n`;
      const columns = Object.keys(rows[0]).map((c) => `\`${c}\``).join(', ');

      const chunkSize = 100;
      for (let i = 0; i < rows.length; i += chunkSize) {
        const slice = rows.slice(i, i + chunkSize);
        const valueStrings = slice.map((row) => {
          const vals = Object.values(row).map((v) => {
            if (v === null || v === undefined) return 'NULL';
            if (typeof v === 'number' || typeof v === 'boolean') return v;
            if (v instanceof Date) {
              return `'${v.toISOString().slice(0, 19).replace('T', ' ')}'`;
            }
            if (typeof v === 'object') {
              const str = JSON.stringify(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
              return `'${str}'`;
            }
            const str = String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
            return `'${str}'`;
          });
          return `(${vals.join(', ')})`;
        });

        sqlOutput += `INSERT INTO \`${tableName}\` (${columns}) VALUES\n${valueStrings.join(',\n')};\n\n`;
      }
    }
  }

  sqlOutput += `SET FOREIGN_KEY_CHECKS = 1;\n`;
  sqlOutput += `-- Export complete.\n`;

  const outputPath = path.resolve('xwsai_db_export.sql');
  fs.writeFileSync(outputPath, sqlOutput, 'utf8');
  console.log(`Successfully exported ${tableNames.length} tables to ${outputPath} (${(fs.statSync(outputPath).size / 1024).toFixed(2)} KB)!`);
  await conn.end();
}

exportDatabase().catch((err) => {
  console.error('Export failed:', err);
  process.exit(1);
});
