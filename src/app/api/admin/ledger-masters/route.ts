import { NextRequest, NextResponse } from 'next/server';
import { queryDb, executeDb, logAudit } from '@/lib/db';
import { ensureLedgerSchema } from '@/lib/ledgerParties';

export async function GET(req: NextRequest) {
  try {
    await ensureLedgerSchema();
    try {
      const cols: any[] = await queryDb(`SHOW COLUMNS FROM ledger_categories LIKE 'is_active'`);
      if (cols.length === 0) {
        await executeDb(`ALTER TABLE ledger_categories ADD COLUMN is_active TINYINT(1) DEFAULT 1`);
      }
    } catch {}

    const { searchParams } = new URL(req.url);
    const fromDate = (searchParams.get('from') || '').trim();
    const toDate = (searchParams.get('to') || '').trim();
    const party = (searchParams.get('party') || '').trim();

    const modes: any[] = await queryDb(
      `SELECT * FROM ledger_payment_modes ORDER BY mode_name ASC`
    );
    const categories: any[] = await queryDb(
      `SELECT * FROM ledger_categories ORDER BY category_name ASC`
    );

    // All-time totals per payment mode (for accurate bank account current balance)
    const allTimeModeStats: any[] = await queryDb(`
      SELECT
        LOWER(TRIM(payment_mode)) AS m_key,
        COUNT(*) AS tx_count,
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expense
      FROM expenses_income
      WHERE payment_mode IS NOT NULL AND TRIM(payment_mode) <> ''
      GROUP BY LOWER(TRIM(payment_mode))
    `);
    const allTimeMap = new Map<string, any>();
    for (const s of allTimeModeStats) {
      allTimeMap.set(String(s.m_key || ''), s);
    }

    // Optional filtered period stats per payment mode
    const periodConditions: string[] = [`payment_mode IS NOT NULL AND TRIM(payment_mode) <> ''`];
    const periodParams: any[] = [];
    if (fromDate && toDate) {
      periodConditions.push(`transaction_date BETWEEN ? AND ?`);
      periodParams.push(fromDate, toDate);
    } else if (fromDate) {
      periodConditions.push(`transaction_date >= ?`);
      periodParams.push(fromDate);
    } else if (toDate) {
      periodConditions.push(`transaction_date <= ?`);
      periodParams.push(toDate);
    }
    if (party && party !== 'ALL') {
      periodConditions.push(`LOWER(TRIM(party_name)) = ?`);
      periodParams.push(party.toLowerCase());
    }

    const periodModeStats: any[] = await queryDb(
      `SELECT
        LOWER(TRIM(payment_mode)) AS m_key,
        COUNT(*) AS tx_count,
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expense
      FROM expenses_income
      WHERE ${periodConditions.join(' AND ')}
      GROUP BY LOWER(TRIM(payment_mode))`,
      periodParams
    );
    const periodMap = new Map<string, any>();
    for (const s of periodModeStats) {
      periodMap.set(String(s.m_key || ''), s);
    }

    // Category usage counts & totals
    const catStats: any[] = await queryDb(`
      SELECT
        LOWER(TRIM(category)) AS c_key,
        COUNT(*) AS tx_count,
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expense
      FROM expenses_income
      WHERE category IS NOT NULL AND TRIM(category) <> ''
      GROUP BY LOWER(TRIM(category))
    `);
    const catMap = new Map<string, any>();
    for (const c of catStats) {
      catMap.set(String(c.c_key || ''), c);
    }

    const enrichedModes = modes.map((m) => {
      const key = String(m.mode_name || '').trim().toLowerCase();
      const allStat = allTimeMap.get(key);
      const pStat = periodMap.get(key);
      const opening = Number(m.opening_balance || 0);
      const allIn = allStat ? Number(allStat.total_income) : 0;
      const allOut = allStat ? Number(allStat.total_expense) : 0;
      const perIn = pStat ? Number(pStat.total_income) : 0;
      const perOut = pStat ? Number(pStat.total_expense) : 0;

      return {
        id: m.id,
        mode_name: m.mode_name,
        account_type: m.account_type || 'Bank Account',
        bank_details: m.bank_details || '',
        opening_balance: opening,
        tx_count: allStat ? Number(allStat.tx_count) : 0,
        total_income: allIn,
        total_expense: allOut,
        net_flow: allIn - allOut,
        current_balance: opening + allIn - allOut,
        period_tx_count: pStat ? Number(pStat.tx_count) : 0,
        period_income: perIn,
        period_expense: perOut,
        period_net: perIn - perOut,
      };
    });

    const enrichedCategories = categories.map((c) => {
      const key = String(c.category_name || '').trim().toLowerCase();
      const stat = catMap.get(key);
      return {
        id: c.id,
        category_name: c.category_name,
        default_type: c.default_type || 'both',
        description: c.description || '',
        is_active: Number(c.is_active ?? 1) === 1 ? 1 : 0,
        tx_count: stat ? Number(stat.tx_count) : 0,
        total_income: stat ? Number(stat.total_income) : 0,
        total_expense: stat ? Number(stat.total_expense) : 0,
      };
    });

    return NextResponse.json({
      success: true,
      paymentModes: enrichedModes,
      categories: enrichedCategories.filter((c) => c.is_active === 1),
      allCategories: enrichedCategories,
    });
  } catch (err: any) {
    console.error('Ledger masters GET error:', err);
    return NextResponse.json(
      { success: false, message: err.message || 'Failed to load ledger masters' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureLedgerSchema();
    const body = await req.json();
    const kind = String(body.kind || '').trim();

    if (kind === 'payment_mode') {
      const modeName = String(body.mode_name || '').trim();
      if (!modeName) {
        return NextResponse.json({ success: false, message: 'Payment Mode name is required' }, { status: 400 });
      }
      const dup: any[] = await queryDb(
        `SELECT id FROM ledger_payment_modes WHERE LOWER(mode_name) = LOWER(?) LIMIT 1`,
        [modeName]
      );
      if (dup.length > 0) {
        return NextResponse.json({ success: false, message: `Payment Mode "${modeName}" already exists` }, { status: 409 });
      }

      const accountType = String(body.account_type || 'Bank Account').trim();
      const bankDetails = String(body.bank_details || '').trim();
      const openingBalance = Number(body.opening_balance) || 0;

      const res: any = await executeDb(
        `INSERT INTO ledger_payment_modes (mode_name, account_type, bank_details, opening_balance)
         VALUES (?, ?, ?, ?)`,
        [modeName, accountType, bankDetails, openingBalance]
      );

      await logAudit({
        userId: body.actorId,
        userName: body.actorName || 'Admin',
        action: 'CREATE_PAYMENT_MODE',
        module: 'ledger_payment_modes',
        recordId: res.insertId,
        details: `Added payment mode "${modeName}" (${accountType}, Opening: ₹${openingBalance})`,
      });

      return NextResponse.json({
        success: true,
        id: res.insertId,
        message: `Payment Mode "${modeName}" added successfully`,
      });
    }

    if (kind === 'category') {
      const categoryName = String(body.category_name || '').trim();
      if (!categoryName) {
        return NextResponse.json({ success: false, message: 'Category name is required' }, { status: 400 });
      }
      const dup: any[] = await queryDb(
        `SELECT id, COALESCE(is_active, 1) AS is_active FROM ledger_categories WHERE LOWER(category_name) = LOWER(?) LIMIT 1`,
        [categoryName]
      );
      if (dup.length > 0) {
        if (Number(dup[0].is_active) === 0) {
          const defaultType =
            body.default_type === 'income' || body.default_type === 'expense' ? body.default_type : 'both';
          const description = String(body.description || '').trim();
          await executeDb(
            `UPDATE ledger_categories SET is_active = 1, default_type = ?, description = ? WHERE id = ?`,
            [defaultType, description, dup[0].id]
          );
          return NextResponse.json({
            success: true,
            id: dup[0].id,
            message: `Category "${categoryName}" reactivated successfully`,
          });
        }
        return NextResponse.json({ success: false, message: `Category "${categoryName}" already exists` }, { status: 409 });
      }

      const defaultType =
        body.default_type === 'income' || body.default_type === 'expense' ? body.default_type : 'both';
      const description = String(body.description || '').trim();

      const res: any = await executeDb(
        `INSERT INTO ledger_categories (category_name, default_type, description)
         VALUES (?, ?, ?)`,
        [categoryName, defaultType, description]
      );

      await logAudit({
        userId: body.actorId,
        userName: body.actorName || 'Admin',
        action: 'CREATE_CATEGORY',
        module: 'ledger_categories',
        recordId: res.insertId,
        details: `Added ledger category "${categoryName}" (${defaultType})`,
      });

      return NextResponse.json({
        success: true,
        id: res.insertId,
        message: `Category "${categoryName}" added successfully`,
      });
    }

    return NextResponse.json({ success: false, message: 'Invalid master kind' }, { status: 400 });
  } catch (err: any) {
    console.error('Ledger masters POST error:', err);
    return NextResponse.json(
      { success: false, message: err.message || 'Failed to save master record' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    await ensureLedgerSchema();
    const body = await req.json();
    const kind = String(body.kind || '').trim();
    const id = Number(body.id);
    const syncTransactions = body.syncTransactions !== false;

    if (!id) {
      return NextResponse.json({ success: false, message: 'Record id is required' }, { status: 400 });
    }

    if (kind === 'payment_mode') {
      const modeName = String(body.mode_name || '').trim();
      if (!modeName) {
        return NextResponse.json({ success: false, message: 'Payment Mode name is required' }, { status: 400 });
      }
      const existing: any[] = await queryDb(
        `SELECT * FROM ledger_payment_modes WHERE id = ? LIMIT 1`,
        [id]
      );
      if (existing.length === 0) {
        return NextResponse.json({ success: false, message: 'Payment Mode not found' }, { status: 404 });
      }
      const prevName = String(existing[0].mode_name || '').trim();

      const dup: any[] = await queryDb(
        `SELECT id FROM ledger_payment_modes WHERE LOWER(mode_name) = LOWER(?) AND id <> ? LIMIT 1`,
        [modeName, id]
      );
      if (dup.length > 0) {
        return NextResponse.json({ success: false, message: `Payment Mode "${modeName}" already exists` }, { status: 409 });
      }

      const accountType = String(body.account_type || 'Bank Account').trim();
      const bankDetails = String(body.bank_details || '').trim();
      const openingBalance = Number(body.opening_balance) || 0;

      await executeDb(
        `UPDATE ledger_payment_modes
         SET mode_name = ?, account_type = ?, bank_details = ?, opening_balance = ?
         WHERE id = ?`,
        [modeName, accountType, bankDetails, openingBalance, id]
      );

      if (syncTransactions && prevName && prevName !== modeName) {
        await executeDb(
          `UPDATE expenses_income SET payment_mode = ? WHERE LOWER(TRIM(payment_mode)) = LOWER(?)`,
          [modeName, prevName]
        );
        await executeDb(
          `UPDATE ledger_parties SET default_payment_mode = ? WHERE LOWER(TRIM(default_payment_mode)) = LOWER(?)`,
          [modeName, prevName]
        );
      }

      await logAudit({
        userId: body.actorId,
        userName: body.actorName || 'Admin',
        action: 'UPDATE_PAYMENT_MODE',
        module: 'ledger_payment_modes',
        recordId: id,
        details: `Updated payment mode "${prevName}" -> "${modeName}" (Opening: ₹${openingBalance})`,
      });

      return NextResponse.json({
        success: true,
        message: `Payment Mode "${modeName}" updated successfully`,
      });
    }

    if (kind === 'category') {
      const categoryName = String(body.category_name || '').trim();
      if (!categoryName) {
        return NextResponse.json({ success: false, message: 'Category name is required' }, { status: 400 });
      }
      const existing: any[] = await queryDb(
        `SELECT * FROM ledger_categories WHERE id = ? LIMIT 1`,
        [id]
      );
      if (existing.length === 0) {
        return NextResponse.json({ success: false, message: 'Category not found' }, { status: 404 });
      }
      const prevName = String(existing[0].category_name || '').trim();

      const dup: any[] = await queryDb(
        `SELECT id FROM ledger_categories WHERE LOWER(category_name) = LOWER(?) AND id <> ? LIMIT 1`,
        [categoryName, id]
      );
      if (dup.length > 0) {
        return NextResponse.json({ success: false, message: `Category "${categoryName}" already exists` }, { status: 409 });
      }

      const defaultType =
        body.default_type === 'income' || body.default_type === 'expense' ? body.default_type : 'both';
      const description = String(body.description || '').trim();
      const nextIsActive =
        body.is_active === undefined ? Number(existing[0].is_active ?? 1) : body.is_active ? 1 : 0;

      await executeDb(
        `UPDATE ledger_categories
         SET category_name = ?, default_type = ?, description = ?, is_active = ?
         WHERE id = ?`,
        [categoryName, defaultType, description, nextIsActive, id]
      );

      if (syncTransactions && prevName && prevName !== categoryName) {
        await executeDb(
          `UPDATE expenses_income SET category = ? WHERE LOWER(TRIM(category)) = LOWER(?)`,
          [categoryName, prevName]
        );
        await executeDb(
          `UPDATE ledger_parties SET default_category = ? WHERE LOWER(TRIM(default_category)) = LOWER(?)`,
          [categoryName, prevName]
        );
      }

      await logAudit({
        userId: body.actorId,
        userName: body.actorName || 'Admin',
        action: 'UPDATE_CATEGORY',
        module: 'ledger_categories',
        recordId: id,
        details: `Updated ledger category "${prevName}" -> "${categoryName}"`,
      });

      return NextResponse.json({
        success: true,
        message: `Category "${categoryName}" updated successfully`,
      });
    }

    return NextResponse.json({ success: false, message: 'Invalid master kind' }, { status: 400 });
  } catch (err: any) {
    console.error('Ledger masters PUT error:', err);
    return NextResponse.json(
      { success: false, message: err.message || 'Failed to update master record' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await ensureLedgerSchema();
    const { searchParams } = new URL(req.url);
    let body: any = {};
    try {
      body = await req.json();
    } catch {
      body = {};
    }

    const kind = String(searchParams.get('kind') || body.kind || '').trim();
    const id = Number(searchParams.get('id') || body.id);

    if (!id || (kind !== 'payment_mode' && kind !== 'category')) {
      return NextResponse.json(
        { success: false, message: 'Valid kind (payment_mode/category) and id are required' },
        { status: 400 }
      );
    }

    const table = kind === 'payment_mode' ? 'ledger_payment_modes' : 'ledger_categories';
    const nameCol = kind === 'payment_mode' ? 'mode_name' : 'category_name';

    const rows: any[] = await queryDb(`SELECT id, ${nameCol} AS name FROM ${table} WHERE id = ? LIMIT 1`, [id]);
    if (rows.length === 0) {
      return NextResponse.json({ success: false, message: 'Record not found' }, { status: 404 });
    }
    const label = rows[0].name;

    if (kind === 'category') {
      try {
        const cols: any[] = await queryDb(`SHOW COLUMNS FROM ledger_categories LIKE 'is_active'`);
        if (cols.length === 0) {
          await executeDb(`ALTER TABLE ledger_categories ADD COLUMN is_active TINYINT(1) DEFAULT 1`);
        }
      } catch {}

      const usedTx: any[] = await queryDb(
        `SELECT COUNT(*) AS cnt FROM expenses_income WHERE LOWER(TRIM(category)) = LOWER(?)`,
        [label]
      );
      const usedParties: any[] = await queryDb(
        `SELECT COUNT(*) AS cnt FROM ledger_parties WHERE LOWER(TRIM(default_category)) = LOWER(?)`,
        [label]
      );
      const usageCount = Number(usedTx[0]?.cnt || 0) + Number(usedParties[0]?.cnt || 0);

      if (usageCount > 0) {
        await executeDb(`UPDATE ledger_categories SET is_active = 0 WHERE id = ?`, [id]);
        await logAudit({
          userId: body.actorId,
          userName: body.actorName || 'Admin',
          action: 'INACTIVATE_CATEGORY',
          module: table,
          recordId: id,
          details: `Marked category "${label}" inactive because it is used in ${usageCount} record(s)`,
        });
        return NextResponse.json({
          success: true,
          inactivated: true,
          message: `Category "${label}" is already used (${usageCount} record(s)), so it was set to Inactive and hidden from categories.`,
        });
      }
    }

    await executeDb(`DELETE FROM ${table} WHERE id = ?`, [id]);

    await logAudit({
      userId: body.actorId,
      userName: body.actorName || 'Admin',
      action: kind === 'payment_mode' ? 'DELETE_PAYMENT_MODE' : 'DELETE_CATEGORY',
      module: table,
      recordId: id,
      details: `Deleted ${kind.replace('_', ' ')} "${label}"`,
    });

    return NextResponse.json({
      success: true,
      message: `${kind === 'payment_mode' ? 'Payment Mode' : 'Category'} "${label}" deleted`,
    });
  } catch (err: any) {
    console.error('Ledger masters DELETE error:', err);
    return NextResponse.json(
      { success: false, message: err.message || 'Failed to delete master record' },
      { status: 500 }
    );
  }
}
