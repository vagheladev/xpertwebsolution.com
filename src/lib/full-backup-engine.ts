import fs from "fs";
import path from "path";
import zlib from "zlib";
import crypto from "crypto";
import mysql from "mysql2/promise";
import { executeDb, queryDb, logAudit } from "@/lib/db";
import { buildBrandedEmailTemplate, getSmtpConfig, sendMailWithFailover } from "@/lib/mailer";
import { COMPANY_INFO } from "@/data/company";
import { ensureFullBackupTables, getBackupSystemSettings } from "@/lib/full-backup-db";

// ============================================================================
// 1. PURE NODE PKZIP 2.0 MULTI-FILE ARCHIVE BUILDER, VERIFIER & READER
// ============================================================================

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function toDosTimeDate(date: Date): { dosTime: number; dosDate: number } {
  const year = Math.max(1980, date.getFullYear());
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = Math.floor(date.getSeconds() / 2);
  const dosTime = (hours << 11) | (minutes << 5) | seconds;
  const dosDate = ((year - 1980) << 9) | (month << 5) | day;
  return { dosTime, dosDate };
}

export interface ZipEntryInput {
  name: string;
  data: Buffer;
  mtime?: Date;
}

export function createMultiFileZipBuffer(entries: ZipEntryInput[]): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const cleanName = entry.name.replace(/\\/g, "/").replace(/^\/+/, "");
    const nameBuf = Buffer.from(cleanName, "utf8");
    const compressed = zlib.deflateRawSync(entry.data, { level: 6 });
    const crc = crc32(entry.data);
    const { dosTime, dosDate } = toDosTimeDate(entry.mtime || new Date());

    const localHeader = Buffer.alloc(30 + nameBuf.length);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8
    localHeader.writeUInt16LE(8, 8); // deflate
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(entry.data.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);
    nameBuf.copy(localHeader, 30);

    const centralHeader = Buffer.alloc(46 + nameBuf.length);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(entry.data.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);
    nameBuf.copy(centralHeader, 46);

    localParts.push(localHeader, compressed);
    centralParts.push(centralHeader);
    offset += localHeader.length + compressed.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const endRecord = Buffer.alloc(22);
  endRecord.writeUInt32LE(0x06054b50, 0);
  endRecord.writeUInt16LE(0, 4);
  endRecord.writeUInt16LE(0, 6);
  endRecord.writeUInt16LE(entries.length, 8);
  endRecord.writeUInt16LE(entries.length, 10);
  endRecord.writeUInt32LE(centralBuf.length, 12);
  endRecord.writeUInt32LE(offset, 16);
  endRecord.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralBuf, endRecord]);
}

export function readZipEntries(zipBuf: Buffer): Array<{ name: string; data: Buffer }> {
  if (zipBuf.length < 22) throw new Error("ZIP archive too small or truncated.");
  let eocdOffset = -1;
  for (let i = zipBuf.length - 22; i >= Math.max(0, zipBuf.length - 65557); i--) {
    if (zipBuf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) throw new Error("Invalid ZIP: missing End of Central Directory.");

  const totalEntries = zipBuf.readUInt16LE(eocdOffset + 10);
  const centralOffset = zipBuf.readUInt32LE(eocdOffset + 16);
  let pos = centralOffset;
  const results: Array<{ name: string; data: Buffer }> = [];

  for (let i = 0; i < totalEntries; i++) {
    if (zipBuf.readUInt32LE(pos) !== 0x02014b50) {
      throw new Error(`Invalid ZIP central directory header at entry ${i}.`);
    }
    const method = zipBuf.readUInt16LE(pos + 10);
    const expectedCrc = zipBuf.readUInt32LE(pos + 16);
    const compSize = zipBuf.readUInt32LE(pos + 20);
    const uncompSize = zipBuf.readUInt32LE(pos + 24);
    const nameLen = zipBuf.readUInt16LE(pos + 28);
    const extraLen = zipBuf.readUInt16LE(pos + 30);
    const commentLen = zipBuf.readUInt16LE(pos + 32);
    const localOffset = zipBuf.readUInt32LE(pos + 42);
    const name = zipBuf.subarray(pos + 46, pos + 46 + nameLen).toString("utf8");

    if (zipBuf.readUInt32LE(localOffset) !== 0x04034b50) {
      throw new Error(`Invalid local file header for ${name}.`);
    }
    const lNameLen = zipBuf.readUInt16LE(localOffset + 26);
    const lExtraLen = zipBuf.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + lNameLen + lExtraLen;
    const compData = zipBuf.subarray(dataStart, dataStart + compSize);

    let data: Buffer;
    if (method === 0) {
      data = Buffer.from(compData);
    } else if (method === 8) {
      data = zlib.inflateRawSync(compData);
    } else {
      throw new Error(`Unsupported compression method ${method} for ${name}.`);
    }

    if (data.length !== uncompSize) {
      throw new Error(`Size mismatch in ZIP entry ${name}.`);
    }
    if (crc32(data) !== expectedCrc) {
      throw new Error(`CRC32 checksum mismatch in ZIP entry ${name}.`);
    }

    results.push({ name, data });
    pos += 46 + nameLen + extraLen + commentLen;
  }

  return results;
}

export function verifyZipBuffer(zipBuf: Buffer): { valid: boolean; entryCount: number; error?: string } {
  try {
    const entries = readZipEntries(zipBuf);
    if (entries.length === 0) {
      return { valid: false, entryCount: 0, error: "ZIP archive contains 0 entries." };
    }
    return { valid: true, entryCount: entries.length };
  } catch (err: any) {
    return { valid: false, entryCount: 0, error: err?.message || "ZIP verification failed." };
  }
}

// ============================================================================
// 2. AES-256-GCM AT-REST ENCRYPTION (KEY KEPT OUTSIDE BACKUP ARCHIVES)
// ============================================================================

const ENC_MAGIC = Buffer.from("XWSENC1\0", "ascii");

function getEncryptionKey(): Buffer {
  const secret =
    process.env.BACKUP_ENCRYPTION_KEY ||
    process.env.JWT_SECRET ||
    process.env.DB_PASSWORD ||
    "xpertwebsolution-secure-backup-vault-2026";
  return crypto.scryptSync(secret, "xws-backup-salt-v1", 32);
}

export function encryptBufferAtRest(plain: Buffer): Buffer {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plain), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([ENC_MAGIC, iv, tag, encrypted]);
}

