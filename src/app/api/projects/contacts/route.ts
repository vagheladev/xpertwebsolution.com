import { NextResponse } from 'next/server';
import { queryDb, executeDb, logAudit } from '@/lib/db';

async function ensureProjectContactsTable() {
  await executeDb(`
    CREATE TABLE IF NOT EXISTS project_contacts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      name VARCHAR(150) NOT NULL,
      designation VARCHAR(120) NULL,
      email VARCHAR(180) NULL,
      phone VARCHAR(60) NULL,
      whatsapp VARCHAR(60) NULL,
      is_primary TINYINT(1) DEFAULT 0,
      notes TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_project_contacts_project_id (project_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
}

export async function GET(req: Request) {
  try {
    await ensureProjectContactsTable();
    const { searchParams } = new URL(req.url);
    const projectId = Number(searchParams.get('projectId'));
    if (!projectId) {
      return NextResponse.json(
        { success: false, message: 'Valid projectId is required' },
        { status: 400 }
      );
    }

    const contacts = await queryDb(
      `SELECT id, project_id, name, designation, email, phone, whatsapp, is_primary, notes, created_at, updated_at
       FROM project_contacts
       WHERE project_id = ?
       ORDER BY is_primary DESC, id ASC`,
      [projectId]
    );

    return NextResponse.json({ success: true, contacts });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || 'Failed to fetch project contacts' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await ensureProjectContactsTable();
    const body = await req.json();
    const { action } = body;

    if (action === 'update_project') {
      const {
        id,
        title,
        category,
        client_name,
        client_company,
        client_email,
        client_phone,
        client_address,
        handling_person,
        project_features,
        start_date,
        end_date,
        budget,
        budget_type,
        monthly_billing_day,
        monthly_amount,
        invoice_description,
        description,
        status,
      } = body;

      const projectId = Number(id);
      if (!projectId || !String(title || '').trim()) {
        return NextResponse.json(
          { success: false, message: 'Project ID and title are required' },
          { status: 400 }
        );
      }

      const existing: any[] = await queryDb(`SELECT id, title FROM projects WHERE id = ?`, [projectId]);
      if (existing.length === 0) {
        return NextResponse.json(
          { success: false, message: 'Project not found' },
          { status: 404 }
        );
      }

      const cols: any[] = await queryDb(`SHOW COLUMNS FROM projects`);
      const colNames = new Set(cols.map((c: any) => String(c.Field)));

      const updates: string[] = [
        'title = ?',
        'category = ?',
        'client_name = ?',
        'client_company = ?',
        'client_email = ?',
        'client_phone = ?',
        'start_date = ?',
        'end_date = ?',
        'budget = ?',
        'budget_type = ?',
        'monthly_billing_day = ?',
        'monthly_amount = ?',
        'invoice_description = ?',
        'description = ?',
        'status = ?',
      ];
      const params: any[] = [
        String(title).trim(),
        category || 'Web Development',
        client_name || null,
        client_company || null,
        client_email || null,
        client_phone || null,
        start_date || null,
        end_date || null,
        budget ? Number(budget) : 0,
        budget_type || 'monthly',
        monthly_billing_day ? Number(monthly_billing_day) : 30,
        monthly_amount ? Number(monthly_amount) : 0,
        invoice_description || null,
        description || null,
        status || 'in_progress',
      ];

      if (colNames.has('client_address')) {
        updates.push('client_address = ?');
        params.push(client_address || null);
      }
      if (colNames.has('handling_person')) {
        updates.push('handling_person = ?');
        params.push(handling_person || null);
      }
      if (colNames.has('project_features')) {
        updates.push('project_features = ?');
        params.push(project_features || null);
      }

      params.push(projectId);

      await executeDb(
        `UPDATE projects SET ${updates.join(', ')} WHERE id = ?`,
        params
      );

      await logAudit({
        action: 'UPDATE_PROJECT',
        module: 'projects',
        recordId: projectId,
        details: `Updated project: ${String(title).trim()}`,
      });

      return NextResponse.json({
        success: true,
        message: 'Project updated successfully',
      });
    }

    if (action === 'add_contact') {
      const { project_id, name, designation, email, phone, whatsapp, is_primary, notes } = body;
      const projectId = Number(project_id);
      if (!projectId || !String(name || '').trim()) {
        return NextResponse.json(
          { success: false, message: 'Project ID and contact name are required' },
          { status: 400 }
        );
      }

      if (is_primary) {
        await executeDb(`UPDATE project_contacts SET is_primary = 0 WHERE project_id = ?`, [projectId]);
      }

      const res: any = await executeDb(
        `INSERT INTO project_contacts (project_id, name, designation, email, phone, whatsapp, is_primary, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          projectId,
          String(name).trim(),
          designation || null,
          email || null,
          phone || null,
          whatsapp || null,
          is_primary ? 1 : 0,
          notes || null,
        ]
      );

      await logAudit({
        action: 'ADD_PROJECT_CONTACT',
        module: 'projects',
        recordId: res.insertId,
        details: `Added contact "${String(name).trim()}" to project #${projectId}`,
      });

      return NextResponse.json({
        success: true,
        id: res.insertId,
        message: 'Contact person added successfully',
      });
    }

    if (action === 'update_contact') {
      const { id, project_id, name, designation, email, phone, whatsapp, is_primary, notes } = body;
      const contactId = Number(id);
      const projectId = Number(project_id);
      if (!contactId || !String(name || '').trim()) {
        return NextResponse.json(
          { success: false, message: 'Contact ID and name are required' },
          { status: 400 }
        );
      }

      if (is_primary && projectId) {
        await executeDb(`UPDATE project_contacts SET is_primary = 0 WHERE project_id = ?`, [projectId]);
      }

      await executeDb(
        `UPDATE project_contacts
         SET name = ?, designation = ?, email = ?, phone = ?, whatsapp = ?, is_primary = ?, notes = ?
         WHERE id = ?`,
        [
          String(name).trim(),
          designation || null,
          email || null,
          phone || null,
          whatsapp || null,
          is_primary ? 1 : 0,
          notes || null,
          contactId,
        ]
      );

      await logAudit({
        action: 'UPDATE_PROJECT_CONTACT',
        module: 'projects',
        recordId: contactId,
        details: `Updated contact "${String(name).trim()}" (ID #${contactId})`,
      });

      return NextResponse.json({
        success: true,
        message: 'Contact person updated successfully',
      });
    }

    if (action === 'delete_contact') {
      const contactId = Number(body.id);
      if (!contactId) {
        return NextResponse.json(
          { success: false, message: 'Valid contact ID is required' },
          { status: 400 }
        );
      }

      await executeDb(`DELETE FROM project_contacts WHERE id = ?`, [contactId]);

      await logAudit({
        action: 'DELETE_PROJECT_CONTACT',
        module: 'projects',
        recordId: contactId,
        details: `Deleted project contact ID #${contactId}`,
      });

      return NextResponse.json({
        success: true,
        message: 'Contact person deleted successfully',
      });
    }

    return NextResponse.json(
      { success: false, message: `Unknown action: ${action}` },
      { status: 400 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || 'Failed to process request' },
      { status: 500 }
    );
  }
}
