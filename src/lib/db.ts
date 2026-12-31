import mysql from 'mysql2/promise';
import type { Pool } from 'mysql2/promise';

if (!process.env.TZ) {
  process.env.TZ = 'Asia/Kolkata';
}

const globalForDb = globalThis as unknown as { mysqlPool?: Pool };

export function getDbPool(): Pool {
  if (!globalForDb.mysqlPool) {
    globalForDb.mysqlPool = mysql.createPool({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'mysql',
      database: process.env.DB_NAME || 'xwsai_db',
      timezone: '+05:30',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 10000,
    });
  }
  return globalForDb.mysqlPool;
}

export async function queryDb<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const p = getDbPool();
  try {
    const [rows] = await p.query(sql, params);
    return rows as T[];
  } catch (error: any) {
    console.error('Database query error:', error.message, 'SQL:', sql);
    throw error;
  }
}

export async function executeDb(sql: string, params: any[] = []) {
  const p = getDbPool();
  try {
    const [result] = await p.execute(sql, params);
    return result;
  } catch (error: any) {
    console.error('Database execute error:', error.message, 'SQL:', sql);
    throw error;
  }
}

export async function logAudit({
  userId,
  userName,
  action,
  module,
  recordId,
  details,
  ipAddress = '127.0.0.1',
}: {
  userId?: number | null;
  userName?: string | null;
  action: string;
  module: string;
  recordId?: string | number | null;
  details?: string;
  ipAddress?: string;
}) {
  try {
    const numericUserId =
      typeof userId === 'number' && !isNaN(userId)
        ? userId
        : typeof userId === 'string' && /^\d+$/.test(userId)
        ? parseInt(userId, 10)
        : null;

    await executeDb(
      `INSERT INTO audit_logs (user_id, user_name, action, module, record_id, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        numericUserId,
        userName || 'System',
        action,
        module,
        recordId ? String(recordId) : null,
        details || '',
        ipAddress,
      ]
    );

function formatAuditLabel(raw: string): string {
  const acronyms = new Set(["OTP", "API", "PDF", "SEO", "URL", "CRM", "HR", "2FA", "IP", "SMTP", "DB", "UI", "AI"]);
  return String(raw || "")
    .replace(/[\[\]]/g, "")
    .replace(/_/g, " ")
    .trim()
    .split(/\s+/)
    .map((word) => {
      const upper = word.toUpperCase();
      if (acronyms.has(upper)) return upper;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}

    // Auto-dispatch email alert for every audit entry if not from audit recursion
    if (module !== 'internal_notification' && action !== 'AUDIT_EMAIL_DISPATCH') {
      try {
        const { createSystemNotification } = await import('@/lib/notifications');
        const cleanAction = formatAuditLabel(action);
        const cleanModule = formatAuditLabel(module);
        createSystemNotification({
          type: 'system',
          title: `Audit Alert: ${cleanAction} (${cleanModule})`,
          message: `Action: ${cleanAction}\nModule: ${cleanModule}\nActor: ${userName || 'System'} (ID: ${numericUserId || 'N/A'})\nDetails: ${details || 'N/A'}\nIP: ${ipAddress}`,
          link: '/admin',
          metadata: {
            action: cleanAction,
            module: cleanModule,
            actor: userName || 'System',
            actor_id: numericUserId || 'N/A',
            record_id: recordId || 'N/A',
            ip_address: ipAddress,
            timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
          },
        }).catch(() => {});
      } catch (err) {}
    }
  } catch (err) {
    console.warn('Failed to record audit log:', err);
  }
}