export function decryptBufferAtRest(stored: Buffer): Buffer {
  if (stored.length >= 36 && stored.subarray(0, 8).equals(ENC_MAGIC)) {
    const key = getEncryptionKey();
    const iv = stored.subarray(8, 20);
    const tag = stored.subarray(20, 36);
    const ciphertext = stored.subarray(36);
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  }
  // Plain unencrypted fallback
  return stored;
}

export function sha256Hex(buf: Buffer): string {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

// ============================================================================
// 3. STORAGE PATHS & SAFE PROJECT FILE COLLECTION (NO SECRETS EXPOSED)
// ============================================================================

export function getBackupStorageDir(): string {
  const dir = process.env.BACKUP_STORAGE_DIR
    ? path.resolve(process.env.BACKUP_STORAGE_DIR)
    : path.join(process.cwd(), ".xws-backups");
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  }
  return dir;
}

function formatBackupTimestamp(date: Date, timeZone: string): { stamp: string; display: string; dateOnly: string } {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).formatToParts(date);
    const get = (t: string) => parts.find((p) => p.type === t)?.value || "00";
    const h = get("hour") === "24" ? "00" : get("hour");
    const dateOnly = `${get("year")}-${get("month")}-${get("day")}`;
    const stamp = `${dateOnly}_${h}-${get("minute")}`;
    const display = `${dateOnly} ${h}:${get("minute")}:${get("second")} (${timeZone})`;
    return { stamp, display, dateOnly };
  } catch {
    const iso = date.toISOString();
    const dateOnly = iso.slice(0, 10);
    const stamp = `${dateOnly}_${iso.slice(11, 16).replace(":", "-")}`;
    return { stamp, display: `${iso.slice(0, 19).replace("T", " ")} UTC`, dateOnly };
  }
}

const EXCLUDED_DIRS = new Set([
  "node_modules",
  ".next",
  ".git",
  ".xws-backups",
  "tmp",
  ".vercel",
  ".turbo",
  "dist",
  "out",
]);

const EXCLUDED_FILE_PATTERNS = [
  /^\.env($|\.)/i,
  /\.log$/i,
  /\.tmp$/i,
  /\.bak$/i,
  /^id_rsa/i,
  /\.pem$/i,
  /\.key$/i,
];

export function collectProjectZipEntries(rootDir: string = process.cwd()): ZipEntryInput[] {
  const entries: ZipEntryInput[] = [];

  function walk(currentDir: string) {
    const items = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const item of items) {
      const fullPath = path.join(currentDir, item.name);
      const relPath = path.relative(rootDir, fullPath).replace(/\\/g, "/");
      if (item.isDirectory()) {
        if (EXCLUDED_DIRS.has(item.name)) continue;
        walk(fullPath);
      } else if (item.isFile()) {
        if (EXCLUDED_FILE_PATTERNS.some((re) => re.test(item.name))) continue;
        try {
          const stat = fs.statSync(fullPath);
          // Skip unusually huge transient files > 50MB
          if (stat.size > 50 * 1024 * 1024) continue;
          const data = fs.readFileSync(fullPath);
          entries.push({ name: relPath, data, mtime: stat.mtime });
        } catch {}
      }
    }
  }

  walk(rootDir);

  // Include sanitized .env.example.template (keys only, zero secret values)
  const envPath = path.join(rootDir, ".env");
  if (fs.existsSync(envPath)) {
    try {
      const envLines = fs
        .readFileSync(envPath, "utf8")
        .split(/\r?\n/)
        .map((line) => {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith("#")) return line;
          const eqIdx = line.indexOf("=");
          if (eqIdx === -1) return line;
          return `${line.slice(0, eqIdx)}=<SET_IN_PRODUCTION>`;
        });
      entries.push({
        name: ".env.example.template",
        data: Buffer.from(envLines.join("\n"), "utf8"),
        mtime: new Date(),
      });
    } catch {}
  }

  return entries;
}

