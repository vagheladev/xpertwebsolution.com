import { NextRequest, NextResponse } from "next/server";
import { executeDb, queryDb, logAudit } from "@/lib/db";
import { ensureTaskColumns } from "@/lib/tasks-db";
import { buildBrandedEmailTemplate, getSmtpConfig, sendMailWithFailover } from "@/lib/mailer";
import { COMPANY_INFO } from "@/data/company";

export async function GET(req: NextRequest) {
  try {
    await ensureTaskColumns();
    const { searchParams } = new URL(req.url);
    const taskId = Number(searchParams.get("taskId"));
    if (!taskId) {
      return NextResponse.json({ success: false, message: "taskId required" }, { status: 400 });
    }
    const comments = await queryDb(
      `SELECT * FROM task_comments WHERE task_id = ? ORDER BY created_at ASC, id ASC`,
      [taskId]
    );
    return NextResponse.json({ success: true, comments });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureTaskColumns();
    const body = await req.json();
    const { taskId, authorUserId, authorName, authorEmail, authorRole, commentText } = body;

    if (!taskId || !String(commentText || "").trim()) {
      return NextResponse.json({ success: false, message: "taskId and commentText are required." }, { status: 400 });
    }

    const cleanComment = String(commentText).trim();
    const roleStr = String(authorRole || "employee").toLowerCase();

    const res: any = await executeDb(
      `INSERT INTO task_comments (task_id, author_user_id, author_name, author_email, author_role, comment_text)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [Number(taskId), authorUserId || null, authorName || "Team Member", authorEmail || null, roleStr, cleanComment]
    );

    // Fetch task & assigned user to dispatch directional email
    const taskRows: any[] = await queryDb(
      `SELECT t.*, p.title AS project_title, u.email AS assigned_email,
              CONCAT(COALESCE(u.first_name,''), ' ', COALESCE(u.last_name,'')) AS assigned_full_name
       FROM tasks t
       LEFT JOIN projects p ON t.project_id = p.id
       LEFT JOIN users u ON t.assigned_to = u.id
       WHERE t.id = ? LIMIT 1`,
      [Number(taskId)]
    );
    const task = taskRows[0];
    const smtp = await getSmtpConfig();

    const isAdminAuthor = roleStr === "admin" || roleStr === "super_admin";
    let recipientEmail = "";
    if (isAdminAuthor) {
      // Admin commented -> email assigned employee/user
      recipientEmail = String(task?.assigned_email || "").trim();
    } else {
      // Employee/user commented -> email Admin / notification recipient
      recipientEmail = String(smtp.inquiryRecipientEmail || "vagheladevr@gmail.com").trim();
    }

    if (recipientEmail && recipientEmail.toLowerCase() !== String(authorEmail || "").trim().toLowerCase()) {
      const html = buildBrandedEmailTemplate({
        title: `New Task Comment: ${task?.title || `Task #${taskId}`}`,
        subtitle: `${authorName || "User"} (${isAdminAuthor ? "Admin" : "Team Member"}) commented`,
        badgeText: "Task Discussion",
        bodyHtml: `
          <p style="font-size:14px;color:#334155;line-height:1.6;">
            <strong>${authorName || "Team Member"}</strong> added a new comment on task <strong>${task?.title || `#${taskId}`}</strong>${
              task?.project_title ? ` (${task.project_title})` : ""
            }:
          </p>
          <div style="background:#f8fafc;border-left:4px solid #4f46e5;padding:14px 16px;border-radius:8px;margin:14px 0;font-size:14px;color:#0f172a;white-space:pre-wrap;">${cleanComment}</div>
        `,
        ctaLabel: "Reply in Task Allocations",
        ctaUrl: `${COMPANY_INFO.website}/admin`,
      });

      await sendMailWithFailover({
        fromName: `${COMPANY_INFO.name} Tasks`,
        to: recipientEmail,
        subject: `New Comment on Task: ${task?.title || `#${taskId}`} — ${COMPANY_INFO.name}`,
        html,
      }).catch(() => {});
    }

    await logAudit({
      userId: authorUserId || null,
      userName: authorName || "Team Member",
      action: "TASK_COMMENT_ADDED",
      module: "tasks",
      recordId: taskId,
      details: `Added comment on task #${taskId}${recipientEmail ? ` (notified ${recipientEmail})` : ""}`,
    });

    return NextResponse.json({ success: true, commentId: res.insertId });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await ensureTaskColumns();
    const body = await req.json();
    const { commentId, commentText } = body;
    if (!commentId || !String(commentText || "").trim()) {
      return NextResponse.json({ success: false, message: "commentId and commentText required" }, { status: 400 });
    }
    await executeDb(
      `UPDATE task_comments SET comment_text = ?, is_edited = 1 WHERE id = ? AND is_deleted = 0`,
      [String(commentText).trim(), Number(commentId)]
    );
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await ensureTaskColumns();
    const { searchParams } = new URL(req.url);
    const commentId = Number(searchParams.get("commentId"));
    const deletedBy = String(searchParams.get("deletedBy") || "Someone").trim();
    if (!commentId) {
      return NextResponse.json({ success: false, message: "commentId required" }, { status: 400 });
    }
    await executeDb(
      `UPDATE task_comments SET is_deleted = 1, deleted_by_name = ?, deleted_at = NOW() WHERE id = ?`,
      [deletedBy, commentId]
    );
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
