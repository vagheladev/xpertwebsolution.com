import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { queryDb, executeDb, logAudit } from "@/lib/db";
import { sendMailWithFailover } from "@/lib/mailer";
import { COMPANY_INFO } from "@/data/company";
import {
  ensureOAuthSchema,
  fetchGoogleContacts,
  refreshGoogleAccessToken,
} from "@/lib/oauth";

const DAILY_TIPS = [
  {
    category: "Productivity",
    title: "Batch Your Follow-Up Notes Every Morning",
    tip: "Spend the first 15 minutes of your day reviewing open follow-up notes and setting clear due dates for client replies.",
  },
  {
    category: "Security",
    title: "Keep Your OAuth & Workspace Sessions Clean",
    tip: "Always log out on shared devices and review connected apps periodically to keep your client data protected.",
  },
  {
    category: "Client Relations",
    title: "Never Miss an Anniversary or Milestone Wish",
    tip: "A quick personalized birthday or work-anniversary email builds stronger long-term client trust than any sales pitch.",
  },
  {
    category: "Documentation",
    title: "Name Uploaded Documents Clearly",
    tip: "Always include the client or project name and date in your document title (e.g., 'Acme_Proposal_Jan2027.pdf') so teammates find it in seconds.",
  },
  {
    category: "Communication",
    title: "Confirm Next Steps in Writing",
    tip: "After every client call, send a 3-bullet summary email with action items, owners, and target dates.",
  },
  {
    category: "Focus",
    title: "Close Top-Priority Tasks Before Noon",
    tip: "Tackle your highest-priority assigned task first before checking general messages or low-impact updates.",
  },
  {
    category: "Organization",
    title: "Keep Your Email Contact List Updated",
    tip: "Sync your Gmail contacts and tag key decision-makers so project updates and invoices always reach the right inbox.",
  },
];

async function ensureUsersAddressColumn() {
  try {
    const cols: any[] = await queryDb(`SHOW COLUMNS FROM users LIKE 'address'`);
    if (cols.length === 0) {
      await executeDb(`ALTER TABLE users ADD COLUMN address VARCHAR(500) NULL`);
    }
  } catch {}
}

function parseUserModules(user: any): { isAdmin: boolean; modules: string[] } {
  const isAdmin = user.role === "admin";
  let modules: string[] = [];
  if (user.permissions) {
    try {
      const p = typeof user.permissions === "string" ? JSON.parse(user.permissions) : user.permissions;
      if (Array.isArray(p?.modules)) modules = p.modules;
    } catch {}
  }
  if (isAdmin || modules.includes("*")) {
    return { isAdmin: true, modules: ["*"] };
  }
  return { isAdmin: false, modules };
}

function getIstMonthDay(dateInput: Date | string | null | undefined): { month: number; day: number; label: string } | null {
  if (!dateInput) return null;
  const s = typeof dateInput === "string" ? dateInput.slice(0, 10) : new Date(dateInput).toISOString().slice(0, 10);
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  return { month: Number(m[2]), day: Number(m[3]), label: `${m[2]}-${m[3]}` };
}

function daysUntilNextOccurrence(month: number, day: number, todayIst: Date): number {
  const y = todayIst.getFullYear();
  const todayMid = new Date(y, todayIst.getMonth(), todayIst.getDate());
  let next = new Date(y, month - 1, day);
  if (next < todayMid) {
    next = new Date(y + 1, month - 1, day);
  }
  return Math.round((next.getTime() - todayMid.getTime()) / (1000 * 60 * 60 * 24));
}

