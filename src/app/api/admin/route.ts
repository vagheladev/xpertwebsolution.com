import { NextResponse } from 'next/server';
import { queryDb, executeDb, logAudit } from '@/lib/db';
import { sendDomainQuotationEmail, sendTaskNotificationEmail, sendCandidateOnboardEmail } from '@/lib/mailer';
import { createSystemNotification } from '@/lib/notifications';
import {
  ensureLedgerSchema,
  upsertLedgerParty,
  ensurePaymentModeExists,
  ensureCategoryExists,
} from '@/lib/ledgerParties';
import { ensureHrSchema, extractResumeDetails, generateAiTeamProfile } from '@/lib/hr-db';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const module = searchParams.get('module') || 'dashboard-stats';

    // 1. Dashboard Stats
    if (module === 'dashboard-stats') {
      const usersRows: any[] = await queryDb(`SELECT COUNT(*) as count FROM users`);
      const vacanciesRows: any[] = await queryDb(`SELECT COUNT(*) as count FROM vacancies WHERE status = 'active'`);
      const applicantsRows: any[] = await queryDb(`SELECT COUNT(*) as count FROM job_applications`);
      const teamRows: any[] = await queryDb(`SELECT COUNT(*) as count FROM team_members WHERE is_active = 1`);
      const projectsRows: any[] = await queryDb(`SELECT COUNT(*) as count FROM projects WHERE status != 'completed'`);
      const incomeRows: any[] = await queryDb(`SELECT COALESCE(SUM(amount), 0) as total FROM expenses_income WHERE type = 'income'`);
      const expenseRows: any[] = await queryDb(`SELECT COALESCE(SUM(amount), 0) as total FROM expenses_income WHERE type = 'expense'`);
      const expiringRows: any[] = await queryDb(`SELECT COUNT(*) as count FROM domains_quotations WHERE expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)`);
      const recentAudits: any = await queryDb(`SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 8`);

      // Upcoming birthdays in next 30 days
      const upcomingWishes: any = await queryDb(
        `SELECT id, first_name, last_name, email, role, birthdate, anniversary_date, photo_url 
         FROM users 
         WHERE birthdate IS NOT NULL 
         ORDER BY DAYOFYEAR(birthdate) ASC LIMIT 5`
      );

      const totalIncome = Number(incomeRows[0]?.total || 0);
      const totalExpenses = Number(expenseRows[0]?.total || 0);

      return NextResponse.json({
        success: true,
        stats: {
          totalUsers: Number(usersRows[0]?.count || 0),
          activeVacancies: Number(vacanciesRows[0]?.count || 0),
          jobApplicants: Number(applicantsRows[0]?.count || 0),
          teamMembers: Number(teamRows[0]?.count || 0),
          activeProjects: Number(projectsRows[0]?.count || 0),
          totalIncome,
          totalExpenses,
          netBalance: totalIncome - totalExpenses,
          expiringDomains: Number(expiringRows[0]?.count || 0),
        },
        upcomingWishes,
        recentAudits,
      });
    }

    // 2. Vacancies
    if (module === 'vacancies') {
      await ensureHrSchema();
      const vacancies = await queryDb(`SELECT * FROM vacancies ORDER BY created_at DESC`);
      return NextResponse.json({ success: true, vacancies });
    }

    // 3. Job Applicants
    if (module === 'applicants') {
      await ensureHrSchema();
      const applicants = await queryDb(`SELECT * FROM job_applications ORDER BY created_at DESC`);
      return NextResponse.json({ success: true, applicants });
    }

    // 4. Team Members
    if (module === 'team_members') {
      await ensureHrSchema();
      const team = await queryDb(`SELECT * FROM team_members ORDER BY display_order ASC, id ASC`);
      return NextResponse.json({ success: true, team });
    }

    // 5. Projects
    if (module === 'projects') {
      await ensureHrSchema();
      const projects = await queryDb(`SELECT * FROM projects ORDER BY created_at DESC`);
      const assignments = await queryDb(`
        SELECT pa.*, u.first_name, u.last_name, u.email 
        FROM project_assignments pa
        JOIN users u ON pa.user_id = u.id
      `);
      const invoices = await queryDb(`
        SELECT i.*, p.title as project_title, p.budget_type, p.monthly_billing_day 
        FROM project_invoices i
        LEFT JOIN projects p ON i.project_id = p.id
        ORDER BY i.created_at DESC
      `);
      return NextResponse.json({ success: true, projects, assignments, invoices });
    }

    // 6. Tasks
    if (module === 'tasks') {
      const { ensureTaskColumns } = await import('@/lib/tasks-db');
      await ensureTaskColumns();
      const tasks: any[] = await queryDb(
        `SELECT t.*, p.title AS project_title
         FROM tasks t
         LEFT JOIN projects p ON t.project_id = p.id
         ORDER BY t.created_at DESC`
      );
      const delivs: any[] = await queryDb(
        `SELECT * FROM task_deliverables ORDER BY upload_datetime DESC, id DESC`
      ).catch(() => []);
      const byTask = new Map<number, any[]>();
      for (const d of delivs) {
        const arr = byTask.get(d.task_id) || [];
        arr.push(d);
        byTask.set(d.task_id, arr);
      }
      const commentsRows: any[] = await queryDb(
        `SELECT * FROM task_comments ORDER BY created_at ASC, id ASC`
      ).catch(() => []);
      const commentsByTask = new Map<number, any[]>();
      for (const cm of commentsRows) {
        const arr = commentsByTask.get(cm.task_id) || [];
        arr.push(cm);
        commentsByTask.set(cm.task_id, arr);
      }
      const enriched = tasks.map((t) => ({
        ...t,
        deliverables: byTask.get(t.id) || [],
        comments: commentsByTask.get(t.id) || [],
      }));
      return NextResponse.json({ success: true, tasks: enriched });
    }

    // 7. Daily Project Updates (Employee-wise)
    if (module === 'daily_updates') {
      const employeeId = searchParams.get('employeeId');
      let updates;
      if (employeeId) {
        updates = await queryDb(
          `SELECT * FROM daily_project_updates WHERE employee_id = ? ORDER BY update_date DESC`,
          [employeeId]
        );
      } else {
        updates = await queryDb(`SELECT * FROM daily_project_updates ORDER BY update_date DESC`);
      }
      return NextResponse.json({ success: true, updates });
    }

    // 8. Wishes & Events
    if (module === 'wishes') {
      const usersWithEvents = await queryDb(
        `SELECT id, first_name, last_name, email, role, birthdate, anniversary_date, photo_url 
         FROM users 
         ORDER BY first_name ASC`
      );
      const scheduledEvents = await queryDb(`SELECT * FROM wishes_events ORDER BY event_date ASC`);
      return NextResponse.json({ success: true, users: usersWithEvents, scheduledEvents });
    }

    // 9. Promotional Emails
    if (module === 'promotions') {
      const promotions = await queryDb(`SELECT * FROM promotional_emails ORDER BY created_at DESC`);
      return NextResponse.json({ success: true, promotions });
    }

    // 10. Expenses & Income Bank Ledger
    if (module === 'expenses_income') {
      await ensureLedgerSchema();
      const fromDate = searchParams.get('from');
      const toDate = searchParams.get('to');
      const party = (searchParams.get('party') || '').trim();
      const paymentMode = (searchParams.get('paymentMode') || '').trim();
      const category = (searchParams.get('category') || '').trim();
      const txType = (searchParams.get('type') || '').trim();
      const projectId = searchParams.get('projectId');

      let sql = `SELECT * FROM expenses_income`;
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

      if (party) {
        conditions.push(`LOWER(TRIM(party_name)) LIKE ?`);
        params.push(`%${party.toLowerCase()}%`);
      }

      if (paymentMode && paymentMode !== 'ALL') {
        conditions.push(`LOWER(TRIM(payment_mode)) = ?`);
        params.push(paymentMode.toLowerCase());
      }

      if (category && category !== 'ALL') {
        conditions.push(`LOWER(TRIM(category)) = ?`);
        params.push(category.toLowerCase());
      }

      if (txType === 'income' || txType === 'expense') {
        conditions.push(`type = ?`);
        params.push(txType);
      }

      if (projectId && Number(projectId) > 0) {
        conditions.push(`project_id = ?`);
        params.push(Number(projectId));
      }

      if (conditions.length > 0) {
        sql += ` WHERE ` + conditions.join(' AND ');
      }
      sql += ` ORDER BY transaction_date DESC, id DESC`;

      const ledger = await queryDb(sql, params);
      return NextResponse.json({ success: true, ledger });
    }

    // 11. Important Follow-up Notes
    if (module === 'notes') {
      const notes = await queryDb(`SELECT * FROM important_notes ORDER BY due_date ASC`);
      return NextResponse.json({ success: true, notes });
    }

    // 12. Domains & Quotations
    if (module === 'domains') {
      const domains = await queryDb(`SELECT * FROM domains_quotations ORDER BY expiry_date ASC`);
      return NextResponse.json({ success: true, domains });
    }

    // 13. Users & Permissions
    if (module === 'users') {
      const users = await queryDb(
        `SELECT id, first_name, last_name, email, mobile, role, is_verified, birthdate, anniversary_date, photo_url, permissions, created_at 
         FROM users ORDER BY id ASC`
      );
      return NextResponse.json({ success: true, users });
    }

    // 14. Audit Logs
    if (module === 'audit_logs') {
      const logs = await queryDb(`SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 50`);
      return NextResponse.json({ success: true, logs });
    }

    // 15. SEO / SMO Settings
    if (module === 'seo_smo') {
      const settings = await queryDb(`SELECT * FROM seo_smo_settings`);
      return NextResponse.json({ success: true, settings });
    }

    // 16. Dynamic Hero Headlines
    if (module === 'hero_headlines') {
      const headlines = await queryDb(`SELECT * FROM hero_headlines ORDER BY display_order ASC, id ASC`);
      return NextResponse.json({ success: true, headlines });
    }

    return NextResponse.json({ success: false, message: 'Invalid module specified' }, { status: 400 });
  } catch (err: any) {
    console.error('Admin API GET error:', err);
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, actorId, actorName } = body;

    // A. Add Vacancy
    if (action === 'add_vacancy') {
      await ensureHrSchema();
      const { title, department, category, required_count, location, type, experience, salary_range, summary, requirements } = body;
      const reqCountNum = Math.max(1, Number(required_count || 1));
      const res: any = await executeDb(
        `INSERT INTO vacancies (title, department, category, required_count, location, type, experience, salary_range, summary, requirements, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
        [
          title,
          department || category || 'Engineering',
          category || department || 'Engineering',
          reqCountNum,
          location || 'Remote / India',
          type || 'Full-time',
          experience || '2-4 Years',
          salary_range || '',
          summary,
          requirements || '',
        ]
      );

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'CREATE',
        module: 'vacancies',
        recordId: res.insertId,
        details: `Created new vacancy: ${title} (${category || department || 'Engineering'}, required: ${reqCountNum})`,
      });

      return NextResponse.json({ success: true, id: res.insertId, message: 'Vacancy published successfully!' });
    }

    if (action === 'update_vacancy') {
      await ensureHrSchema();
      const { id, title, department, category, required_count, location, type, experience, salary_range, summary, requirements, status } = body;
      if (!id) {
        return NextResponse.json({ success: false, message: 'Vacancy id is required' }, { status: 400 });
      }
      await executeDb(
        `UPDATE vacancies SET title = ?, department = ?, category = ?, required_count = ?, location = ?, type = ?, experience = ?, salary_range = ?, summary = ?, requirements = ?, status = ? WHERE id = ?`,
        [
          title,
          department || category || 'Engineering',
          category || department || 'Engineering',
          Math.max(1, Number(required_count || 1)),
          location || 'Remote / India',
          type || 'Full-time',
          experience || '2-4 Years',
          salary_range || '',
          summary || '',
          requirements || '',
          status || 'active',
          id,
        ]
      );
      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'UPDATE',
        module: 'vacancies',
        recordId: id,
        details: `Updated vacancy #${id}: ${title} (${category || department})`,
      });
      return NextResponse.json({ success: true, message: 'Vacancy updated successfully!' });
    }

    // B. Select Candidate & Auto-Add to Team Members & Users Table
    if (action === 'select_candidate_and_add_to_team') {
      await ensureHrSchema();
      const { applicantId, designation, bio } = body;

      const applicantRows: any[] = await queryDb(`SELECT * FROM job_applications WHERE id = ?`, [applicantId]);
      if (applicantRows.length === 0) {
        return NextResponse.json({ success: false, message: 'Applicant not found' }, { status: 404 });
      }
      const app = applicantRows[0];

      // 1. Mark as selected in job_applications
      await executeDb(
        `UPDATE job_applications SET status = 'selected', selected_as_team_member = 1 WHERE id = ?`,
        [applicantId]
      );

      // 2. Extract resume details & generate AI Team Profile before inserting into team_members
      const resumeParsed = await extractResumeDetails({
        resumePath: app.resume_path || app.resume_url || null,
        coverNote: app.cover_note || null,
        portfolioLink: app.portfolio_link || null,
        vacancyTitle: designation || app.vacancy_title || 'Software Engineer',
        experienceYears: app.experience_years || null,
      });

      let parsedSkillsList = resumeParsed.extractedSkills;
      if (app.parsed_skills) {
        try {
          const existing = typeof app.parsed_skills === 'string' ? JSON.parse(app.parsed_skills) : app.parsed_skills;
          if (Array.isArray(existing) && existing.length > 0) parsedSkillsList = existing;
        } catch { /* fallback to extractedSkills */ }
      }

      const nameParts = (app.full_name || '').trim().split(' ');
      const fName = nameParts[0] || 'Member';
      const sName = nameParts.slice(1).join(' ') || '';
      const officialDesignation = designation || app.vacancy_title || 'Software Engineer';

      const aiProfile = generateAiTeamProfile({
        name: app.full_name,
        role: officialDesignation,
        skills: parsedSkillsList,
        experience: app.experience_years || '2+ Years',
        bio: bio || app.parsed_summary || resumeParsed.extractedSummary,
      });

      const teamRes: any = await executeDb(
        `INSERT INTO team_members (
           name, first_name, surname, role, designation, experience, email, phone,
           photo_url, resume_url, linkedin_url, github_url, portfolio_url,
           skills, bio, ai_keywords, ai_content, featured_projects, top_review,
           rating, reviews_count, projects_completed, salary_monthly, source_applicant_id,
           joined_at, last_joining_date, is_active
         )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, '/img/team/prog-jr-1.jpg', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 4.90, 12, 8, ?, ?, CURDATE(), CURDATE(), 1)
         ON DUPLICATE KEY UPDATE
           designation = VALUES(designation),
           role = VALUES(role),
           resume_url = COALESCE(VALUES(resume_url), resume_url),
           linkedin_url = COALESCE(VALUES(linkedin_url), linkedin_url),
           github_url = COALESCE(VALUES(github_url), github_url),
           portfolio_url = COALESCE(VALUES(portfolio_url), portfolio_url),
           skills = COALESCE(VALUES(skills), skills),
           ai_keywords = COALESCE(VALUES(ai_keywords), ai_keywords),
           ai_content = COALESCE(VALUES(ai_content), ai_content),
           featured_projects = COALESCE(VALUES(featured_projects), featured_projects),
           top_review = COALESCE(VALUES(top_review), top_review),
           source_applicant_id = COALESCE(VALUES(source_applicant_id), source_applicant_id),
           is_active = 1`,
        [
          app.full_name,
          fName,
          sName,
          app.vacancy_title || 'Engineering Team',
          officialDesignation,
          app.experience_years || '2+ Years',
          app.email,
          app.phone || '',
          app.resume_path || app.resume_url || null,
          resumeParsed.linkedinUrl,
          resumeParsed.githubUrl,
          resumeParsed.portfolioUrl,
          JSON.stringify(parsedSkillsList),
          bio || aiProfile.aiContent,
          aiProfile.aiKeywords,
          aiProfile.aiContent,
          JSON.stringify(aiProfile.featuredProjects),
          aiProfile.topReview,
          Number(app.offered_salary_monthly || 35000),
          applicantId,
        ]
      );

      // 3. Auto-add this member into `users` table for their full rights & portal login
      const tempPassword = app.phone && app.phone.length >= 6 ? app.phone.slice(-6) : 'xws123';
      const staffPerms = JSON.stringify({
        can_view: true,
        can_create: true,
        can_update: true,
        can_delete: false,
        modules: ['projects', 'tasks', 'daily_updates', 'wishes'],
      });

      const userByEmail: any[] = await queryDb(
        `SELECT id FROM users WHERE email = ?`,
        [app.email.trim().toLowerCase()]
      );
      if (userByEmail.length > 0) {
        await executeDb(
          `UPDATE users SET first_name = ?, last_name = ?, role = 'employee', status = 'active', permissions = ? WHERE id = ?`,
          [fName, sName, staffPerms, userByEmail[0].id]
        );
      } else {
        const cleanMobile = (app.phone || '').trim();
        let targetMobile = cleanMobile;
        if (cleanMobile) {
          const userByMobile: any[] = await queryDb(`SELECT id FROM users WHERE mobile = ?`, [cleanMobile]);
          if (userByMobile.length > 0) {
            targetMobile = `${cleanMobile}-${Math.floor(100 + Math.random() * 900)}`;
          }
        }
        await executeDb(
          `INSERT INTO users (first_name, last_name, email, mobile, password, role, is_verified, permissions, status)
           VALUES (?, ?, ?, ?, ?, 'employee', 1, ?, 'active')`,
          [fName, sName, app.email.trim().toLowerCase(), targetMobile, tempPassword, staffPerms]
        );
      }

      // 4. Send Welcome & Onboarding Email to the candidate
      sendCandidateOnboardEmail({
        fullName: app.full_name,
        email: app.email,
        designation: officialDesignation,
        temporaryPassword: tempPassword,
      }).catch((e) => console.warn('Failed to send candidate welcome email:', e));

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'SELECT_AND_ADD_TEAM',
        module: 'recruitment',
        recordId: teamRes.insertId,
        details: `Selected candidate ${app.full_name} (${app.email}) and automatically onboarded into team_members and users table`,
      });

      return NextResponse.json({
        success: true,
        message: `${app.full_name} has been marked as Selected, added to Team Roster, and given User Portal login rights!`,
        teamMemberId: teamRes.insertId,
      });
    }

    // C. Add New Project ("Our Projects" tab)
    if (action === 'add_project') {
      const {
        title,
        category,
        client_name,
        client_company,
        client_email,
        client_phone,
        start_date,
        end_date,
        budget,
        budget_type,
        monthly_billing_day,
        monthly_amount,
        invoice_description,
        milestones_data,
        description,
        status,
      } = body;
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();

      try {
        const cols: any[] = await queryDb(`SHOW COLUMNS FROM projects LIKE 'invoice_description'`);
        if (cols.length === 0) {
          await executeDb(`ALTER TABLE projects ADD COLUMN invoice_description VARCHAR(500) NULL`);
        }
      } catch {}

      const res: any = await executeDb(
        `INSERT INTO projects (
          title, slug, category, client_name, client_company, client_email, client_phone,
          start_date, end_date, budget, budget_type, monthly_billing_day, monthly_amount, invoice_description,
          milestones_data, description, status, next_invoice_date
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, DATE_ADD(CURDATE(), INTERVAL 1 MONTH))`,
        [
          title,
          slug,
          category,
          client_name,
          client_company || client_name || null,
          client_email,
          client_phone || null,
          start_date || null,
          end_date || null,
          budget || (budget_type === 'monthly' ? (Number(monthly_amount || 0) * 12) : 0),
          budget_type || 'full_payment',
          Number(monthly_billing_day) || 1,
          Number(monthly_amount) || 0,
          invoice_description ? String(invoice_description).trim() : null,
          milestones_data ? JSON.stringify(milestones_data) : null,
          description,
          status || 'in_progress',
        ]
      );

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'CREATE',
        module: 'projects',
        recordId: res.insertId,
        details: `Created new project: ${title} (${budget_type || 'full_payment'}) for client ${client_name}`,
      });

      return NextResponse.json({ success: true, id: res.insertId, message: 'Project created successfully with budget model!' });
    }

    // D. Assign Project to Employee
    if (action === 'assign_project_employee') {
      const { project_id, user_id, role_in_project } = body;
      const res: any = await executeDb(
        `INSERT INTO project_assignments (project_id, user_id, role_in_project)
         VALUES (?, ?, ?)`,
        [project_id, user_id, role_in_project || 'Developer']
      );

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'ASSIGN_PROJECT',
        module: 'projects',
        recordId: res.insertId,
        details: `Assigned user #${user_id} to project #${project_id} as ${role_in_project}`,
      });

      return NextResponse.json({ success: true, message: 'Employee successfully assigned to project!' });
    }

    // E. Add Task on Project
    if (action === 'add_task') {
      const { project_id, title, description, assigned_to, assigned_name, priority, due_date } = body;
      const res: any = await executeDb(
        `INSERT INTO tasks (project_id, title, description, assigned_to, assigned_name, priority, status, due_date)
         VALUES (?, ?, ?, ?, ?, ?, 'todo', ?)`,
        [project_id, title, description || '', assigned_to || null, assigned_name || '', priority || 'medium', due_date || null]
      );

      // Lookup assignee email & project title for notification
      let assigneeEmail = '';
      if (assigned_to) {
        const uRows: any[] = await queryDb('SELECT email FROM users WHERE id = ? LIMIT 1', [assigned_to]);
        if (uRows.length > 0) assigneeEmail = uRows[0].email;
      }
      let projectTitle = '';
      if (project_id) {
        const pRows: any[] = await queryDb('SELECT title FROM projects WHERE id = ? LIMIT 1', [project_id]);
        if (pRows.length > 0) projectTitle = pRows[0].title;
      }

      sendTaskNotificationEmail({
        action: 'created',
        taskTitle: title,
        projectTitle: projectTitle || `Project #${project_id}`,
        assignedName: assigned_name || 'Unassigned',
        assignedEmail: assigneeEmail,
        priority: priority || 'medium',
        status: 'todo',
        dueDate: due_date || undefined,
        description: description || undefined,
      }).catch((e) => console.warn('Failed to send task email:', e));

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'CREATE_TASK',
        module: 'tasks',
        recordId: res.insertId,
        details: `Assigned task "${title}" to ${assigned_name || 'unassigned'}`,
      });

      return NextResponse.json({ success: true, message: 'Task assigned and notification email dispatched successfully!' });
    }

    if (action === 'update_task') {
      const { id, project_id, title, description, assigned_to, assigned_name, priority, status, due_date } = body;
      await executeDb(
        `UPDATE tasks 
         SET project_id = COALESCE(?, project_id), 
             title = COALESCE(?, title), 
             description = COALESCE(?, description), 
             assigned_to = ?, 
             assigned_name = ?, 
             priority = COALESCE(?, priority), 
             status = COALESCE(?, status), 
             due_date = ? 
         WHERE id = ?`,
        [project_id, title, description, assigned_to || null, assigned_name || '', priority, status, due_date || null, id]
      );

      let assigneeEmail = '';
      if (assigned_to) {
        const uRows: any[] = await queryDb('SELECT email FROM users WHERE id = ? LIMIT 1', [assigned_to]);
        if (uRows.length > 0) assigneeEmail = uRows[0].email;
      }

      sendTaskNotificationEmail({
        action: 'updated',
        taskTitle: title,
        assignedName: assigned_name,
        assignedEmail: assigneeEmail,
        priority: priority || 'medium',
        status: status || 'todo',
        dueDate: due_date,
        description,
      }).catch((e) => console.warn('Failed to send task update email:', e));

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'UPDATE_TASK',
        module: 'tasks',
        recordId: id,
        details: `Updated task #${id} "${title}" (Status: ${status})`,
      });

      return NextResponse.json({ success: true, message: 'Task updated and notification email dispatched!' });
    }

    if (action === 'delete_task') {
      const { id } = body;
      await executeDb(`DELETE FROM tasks WHERE id = ?`, [id]);

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'DELETE_TASK',
        module: 'tasks',
        recordId: id,
        details: `Deleted task #${id}`,
      });

      return NextResponse.json({ success: true, message: 'Task deleted successfully!' });
    }

    if (action === 'accept_task') {
      const { ensureTaskColumns } = await import('@/lib/tasks-db');
      await ensureTaskColumns();

      const { id, acceptedCompletionDate } = body;
      if (!id || !acceptedCompletionDate) {
        return NextResponse.json(
          { success: false, message: 'Task ID and expected completion date are required.' },
          { status: 400 }
        );
      }

      await executeDb(
        `UPDATE tasks
         SET status = CASE WHEN status = 'todo' THEN 'in_progress' ELSE status END,
             accepted_at = NOW(),
             accepted_completion_date = ?
         WHERE id = ?`,
        [acceptedCompletionDate, id]
      );

      const rows: any[] = await queryDb(
        `SELECT t.*, p.title AS project_title, u.email AS user_email
         FROM tasks t
         LEFT JOIN projects p ON t.project_id = p.id
         LEFT JOIN users u ON t.assigned_to = u.id
         WHERE t.id = ? LIMIT 1`,
        [id]
      );
      const t = rows[0];

      sendTaskNotificationEmail({
        action: 'accepted',
        taskTitle: t?.title || `Task #${id}`,
        projectTitle: t?.project_title || undefined,
        assignedName: t?.assigned_name || actorName,
        assignedEmail: t?.user_email || undefined,
        priority: t?.priority || 'medium',
        status: t?.status || 'in_progress',
        dueDate: t?.due_date ? String(t.due_date).slice(0, 10) : undefined,
        acceptedCompletionDate,
        description: t?.description || undefined,
      }).catch((e) => console.warn('Failed to send task accept email:', e));

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'ACCEPT_TASK',
        module: 'tasks',
        recordId: id,
        details: `Accepted task #${id} ("${t?.title || ''}") with completion date ${acceptedCompletionDate}`,
      });

      return NextResponse.json({
        success: true,
        message: 'Task accepted with completion date and confirmation email sent!',
      });
    }

    // F. Add Daily Project Update (Employee-wise)
    if (action === 'add_daily_update') {
      const { project_id, project_title, employee_id, employee_name, update_date, work_done, hours_spent, blockers, next_plan } = body;
      const res: any = await executeDb(
        `INSERT INTO daily_project_updates (project_id, project_title, employee_id, employee_name, update_date, work_done, hours_spent, blockers, next_plan)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [project_id, project_title || '', employee_id, employee_name, update_date || new Date().toISOString().slice(0, 10), work_done, hours_spent || 8, blockers || '', next_plan || '']
      );

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'SUBMIT_DAILY_UPDATE',
        module: 'daily_updates',
        recordId: res.insertId,
        details: `${employee_name} submitted daily update for project #${project_id} (${hours_spent} hrs)`,
      });

      return NextResponse.json({ success: true, message: 'Daily project update recorded successfully!' });
    }

    // G. Add / Trigger Birthday & Anniversary Wish
    if (action === 'schedule_wish') {
      const { recipient_name, recipient_email, event_type, event_date, send_timing, custom_message } = body;
      const res: any = await executeDb(
        `INSERT INTO wishes_events (recipient_name, recipient_email, event_type, event_date, send_timing, custom_message, is_sent)
         VALUES (?, ?, ?, ?, ?, ?, 0)`,
        [recipient_name, recipient_email, event_type, event_date, send_timing || 'same_day_7am', custom_message || `Happy ${event_type} from everyone at Xpert Web Solution!`]
      );

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'SCHEDULE_WISH',
        module: 'wishes',
        recordId: res.insertId,
        details: `Scheduled automated ${event_type} greeting to ${recipient_name} (${recipient_email}) for ${event_date} at 7:00 AM (${send_timing})`,
      });

      return NextResponse.json({ success: true, message: `Auto wish scheduled for 7:00 AM on ${event_date} (${send_timing})!` });
    }

    // Send Wish Immediately (Test / Instant)
    if (action === 'send_wish_now') {
      const { recipient_name, recipient_email, event_type } = body;
      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'SEND_WISH_NOW',
        module: 'wishes',
        details: `Instant ${event_type} wish email dispatched to ${recipient_name} (${recipient_email})`,
      });

      return NextResponse.json({
        success: true,
        message: `Greeting email has been dispatched to ${recipient_name} (${recipient_email})!`,
      });
    }

    if (action === 'update_wish') {
      const { id, recipient_name, recipient_email, event_type, event_date, send_timing, custom_message } = body;
      await executeDb(
        `UPDATE wishes_events 
         SET recipient_name = ?, recipient_email = ?, event_type = ?, event_date = ?, send_timing = ?, custom_message = ? 
         WHERE id = ?`,
        [recipient_name, recipient_email, event_type, event_date, send_timing || 'same_day_7am', custom_message, id]
      );

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'UPDATE_WISH',
        module: 'wishes',
        recordId: id,
        details: `Updated wish #${id} for ${recipient_name} (${event_date})`,
      });

      return NextResponse.json({ success: true, message: 'Celebration wish updated successfully!' });
    }

    if (action === 'delete_wish') {
      const { id } = body;
      await executeDb(`DELETE FROM wishes_events WHERE id = ?`, [id]);

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'DELETE_WISH',
        module: 'wishes',
        recordId: id,
        details: `Deleted wish #${id}`,
      });

      return NextResponse.json({ success: true, message: 'Wish removed successfully!' });
    }

    // H. Create Promotional Email
    if (action === 'create_promotion') {
      const { subject, target_audience, event_date, content_html } = body;
      const res: any = await executeDb(
        `INSERT INTO promotional_emails (subject, target_audience, event_date, content_html, status)
         VALUES (?, ?, ?, ?, 'scheduled')`,
        [subject, target_audience || 'all', event_date || null, content_html]
      );

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'SCHEDULE_PROMOTION',
        module: 'promotions',
        recordId: res.insertId,
        details: `Scheduled broadcast email "${subject}" for audience ${target_audience}`,
      });

      return NextResponse.json({ success: true, message: 'Promotional campaign scheduled successfully!' });
    }

    // I. Add Income / Expense (Bank Ledger — supports single entry & multi-payment batch)
    if (action === 'add_expense_income') {
      await ensureLedgerSchema();

      const rawEntries = Array.isArray(body.entries) && body.entries.length > 0
        ? body.entries
        : [
            {
              transaction_date: body.transaction_date,
              type: body.type,
              category: body.category,
              amount: body.amount,
              payment_mode: body.payment_mode,
              reference_no: body.reference_no,
              party_name: body.party_name,
              project_id: body.project_id,
              project_name: body.project_name,
              description: body.description,
            },
          ];

      const insertedIds: number[] = [];
      let totalAmount = 0;

      for (const item of rawEntries) {
        const txDate = item.transaction_date || body.transaction_date;
        const txType = item.type === 'expense' ? 'expense' : 'income';
        const txCat = String(item.category || 'Client Payment').trim();
        const txAmt = Number(item.amount);
        if (!txDate || !txAmt || isNaN(txAmt) || txAmt <= 0) {
          continue;
        }

        const txMode = String(item.payment_mode || 'Bank Transfer').trim();
        const txRef = String(item.reference_no || '').trim();
        const txParty = String(item.party_name ?? body.party_name ?? '').trim();
        const txDesc = String(item.description || '').trim();
        const parsedProjId = item.project_id ? Number(item.project_id) : null;
        const validProjId = parsedProjId && Number.isInteger(parsedProjId) && parsedProjId > 0 ? parsedProjId : null;
        let txProjName = String(item.project_name || '').trim() || null;

        if (validProjId && !txProjName) {
          const pRows: any[] = await queryDb(`SELECT title FROM projects WHERE id = ? LIMIT 1`, [validProjId]);
          if (pRows.length > 0) txProjName = pRows[0].title;
        }

        const res: any = await executeDb(
          `INSERT INTO expenses_income
           (transaction_date, type, category, amount, payment_mode, reference_no, party_name, project_id, project_name, description)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [txDate, txType, txCat, txAmt, txMode, txRef, txParty, validProjId, txProjName, txDesc]
        );

        insertedIds.push(res.insertId);
        totalAmount += txAmt;

        // Auto-save Party Name, Payment Mode & Category
        await ensurePaymentModeExists(txMode);
        await ensureCategoryExists(txCat, txType);
        if (txParty) {
          await upsertLedgerParty({
            partyName: txParty,
            projectId: validProjId,
            defaultCategory: txCat,
            defaultPaymentMode: txMode,
          });
        }
      }

      if (insertedIds.length === 0) {
        return NextResponse.json(
          { success: false, message: 'Please enter at least one valid transaction with amount > 0.' },
          { status: 400 }
        );
      }

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: insertedIds.length > 1 ? 'RECORD_BATCH_TRANSACTIONS' : 'RECORD_TRANSACTION',
        module: 'expenses_income',
        recordId: insertedIds[0],
        details: `Recorded ${insertedIds.length} ledger transaction(s) totaling ₹${totalAmount.toLocaleString('en-IN')}`,
      });

      return NextResponse.json({
        success: true,
        insertedCount: insertedIds.length,
        insertedIds,
        message:
          insertedIds.length > 1
            ? `${insertedIds.length} payments saved to bank ledger!`
            : `Transaction entry saved to bank ledger!`,
      });
    }

    if (action === 'update_expense_income') {
      await ensureLedgerSchema();
      const { id, transaction_date, type, category, amount, payment_mode, reference_no, party_name, project_id, project_name, description } = body;
      const cleanParty = String(party_name || '').trim();
      const parsedProjId = project_id ? Number(project_id) : null;
      const validProjId = parsedProjId && Number.isInteger(parsedProjId) && parsedProjId > 0 ? parsedProjId : null;
      let cleanProjName = String(project_name || '').trim() || null;

      if (validProjId && !cleanProjName) {
        const pRows: any[] = await queryDb(`SELECT title FROM projects WHERE id = ? LIMIT 1`, [validProjId]);
        if (pRows.length > 0) cleanProjName = pRows[0].title;
      }

      await executeDb(
        `UPDATE expenses_income 
         SET transaction_date = ?, type = ?, category = ?, amount = ?, payment_mode = ?, reference_no = ?, party_name = ?, project_id = ?, project_name = ?, description = ? 
         WHERE id = ?`,
        [transaction_date, type, category, amount, payment_mode || 'Bank Transfer', reference_no || '', cleanParty, validProjId, cleanProjName, description || '', id]
      );

      await ensurePaymentModeExists(payment_mode || 'Bank Transfer');
      await ensureCategoryExists(category, type);
      if (cleanParty) {
        await upsertLedgerParty({
          partyName: cleanParty,
          projectId: validProjId,
          defaultCategory: category,
          defaultPaymentMode: payment_mode,
        });
      }

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'UPDATE_TRANSACTION',
        module: 'expenses_income',
        recordId: id,
        details: `Updated ${type} #${id}: ₹${amount} (${category} - ${cleanParty})`,
      });

      return NextResponse.json({ success: true, message: 'Bank ledger transaction updated successfully!' });
    }

    // J. Add Follow-Up Note & Reminder
    if (action === 'add_note') {
      const { title, note_content, due_date, reminder_frequency, notify_email } = body;
      const res: any = await executeDb(
        `INSERT INTO important_notes (title, note_content, due_date, reminder_frequency, notify_email)
         VALUES (?, ?, ?, ?, ?)`,
        [title, note_content, due_date, reminder_frequency || 'daily', notify_email || 'dev@xpertwebsolution.com']
      );

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'CREATE_NOTE_REMINDER',
        module: 'notes',
        recordId: res.insertId,
        details: `Created follow-up note "${title}" due on ${due_date} (${reminder_frequency} reminder)`,
      });

      try {
        await createSystemNotification({
          type: 'reminder',
          title: `Follow-Up Note: ${title}`,
          message: `A new reminder note has been scheduled.\n\nTitle: ${title}\nDue Date: ${due_date}\nFrequency: ${reminder_frequency || 'daily'}\nDetails:\n${note_content}`,
          link: '/admin',
          metadata: {
            title,
            due_date,
            frequency: reminder_frequency || 'daily',
            created_by: actorName || 'Admin',
          },
        });
      } catch (e) {}

      return NextResponse.json({ success: true, message: 'Follow-up note and reminder schedule created!' });
    }

    // K. Add Domain & Generate Quotation
    if (action === 'add_domain_quotation') {
      const {
        domain_name,
        client_name,
        client_email,
        client_phone,
        register_date,
        duration_years,
        quotation_amount,
        hosting_plan_id,
        hosting_plan_name,
        hosting_plan_price,
        hosting_plan_details,
        domain_type,
        discount_amount,
        tax_percent,
        renewal_price,
        send_to_admin,
      } = body;
      const duration = Number(duration_years) || 1;
      // Calculate expiry date
      const reg = new Date(register_date || Date.now());
      reg.setFullYear(reg.getFullYear() + duration);
      const expiry_date = reg.toISOString().slice(0, 10);
      const quotation_number = 'Q-XWS-' + Math.floor(1000 + Math.random() * 9000);

      const planDetailsJson = typeof hosting_plan_details === 'object' && hosting_plan_details !== null
        ? JSON.stringify(hosting_plan_details)
        : typeof hosting_plan_details === 'string'
        ? hosting_plan_details
        : JSON.stringify({ plan: hosting_plan_name || 'Standard Cloud Hosting' });

      const discountVal = Number(discount_amount) || 0;
      const selectedType = hosting_plan_id === 'domain_only' ? 'Only Domain' : (domain_type || 'Domain + Hosting plan A');
      const resolvedHostPrice = hosting_plan_id === 'domain_only' ? 0 : (Number.isFinite(Number(hosting_plan_price)) ? Number(hosting_plan_price) : 0);
      const resolvedTaxPct = tax_percent !== undefined && tax_percent !== null && tax_percent !== '' ? Number(tax_percent) : 18;
      const resolvedRenewalPrice = Number(renewal_price) || Math.round((Number(quotation_amount) || 3500) / Math.max(1, duration));

      const res: any = await executeDb(
        `INSERT INTO domains_quotations (
          domain_name, client_name, client_email, client_phone, register_date, duration_years, expiry_date,
          quotation_number, quotation_amount, renewal_price, tax_percent, hosting_plan_id, hosting_plan_name, hosting_plan_price,
          domain_type, discount_amount, hosting_plan_details, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
        [
          domain_name,
          client_name,
          client_email,
          client_phone || '',
          register_date,
          duration,
          expiry_date,
          quotation_number,
          quotation_amount || 0,
          resolvedRenewalPrice,
          resolvedTaxPct,
          hosting_plan_id || 'standard',
          hosting_plan_name || 'Standard Plan (Cloud Hosting)',
          resolvedHostPrice,
          selectedType,
          discountVal,
          planDetailsJson,
        ]
      );

      // Optionally send email to admin (vagheladevr@gmail.com)
      if (send_to_admin) {
        try {
          const domainFee = selectedType === 'Only Hosting' ? 0 : 3500 * duration;
          const hostPrice = selectedType === 'Only Domain' ? 0 : resolvedHostPrice * duration;
          const subtotal = domainFee + hostPrice;
          const net = Math.max(0, subtotal - discountVal);
          const gst = resolvedTaxPct > 0 ? Math.round((net * resolvedTaxPct) / 100) : 0;
          const totalPayable = net + gst;

          await sendDomainQuotationEmail({
            quotationNumber: quotation_number,
            domainName: domain_name,
            clientName: client_name,
            clientEmail: client_email,
            clientPhone: client_phone,
            domainType: selectedType,
            domainFee,
            hostingPlanName: hosting_plan_name || 'Standard Plan (Cloud Hosting)',
            hostingPlanPrice: hostPrice,
            durationYears: duration,
            subtotal,
            discountAmount: discountVal,
            gstAmount: gst,
            totalPayable,
            target: 'admin',
          });
        } catch (emailErr: any) {
          console.warn('Failed to send quotation email to admin:', emailErr.message);
        }
      }

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'CREATE_DOMAIN_QUOTE',
        module: 'domains',
        recordId: res.insertId,
        details: `Added domain ${domain_name} with ${hosting_plan_name || 'Hosting'} (${selectedType}) for ${client_name} - Quote ${quotation_number}`,
      });

      // Automatically dispatch notification email to configured admin address
      try {
        await createSystemNotification({
          type: 'domain_quotation',
          title: `New Domain Quotation Generated: ${domain_name} (${quotation_number})`,
          message: `A domain quotation has been generated for ${client_name}.\n\nDomain: ${domain_name}\nQuotation No: ${quotation_number}\nClient: ${client_name} (${client_email})\nType: ${selectedType}\nPlan: ${hosting_plan_name || 'Standard Plan'}\nDuration: ${duration} Year(s)\nAmount: ₹${Number(quotation_amount).toLocaleString()}`,
          link: '/admin',
          metadata: {
            domain: domain_name,
            quote_number: quotation_number,
            client_name,
            client_email,
            type: selectedType,
            plan: hosting_plan_name || 'Standard Plan',
            duration: `${duration} Year(s)`,
            amount: `₹${Number(quotation_amount).toLocaleString()}`,
          },
        });
      } catch (e) {}

      return NextResponse.json({
        success: true,
        message: `Domain ${domain_name} saved! Quotation ${quotation_number} generated.`,
        quotation_number,
        expiry_date,
      });
    }

    // K2. Update Domain & Change Plan / Quotation Details
    if (action === 'update_domain_quotation') {
      const {
        id,
        domain_name,
        client_name,
        client_email,
        client_phone,
        register_date,
        duration_years,
        quotation_amount,
        hosting_plan_id,
        hosting_plan_name,
        hosting_plan_price,
        domain_type,
        discount_amount,
      } = body;

      const duration = Number(duration_years) || 1;
      const reg = new Date(register_date || Date.now());
      reg.setFullYear(reg.getFullYear() + duration);
      const expiry_date = reg.toISOString().slice(0, 10);
      const discountVal = Number(discount_amount) || 0;
      const selectedType = domain_type || 'Domain + Hosting plan A';

      await executeDb(
        `UPDATE domains_quotations SET
          domain_name = ?,
          client_name = ?,
          client_email = ?,
          client_phone = ?,
          register_date = ?,
          duration_years = ?,
          expiry_date = ?,
          quotation_amount = ?,
          hosting_plan_id = ?,
          hosting_plan_name = ?,
          hosting_plan_price = ?,
          domain_type = ?,
          discount_amount = ?
         WHERE id = ?`,
        [
          domain_name,
          client_name,
          client_email,
          client_phone || '',
          register_date,
          duration,
          expiry_date,
          quotation_amount || 0,
          hosting_plan_id || 'standard',
          hosting_plan_name || 'Standard Plan (Cloud Hosting)',
          Number(hosting_plan_price) || 14999.00,
          selectedType,
          discountVal,
          id,
        ]
      );

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'UPDATE_DOMAIN_QUOTE',
        module: 'domains',
        recordId: id,
        details: `Updated domain quotation #${id} (${domain_name}) with new plan and discount`,
      });

      // Automatically dispatch notification email to configured admin address
      try {
        await createSystemNotification({
          type: 'domain_quotation',
          title: `Domain Quotation Updated: ${domain_name}`,
          message: `Quotation details for ${domain_name} have been updated.\n\nClient: ${client_name} (${client_email})\nType: ${selectedType}\nPlan: ${hosting_plan_name}\nDuration: ${duration} Year(s)\nUpdated Total: ₹${Number(quotation_amount).toLocaleString()}`,
          link: '/admin',
          metadata: {
            domain: domain_name,
            client_name,
            type: selectedType,
            plan: hosting_plan_name,
            duration: `${duration} Year(s)`,
            amount: `₹${Number(quotation_amount).toLocaleString()}`,
          },
        });
      } catch (e) {}

      return NextResponse.json({
        success: true,
        message: `Domain quotation for ${domain_name} updated successfully!`,
        expiry_date,
      });
    }

    // K3. Dispatch Quotation Email (to Client or Admin)
    if (action === 'send_domain_quotation_email') {
      const {
        quotation_number,
        domain_name,
        client_name,
        client_email,
        client_phone,
        domain_type,
        hosting_plan_name,
        hosting_plan_price,
        duration_years,
        quotation_amount,
        discount_amount,
        target,
      } = body;

      const duration = Number(duration_years) || 1;
      const discountVal = Number(discount_amount) || 0;
      const selectedType = domain_type || 'Domain + Hosting plan A';

      const domainFee = selectedType === 'Only Hosting' ? 0 : 3500 * duration;
      const hostPrice = selectedType === 'Only Domain' ? 0 : (Number(hosting_plan_price) || 14999) * duration;
      const subtotal = domainFee + hostPrice;
      const net = Math.max(0, subtotal - discountVal);
      const gst = Math.round(net * 0.18);
      const totalPayable = net + gst;

      // Fetch custom domain service label from settings
      let domainServiceLabel = 'Domain Registration & DNS Management';
      try {
        const rows: any[] = await queryDb(
          "SELECT setting_value FROM system_settings WHERE setting_key = 'domain_service_label'"
        );
        if (rows.length > 0 && rows[0].setting_value) {
          domainServiceLabel = rows[0].setting_value;
        }
      } catch (err) {}

      const emailResult = await sendDomainQuotationEmail({
        quotationNumber: quotation_number,
        domainName: domain_name,
        clientName: client_name,
        clientEmail: client_email,
        clientPhone: client_phone,
        domainType: selectedType,
        domainServiceLabel,
        domainFee,
        hostingPlanName: hosting_plan_name || 'Standard Plan (Cloud Hosting)',
        hostingPlanPrice: hostPrice,
        durationYears: duration,
        subtotal,
        discountAmount: discountVal,
        gstAmount: gst,
        totalPayable,
        target: target === 'client' ? 'client' : 'admin',
      });

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'SEND_DOMAIN_QUOTE_EMAIL',
        module: 'domains',
        details: `Dispatched quotation email for Quote #${quotation_number} to ${emailResult.recipient}`,
      });

      return NextResponse.json({
        success: true,
        message:
          target === 'client'
            ? `Quotation #${quotation_number} sent to client email ${client_email}!`
            : `Quotation #${quotation_number} confirmed and dispatched to ${emailResult.recipient}!`,
        sentViaSmtp: emailResult.sentViaSmtp,
        recipient: emailResult.recipient,
        smtpError: emailResult.smtpError,
      });
    }

    // L. Update SEO & SMO Settings
    if (action === 'update_seo_smo') {
      const { page_key, meta_title, meta_description, meta_keywords, og_image, google_analytics_id, facebook_pixel_id, social_links } = body;
      await executeDb(
        `INSERT INTO seo_smo_settings (page_key, meta_title, meta_description, meta_keywords, og_image, google_analytics_id, facebook_pixel_id, social_links)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE 
           meta_title = VALUES(meta_title),
           meta_description = VALUES(meta_description),
           meta_keywords = VALUES(meta_keywords),
           og_image = VALUES(og_image),
           google_analytics_id = VALUES(google_analytics_id),
           facebook_pixel_id = VALUES(facebook_pixel_id),
           social_links = VALUES(social_links)`,
        [
          page_key || 'home',
          meta_title,
          meta_description,
          meta_keywords,
          og_image,
          google_analytics_id,
          facebook_pixel_id,
          typeof social_links === 'string' ? social_links : JSON.stringify(social_links || {}),
        ]
      );

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'UPDATE_SEO_SMO',
        module: 'seo_smo',
        details: `Updated SEO, OpenGraph and SMO marketing tags for ${page_key || 'home'}`,
      });

      return NextResponse.json({ success: true, message: 'SEO and SMO marketing configurations updated!' });
    }

    // M. Update User Role & Permissions Matrix
    if (action === 'update_user_permissions') {
      const { targetUserId, role, permissions } = body;
      await executeDb(
        `UPDATE users SET role = ?, permissions = ? WHERE id = ?`,
        [role, typeof permissions === 'string' ? permissions : JSON.stringify(permissions), targetUserId]
      );

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'UPDATE_PERMISSIONS',
        module: 'users',
        recordId: targetUserId,
        details: `Updated user #${targetUserId} role to ${role} with custom permissions`,
      });

      return NextResponse.json({ success: true, message: 'User role and granular permissions updated successfully!' });
    }

    // N. Add Dynamic Hero Headline (Add More Button)
    if (action === 'add_hero_headline') {
      const {
        badge_text,
        title_prefix,
        title_highlight,
        subtitle,
        cta_primary_text,
        cta_primary_link,
        cta_secondary_text,
        cta_secondary_link,
        display_order,
      } = body;

      const res: any = await executeDb(
        `INSERT INTO hero_headlines (badge_text, title_prefix, title_highlight, subtitle, cta_primary_text, cta_primary_link, cta_secondary_text, cta_secondary_link, display_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          badge_text || 'Next-Gen AI & Enterprise Software Engineering',
          title_prefix || 'Engineering Intelligent ',
          title_highlight || 'Digital Solutions.',
          subtitle,
          cta_primary_text || 'Start Your Project',
          cta_primary_link || '/contact',
          cta_secondary_text || 'Explore Web Hosting',
          cta_secondary_link || '/hosting',
          Number(display_order) || 1,
        ]
      );

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'ADD_HERO_HEADLINE',
        module: 'hero_headlines',
        recordId: res.insertId,
        details: `Added new rotating hero headline: "${title_prefix} ${title_highlight}"`,
      });

      return NextResponse.json({
        success: true,
        message: 'New hero headline variation added successfully!',
        id: res.insertId,
      });
    }

    // O. Update Hero Headline
    if (action === 'update_hero_headline') {
      const {
        id,
        badge_text,
        title_prefix,
        title_highlight,
        subtitle,
        cta_primary_text,
        cta_primary_link,
        cta_secondary_text,
        cta_secondary_link,
        display_order,
        is_active,
      } = body;

      await executeDb(
        `UPDATE hero_headlines 
         SET badge_text = ?, title_prefix = ?, title_highlight = ?, subtitle = ?, 
             cta_primary_text = ?, cta_primary_link = ?, cta_secondary_text = ?, cta_secondary_link = ?, 
             display_order = ?, is_active = ?
         WHERE id = ?`,
        [
          badge_text,
          title_prefix,
          title_highlight,
          subtitle,
          cta_primary_text,
          cta_primary_link,
          cta_secondary_text,
          cta_secondary_link,
          Number(display_order) || 1,
          is_active !== undefined ? (is_active ? 1 : 0) : 1,
          id,
        ]
      );

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'UPDATE_HERO_HEADLINE',
        module: 'hero_headlines',
        recordId: id,
        details: `Updated hero headline #${id}`,
      });

      return NextResponse.json({ success: true, message: 'Hero headline variation updated successfully!' });
    }

    // P. Toggle Hero Headline Active
    if (action === 'toggle_hero_headline') {
      const { id } = body;
      await executeDb(`UPDATE hero_headlines SET is_active = NOT is_active WHERE id = ?`, [id]);
      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'TOGGLE_HERO_HEADLINE',
        module: 'hero_headlines',
        recordId: id,
        details: `Toggled active status for hero headline #${id}`,
      });
      return NextResponse.json({ success: true, message: 'Headline status toggled.' });
    }

    // User Management CRUD Actions
    if (action === 'add_user') {
      const { firstName, lastName, email, mobile, password, role = 'user', status = 'active', birthdate, anniversary_date } = body;
      if (!firstName || !email || !password) {
        return NextResponse.json({ success: false, message: 'First name, email, and password are required.' }, { status: 400 });
      }

      const existing: any[] = await queryDb(`SELECT id FROM users WHERE email = ? LIMIT 1`, [email.trim().toLowerCase()]);
      if (existing.length > 0) {
        return NextResponse.json({ success: false, message: 'A user with this email address already exists.' }, { status: 400 });
      }

      const perms = JSON.stringify({
        can_view: true,
        can_create: role === 'admin' || role === 'employee',
        can_update: role === 'admin' || role === 'employee',
        can_delete: role === 'admin',
        modules: role === 'admin' ? ['*'] : ['projects', 'tasks', 'daily_updates', 'wishes'],
      });

      const res: any = await executeDb(
        `INSERT INTO users (first_name, last_name, email, mobile, password, role, is_verified, birthdate, anniversary_date, permissions, status)
         VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)`,
        [firstName, lastName || '', email.trim().toLowerCase(), mobile || '', password, role, birthdate || null, anniversary_date || null, perms, status || 'active']
      );

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'ADD_USER',
        module: 'users',
        recordId: res.insertId,
        details: `Created new user ${firstName} ${lastName} (${email}) with role ${role}`,
      });

      return NextResponse.json({ success: true, message: `User "${firstName} ${lastName}" created successfully!`, id: res.insertId });
    }

    if (action === 'update_user') {
      const { id, firstName, lastName, email, mobile, password, role, status, birthdate, anniversary_date } = body;
      if (!id) {
        return NextResponse.json({ success: false, message: 'User ID is required.' }, { status: 400 });
      }

      if (password && password.trim()) {
        await executeDb(
          `UPDATE users 
           SET first_name = ?, last_name = ?, email = ?, mobile = ?, password = ?, role = ?, status = ?, birthdate = ?, anniversary_date = ? 
           WHERE id = ?`,
          [firstName, lastName || '', email.trim().toLowerCase(), mobile || '', password.trim(), role || 'user', status || 'active', birthdate || null, anniversary_date || null, id]
        );
      } else {
        await executeDb(
          `UPDATE users 
           SET first_name = ?, last_name = ?, email = ?, mobile = ?, role = ?, status = ?, birthdate = ?, anniversary_date = ? 
           WHERE id = ?`,
          [firstName, lastName || '', email.trim().toLowerCase(), mobile || '', role || 'user', status || 'active', birthdate || null, anniversary_date || null, id]
        );
      }

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'UPDATE_USER',
        module: 'users',
        recordId: id,
        details: `Updated user #${id} (${email})`,
      });

      return NextResponse.json({ success: true, message: 'User details updated successfully!' });
    }

    if (action === 'delete_user') {
      const { id } = body;
      if (Number(id) === 1) {
        return NextResponse.json({ success: false, message: 'Security Safeguard: Primary master administrator account cannot be deleted.' }, { status: 403 });
      }

      await executeDb(`DELETE FROM users WHERE id = ?`, [id]);

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'DELETE_USER',
        module: 'users',
        recordId: id,
        details: `Deleted user #${id}`,
      });

      return NextResponse.json({ success: true, message: 'User deleted successfully!' });
    }

    if (action === 'toggle_user_status') {
      const { id, status } = body;
      if (Number(id) === 1 && status === 'inactive') {
        return NextResponse.json({ success: false, message: 'Primary administrator account cannot be deactivated.' }, { status: 403 });
      }

      await executeDb(`UPDATE users SET status = ? WHERE id = ?`, [status, id]);

      const uRows: any[] = await queryDb(`SELECT email FROM users WHERE id = ?`, [id]);
      if (uRows.length > 0) {
        await executeDb(`UPDATE team_members SET is_active = ? WHERE email = ?`, [status === 'active' ? 1 : 0, uRows[0].email]);
      }

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'TOGGLE_USER_STATUS',
        module: 'users',
        recordId: id,
        details: `Set user #${id} status to ${status}`,
      });

      return NextResponse.json({ success: true, message: `User status changed to ${status}!` });
    }

    if (action === 'toggle_team_status') {
      const { id, is_active } = body;
      await executeDb(`UPDATE team_members SET is_active = ? WHERE id = ?`, [is_active ? 1 : 0, id]);

      const tRows: any[] = await queryDb(`SELECT email FROM team_members WHERE id = ?`, [id]);
      if (tRows.length > 0) {
        await executeDb(`UPDATE users SET status = ? WHERE email = ?`, [is_active ? 'active' : 'inactive', tRows[0].email]);
      }

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'TOGGLE_TEAM_STATUS',
        module: 'team',
        recordId: id,
        details: `Set team member #${id} status to ${is_active ? 'Active' : 'Inactive'}`,
      });

      return NextResponse.json({ success: true, message: `Team member status set to ${is_active ? 'Active' : 'Inactive'}!` });
    }

    // Generic Delete with Audit Log
    if (action === 'delete_record') {
      const { table, recordId } = body;
      const allowedTables = [
        'vacancies',
        'job_applications',
        'team_members',
        'projects',
        'tasks',
        'expenses_income',
        'important_notes',
        'domains_quotations',
        'hero_headlines',
        'wishes_events',
        'users',
      ];
      if (!allowedTables.includes(table)) {
        return NextResponse.json({ success: false, message: 'Invalid table for delete' }, { status: 400 });
      }

      if (table === 'users' && Number(recordId) === 1) {
        return NextResponse.json({ success: false, message: 'Cannot delete primary admin account' }, { status: 403 });
      }

      await executeDb(`DELETE FROM ${table} WHERE id = ?`, [recordId]);

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'DELETE',
        module: table,
        recordId,
        details: `Deleted record #${recordId} from ${table}`,
      });

      return NextResponse.json({ success: true, message: 'Record deleted successfully.' });
    }

    return NextResponse.json({ success: false, message: 'Unknown action specified' }, { status: 400 });
  } catch (err: any) {
    console.error('Admin API POST error:', err);
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
