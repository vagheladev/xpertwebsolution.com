import mysql from "mysql2/promise";
const archiver = require("archiver");
import { PassThrough } from "stream";
import { logAudit } from "@/lib/db";
import { buildBrandedEmailTemplate, getSmtpConfig, sendMailWithFailover } from "@/lib/mailer";
import { COMPANY_INFO } from "@/data/company";

function escapeSqlValue(val: any, isJsonCol = false): string {
  if (val === null || val === undefined) return "NULL";
  if (typeof val === "number" || typeof val === "bigint") {
    if (isJsonCol) return `'${String(val)}'`;
    return String(val);
  }
  if (typeof val === "boolean") {
    if (isJsonCol) return `'${val ? "true" : "false"}'`;
    return val ? "1" : "0";
  }
  if (val instanceof Date) {
    if (isNaN(val.getTime())) return "NULL";
    return `'${val.toISOString().slice(0, 19).replace("T", " ")}'`;
  }
  if (Buffer.isBuffer(val)) {
    return `X'${val.toString("hex")}'`;
  }
  let raw: string;
  if (typeof val === "object") {
    raw = JSON.stringify(val);
  } else {
    raw = String(val);
  }
  const escaped = raw
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r")
    .replace(/\0/g, "\\0");
  return `'${escaped}'`;
}

function createZipBuffer(entryName: string, content: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const stream = new PassThrough();
    const chunks: Buffer[] = [];
    stream.on("data", (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    stream.on("end", () => resolve(Buffer.concat(chunks)));
    stream.on("error", reject);

    const archive = archiver("zip", { zlib: { level: 9 } });
    archive.on("error", reject);
    archive.pipe(stream);
    archive.append(content, { name: entryName });
    archive.finalize();
  });
}

export async function generateSqlDumpBuffer(): Promise<{
  sqlText: string;
  zipBuffer: Buffer;
  sqlFileName: string;
  zipFileName: string;
  tableCount: number;
  rowCount: number;
  skippedTables: string[];
  dbName: string;
}> {
  const dbName = process.env.DB_NAME || "xwsai_db";
  const dateStr = new Date().toISOString().slice(0, 10);
  const sqlFileName = `${dbName}-backup-${dateStr}.sql`;
  const zipFileName = `${dbName}-backup-${dateStr}.zip`;

  // Dedicated connection with dateStrings: true so DATE/DATETIME/TIMESTAMP are exact strings without TZ shifts
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "mysql",
    database: dbName,
    dateStrings: true,
  });

  try {
    const [tablesRes]: any = await conn.query(`SHOW FULL TABLES`);
    const tableEntries = tablesRes.map((r: any) => {
      const vals = Object.values(r);
      return { name: String(vals[0]), type: String(vals[1] || "BASE TABLE") };
    });

    const chunks: string[] = [];
    chunks.push(`-- Xpert Web Solution Full Database Backup (phpMyAdmin Compatible)`);
    chunks.push(`-- Database: ${dbName}`);
    chunks.push(`-- Generated At: ${new Date().toISOString()}`);
    chunks.push(`SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";`);
    chunks.push(`SET FOREIGN_KEY_CHECKS = 0;`);
    chunks.push(`SET NAMES utf8mb4;\n`);

    let totalRows = 0;
    const skippedTables: string[] = [];

    for (const entry of tableEntries) {
      const tbl = entry.name;
      try {
        const [createRows]: any = await conn.query(`SHOW CREATE TABLE \`${tbl}\``);
        if (entry.type === "VIEW" || createRows[0]?.["Create View"]) {
          const viewSql = createRows[0]?.["Create View"];
          if (viewSql) {
            chunks.push(`-- View: ${tbl}`);
            chunks.push(`${viewSql.replace(/^CREATE\s+/i, "CREATE OR REPLACE ")};\n`);
          }
          continue;
        }

        const createSql: string = createRows[0]?.["Create Table"];
        if (!createSql) {
          skippedTables.push(tbl);
          continue;
        }

        // Non-destructive: never DROP existing tables or delete existing records
        const safeCreateSql = createSql.replace(/^CREATE TABLE\s+/i, "CREATE TABLE IF NOT EXISTS ");
        chunks.push(`-- Table structure for \`${tbl}\``);
        chunks.push(`${safeCreateSql};`);

        const [colsMeta]: any = await conn.query(`SHOW COLUMNS FROM \`${tbl}\``);
        const jsonCols = new Set<string>(
          colsMeta
            .filter((c: any) => String(c.Type || "").toLowerCase().includes("json"))
            .map((c: any) => String(c.Field))
        );
        const generatedCols = new Set<string>(
          colsMeta
            .filter((c: any) => String(c.Extra || "").toLowerCase().includes("generated") && !String(c.Extra || "").toLowerCase().includes("default_generated"))
            .map((c: any) => String(c.Field))
        );

        const [rows]: any = await conn.query(`SELECT * FROM \`${tbl}\``);
        if (rows.length > 0) {
          totalRows += rows.length;
          const colNames = Object.keys(rows[0]).filter((k) => !generatedCols.has(k));
          const colsSql = colNames.map((c) => `\`${c}\``).join(", ");
          const batchSize = 50;
          for (let i = 0; i < rows.length; i += batchSize) {
            const slice = rows.slice(i, i + batchSize);
            const valuesSql = slice
              .map((r: any) => `(${colNames.map((k) => escapeSqlValue(r[k], jsonCols.has(k))).join(", ")})`)
              .join(",\n");
            chunks.push(`INSERT IGNORE INTO \`${tbl}\` (${colsSql}) VALUES\n${valuesSql};`);
          }
        }
        chunks.push("");
      } catch (err: any) {
        skippedTables.push(`${tbl} (${err.message})`);
        chunks.push(`-- Skipped table ${tbl}: ${err.message}\n`);
      }
    }

    chunks.push(`SET FOREIGN_KEY_CHECKS = 1;\n`);
    const sqlText = chunks.join("\n");
    const zipBuffer = await createZipBuffer(sqlFileName, Buffer.from(sqlText, "utf8"));

    return {
      sqlText,
      zipBuffer,
      sqlFileName,
      zipFileName,
      tableCount: tableEntries.length,
      rowCount: totalRows,
      skippedTables,
      dbName,
    };
  } finally {
    await conn.end();
  }
}

