import { NextRequest, NextResponse } from 'next/server';
import { queryDb, executeDb, logAudit } from '@/lib/db';
import { ensureLedgerSchema, parseProjectIds } from '@/lib/ledgerParties';

export async function GET(req: NextRequest) {
  try {
    await ensureLedgerSchema();

    const { searchParams } = new URL(req.url);
    const search = (searchParams.get('search') || '').trim().toLowerCase();

    const projects: any[] = await queryDb(
      `SELECT id, title, client_name, category, status FROM projects ORDER BY id DESC`
    );
    const projectMap = new Map<number, any>();
    for (const p of projects) {
      projectMap.set(Number(p.id), p);
    }

    const partyRows: any[] = await queryDb(
      `SELECT * FROM ledger_parties ORDER BY party_name ASC`
    );

    // Aggregate transaction counts & totals per party_name (case-insensitive trimmed)
    const txStats: any[] = await queryDb(`
      SELECT
        LOWER(TRIM(party_name)) AS p_key,
        COUNT(*) AS tx_count,
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expense,
        MAX(transaction_date) AS last_tx_date
      FROM expenses_income
      WHERE party_name IS NOT NULL AND TRIM(party_name) <> ''
      GROUP BY LOWER(TRIM(party_name))
    `);
    const statsMap = new Map<string, any>();
    for (const s of txStats) {
      statsMap.set(String(s.p_key || ''), s);
    }

    let enriched = partyRows.map((row) => {
      const ids = parseProjectIds(row.linked_project_ids);
      const linkedProjects = ids
        .map((id) => projectMap.get(id))
        .filter(Boolean);
      const stat = statsMap.get(String(row.party_name || '').trim().toLowerCase());

      return {
        id: row.id,
        party_name: row.party_name,
        linked_project_ids: ids,
        linked_projects: linkedProjects,
        default_category: row.default_category || 'Client Payment',
        default_payment_mode: row.default_payment_mode || 'Bank Transfer',
        contact_info: row.contact_info || '',
        notes: row.notes || '',
        tx_count: stat ? Number(stat.tx_count) : 0,
        total_income: stat ? Number(stat.total_income) : 0,
        total_expense: stat ? Number(stat.total_expense) : 0,
        last_tx_date: stat?.last_tx_date || null,
        created_at: row.created_at,
        updated_at: row.updated_at,
      };
    });

    if (search) {
      enriched = enriched.filter((p) => {
        const nameMatch = p.party_name.toLowerCase().includes(search);
        const contactMatch = (p.contact_info || '').toLowerCase().includes(search);
        const projMatch = p.linked_projects.some((lp: any) =>
          String(lp.title || '').toLowerCase().includes(search)
        );
        return nameMatch || contactMatch || projMatch;
      });
    }

    return NextResponse.json({
      success: true,
      parties: enriched,
      projects,
    });
  } catch (err: any) {
    console.error('Ledger parties GET error:', err);
    return NextResponse.json(
      { success: false, message: err.message || 'Failed to load parties' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureLedgerSchema();
    const body = await req.json();

    const partyName = String(body.party_name || '').trim();
    if (!partyName) {
      return NextResponse.json(
        { success: false, message: 'Party Name is required' },
        { status: 400 }
      );
    }

    const linkedIds = parseProjectIds(body.linked_project_ids);
    const defaultCategory = String(body.default_category || 'Client Payment').trim();
    const defaultPaymentMode = String(body.default_payment_mode || 'Bank Transfer').trim();
    const contactInfo = String(body.contact_info || '').trim();
    const notes = String(body.notes || '').trim();

    const duplicate: any[] = await queryDb(
      `SELECT id FROM ledger_parties WHERE LOWER(party_name) = LOWER(?) LIMIT 1`,
      [partyName]
    );
    if (duplicate.length > 0) {
      return NextResponse.json(
        { success: false, message: `Party "${partyName}" already exists` },
        { status: 409 }
      );
    }

    const res: any = await executeDb(
      `INSERT INTO ledger_parties (party_name, linked_project_ids, default_category, default_payment_mode, contact_info, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [partyName, JSON.stringify(linkedIds), defaultCategory, defaultPaymentMode, contactInfo, notes]
    );

    await logAudit({
      userId: body.actorId,
      userName: body.actorName || 'Admin',
      action: 'CREATE_PARTY',
      module: 'ledger_parties',
      recordId: res.insertId,
      details: `Added ledger party "${partyName}" with ${linkedIds.length} linked project(s)`,
    });

    return NextResponse.json({
      success: true,
      id: res.insertId,
      message: `Party "${partyName}" added successfully`,
    });
  } catch (err: any) {
    console.error('Ledger parties POST error:', err);
    return NextResponse.json(
      { success: false, message: err.message || 'Failed to add party' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    await ensureLedgerSchema();
    const body = await req.json();

    const id = Number(body.id);
    const partyName = String(body.party_name || '').trim();
    if (!id || !partyName) {
      return NextResponse.json(
        { success: false, message: 'Party id and party_name are required' },
        { status: 400 }
      );
    }

    const existingRows: any[] = await queryDb(
      `SELECT * FROM ledger_parties WHERE id = ? LIMIT 1`,
      [id]
    );
    if (existingRows.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Party not found' },
        { status: 404 }
      );
    }
    const prevName = String(existingRows[0].party_name || '').trim();

    // Prevent collision with another party row
    const collision: any[] = await queryDb(
      `SELECT id FROM ledger_parties WHERE LOWER(party_name) = LOWER(?) AND id <> ? LIMIT 1`,
      [partyName, id]
    );
    if (collision.length > 0) {
      return NextResponse.json(
        { success: false, message: `Another party named "${partyName}" already exists` },
        { status: 409 }
      );
    }

    const linkedIds = parseProjectIds(body.linked_project_ids);
    const defaultCategory = String(body.default_category || 'Client Payment').trim();
    const defaultPaymentMode = String(body.default_payment_mode || 'Bank Transfer').trim();
    const contactInfo = String(body.contact_info || '').trim();
    const notes = String(body.notes || '').trim();
    const syncTransactions = body.syncTransactions !== false;

    await executeDb(
      `UPDATE ledger_parties
       SET party_name = ?, linked_project_ids = ?, default_category = ?, default_payment_mode = ?, contact_info = ?, notes = ?
       WHERE id = ?`,
      [partyName, JSON.stringify(linkedIds), defaultCategory, defaultPaymentMode, contactInfo, notes, id]
    );

    // Sync historical transactions if renamed
    if (syncTransactions && prevName && prevName !== partyName) {
      await executeDb(
        `UPDATE expenses_income SET party_name = ? WHERE LOWER(TRIM(party_name)) = LOWER(?)`,
        [partyName, prevName]
      );
    }

    await logAudit({
      userId: body.actorId,
      userName: body.actorName || 'Admin',
      action: 'UPDATE_PARTY',
      module: 'ledger_parties',
      recordId: id,
      details: `Updated ledger party "${prevName}" -> "${partyName}" (${linkedIds.length} projects linked)`,
    });

    return NextResponse.json({
      success: true,
      message: `Party "${partyName}" updated successfully`,
    });
  } catch (err: any) {
    console.error('Ledger parties PUT error:', err);
    return NextResponse.json(
      { success: false, message: err.message || 'Failed to update party' },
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

    const id = Number(searchParams.get('id') || body.id);
    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Party id is required' },
        { status: 400 }
      );
    }

    const existingRows: any[] = await queryDb(
      `SELECT id, party_name FROM ledger_parties WHERE id = ? LIMIT 1`,
      [id]
    );
    if (existingRows.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Party not found' },
        { status: 404 }
      );
    }
    const partyName = existingRows[0].party_name;

    await executeDb(`DELETE FROM ledger_parties WHERE id = ?`, [id]);

    await logAudit({
      userId: body.actorId,
      userName: body.actorName || 'Admin',
      action: 'DELETE_PARTY',
      module: 'ledger_parties',
      recordId: id,
      details: `Deleted ledger party "${partyName}" from party directory`,
    });

    return NextResponse.json({
      success: true,
      message: `Party "${partyName}" deleted from directory`,
    });
  } catch (err: any) {
    console.error('Ledger parties DELETE error:', err);
    return NextResponse.json(
      { success: false, message: err.message || 'Failed to delete party' },
      { status: 500 }
    );
  }
}