export async function GET(req: NextRequest) {
  try {
    await ensureOAuthSchema();
    await ensureUsersAddressColumn();

    const { searchParams } = new URL(req.url);
    const userId = Number(searchParams.get("userId") || 0);
    if (!userId) {
      return NextResponse.json({ success: false, message: "Missing userId." }, { status: 400 });
    }

    const users: any[] = await queryDb(
      `SELECT id, first_name, last_name, email, mobile, role, status, birthdate, anniversary_date, photo_url, address, permissions
       FROM users WHERE id = ? LIMIT 1`,
      [userId]
    );
    if (users.length === 0) {
      return NextResponse.json({ success: false, message: "User not found." }, { status: 404 });
    }

    const user = users[0];
    const { isAdmin, modules } = parseUserModules(user);
    const hasModule = (id: string) => isAdmin || modules.includes(id);

    // Connected OAuth accounts
    const oauthRows: any[] = await queryDb(
      `SELECT provider, email, display_name, avatar_url, updated_at FROM user_oauth_accounts WHERE user_id = ?`,
      [userId]
    );

    // Dynamic company address from system_settings
    let officeAddress = COMPANY_INFO.address;
    let companyName = COMPANY_INFO.name;
    let companyEmail = COMPANY_INFO.email;
    let companyPhone = COMPANY_INFO.contactNumberDisplay;
    try {
      const settingsRows: any[] = await queryDb(
        `SELECT setting_key, setting_value FROM system_settings WHERE setting_key IN ('office_address','site_address','company_name','company_email','company_phone')`
      );
      for (const r of settingsRows) {
        if ((r.setting_key === "office_address" || r.setting_key === "site_address") && r.setting_value) {
          officeAddress = String(r.setting_value).trim();
        }
        if (r.setting_key === "company_name" && r.setting_value) companyName = String(r.setting_value).trim();
        if (r.setting_key === "company_email" && r.setting_value) companyEmail = String(r.setting_value).trim();
        if (r.setting_key === "company_phone" && r.setting_value) companyPhone = String(r.setting_value).trim();
      }
    } catch {}

    // Anniversary & Birthday Wishes (next 30 days in IST)
    const nowIstStr = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
    const todayIst = new Date(nowIstStr);
    const wishes: Array<{
      id: string;
      name: string;
      email: string;
      type: "Anniversary" | "Birthday";
      dateLabel: string;
      daysAway: number;
    }> = [];

    try {
      const occasionRows: any[] = await queryDb(
        `SELECT e.id, e.event_type, e.event_date, c.full_name, c.email
         FROM occasion_contact_events e
         INNER JOIN occasion_contacts c ON c.id = e.contact_id
         WHERE e.status = 'active' AND c.status = 'active'`
      );
      for (const ev of occasionRows) {
        const md = getIstMonthDay(ev.event_date);
        if (!md) continue;
        const diff = daysUntilNextOccurrence(md.month, md.day, todayIst);
        if (diff <= 30) {
          wishes.push({
            id: `occ-${ev.id}`,
            name: ev.full_name,
            email: ev.email || "",
            type: String(ev.event_type || "").toLowerCase().includes("anniversary") ? "Anniversary" : "Birthday",
            dateLabel: md.label,
            daysAway: diff,
          });
        }
      }

      const teamDates: any[] = await queryDb(
        `SELECT id, first_name, last_name, email, birthdate, anniversary_date FROM users WHERE status = 'active'`
      );
      for (const u of teamDates) {
        const fullName = `${u.first_name || ""} ${u.last_name || ""}`.trim() || u.email;
        const bMd = getIstMonthDay(u.birthdate);
        if (bMd) {
          const diff = daysUntilNextOccurrence(bMd.month, bMd.day, todayIst);
          if (diff <= 30) {
            wishes.push({
              id: `user-b-${u.id}`,
              name: fullName,
              email: u.email,
              type: "Birthday",
              dateLabel: bMd.label,
              daysAway: diff,
            });
          }
        }
        const aMd = getIstMonthDay(u.anniversary_date);
        if (aMd) {
          const diff = daysUntilNextOccurrence(aMd.month, aMd.day, todayIst);
          if (diff <= 30) {
            wishes.push({
              id: `user-a-${u.id}`,
              name: fullName,
              email: u.email,
              type: "Anniversary",
              dateLabel: aMd.label,
              daysAway: diff,
            });
          }
        }
      }
      wishes.sort((a, b) => a.daysAway - b.daysAway);
    } catch {}

    // Daily Tip index deterministic per IST day
    const dayOfYear = Math.floor(
      (todayIst.getTime() - new Date(todayIst.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
    );
    const todayTipIndex = dayOfYear % DAILY_TIPS.length;

    // Gated Modules Data (STRICTLY ONLY IF ASSIGNED)
    let assignedProjects: any[] = [];
    if (hasModule("projects")) {
      assignedProjects = isAdmin
        ? await queryDb(`SELECT id, title AS name, client_name, status, end_date AS deadline, created_at FROM projects ORDER BY id DESC LIMIT 50`)
        : await queryDb(
            `SELECT p.id, p.title AS name, p.client_name, p.status, p.end_date AS deadline, pa.role_in_project
             FROM projects p
             INNER JOIN project_assignments pa ON pa.project_id = p.id
             WHERE pa.user_id = ?
             ORDER BY p.id DESC`,
            [userId]
          );
    }

    let assignedTasks: any[] = [];
    if (hasModule("tasks")) {
      assignedTasks = isAdmin
        ? await queryDb(
            `SELECT t.id, t.title, t.description, t.priority, t.status, t.due_date, t.assigned_name, p.title AS project_name
             FROM tasks t LEFT JOIN projects p ON p.id = t.project_id
             ORDER BY t.id DESC LIMIT 60`
          )
        : await queryDb(
            `SELECT t.id, t.title, t.description, t.priority, t.status, t.due_date, t.assigned_name, p.title AS project_name
             FROM tasks t LEFT JOIN projects p ON p.id = t.project_id
             WHERE t.assigned_to = ?
             ORDER BY t.id DESC`,
            [userId]
          );
    }

    let documents: any[] = [];
    if (hasModule("project_files") || hasModule("documents")) {
      documents = isAdmin
        ? await queryDb(
            `SELECT pf.id, pf.title, pf.person_name, pf.file_date, pf.file_group, pf.original_name, pf.file_path, pf.file_size, pf.notes, p.title AS project_name
             FROM project_files pf LEFT JOIN projects p ON p.id = pf.project_id
             ORDER BY pf.id DESC LIMIT 60`
          )
        : await queryDb(
            `SELECT pf.id, pf.title, pf.person_name, pf.file_date, pf.file_group, pf.original_name, pf.file_path, pf.file_size, pf.notes, p.title AS project_name
             FROM project_files pf
             LEFT JOIN projects p ON p.id = pf.project_id
             LEFT JOIN project_assignments pa ON pa.project_id = pf.project_id AND pa.user_id = ?
             WHERE pf.uploaded_by_id = ? OR pa.user_id IS NOT NULL
             ORDER BY pf.id DESC LIMIT 60`,
            [userId, userId]
          );
    }

    let followUpNotes: any[] = [];
    if (hasModule("notes")) {
      const ownNotes: any[] = await queryDb(
        `SELECT id, title, note_content, due_date, status, created_at FROM user_follow_up_notes WHERE user_id = ? ORDER BY id DESC`,
        [userId]
      );
      const sharedNotes: any[] = await queryDb(
        `SELECT id, title, note_content, due_date, IF(is_resolved=1,'resolved','open') AS status, created_at
         FROM important_notes WHERE notify_email = ? ORDER BY id DESC LIMIT 30`,
        [user.email]
      );
      followUpNotes = [
        ...ownNotes.map((n) => ({ ...n, source: "personal" })),
        ...sharedNotes.map((n) => ({ ...n, source: "assigned" })),
      ];
    }

    let contacts: Array<{ name: string; email: string; phone: string; source: string }> = [];
    if (hasModule("contacts") || hasModule("send_email")) {
      const map = new Map<string, { name: string; email: string; phone: string; source: string }>();
      const add = (name: string, email: string, phone: string, source: string) => {
        const clean = (email || "").trim().toLowerCase();
        if (!clean || !clean.includes("@")) return;
        if (!map.has(clean)) {
          map.set(clean, { name: (name || clean.split("@")[0]).trim(), email: clean, phone: phone || "", source });
        }
      };

      const savedContacts: any[] = await queryDb(
        `SELECT full_name, email, phone, source FROM user_contacts WHERE owner_user_id = ? ORDER BY full_name ASC`,
        [userId]
      );
      for (const c of savedContacts) add(c.full_name, c.email, c.phone, c.source || "saved");

      const occContacts: any[] = await queryDb(
        `SELECT full_name, email, mobile FROM occasion_contacts WHERE status = 'active' AND email IS NOT NULL`
      );
      for (const c of occContacts) add(c.full_name, c.email, c.mobile, "occasion_directory");

      const teamContacts: any[] = await queryDb(
        `SELECT first_name, last_name, email, mobile FROM users WHERE status = 'active' AND email IS NOT NULL`
      );
      for (const c of teamContacts) {
        add(`${c.first_name || ""} ${c.last_name || ""}`.trim(), c.email, c.mobile, "team");
      }

      const projContacts: any[] = await queryDb(
        `SELECT name, email, phone FROM project_contacts WHERE email IS NOT NULL`
      );
      for (const c of projContacts) add(c.name, c.email, c.phone, "project_contact");

      contacts = Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        name: `${user.first_name || ""} ${user.last_name || ""}`.trim() || user.email,
        email: user.email,
        mobile: user.mobile || "",
        phone: user.mobile || "",
        role: user.role,
        birthdate: user.birthdate ? String(user.birthdate).slice(0, 10) : "",
        anniversary_date: user.anniversary_date ? String(user.anniversary_date).slice(0, 10) : "",
        photo_url: user.photo_url || "",
        address: user.address || "",
        permissions: { isAdmin, modules },
      },
      connectedProviders: oauthRows.map((r) => ({
        provider: r.provider,
        email: r.email,
        displayName: r.display_name,
      })),
      siteInfo: {
        companyName,
        officeAddress,
        companyEmail,
        companyPhone,
      },
      wishes,
      dailyTips: DAILY_TIPS,
      todayTipIndex,
      assignedProjects,
      assignedTasks,
      documents,
      followUpNotes,
      contacts,
    });
  } catch (err: any) {
    console.error("[Dashboard GET] Error:", err);
    return NextResponse.json({ success: false, message: err.message || "Failed to load dashboard." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureOAuthSchema();
    await ensureUsersAddressColumn();

    const contentType = req.headers.get("content-type") || "";

    // Multipart upload for Document with "Add Name" option
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const userId = Number(formData.get("userId") || 0);
      const documentName = String(formData.get("documentName") || "").trim();
      const personName = String(formData.get("personName") || "").trim();
      const projectId = Number(formData.get("projectId") || 0);
      const notes = String(formData.get("notes") || "").trim();
      const file = formData.get("file") as File | null;

      if (!userId || !file || !documentName) {
        return NextResponse.json(
          { success: false, message: "User ID, Document Name, and File are required." },
          { status: 400 }
        );
      }

      const users: any[] = await queryDb(`SELECT id, role, permissions, first_name, last_name FROM users WHERE id = ? LIMIT 1`, [userId]);
      if (!users.length) return NextResponse.json({ success: false, message: "User not found." }, { status: 404 });
      const { isAdmin, modules } = parseUserModules(users[0]);
      if (!isAdmin && !modules.includes("project_files") && !modules.includes("documents")) {
        return NextResponse.json({ success: false, message: "Document module is not assigned to your account." }, { status: 403 });
      }

      // Ensure a valid project_id and category_id for project_files FK/NOT NULL constraints
      let resolvedProjectId = projectId;
      if (!resolvedProjectId) {
        const projRows: any[] = await queryDb(`SELECT project_id FROM project_assignments WHERE user_id = ? LIMIT 1`, [userId]);
        if (projRows.length > 0) {
          resolvedProjectId = Number(projRows[0].project_id);
        } else {
          const anyProj: any[] = await queryDb(`SELECT id FROM projects ORDER BY id ASC LIMIT 1`);
          resolvedProjectId = anyProj.length > 0 ? Number(anyProj[0].id) : 1;
        }
      }

      let catId = 1;
      const catRows: any[] = await queryDb(`SELECT id FROM file_categories ORDER BY id ASC LIMIT 1`);
      if (catRows.length > 0) catId = Number(catRows[0].id);

      const ext = path.extname(file.name).toLowerCase() || ".bin";
      const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const uploadDir = path.join(process.cwd(), "public", "uploads", "user-docs");
      await fs.mkdir(uploadDir, { recursive: true });
      const buffer = Buffer.from(await file.arrayBuffer());
      await fs.writeFile(path.join(uploadDir, safeName), buffer);

      const isImage = [".png", ".jpg", ".jpeg", ".webp", ".gif"].includes(ext);
      const publicPath = `/uploads/user-docs/${safeName}`;
      const uploaderName = personName || `${users[0].first_name || ""} ${users[0].last_name || ""}`.trim() || "User";
      const todayIst = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

      await executeDb(
        `INSERT INTO project_files
          (project_id, category_id, title, person_name, file_date, file_group, original_name, stored_name, file_path, mime_type, extension, file_size, notes, uploaded_by_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          resolvedProjectId,
          catId,
          documentName,
          uploaderName,
          todayIst,
          isImage ? "IMAGE" : "DOCUMENT",
          file.name,
          safeName,
          publicPath,
          file.type || "application/octet-stream",
          ext.replace(".", ""),
          buffer.length,
          notes || null,
          userId,
        ]
      );

      return NextResponse.json({ success: true, message: "Document uploaded successfully.", filePath: publicPath });
    }

    const body = await req.json();
    const { action, userId } = body;
    if (!userId) {
      return NextResponse.json({ success: false, message: "Missing userId." }, { status: 400 });
    }

    const users: any[] = await queryDb(
      `SELECT id, first_name, last_name, email, role, permissions FROM users WHERE id = ? LIMIT 1`,
      [userId]
    );
    if (!users.length) return NextResponse.json({ success: false, message: "User not found." }, { status: 404 });
    const actor = users[0];
    const { isAdmin, modules } = parseUserModules(actor);
    const hasModule = (id: string) => isAdmin || modules.includes(id);

    if (action === "update_profile") {
      const { firstName, lastName, mobile, birthdate, anniversary_date, address, newPassword } = body;
      const fields: string[] = [];
      const params: any[] = [];

      if (firstName !== undefined) {
        fields.push("first_name = ?");
        params.push(String(firstName).trim());
      }
      if (lastName !== undefined) {
        fields.push("last_name = ?");
        params.push(String(lastName).trim());
      }
      if (mobile !== undefined && String(mobile).trim()) {
        fields.push("mobile = ?");
        params.push(String(mobile).trim());
      }
      if (birthdate !== undefined) {
        fields.push("birthdate = ?");
        params.push(birthdate ? String(birthdate).slice(0, 10) : null);
      }
      if (anniversary_date !== undefined) {
        fields.push("anniversary_date = ?");
        params.push(anniversary_date ? String(anniversary_date).slice(0, 10) : null);
      }
      if (address !== undefined) {
        fields.push("address = ?");
        params.push(String(address).trim());
      }
      if (newPassword && String(newPassword).trim().length >= 4) {
        fields.push("password = ?");
        params.push(String(newPassword).trim());
      }

      if (fields.length > 0) {
        params.push(userId);
        await executeDb(`UPDATE users SET ${fields.join(", ")} WHERE id = ?`, params);
      }

      return NextResponse.json({ success: true, message: "Profile updated successfully." });
    }

    if (action === "sync_google_contacts") {
      if (!hasModule("contacts") && !hasModule("send_email")) {
        return NextResponse.json({ success: false, message: "Contacts module is not assigned." }, { status: 403 });
      }
      const token = await refreshGoogleAccessToken(Number(userId));
      if (!token) {
        return NextResponse.json(
          { success: false, needsGoogleConnect: true, message: "Connect your Gmail / Google account first to sync Google Contacts." },
          { status: 400 }
        );
      }
      const gContacts = await fetchGoogleContacts(token);
      for (const c of gContacts) {
        await executeDb(
          `INSERT INTO user_contacts (owner_user_id, full_name, email, phone, source)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), phone = COALESCE(NULLIF(VALUES(phone), ''), phone)`,
          [userId, c.name, c.email, c.phone, c.source]
        );
      }
      return NextResponse.json({
        success: true,
        syncedCount: gContacts.length,
        message: `Synced ${gContacts.length} Gmail / Google contacts.`,
      });
    }

    if (action === "add_contact") {
      if (!hasModule("contacts") && !hasModule("send_email")) {
        return NextResponse.json({ success: false, message: "Contacts module is not assigned." }, { status: 403 });
      }
      const { fullName, email, phone, notes } = body;
      if (!fullName || !email) {
        return NextResponse.json({ success: false, message: "Name and email are required." }, { status: 400 });
      }
      await executeDb(
        `INSERT INTO user_contacts (owner_user_id, full_name, email, phone, source, notes)
         VALUES (?, ?, ?, ?, 'manual', ?)
         ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), phone = VALUES(phone), notes = VALUES(notes)`,
        [userId, String(fullName).trim(), String(email).trim().toLowerCase(), String(phone || "").trim(), String(notes || "").trim()]
      );
      return NextResponse.json({ success: true, message: "Contact saved to your Email Contact List." });
    }

    if (action === "send_email") {
      if (!hasModule("send_email") && !hasModule("contacts")) {
        return NextResponse.json({ success: false, message: "Send Email module is not assigned." }, { status: 403 });
      }
      const { to, cc, subject, message } = body;
      if (!to || !subject || !message) {
        return NextResponse.json({ success: false, message: "Recipient, subject, and message are required." }, { status: 400 });
      }
      const senderName = `${actor.first_name || ""} ${actor.last_name || ""}`.trim() || actor.email;
      const html = `
        <div style="font-family:Arial,sans-serif;max-width:640px;color:#1e293b;line-height:1.6;">
          <p>${String(message).replace(/\n/g, "<br/>")}</p>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;" />
          <p style="font-size:12px;color:#64748b;">Sent by <strong>${senderName}</strong> (${actor.email}) via Xpert Web Solution Workspace.</p>
        </div>
      `;
      const mailRes = await sendMailWithFailover({
        to: String(to).trim(),
        cc: cc ? String(cc).trim() : undefined,
        subject: String(subject).trim(),
        html,
        replyTo: actor.email,
      });
      await logAudit({
        userId: actor.id,
        userName: senderName,
        action: "USER_DASHBOARD_EMAIL_SENT",
        module: "email",
        details: `Sent email to ${to} | Subject: ${subject}`,
      });
      if (!mailRes.success) {
        return NextResponse.json({ success: false, message: mailRes.primaryError || "Failed to send email." }, { status: 500 });
      }
      return NextResponse.json({ success: true, message: `Email sent successfully to ${to}.` });
    }

    if (action === "send_wish") {
      const { toEmail, recipientName, wishType } = body;
      if (!toEmail || !recipientName) {
        return NextResponse.json({ success: false, message: "Recipient email and name required." }, { status: 400 });
      }
      const senderName = `${actor.first_name || ""} ${actor.last_name || ""}`.trim() || COMPANY_INFO.name;
      const label = wishType === "Anniversary" ? "Happy Anniversary" : "Happy Birthday";
      const mailRes = await sendMailWithFailover({
        to: String(toEmail).trim(),
        subject: `${label}, ${recipientName}! — Warm Wishes from ${senderName}`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;color:#1e293b;line-height:1.7;">
            <h2 style="color:#1d4ed8;">${label}, ${recipientName}!</h2>
            <p>Wishing you a wonderful celebration filled with joy, health, and continued success.</p>
            <p>Warm regards,<br/><strong>${senderName}</strong><br/>${COMPANY_INFO.name}</p>
          </div>
        `,
        replyTo: actor.email,
      });
      if (!mailRes.success) {
        return NextResponse.json({ success: false, message: mailRes.primaryError || "Could not send wish email." }, { status: 500 });
      }
      return NextResponse.json({ success: true, message: `${label} email sent to ${recipientName}!` });
    }

    if (action === "update_task_status") {
      if (!hasModule("tasks")) {
        return NextResponse.json({ success: false, message: "Tasks module is not assigned." }, { status: 403 });
      }
      const { taskId, status } = body;
      const allowed = ["todo", "in_progress", "review", "completed"];
      if (!taskId || !allowed.includes(status)) {
        return NextResponse.json({ success: false, message: "Invalid task ID or status." }, { status: 400 });
      }
      if (isAdmin) {
        await executeDb(`UPDATE tasks SET status = ? WHERE id = ?`, [status, taskId]);
      } else {
        await executeDb(`UPDATE tasks SET status = ? WHERE id = ? AND assigned_to = ?`, [status, taskId, userId]);
      }
      return NextResponse.json({ success: true, message: "Task status updated." });
    }

    if (action === "add_follow_up_note") {
      if (!hasModule("notes")) {
        return NextResponse.json({ success: false, message: "Follow-up Notes module is not assigned." }, { status: 403 });
      }
      const { title, noteContent, dueDate } = body;
      if (!title || !noteContent) {
        return NextResponse.json({ success: false, message: "Title and note content are required." }, { status: 400 });
      }
      await executeDb(
        `INSERT INTO user_follow_up_notes (user_id, title, note_content, due_date, status) VALUES (?, ?, ?, ?, 'open')`,
        [userId, String(title).trim(), String(noteContent).trim(), dueDate || null]
      );
      return NextResponse.json({ success: true, message: "Follow-up note added." });
    }

    if (action === "toggle_follow_up_note") {
      if (!hasModule("notes")) {
        return NextResponse.json({ success: false, message: "Follow-up Notes module is not assigned." }, { status: 403 });
      }
      const { noteId, status } = body;
      const nextStatus = status === "resolved" ? "open" : "resolved";
      await executeDb(
        `UPDATE user_follow_up_notes SET status = ? WHERE id = ? AND user_id = ?`,
        [nextStatus, noteId, userId]
      );
      return NextResponse.json({ success: true, message: "Note updated." });
    }

    if (action === "delete_follow_up_note") {
      if (!hasModule("notes")) {
        return NextResponse.json({ success: false, message: "Follow-up Notes module is not assigned." }, { status: 403 });
      }
      const { noteId } = body;
      await executeDb(`DELETE FROM user_follow_up_notes WHERE id = ? AND user_id = ?`, [noteId, userId]);
      return NextResponse.json({ success: true, message: "Note deleted." });
    }

    return NextResponse.json({ success: false, message: "Unknown action." }, { status: 400 });
  } catch (err: any) {
    console.error("[Dashboard POST] Error:", err);
    return NextResponse.json({ success: false, message: err.message || "Dashboard action failed." }, { status: 500 });
  }
}