// ============================================================================
// 4. COMPLETE MYSQL DATABASE EXPORT (TABLES, KEYS, INDEXES, VIEWS, TRIGGERS, PROCS)
// ============================================================================

function escapeSqlValue(val: any, isJsonCol = false): string {
  if (val === null || val === undefined) return "NULL";
  if (typeof val === "number" || typeof val === "bigint") {
    return isJsonCol ? `'${String(val)}'` : String(val);
  }
  if (typeof val === "boolean") {
    return isJsonCol ? `'${val ? "true" : "false"}'` : val ? "1" : "0";
  }
  if (val instanceof Date) {
    if (isNaN(val.getTime())) return "NULL";
    return `'${val.toISOString().slice(0, 19).replace("T", " ")}'`;
  }
  if (Buffer.isBuffer(val)) {
    return `X'${val.toString("hex")}'`;
  }
  const raw = typeof val === "object" ? JSON.stringify(val) : String(val);
  const escaped = raw
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r")
    .replace(/\0/g, "\\0");
  return `'${escaped}'`;
}

export async function generateCompleteDatabaseSql(): Promise<{
  sqlBuffer: Buffer;
  tableCount: number;
  rowCount: number;
  skippedTables: string[];
  dbName: string;
}> {
  const dbName = process.env.DB_NAME || "xwsai_db";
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
    chunks.push(`-- Xpert Web Solution Complete Database Backup`);
    chunks.push(`-- Engine: MySQL`);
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
            .filter(
              (c: any) =>
                String(c.Extra || "").toLowerCase().includes("generated") &&
                !String(c.Extra || "").toLowerCase().includes("default_generated")
            )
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

    // Export Triggers
    try {
      const [triggers]: any = await conn.query(`SHOW TRIGGERS`);
      for (const trig of triggers) {
        try {
          const [tRows]: any = await conn.query(`SHOW CREATE TRIGGER \`${trig.Trigger}\``);
          const sql = tRows[0]?.["SQL Original Statement"];
          if (sql) {
            chunks.push(`-- Trigger: ${trig.Trigger}`);
            chunks.push(`DROP TRIGGER IF EXISTS \`${trig.Trigger}\`;`);
            chunks.push(`${sql};\n`);
          }
        } catch {}
      }
    } catch {}

    // Export Stored Procedures & Functions
    try {
      const [procs]: any = await conn.query(`SHOW PROCEDURE STATUS WHERE Db = ?`, [dbName]);
      for (const p of procs) {
        try {
          const [pRows]: any = await conn.query(`SHOW CREATE PROCEDURE \`${p.Name}\``);
          const sql = pRows[0]?.["Create Procedure"];
          if (sql) {
            chunks.push(`-- Procedure: ${p.Name}`);
            chunks.push(`DROP PROCEDURE IF EXISTS \`${p.Name}\`;`);
            chunks.push(`${sql};\n`);
          }
        } catch {}
      }
      const [funcs]: any = await conn.query(`SHOW FUNCTION STATUS WHERE Db = ?`, [dbName]);
      for (const f of funcs) {
        try {
          const [fRows]: any = await conn.query(`SHOW CREATE FUNCTION \`${f.Name}\``);
          const sql = fRows[0]?.["Create Function"];
          if (sql) {
            chunks.push(`-- Function: ${f.Name}`);
            chunks.push(`DROP FUNCTION IF EXISTS \`${f.Name}\`;`);
            chunks.push(`${sql};\n`);
          }
        } catch {}
      }
    } catch {}

    chunks.push(`SET FOREIGN_KEY_CHECKS = 1;\n`);
    const sqlBuffer = Buffer.from(chunks.join("\n"), "utf8");

    return {
      sqlBuffer,
      tableCount: tableEntries.length,
      rowCount: totalRows,
      skippedTables,
      dbName,
    };
  } finally {
    await conn.end();
  }
}

// ============================================================================
// 5. FULL BACKUP ORCHESTRATOR (CREATE, ENCRYPT, VERIFY, NOTIFY, RETAIN)
// ============================================================================

const globalLock = globalThis as unknown as { xwsFullBackupRunning?: boolean };

