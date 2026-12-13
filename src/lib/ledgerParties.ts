import { queryDb, executeDb } from '@/lib/db';

let schemaEnsuredPromise: Promise<void> | null = null;

/**
 * Normalize raw linked_project_ids (JSON string, CSV, or array) to unique positive integers.
 */
export function parseProjectIds(raw: unknown): number[] {
  if (!raw) return [];
  let arr: unknown[] = [];
  if (Array.isArray(raw)) {
    arr = raw;
  } else if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed);
      arr = Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      arr = trimmed.split(',');
    }
  }
  const unique = new Set<number>();
  for (const item of arr) {
    const num = Number(item);
    if (Number.isInteger(num) && num > 0) {
      unique.add(num);
    }
  }
  return Array.from(unique);
}

/**
 * Idempotently ensure ledger_parties table and expenses_income project columns exist,
 * and backfill any existing distinct party names from expenses_income.
 */
export async function ensureLedgerSchema(): Promise<void> {
  if (!schemaEnsuredPromise) {
    schemaEnsuredPromise = (async () => {
      await executeDb(`
        CREATE TABLE IF NOT EXISTS ledger_parties (
          id INT AUTO_INCREMENT PRIMARY KEY,
          party_name VARCHAR(150) NOT NULL UNIQUE,
          linked_project_ids TEXT DEFAULT NULL,
          default_category VARCHAR(100) DEFAULT 'Client Payment',
          default_payment_mode VARCHAR(50) DEFAULT 'Bank Transfer',
          contact_info VARCHAR(255) DEFAULT NULL,
          notes TEXT DEFAULT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          INDEX idx_party_name (party_name)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      const cols: any[] = await queryDb(
        `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'expenses_income'`
      );
      const colNames = new Set(cols.map((c) => c.COLUMN_NAME));

      if (!colNames.has('project_id')) {
        await executeDb(`ALTER TABLE expenses_income ADD COLUMN project_id INT NULL AFTER party_name`);
        try {
          await executeDb(`ALTER TABLE expenses_income ADD INDEX idx_exp_project (project_id)`);
        } catch {
          // Index may already exist
        }
      }
      if (!colNames.has('project_name')) {
        await executeDb(`ALTER TABLE expenses_income ADD COLUMN project_name VARCHAR(255) NULL AFTER project_id`);
      }

      // Sync existing distinct party names from expenses_income
      await executeDb(`
        INSERT IGNORE INTO ledger_parties (party_name, linked_project_ids, default_category, default_payment_mode)
        SELECT DISTINCT TRIM(party_name), '[]', 'Client Payment', 'Bank Transfer'
        FROM expenses_income
        WHERE party_name IS NOT NULL AND TRIM(party_name) <> ''
      `);

      // 2. Payment Modes / Bank Accounts table
      await executeDb(`
        CREATE TABLE IF NOT EXISTS ledger_payment_modes (
          id INT AUTO_INCREMENT PRIMARY KEY,
          mode_name VARCHAR(100) NOT NULL UNIQUE,
          account_type VARCHAR(50) DEFAULT 'Bank Account',
          bank_details VARCHAR(255) DEFAULT NULL,
          opening_balance DECIMAL(12,2) NOT NULL DEFAULT 0.00,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          INDEX idx_mode_name (mode_name)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      const modeCountRows: any[] = await queryDb(`SELECT COUNT(*) AS cnt FROM ledger_payment_modes`);
      if (Number(modeCountRows[0]?.cnt || 0) === 0) {
        const defaultModes: Array<[string, string, string]> = [
          ['Bank Transfer', 'Bank Account', 'NEFT / RTGS / IMPS Primary Bank'],
          ['UPI', 'UPI', 'Business UPI / QR Collection'],
          ['Credit Card', 'Card', 'Corporate Credit / Debit Card'],
          ['Cash', 'Cash', 'Petty Cash Counter'],
          ['Cheque', 'Bank Account', 'Cheque Clearing'],
        ];
        for (const [name, accType, details] of defaultModes) {
          await executeDb(
            `INSERT IGNORE INTO ledger_payment_modes (mode_name, account_type, bank_details, opening_balance)
             VALUES (?, ?, ?, 0.00)`,
            [name, accType, details]
          );
        }
      }
      await executeDb(`
        INSERT IGNORE INTO ledger_payment_modes (mode_name, account_type, opening_balance)
        SELECT DISTINCT TRIM(payment_mode), 'Bank Account', 0.00
        FROM expenses_income
        WHERE payment_mode IS NOT NULL AND TRIM(payment_mode) <> ''
      `);

      // 3. Ledger Categories table
      await executeDb(`
        CREATE TABLE IF NOT EXISTS ledger_categories (
          id INT AUTO_INCREMENT PRIMARY KEY,
          category_name VARCHAR(100) NOT NULL UNIQUE,
          default_type ENUM('income','expense','both') NOT NULL DEFAULT 'both',
          description VARCHAR(255) DEFAULT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          INDEX idx_category_name (category_name)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      const catCountRows: any[] = await queryDb(`SELECT COUNT(*) AS cnt FROM ledger_categories`);
      if (Number(catCountRows[0]?.cnt || 0) === 0) {
        const defaultCategories: Array<[string, 'income' | 'expense' | 'both']> = [
          ['Client Payment', 'income'],
          ['Project Milestone', 'income'],
          ['AMC / Retainer', 'income'],
          ['Hosting / Domain', 'both'],
          ['Server Hosting', 'expense'],
          ['Salary', 'expense'],
          ['Office Rent', 'expense'],
          ['Software License', 'expense'],
          ['Marketing / Ads', 'expense'],
          ['Miscellaneous', 'both'],
        ];
        for (const [catName, defType] of defaultCategories) {
          await executeDb(
            `INSERT IGNORE INTO ledger_categories (category_name, default_type)
             VALUES (?, ?)`,
            [catName, defType]
          );
        }
      }
      await executeDb(`
        INSERT IGNORE INTO ledger_categories (category_name, default_type)
        SELECT DISTINCT TRIM(category), 'both'
        FROM expenses_income
        WHERE category IS NOT NULL AND TRIM(category) <> ''
      `);
    })().catch((err) => {
      schemaEnsuredPromise = null;
      throw err;
    });
  }
  return schemaEnsuredPromise;
}

export interface UpsertPartyInput {
  partyName?: string | null;
  projectId?: number | string | null;
  projectIds?: number[];
  defaultCategory?: string | null;
  defaultPaymentMode?: string | null;
}

/**
 * Automatically save a party_name into ledger_parties (and merge any newly used projectId)
 * whenever a ledger transaction is created or updated.
 */
export async function upsertLedgerParty(input: UpsertPartyInput) {
  const cleanName = (input.partyName || '').trim();
  if (!cleanName) return null;

  await ensureLedgerSchema();

  const extraIds = new Set<number>(parseProjectIds(input.projectIds || []));
  const singleProjId = Number(input.projectId);
  if (Number.isInteger(singleProjId) && singleProjId > 0) {
    extraIds.add(singleProjId);
  }

  const existing: any[] = await queryDb(
    `SELECT id, party_name, linked_project_ids, default_category, default_payment_mode
     FROM ledger_parties
     WHERE LOWER(party_name) = LOWER(?)
     LIMIT 1`,
    [cleanName]
  );

  if (existing.length > 0) {
    const row = existing[0];
    const merged = Array.from(new Set<number>([...parseProjectIds(row.linked_project_ids), ...extraIds]));
    const nextCat = row.default_category || input.defaultCategory || 'Client Payment';
    const nextMode = row.default_payment_mode || input.defaultPaymentMode || 'Bank Transfer';

    await executeDb(
      `UPDATE ledger_parties
       SET linked_project_ids = ?, default_category = ?, default_payment_mode = ?
       WHERE id = ?`,
      [JSON.stringify(merged), nextCat, nextMode, row.id]
    );

    return {
      id: row.id,
      party_name: row.party_name,
      linked_project_ids: merged,
      created: false,
    };
  }

  const initialIds = Array.from(extraIds);
  const res: any = await executeDb(
    `INSERT INTO ledger_parties (party_name, linked_project_ids, default_category, default_payment_mode)
     VALUES (?, ?, ?, ?)`,
    [
      cleanName,
      JSON.stringify(initialIds),
      input.defaultCategory || 'Client Payment',
      input.defaultPaymentMode || 'Bank Transfer',
    ]
  );

  return {
    id: res.insertId,
    party_name: cleanName,
    linked_project_ids: initialIds,
    created: true,
  };
}


export async function ensurePaymentModeExists(modeName?: string | null) {
  const clean = (modeName || '').trim();
  if (!clean) return;
  await ensureLedgerSchema();
  await executeDb(
    `INSERT IGNORE INTO ledger_payment_modes (mode_name, account_type, opening_balance)
     VALUES (?, 'Bank Account', 0.00)`,
    [clean]
  );
}

export async function ensureCategoryExists(
  categoryName?: string | null,
  txType?: 'income' | 'expense' | 'both'
) {
  const clean = (categoryName || '').trim();
  if (!clean) return;
  await ensureLedgerSchema();
  const defType = txType === 'income' || txType === 'expense' ? txType : 'both';
  await executeDb(
    `INSERT IGNORE INTO ledger_categories (category_name, default_type)
     VALUES (?, ?)`,
    [clean, defType]
  );
}
