import zlib from "zlib";
import { queryDb, logAudit } from "@/lib/db";
import { buildBrandedEmailTemplate, getSmtpConfig, sendMailWithFailover } from "@/lib/mailer";
import { COMPANY_INFO } from "@/data/company";

function escapeSqlValue(val: any): string {
  if (val === null || val === undefined) return "NULL";
  if (typeof val === "number" || typeof val === "bigint") return String(val);
  if (typeof val === "boolean") return val ? "1" : "0";
  if (val instanceof Date) {
    if (isNaN(val.getTime())) return "NULL";
    return `'${val.toISOString().slice(0, 19).replace("T", " ")}'`;
  }
  if (Buffer.isBuffer(val)) {
    return `X'${val.toString("hex")}'`;
  }
  const str = String(val)
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r")
    .replace(/\0/g, "\\0");
  return `'${str}'`;
}

export async function generateSqlDumpBuffer(): Promise<{
  sqlText: string;
  gzBuffer: Buffer;
  tableCount: number;
  rowCount: number;
  dbName: string;
}> {
  const dbName = process.env.DB_NAME || "xwsai_db";
  const tablesRes: any[] = await queryDb(`SHOW TABLES`);
  const tableNames = tablesRes.map((r) => String(Object.values(r)[0]));

  const chunks: string[] = [];
  chunks.push(`-- Xpert Web Solution Automated Database Backup`);
  chunks.push(`-- Database: ${dbName}`);
  chunks.push(`-- Generated At: ${new Date().toISOString()}`);
  chunks.push(`SET FOREIGN_KEY_CHECKS=0;\n`);

  let totalRows = 0;

  for (const tbl of tableNames) {
    try {
      const createRows: any[] = await queryDb(`SHOW CREATE TABLE \`${tbl}\``);
      const createSql = createRows[0]?.["Create Table"] || createRows[0]?.["Create View"];
      if (!createSql) continue;

      chunks.push(`DROP TABLE IF EXISTS \`${tbl}\`;`);
      chunks.push(`${createSql};`);

      const rows: any[] = await queryDb(`SELECT * FROM \`${tbl}\``);
      if (rows.length > 0) {
        totalRows += rows.length;
        const cols = Object.keys(rows[0]).map((c) => `\`${c}\``).join(", ");
        const batchSize = 100;
        for (let i = 0; i < rows.length; i += batchSize) {
          const slice = rows.slice(i, i + batchSize);
          const valuesSql = slice
            .map((r) => `(${Object.keys(rows[0]).map((k) => escapeSqlValue(r[k])).join(", ")})`)
            .join(",\n");
          chunks.push(`INSERT INTO \`${tbl}\` (${cols}) VALUES\n${valuesSql};`);
        }
      }
      chunks.push("");
    } catch (err: any) {
      chunks.push(`-- Skipped table ${tbl}: ${err.message}\n`);
    }
  }

  chunks.push(`SET FOREIGN_KEY_CHECKS=1;\n`);
  const sqlText = chunks.join("\n");
  const gzBuffer = zlib.gzipSync(Buffer.from(sqlText, "utf8"));

  return {
    sqlText,
    gzBuffer,
    tableCount: tableNames.length,
    rowCount: totalRows,
    dbName,
  };
}

export async function runDailyDatabaseBackupAndEmail(targetEmailOverride?: string) {
  const dump = await generateSqlDumpBuffer();
  const smtp = await getSmtpConfig();
  const recipient = (targetEmailOverride || smtp.inquiryRecipientEmail || "vagheladevr@gmail.com").trim();
  const dateStr = new Date().toISOString().slice(0, 10);
  const fileName = `${dump.dbName}-backup-${dateStr}.sql.gz`;
  const sizeKb = (dump.gzBuffer.length / 1024).toFixed(1);

  const html = buildBrandedEmailTemplate({
    title: `Daily Database Backup — ${dump.dbName}`,
    subtitle: `Automated Full SQL Backup (${dateStr})`,
    badgeText: "Database Backup",
    bodyHtml: `
      <p style="font-size:14px;color:#334155;line-height:1.6;">
        Your scheduled full MySQL database backup has been generated and attached as a compressed <code>.sql.gz</code> archive.
      </p>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin:16px 0;font-size:13px;color:#0f172a;">
        <div><strong>Database:</strong> ${dump.dbName}</div>
        <div><strong>Tables Exported:</strong> ${dump.tableCount}</div>
        <div><strong>Total Records:</strong> ${dump.rowCount.toLocaleString()}</div>
        <div><strong>Attachment:</strong> ${fileName} (${sizeKb} KB)</div>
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
          filename: fileName,
          content: dump.gzBuffer,
          contentType: "application/gzip",
        },
      ],
    });
  }

  await logAudit({
    action: "DAILY_DATABASE_BACKUP",
    module: "system",
    details: `Generated ${fileName} (${dump.tableCount} tables, ${dump.rowCount} rows, ${sizeKb} KB)${recipient ? ` and emailed to ${recipient}` : ""}`,
  });

  return {
    success: true,
    fileName,
    tableCount: dump.tableCount,
    rowCount: dump.rowCount,
    sizeBytes: dump.gzBuffer.length,
    recipient,
  };
}