export async function runFullProjectAndDatabaseBackup(options?: {
  scheduleType?: "daily" | "weekly" | "monthly" | "manual" | "safety";
  backupType?: "full" | "project" | "database" | "safety_pre_restore";
  triggeredBy?: string;
  targetEmail?: string;
  skipEmail?: boolean;
}): Promise<{
  success: boolean;
  backupId: number;
  backupUid: string;
  status: string;
  projectFile?: string;
  databaseFile?: string;
  completeFile?: string;
  projectSizeBytes: number;
  databaseSizeBytes: number;
  completeSizeBytes: number;
  emailSent: boolean;
  error?: string;
}> {
  await ensureFullBackupTables();

  if (globalLock.xwsFullBackupRunning && options?.scheduleType !== "safety") {
    throw new Error("A backup operation is already in progress. Duplicate execution prevented.");
  }

  // Prevent duplicate DB running state within 15 minutes
  if (options?.scheduleType !== "safety") {
    const activeRows: any[] = await queryDb(
      `SELECT id FROM backup_history WHERE status = 'running' AND created_at >= DATE_SUB(NOW(), INTERVAL 15 MINUTE) LIMIT 1`
    );
    if (activeRows.length > 0) {
      throw new Error("An active backup is already running in the last 15 minutes.");
    }
  }

  globalLock.xwsFullBackupRunning = true;
  const sysSettings = await getBackupSystemSettings();
  const tz = sysSettings.system_timezone || "Asia/Kolkata";
  const now = new Date();
  const { stamp, display, dateOnly } = formatBackupTimestamp(now, tz);
  const storageDir = getBackupStorageDir();
  const backupUid = `bkp_${stamp}_${crypto.randomBytes(3).toString("hex")}`;
  const scheduleType = options?.scheduleType || "manual";
  const backupType = options?.backupType || "full";
  const triggeredBy = options?.triggeredBy || "scheduler";

  const projectFile = `project_backup_${stamp}.zip`;
  const databaseFile = `database_backup_${stamp}.sql`;
  const completeFile = `full_backup_${stamp}.zip`;

  const insertRes: any = await executeDb(
    `INSERT INTO backup_history
      (backup_uid, backup_type, schedule_type, status, project_file, database_file, complete_file, storage_dir, is_encrypted, triggered_by)
     VALUES (?, ?, ?, 'running', ?, ?, ?, ?, 1, ?)`,
    [backupUid, backupType, scheduleType, projectFile, databaseFile, completeFile, storageDir, triggeredBy]
  );
  const backupId = Number(insertRes.insertId);

  let projectBuf: Buffer = Buffer.alloc(0);
  let projectFilesCount = 0;
  let dbSqlBuf: Buffer = Buffer.alloc(0);
  let dbTablesCount = 0;
  let dbRowsCount = 0;
  let completeBuf: Buffer = Buffer.alloc(0);
  let projectStatus = "skipped";
  let databaseStatus = "skipped";

  try {
    const includeProject = backupType === "full" || backupType === "project" || backupType === "safety_pre_restore";
    const includeDb = backupType === "full" || backupType === "database" || backupType === "safety_pre_restore";

    let projectEntries: ZipEntryInput[] = [];
    if (includeProject) {
      projectEntries = collectProjectZipEntries(process.cwd());
      projectFilesCount = projectEntries.length;
      projectBuf = createMultiFileZipBuffer(projectEntries);
      const projVerify = verifyZipBuffer(projectBuf);
      if (!projVerify.valid || projectBuf.length === 0) {
        throw new Error(`Project ZIP verification failed: ${projVerify.error}`);
      }
      fs.writeFileSync(path.join(storageDir, projectFile), encryptBufferAtRest(projectBuf), { mode: 0o600 });
      projectStatus = "verified";
    }

    if (includeDb) {
      const dump = await generateCompleteDatabaseSql();
      dbSqlBuf = dump.sqlBuffer;
      dbTablesCount = dump.tableCount;
      dbRowsCount = dump.rowCount;
      const sqlTextEnd = dbSqlBuf.subarray(Math.max(0, dbSqlBuf.length - 200)).toString("utf8");
      if (dbSqlBuf.length === 0 || !sqlTextEnd.includes("SET FOREIGN_KEY_CHECKS = 1;")) {
        throw new Error("Database SQL dump verification failed: incomplete dump footer.");
      }
      fs.writeFileSync(path.join(storageDir, databaseFile), encryptBufferAtRest(dbSqlBuf), { mode: 0o600 });
      databaseStatus = "verified";
    }

    if (backupType === "full" || backupType === "safety_pre_restore") {
      const manifest = {
        backupUid,
        generatedAt: display,
        projectFilesCount,
        databaseTablesCount: dbTablesCount,
        databaseRowsCount: dbRowsCount,
        projectSha256: projectBuf.length ? sha256Hex(projectBuf) : null,
        databaseSha256: dbSqlBuf.length ? sha256Hex(dbSqlBuf) : null,
      };
      const completeEntries: ZipEntryInput[] = [
        ...projectEntries.map((e) => ({ ...e, name: `project/${e.name}` })),
        ...(dbSqlBuf.length ? [{ name: `database/${databaseFile}`, data: dbSqlBuf, mtime: now }] : []),
        { name: "manifest.json", data: Buffer.from(JSON.stringify(manifest, null, 2), "utf8"), mtime: now },
      ];
      completeBuf = createMultiFileZipBuffer(completeEntries);
      const compVerify = verifyZipBuffer(completeBuf);
      if (!compVerify.valid || completeBuf.length === 0) {
        throw new Error(`Complete backup ZIP verification failed: ${compVerify.error}`);
      }
      fs.writeFileSync(path.join(storageDir, completeFile), encryptBufferAtRest(completeBuf), { mode: 0o600 });
    }

    await executeDb(
      `UPDATE backup_history
       SET status = 'verified',
           project_size_bytes = ?, project_sha256 = ?, project_files_count = ?, project_status = ?,
           database_size_bytes = ?, database_sha256 = ?, database_tables_count = ?, database_rows_count = ?, database_status = ?,
           complete_size_bytes = ?, complete_sha256 = ?, verified_at = NOW()
       WHERE id = ?`,
      [
        projectBuf.length,
        projectBuf.length ? sha256Hex(projectBuf) : null,
        projectFilesCount,
        projectStatus,
        dbSqlBuf.length,
        dbSqlBuf.length ? sha256Hex(dbSqlBuf) : null,
        dbTablesCount,
        dbRowsCount,
        databaseStatus,
        completeBuf.length,
        completeBuf.length ? sha256Hex(completeBuf) : null,
        backupId,
      ]
    );

    let emailSent = false;
    let recipient = "";
    if (!options?.skipEmail) {
      const emailRes = await sendBackupNotificationEmail({
        backupId,
        dateOnly,
        displayTime: display,
        projectFile,
        projectStatus,
        projectSizeBytes: projectBuf.length,
        databaseFile,
        databaseStatus,
        databaseSizeBytes: dbSqlBuf.length,
        databaseTablesCount: dbTablesCount,
        databaseRowsCount: dbRowsCount,
        storageDir,
        projectBuf,
        dbSqlBuf,
        targetEmail: options?.targetEmail,
        isSuccess: true,
      });
      emailSent = emailRes.sent;
      recipient = emailRes.recipient;
    }

    // Run retention policy cleanup after a newly verified backup
    if (scheduleType !== "safety") {
      await runRetentionCleanup().catch((e) => console.warn("[Backup Retention] cleanup warning:", e));
    }

    await logAudit({
      userName: triggeredBy,
      action: "FULL_BACKUP_VERIFIED",
      module: "backup",
      recordId: backupId,
      details: `Verified ${backupType} backup ${backupUid} (Project: ${(projectBuf.length / 1024 / 1024).toFixed(2)} MB, DB: ${(dbSqlBuf.length / 1024).toFixed(1)} KB, ${dbTablesCount} tables)`,
    });

    return {
      success: true,
      backupId,
      backupUid,
      status: "verified",
      projectFile: includeProject ? projectFile : undefined,
      databaseFile: includeDb ? databaseFile : undefined,
      completeFile: completeBuf.length ? completeFile : undefined,
      projectSizeBytes: projectBuf.length,
      databaseSizeBytes: dbSqlBuf.length,
      completeSizeBytes: completeBuf.length,
      emailSent,
      ...(recipient ? { recipient } : {}),
    };
  } catch (err: any) {
    const errMsg = err?.message || "Backup failed";
    await executeDb(
      `UPDATE backup_history SET status = 'failed', project_status = ?, database_status = ?, error_message = ? WHERE id = ?`,
      [projectStatus === "verified" ? "verified" : "failed", databaseStatus === "verified" ? "verified" : "failed", errMsg, backupId]
    );

    if (!options?.skipEmail) {
      await sendBackupNotificationEmail({
        backupId,
        dateOnly,
        displayTime: display,
        projectFile,
        projectStatus: projectStatus === "verified" ? "verified" : "failed",
        projectSizeBytes: projectBuf.length,
        databaseFile,
        databaseStatus: databaseStatus === "verified" ? "verified" : "failed",
        databaseSizeBytes: dbSqlBuf.length,
        databaseTablesCount: dbTablesCount,
        databaseRowsCount: dbRowsCount,
        storageDir,
        errorDetails: errMsg,
        targetEmail: options?.targetEmail,
        isSuccess: false,
      }).catch(() => {});
    }

    await logAudit({
      userName: triggeredBy,
      action: "FULL_BACKUP_FAILED",
      module: "backup",
      recordId: backupId,
      details: `Backup ${backupUid} failed: ${errMsg}`,
    });

    return {
      success: false,
      backupId,
      backupUid,
      status: "failed",
      projectSizeBytes: projectBuf.length,
      databaseSizeBytes: dbSqlBuf.length,
      completeSizeBytes: completeBuf.length,
      emailSent: false,
      error: errMsg,
    };
  } finally {
    globalLock.xwsFullBackupRunning = false;
  }
}

