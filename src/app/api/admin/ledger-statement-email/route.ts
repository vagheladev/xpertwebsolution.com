import { NextRequest, NextResponse } from 'next/server';
import { queryDb, logAudit } from '@/lib/db';
import { ensureLedgerSchema } from '@/lib/ledgerParties';
import { sendMailWithFailover } from '@/lib/mailer';
import { COMPANY_INFO } from '@/data/company';

function escHtml(str: unknown): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDateMMDDYYYY(d: any): string {
  if (!d) return '—';
  if (typeof d === 'string') {
    const m = d.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return `${m[2]}-${m[3]}-${m[1]}`;
  }
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return String(d);
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${mm}-${dd}-${dt.getFullYear()}`;
}

function fmtINR(n: number | string): string {
  return (Number(n) || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export async function POST(req: NextRequest) {
  try {
    await ensureLedgerSchema();
    const body = await req.json();

    const toRaw = String(body.to || '').trim();
    const recipients = toRaw
      .split(/[,;\s]+/)
      .map((s) => s.trim())
      .filter((s) => s.includes('@'));

    if (recipients.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Please enter at least one valid recipient email address.' },
        { status: 400 }
      );
    }

    const ccRaw = String(body.cc || '').trim();
    const ccList = ccRaw
      ? ccRaw
          .split(/[,;\s]+/)
          .map((s) => s.trim())
          .filter((s) => s.includes('@'))
      : [];

    const fromDate = String(body.fromDate || '').trim();
    const toDate = String(body.toDate || '').trim();
    const partyName = String(body.partyName || 'ALL').trim();
    const partyQuery = String(body.partyQuery || '').trim();
    const paymentMode = String(body.paymentMode || 'ALL').trim();
    const category = String(body.category || 'ALL').trim();
    const customMessage = String(body.customMessage || '').trim();

    const conditions: string[] = [];
    const params: any[] = [];

    if (fromDate && toDate) {
      conditions.push(`transaction_date BETWEEN ? AND ?`);
      params.push(fromDate, toDate);
    } else if (fromDate) {
      conditions.push(`transaction_date >= ?`);
      params.push(fromDate);
    } else if (toDate) {
      conditions.push(`transaction_date <= ?`);
      params.push(toDate);
    }

    if (partyName && partyName !== 'ALL') {
      conditions.push(`LOWER(TRIM(party_name)) = ?`);
      params.push(partyName.toLowerCase());
    } else if (partyQuery) {
      conditions.push(`LOWER(TRIM(party_name)) LIKE ?`);
      params.push(`%${partyQuery.toLowerCase()}%`);
    }

    if (paymentMode && paymentMode !== 'ALL') {
      conditions.push(`LOWER(TRIM(payment_mode)) = ?`);
      params.push(paymentMode.toLowerCase());
    }

    if (category && category !== 'ALL') {
      conditions.push(`LOWER(TRIM(category)) = ?`);
      params.push(category.toLowerCase());
    }

    let sql = `SELECT * FROM expenses_income`;
    if (conditions.length > 0) {
      sql += ` WHERE ` + conditions.join(' AND ');
    }
    sql += ` ORDER BY transaction_date ASC, id ASC`;

    const rows: any[] = await queryDb(sql, params);

    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, message: 'No ledger entries matched your selected filters to send.' },
        { status: 400 }
      );
    }

    // Compute bank opening balance when scope represents Bank Account(s) (no party/category restriction)
    const isAccountScope =
      partyName === 'ALL' && !partyQuery && category === 'ALL';

    let openingBalance = 0;
    if (isAccountScope) {
      const modeRows: any[] =
        paymentMode !== 'ALL'
          ? await queryDb(
              `SELECT COALESCE(SUM(opening_balance), 0) AS ob FROM ledger_payment_modes WHERE LOWER(TRIM(mode_name)) = ?`,
              [paymentMode.toLowerCase()]
            )
          : await queryDb(`SELECT COALESCE(SUM(opening_balance), 0) AS ob FROM ledger_payment_modes`);
      openingBalance = Number(modeRows[0]?.ob || 0);

      if (fromDate) {
        const priorConds = [`transaction_date < ?`];
        const priorParams: any[] = [fromDate];
        if (paymentMode !== 'ALL') {
          priorConds.push(`LOWER(TRIM(payment_mode)) = ?`);
          priorParams.push(paymentMode.toLowerCase());
        }
        const priorRows: any[] = await queryDb(
          `SELECT
             COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS inc,
             COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS exp
           FROM expenses_income
           WHERE ${priorConds.join(' AND ')}`,
          priorParams
        );
        openingBalance += Number(priorRows[0]?.inc || 0) - Number(priorRows[0]?.exp || 0);
      }
    }

    let running = openingBalance;
    let totalCredit = 0;
    let totalDebit = 0;

    const computedRows = rows.map((r) => {
      const amt = Number(r.amount) || 0;
      if (r.type === 'income') {
        totalCredit += amt;
        running += amt;
      } else {
        totalDebit += amt;
        running -= amt;
      }
      return { ...r, amountNum: amt, balanceAfter: running };
    });

    const closingBalance = running;

    const partyLabel =
      partyName !== 'ALL'
        ? partyName
        : partyQuery
        ? `Matching "${partyQuery}"`
        : 'All Parties';
    const modeLabel = paymentMode !== 'ALL' ? paymentMode : 'All Payment Modes';
    const periodLabel = `${fromDate ? formatDateMMDDYYYY(fromDate) : 'Beginning'} to ${
      toDate ? formatDateMMDDYYYY(toDate) : 'Today'
    }`;

    const subject =
      String(body.subject || '').trim() ||
      `${COMPANY_INFO.name} — Bank & Ledger Statement (${partyLabel} | ${periodLabel})`;

    const tableRowsHtml = computedRows
      .map((row) => {
        const isInc = row.type === 'income';
        return `
          <tr>
            <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;font-family:monospace;font-size:12px;white-space:nowrap;color:#334155;">
              ${escHtml(formatDateMMDDYYYY(row.transaction_date))}
            </td>
            <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;font-size:12px;color:#0f172a;">
              <strong>${escHtml(row.party_name || '—')}</strong>
              ${row.project_name ? `<div style="font-size:11px;color:#4338ca;margin-top:2px;">Project: ${escHtml(row.project_name)}</div>` : ''}
              ${row.description ? `<div style="font-size:11px;color:#64748b;margin-top:2px;">${escHtml(row.description)}</div>` : ''}
            </td>
            <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;font-size:12px;color:#334155;">
              <div>${escHtml(row.category || '—')}</div>
              <div style="font-size:11px;color:#64748b;">${escHtml(row.payment_mode || '—')}${row.reference_no ? ` • Ref: ${escHtml(row.reference_no)}` : ''}</div>
            </td>
            <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:right;font-family:monospace;font-size:12px;font-weight:700;color:#be123c;white-space:nowrap;">
              ${!isInc ? `₹${fmtINR(row.amountNum)}` : '—'}
            </td>
            <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:right;font-family:monospace;font-size:12px;font-weight:700;color:#047857;white-space:nowrap;">
              ${isInc ? `₹${fmtINR(row.amountNum)}` : '—'}
            </td>
            <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:right;font-family:monospace;font-size:12px;font-weight:700;color:#0f172a;white-space:nowrap;">
              ₹${fmtINR(row.balanceAfter)}
            </td>
          </tr>
        `;
      })
      .join('');

    const html = `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
          <div style="max-width:860px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
            <div style="padding:24px 28px;border-bottom:2px solid #0f172a;background:#ffffff;">
              <table style="width:100%;border-collapse:collapse;">
                <tr>
                  <td style="vertical-align:top;">
                    <div style="font-size:20px;font-weight:800;color:#0f172a;">${escHtml(COMPANY_INFO.name)}</div>
                    <div style="font-size:12px;color:#475569;margin-top:4px;">${escHtml(COMPANY_INFO.email)} • ${escHtml(COMPANY_INFO.contactNumberDisplay)}</div>
                    <div style="font-size:11px;color:#64748b;margin-top:2px;">${escHtml(COMPANY_INFO.website)}</div>
                  </td>
                  <td style="text-align:right;vertical-align:top;">
                    <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#4338ca;">Account & Bank Passbook Statement</div>
                    <div style="font-size:12px;color:#334155;margin-top:6px;"><strong>Party:</strong> ${escHtml(partyLabel)}</div>
                    <div style="font-size:12px;color:#334155;margin-top:2px;"><strong>Mode / Account:</strong> ${escHtml(modeLabel)}</div>
                    <div style="font-size:12px;color:#334155;margin-top:2px;"><strong>Period:</strong> ${escHtml(periodLabel)}</div>
                  </td>
                </tr>
              </table>
            </div>

            ${
              customMessage
                ? `<div style="margin:20px 28px 0;padding:14px 16px;background:#eef2ff;border:1px solid #c7d2fe;border-radius:10px;font-size:13px;color:#1e1b4b;line-height:1.5;">
                    ${escHtml(customMessage).replace(/\n/g, '<br/>')}
                   </div>`
                : ''
            }

            <div style="padding:20px 28px;">
              <table style="width:100%;border-collapse:separate;border-spacing:10px 0;margin:0 -10px;">
                <tr>
                  <td style="width:25%;padding:12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
                    <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#64748b;">Opening Balance</div>
                    <div style="font-size:16px;font-weight:800;color:#0f172a;margin-top:4px;">₹${fmtINR(openingBalance)}</div>
                  </td>
                  <td style="width:25%;padding:12px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;">
                    <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#065f46;">Total Credits (+)</div>
                    <div style="font-size:16px;font-weight:800;color:#047857;margin-top:4px;">₹${fmtINR(totalCredit)}</div>
                  </td>
                  <td style="width:25%;padding:12px;background:#fff1f2;border:1px solid #fecdd3;border-radius:10px;">
                    <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#9f1239;">Total Debits (-)</div>
                    <div style="font-size:16px;font-weight:800;color:#be123c;margin-top:4px;">₹${fmtINR(totalDebit)}</div>
                  </td>
                  <td style="width:25%;padding:12px;background:#eef2ff;border:1px solid #c7d2fe;border-radius:10px;">
                    <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#3730a3;">Closing Balance</div>
                    <div style="font-size:16px;font-weight:800;color:#1e1b4b;margin-top:4px;">₹${fmtINR(closingBalance)}</div>
                  </td>
                </tr>
              </table>

              <div style="margin-top:20px;overflow-x:auto;">
                <table style="width:100%;border-collapse:collapse;border:1px solid #cbd5e1;">
                  <thead>
                    <tr style="background:#f1f5f9;border-bottom:2px solid #cbd5e1;text-align:left;font-size:11px;color:#1e293b;text-transform:uppercase;">
                      <th style="padding:10px 8px;">Date</th>
                      <th style="padding:10px 8px;">Particulars (Party & Project)</th>
                      <th style="padding:10px 8px;">Category & Mode</th>
                      <th style="padding:10px 8px;text-align:right;">Debit (Dr)</th>
                      <th style="padding:10px 8px;text-align:right;">Credit (Cr)</th>
                      <th style="padding:10px 8px;text-align:right;">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${tableRowsHtml}
                  </tbody>
                </table>
              </div>

              <div style="margin-top:18px;padding-top:12px;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;display:flex;justify-content:space-between;">
                <span>Entries: ${computedRows.length} • Generated on ${escHtml(new Date().toLocaleString('en-IN'))}</span>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;

    const mailRes = await sendMailWithFailover({
      to: recipients,
      cc: ccList.length > 0 ? ccList : undefined,
      subject,
      html,
    });

    await logAudit({
      userId: body.actorId,
      userName: body.actorName || 'Admin',
      action: 'EMAIL_LEDGER_STATEMENT',
      module: 'expenses_income',
      recordId: null,
      details: `Emailed ledger statement (${computedRows.length} entries, Party: ${partyLabel}, Mode: ${modeLabel}) to ${recipients.join(', ')} via ${mailRes.provider}`,
    });

    return NextResponse.json({
      success: true,
      provider: mailRes.provider,
      failedOver: mailRes.failedOver,
      sentTo: recipients,
      entryCount: computedRows.length,
      message: `Statement sent (${computedRows.length} entries) to ${recipients.join(', ')}`,
    });
  } catch (err: any) {
    console.error('Ledger statement email POST error:', err);
    return NextResponse.json(
      { success: false, message: err.message || 'Failed to send statement email' },
      { status: 500 }
    );
  }
}