export async function runDailyDatabaseBackupAndEmail(targetEmailOverride?: string) {
  const dump = await generateSqlDumpBuffer();
  const smtp = await getSmtpConfig();
  const recipient = (targetEmailOverride || smtp.inquiryRecipientEmail || "vagheladevr@gmail.com").trim();
  const dateStr = new Date().toISOString().slice(0, 10);
  const sizeKb = (dump.zipBuffer.length / 1024).toFixed(1);

  const html = buildBrandedEmailTemplate({
    title: `Daily Database Backup — ${dump.dbName}`,
    subtitle: `Automated Full SQL Backup (${dateStr})`,
    badgeText: "Database Backup",
    bodyHtml: `
      <p style="font-size:14px;color:#334155;line-height:1.6;">
        Your scheduled full MySQL database backup has been generated and attached as a <code>.zip</code> archive containing <code>${dump.sqlFileName}</code> (ready for direct import into phpMyAdmin).
      </p>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin:16px 0;font-size:13px;color:#0f172a;">
        <div><strong>Database:</strong> ${dump.dbName}</div>
        <div><strong>Tables Exported:</strong> ${dump.tableCount} (Skipped: ${dump.skippedTables.length})</div>
        <div><strong>Total Records:</strong> ${dump.rowCount.toLocaleString()}</div>
        <div><strong>Attachment:</strong> ${dump.zipFileName} (${sizeKb} KB)</div>
      </div>
    `,
    ctaLabel: "Open Admin Console",
    ctaUrl: `${COMPANY_INFO.website}/admin`,
  });

  if (recipient) {
    await sendMailWithFailover({
      fromName: `${COMPANY_INFO.name} Backup`,
      to: recipient,
      subject: `Daily Database Backup (${dateStr}) — ${COMPANY_INFO.name}`,
      html,
      attachments: [
        {
          filename: dump.zipFileName,
          content: dump.zipBuffer,
          contentType: "application/zip",
        },
      ],
    });
  }

  await logAudit({
    action: "DAILY_DATABASE_BACKUP",
    module: "system",
    details: `Generated ${dump.zipFileName} (${dump.tableCount} tables, ${dump.rowCount} rows, ${sizeKb} KB)${recipient ? ` and emailed to ${recipient}` : ""}`,
  });

  return {
    success: true,
    fileName: dump.zipFileName,
    tableCount: dump.tableCount,
    rowCount: dump.rowCount,
    skippedTables: dump.skippedTables,
    sizeBytes: dump.zipBuffer.length,
    recipient,
  };
}