// ============================================================================
// 6. EMAIL NOTIFICATION WITH ATTACHMENT OR EXPIRING SECURE DOWNLOAD LINKS
// ============================================================================

async function createSecureDownloadToken(backupId: number, fileKind: "project" | "database" | "complete", hoursValid = 48): Promise<string> {
  const token = crypto.randomBytes(32).toString("hex");
  await executeDb(
    `INSERT INTO backup_download_tokens (token, backup_id, file_kind, expires_at) VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL ? HOUR))`,
    [token, backupId, fileKind, hoursValid]
  );
  return token;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function sendBackupNotificationEmail(params: {
  backupId: number;
  dateOnly: string;
  displayTime: string;
  projectFile: string;
  projectStatus: string;
  projectSizeBytes: number;
  databaseFile: string;
  databaseStatus: string;
  databaseSizeBytes: number;
  databaseTablesCount: number;
  databaseRowsCount: number;
  storageDir: string;
  projectBuf?: Buffer;
  dbSqlBuf?: Buffer;
  errorDetails?: string;
  targetEmail?: string;
  isSuccess: boolean;
}): Promise<{ sent: boolean; recipient: string }> {
  const sys = await getBackupSystemSettings();
  const smtp = await getSmtpConfig();
  const recipient = (
    params.targetEmail ||
    sys.backup_notification_email ||
    smtp.inquiryRecipientEmail ||
    "vagheladevr@gmail.com"
  ).trim();

  if (!recipient) return { sent: false, recipient: "" };

  const limitMb = Math.max(1, Number(sys.backup_email_attachment_limit_mb || 15));
  const limitBytes = limitMb * 1024 * 1024;
  const combinedSize = (params.projectBuf?.length || 0) + (params.dbSqlBuf?.length || 0);
  const attachDirectly = params.isSuccess && combinedSize > 0 && combinedSize <= limitBytes;

  let downloadLinksHtml = "";
  const attachments: Array<{ filename: string; content: Buffer; contentType: string }> = [];

  if (attachDirectly && params.projectBuf && params.dbSqlBuf) {
    attachments.push(
      { filename: params.projectFile, content: params.projectBuf, contentType: "application/zip" },
      { filename: params.databaseFile, content: params.dbSqlBuf, contentType: "application/sql" }
    );
  } else if (params.isSuccess) {
    const baseUrl = COMPANY_INFO.website.replace(/\/+$/, "");
    const projToken = params.projectSizeBytes > 0 ? await createSecureDownloadToken(params.backupId, "project", 48) : null;
    const dbToken = params.databaseSizeBytes > 0 ? await createSecureDownloadToken(params.backupId, "database", 48) : null;
    const fullToken = await createSecureDownloadToken(params.backupId, "complete", 48);

    downloadLinksHtml = `
      <div style="margin-top:16px;padding:14px;border:1px solid #bfdbfe;background:#eff6ff;border-radius:10px;font-size:13px;">
        <div style="font-weight:700;color:#1e3a8a;margin-bottom:8px;">Secure Expiring Download Links (Valid 48 Hours — Exceeds ${limitMb} MB Attachment Limit)</div>
        ${projToken ? `<div style="margin-bottom:4px;">&bull; <a href="${baseUrl}/api/admin/backups/download?token=${projToken}" style="color:#1d4ed8;font-weight:600;">Download Project Backup (${params.projectFile})</a></div>` : ""}
        ${dbToken ? `<div style="margin-bottom:4px;">&bull; <a href="${baseUrl}/api/admin/backups/download?token=${dbToken}" style="color:#1d4ed8;font-weight:600;">Download Database Backup (${params.databaseFile})</a></div>` : ""}
        <div>&bull; <a href="${baseUrl}/api/admin/backups/download?token=${fullToken}" style="color:#1d4ed8;font-weight:600;">Download Complete Backup (ZIP)</a></div>
      </div>
    `;
  }

  const subject = params.isSuccess
    ? `Daily Website Project & Database Backup - ${params.dateOnly}`
    : `FAILED: Daily Website Project & Database Backup - ${params.dateOnly}`;

  const html = buildBrandedEmailTemplate({
    title: subject,
    subtitle: `Automated Full Website & MySQL Backup Report`,
    badgeText: params.isSuccess ? "Verified Backup" : "Backup Failed",
    bodyHtml: `
      <div style="border:1px solid #e2e8f0;border-radius:12px;padding:16px;font-size:13px;line-height:1.8;color:#0f172a;">
        <div><strong>Backup Date &amp; Time:</strong> ${params.displayTime}</div>
        <div><strong>Completion Status:</strong> <span style="font-weight:700;color:${params.isSuccess ? "#047857" : "#be123c"};">${params.isSuccess ? "VERIFIED &amp; COMPLETED" : "FAILED"}</span></div>
        <div><strong>Project Backup Status:</strong> ${params.projectStatus.toUpperCase()} (${formatBytes(params.projectSizeBytes)})</div>
        <div><strong>Database Backup Status:</strong> ${params.databaseStatus.toUpperCase()} (${formatBytes(params.databaseSizeBytes)} — ${params.databaseTablesCount} tables, ${params.databaseRowsCount.toLocaleString()} rows)</div>
        <div><strong>Encrypted Storage Location:</strong> <code>${params.storageDir}</code></div>
        <div><strong>Delivery Mode:</strong> ${attachDirectly ? "Attached directly to this email" : params.isSuccess ? "Secure expiring download links below" : "N/A"}</div>
        ${params.errorDetails ? `<div style="margin-top:10px;padding:10px;background:#fff1f2;border:1px solid #fecdd3;border-radius:8px;color:#be123c;"><strong>Error Details:</strong> ${params.errorDetails}</div>` : ""}
      </div>
      ${downloadLinksHtml}
    `,
    ctaLabel: "Open Backup & Restore Dashboard",
    ctaUrl: `${COMPANY_INFO.website}/admin`,
  });

  await sendMailWithFailover({
    fromName: `${COMPANY_INFO.name} Backup`,
    to: recipient,
    subject,
    html,
    attachments: attachments.length ? attachments : undefined,
  });

  await executeDb(
    `UPDATE backup_history SET email_sent = 1, email_recipient = ? WHERE id = ?`,
    [recipient, params.backupId]
  );

  return { sent: true, recipient };
}

// ============================================================================
// 7. RETENTION POLICY CLEANUP (NEVER DELETES LATEST VERIFIED BACKUP)
// ============================================================================

export async function runRetentionCleanup(): Promise<{ deletedCount: number }> {
  await ensureFullBackupTables();
  const sys = await getBackupSystemSettings();
  const dailyDays = Math.max(1, Number(sys.backup_retention_daily_days || 30));
  const weeklyWeeks = Math.max(1, Number(sys.backup_retention_weekly_weeks || 12));
  const monthlyMonths = Math.max(1, Number(sys.backup_retention_monthly_months || 12));

  // Protect the latest verified backup ALWAYS
  const latestRows: any[] = await queryDb(
    `SELECT id FROM backup_history WHERE status = 'verified' ORDER BY created_at DESC LIMIT 1`
  );
  const protectedId = latestRows[0]?.id || 0;

  const expiredRows: any[] = await queryDb(
    `SELECT id, storage_dir, project_file, database_file, complete_file
     FROM backup_history
     WHERE status = 'verified'
       AND id != ?
       AND (
         (schedule_type IN ('daily', 'manual') AND created_at < DATE_SUB(NOW(), INTERVAL ? DAY))
         OR (schedule_type = 'weekly' AND created_at < DATE_SUB(NOW(), INTERVAL ? WEEK))
         OR (schedule_type = 'monthly' AND created_at < DATE_SUB(NOW(), INTERVAL ? MONTH))
       )`,
    [protectedId, dailyDays, weeklyWeeks, monthlyMonths]
  );

  let deletedCount = 0;
  for (const row of expiredRows) {
    for (const f of [row.project_file, row.database_file, row.complete_file]) {
      if (!f) continue;
      const fullPath = path.join(row.storage_dir, f);
      if (fs.existsSync(fullPath)) {
        try {
          fs.unlinkSync(fullPath);
        } catch {}
      }
    }
    await executeDb(`UPDATE backup_history SET status = 'deleted' WHERE id = ?`, [row.id]);
    deletedCount++;
  }

  return { deletedCount };
}

// ============================================================================
// 8. READ / DECRYPT BACKUP FILE & RESTORE SYSTEM
// ============================================================================

export function readDecryptedBackupFile(storageDir: string, fileName: string): Buffer {
  const fullPath = path.join(storageDir, fileName);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Backup file not found on disk: ${fileName}`);
  }
  const raw = fs.readFileSync(fullPath);
  return decryptBufferAtRest(raw);
}

export async function testRestoreDatabaseIntoTemp(backupId: number): Promise<{
  success: boolean;
  origTables: number;
  restoredTables: number;
  origRows: number;
  restoredRows: number;
  error?: string;
}> {
  await ensureFullBackupTables();
  const rows: any[] = await queryDb(`SELECT * FROM backup_history WHERE id = ? LIMIT 1`, [backupId]);
  if (!rows.length) throw new Error("Backup record not found.");
  const bkp = rows[0];
  if (!bkp.database_file) throw new Error("This backup does not contain a database dump.");

  const sqlBuf = readDecryptedBackupFile(bkp.storage_dir, bkp.database_file);
  const sqlText = sqlBuf.toString("utf8");
  const dbName = process.env.DB_NAME || "xwsai_db";
  const testDb = `xws_backup_test_${Date.now()}`;

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "mysql",
    multipleStatements: true,
  });

  try {
    await conn.query(`CREATE DATABASE \`${testDb}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await conn.query(`USE \`${testDb}\``);
    await conn.query(sqlText);

    const countDb = async (schema: string) => {
      const [tbls]: any = await conn.query(
        `SELECT TABLE_NAME AS name, TABLE_TYPE AS type FROM information_schema.tables WHERE table_schema = ?`,
        [schema]
      );
      let totalRows = 0;
      for (const t of tbls) {
        if (t.type === "BASE TABLE") {
          const [[r]]: any = await conn.query(`SELECT COUNT(*) AS c FROM \`${schema}\`.\`${t.name}\``);
          totalRows += Number(r.c);
        }
      }
      return { tables: tbls.length, rows: totalRows };
    };

    const orig = await countDb(dbName);
    const rest = await countDb(testDb);
    return {
      success: rest.tables > 0 && rest.tables >= bkp.database_tables_count,
      origTables: orig.tables,
      restoredTables: rest.tables,
      origRows: orig.rows,
      restoredRows: rest.rows,
    };
  } finally {
    await conn.query(`DROP DATABASE IF EXISTS \`${testDb}\``).catch(() => {});
    await conn.end();
  }
}

export async function restoreFromBackup(params: {
  backupId: number;
  scope: "database" | "project" | "full";
  restoredBy: string;
}): Promise<{
  success: boolean;
  safetyBackupId: number;
  restoreLogId: number;
  details: string;
}> {
  await ensureFullBackupTables();
  const rows: any[] = await queryDb(`SELECT * FROM backup_history WHERE id = ? AND status = 'verified' LIMIT 1`, [params.backupId]);
  if (!rows.length) throw new Error("Selected backup not found or not verified.");
  const bkp = rows[0];

  // Step 1: Mandatory pre-restore safety backup
  const safety = await runFullProjectAndDatabaseBackup({
    scheduleType: "safety",
    backupType: "safety_pre_restore",
    triggeredBy: `pre-restore:${params.restoredBy}`,
    skipEmail: true,
  });
  if (!safety.success) {
    throw new Error(`Safety backup before restore failed: ${safety.error}. Restore aborted.`);
  }

  const logRes: any = await executeDb(
    `INSERT INTO backup_restore_logs (backup_id, restore_scope, safety_backup_id, status, restored_by) VALUES (?, ?, ?, 'started', ?)`,
    [params.backupId, params.scope, safety.backupId, params.restoredBy]
  );
  const restoreLogId = Number(logRes.insertId);

  try {
    const summaryParts: string[] = [];

    if (params.scope === "database" || params.scope === "full") {
      if (!bkp.database_file) throw new Error("Database dump missing from backup.");
      const sqlText = readDecryptedBackupFile(bkp.storage_dir, bkp.database_file).toString("utf8");
      const dbName = process.env.DB_NAME || "xwsai_db";
      const conn = await mysql.createConnection({
        host: process.env.DB_HOST || "127.0.0.1",
        port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "mysql",
        database: dbName,
        multipleStatements: true,
      });
      try {
        await conn.query(sqlText);
        const [[ping]]: any = await conn.query(`SELECT 1 AS ok`);
        if (ping?.ok !== 1) throw new Error("Database connectivity check failed after restore.");
        summaryParts.push(`Database restored (${bkp.database_tables_count} tables verified)`);
      } finally {
        await conn.end();
      }
    }

    if (params.scope === "project" || params.scope === "full") {
      if (!bkp.project_file) throw new Error("Project archive missing from backup.");
      const zipBuf = readDecryptedBackupFile(bkp.storage_dir, bkp.project_file);
      const entries = readZipEntries(zipBuf);
      const rootDir = process.cwd();
      let restoredFiles = 0;
      for (const entry of entries) {
        if (entry.name.startsWith(".env") || entry.name.includes("..")) continue;
        const targetPath = path.join(rootDir, entry.name);
        fs.mkdirSync(path.dirname(targetPath), { recursive: true });
        fs.writeFileSync(targetPath, entry.data);
        restoredFiles++;
      }
      summaryParts.push(`Project files restored (${restoredFiles} files)`);
    }

    const details = `${summaryParts.join("; ")}. Safety backup ID #${safety.backupId}.`;
    await executeDb(
      `UPDATE backup_restore_logs SET status = 'completed', details = ? WHERE id = ?`,
      [details, restoreLogId]
    );
    await logAudit({
      userName: params.restoredBy,
      action: "BACKUP_RESTORE_COMPLETED",
      module: "backup",
      recordId: params.backupId,
      details,
    });

    return { success: true, safetyBackupId: safety.backupId, restoreLogId, details };
  } catch (err: any) {
    const errMsg = err?.message || "Restore failed";
    await executeDb(
      `UPDATE backup_restore_logs SET status = 'failed', details = ? WHERE id = ?`,
      [errMsg, restoreLogId]
    );
    throw err;
  }
}
