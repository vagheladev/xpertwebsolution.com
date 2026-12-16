import { NextRequest, NextResponse } from "next/server";
import { executeDb, queryDb, logAudit } from "@/lib/db";
import { ensureTaskColumns } from "@/lib/tasks-db";
import { buildBrandedEmailTemplate, getSmtpConfig, sendMailWithFailover } from "@/lib/mailer";
import { COMPANY_INFO } from "@/data/company";

function parseAttachments(raw: any): any[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function isPrivilegeRole(role?: string | null): boolean {
  const r = String(role || "").toLowerCase();
  return r === "admin" || r === "super_admin";
}

async function resolveUserRoleAndAvatar(userId?: number | null): Promise<{
  role?: string;
  avatar?: string | null;
}> {
  if (!userId) return {};
  try {
    const rows: any[] = await queryDb(
      `SELECT role, photo_url FROM users WHERE id = ? LIMIT 1`,
      [Number(userId)]
    );
    if (rows.length) {
      return { role: rows[0].role, avatar: rows[0].photo_url || null };
    }
  } catch {}
  return {};
}

export async function GET(req: NextRequest) {
  try {
    await ensureTaskColumns();
    const { searchParams } = new URL(req.url);
    const taskId = Number(searchParams.get("taskId") || 0);
    const entityType = searchParams.get("entityType") || "task";
    const entityId = Number(searchParams.get("entityId") || taskId || 0);

    if (!taskId && !entityId) {
      return NextResponse.json({ success: false, message: "taskId or entityId required" }, { status: 400 });
    }

    const q = String(searchParams.get("q") || "").trim().toLowerCase();
    const authorFilter = String(searchParams.get("author") || "").trim().toLowerCase();
    const dateFilter = String(searchParams.get("date") || "").trim();
    const includeHistory = searchParams.get("includeHistory") === "1";

    const whereParts: string[] = [];
    const params: any[] = [];

    if (entityType === "task" && taskId) {
      whereParts.push(`(tc.task_id = ? OR (tc.entity_type = 'task' AND tc.entity_id = ?))`);
      params.push(taskId, taskId);
    } else {
      whereParts.push(`tc.entity_type = ? AND tc.entity_id = ?`);
      params.push(entityType, entityId);
    }

    if (authorFilter) {
      whereParts.push(`LOWER(tc.author_name) LIKE ?`);
      params.push(`%${authorFilter}%`);
    }
    if (dateFilter) {
      whereParts.push(`DATE(tc.created_at) = ?`);
      params.push(dateFilter);
    }
    if (q) {
      whereParts.push(`(LOWER(tc.comment_text) LIKE ? OR LOWER(COALESCE(CAST(tc.attachments AS CHAR), '')) LIKE ? OR LOWER(tc.author_name) LIKE ?)`);
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }

    const rawComments: any[] = await queryDb(
      `SELECT tc.*, COALESCE(NULLIF(tc.author_avatar, ''), u.photo_url) AS resolved_avatar
       FROM task_comments tc
       LEFT JOIN users u ON tc.author_user_id = u.id
       WHERE ${whereParts.join(" AND ")}
       ORDER BY tc.created_at ASC, tc.id ASC`,
      params
    );

    const comments = rawComments.map((c) => ({
      ...c,
      author_avatar: c.resolved_avatar || c.author_avatar || null,
      attachments: parseAttachments(c.attachments),
    }));

    let history: any[] = [];
    if (includeHistory) {
      history = await queryDb(
        `SELECT * FROM task_comment_history WHERE task_id = ? ORDER BY created_at DESC, id DESC LIMIT 100`,
        [taskId || entityId]
      );
    }

    return NextResponse.json({ success: true, comments, history });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureTaskColumns();
    const body = await req.json();
    const {
      taskId,
      entityType = "task",
      entityId,
      parentCommentId = null,
      authorUserId,
      authorName,
      authorEmail,
      authorRole,
      attachments = [],
      commentText,
    } = body;

    const targetId = Number(taskId || entityId || 0);
    const cleanComment = String(commentText || "").trim();
    const cleanAttachments = Array.isArray(attachments) ? attachments : [];

    if (!targetId || (!cleanComment && cleanAttachments.length === 0)) {
      return NextResponse.json(
        { success: false, message: "taskId and commentText (or attachment) are required." },
        { status: 400 }
      );
    }

    const userMeta = await resolveUserRoleAndAvatar(authorUserId ? Number(authorUserId) : null);
    const roleStr = String(userMeta.role || authorRole || "employee").toLowerCase();
    const finalComment = cleanComment || "(Attachment uploaded)";

    const res: any = await executeDb(
      `INSERT INTO task_comments
        (task_id, entity_type, entity_id, parent_comment_id, author_user_id, author_name, author_email, author_role, author_avatar, comment_text, attachments)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        targetId,
        String(entityType || "task"),
        Number(entityId || targetId),
        parentCommentId ? Number(parentCommentId) : null,
        authorUserId ? Number(authorUserId) : null,
        authorName || "Team Member",
        authorEmail || null,
        roleStr,
        userMeta.avatar || null,
        finalComment,
        cleanAttachments.length ? JSON.stringify(cleanAttachments) : null,
      ]
    );
    const commentId = Number(res.insertId);

    // Record in comment history
    await executeDb(
      `INSERT INTO task_comment_history (comment_id, task_id, action_type, actor_user_id, actor_name, new_text)
       VALUES (?, ?, 'created', ?, ?, ?)`,
      [commentId, targetId, authorUserId ? Number(authorUserId) : null, authorName || "Team Member", finalComment]
    );

    // Fetch task & assigned user + parent comment author (if replying)
    const taskRows: any[] = await queryDb(
      `SELECT t.*, p.title AS project_title, u.email AS assigned_email,
              CONCAT(COALESCE(u.first_name,''), ' ', COALESCE(u.last_name,'')) AS assigned_full_name
       FROM tasks t
       LEFT JOIN projects p ON t.project_id = p.id
       LEFT JOIN users u ON t.assigned_to = u.id
       WHERE t.id = ? LIMIT 1`,
      [targetId]
    );
    const task = taskRows[0];
    const smtp = await getSmtpConfig();

    const isAdminAuthor = isPrivilegeRole(roleStr);
    const notifyEmails = new Set<string>();

    // Always notify the task's assigned person (unless they wrote the comment themselves)
    if (task?.assigned_email) {
      notifyEmails.add(String(task.assigned_email).trim());
    }
    if (!isAdminAuthor) {
      const adminRecip = String(smtp.inquiryRecipientEmail || "vagheladevr@gmail.com").trim();
      if (adminRecip) notifyEmails.add(adminRecip);
    }

    // If replying to a parent comment, also notify the parent comment author
    if (parentCommentId) {
      const parentRows: any[] = await queryDb(
        `SELECT author_email FROM task_comments WHERE id = ? LIMIT 1`,
        [Number(parentCommentId)]
      );
      if (parentRows[0]?.author_email) {
        notifyEmails.add(String(parentRows[0].author_email).trim());
      }
    }

    const authorEmailLower = String(authorEmail || "").trim().toLowerCase();
    for (const em of Array.from(notifyEmails)) {
      if (!em || em.toLowerCase() === authorEmailLower) {
        notifyEmails.delete(em);
      }
    }

    // Create in-app notification
    try {
      await executeDb(
        `INSERT INTO notifications (type, title, message, link, is_read)
         VALUES ('task_comment', ?, ?, '/admin', 0)`,
        [
          `${parentCommentId ? "New Reply" : "New Task Comment"}: ${task?.title || `Task #${targetId}`}`,
          `${authorName || "Team Member"}: ${finalComment.slice(0, 140)}`,
        ]
      );
    } catch {}

    const recipientList = Array.from(notifyEmails);
    if (recipientList.length > 0) {
      const attachHtml = cleanAttachments.length
        ? `<div style="margin-top:8px;font-size:12px;color:#475569;"><strong>Attachments (${cleanAttachments.length}):</strong> ${cleanAttachments.map((a: any) => a.name).join(", ")}</div>`
        : "";
      const html = buildBrandedEmailTemplate({
        title: `${parentCommentId ? "New Reply" : "New Task Comment"}: ${task?.title || `Task #${targetId}`}`,
        subtitle: `${authorName || "User"} (${isAdminAuthor ? "Admin" : "Staff"}) ${parentCommentId ? "replied" : "commented"}`,
        badgeText: "Task Discussion",
        bodyHtml: `
          <p style="font-size:14px;color:#334155;line-height:1.6;">
            <strong>${authorName || "Team Member"}</strong> ${parentCommentId ? "replied to a comment" : "added a new comment"} on task <strong>${task?.title || `#${targetId}`}</strong>${
              task?.project_title ? ` (${task.project_title})` : ""
            }:
          </p>
          <div style="background:#f8fafc;border-left:4px solid #4f46e5;padding:14px 16px;border-radius:8px;margin:14px 0;font-size:14px;color:#0f172a;white-space:pre-wrap;">${finalComment}</div>
          ${attachHtml}
        `,
        ctaLabel: "Reply in Task Allocations",
        ctaUrl: `${COMPANY_INFO.website}/admin`,
      });

      await sendMailWithFailover({
        fromName: `${COMPANY_INFO.name} Tasks`,
        to: recipientList.join(", "),
        subject: `${parentCommentId ? "Reply" : "New Comment"} on Task: ${task?.title || `#${targetId}`} — ${COMPANY_INFO.name}`,
        html,
      }).catch(() => {});
    }

    await logAudit({
      userId: authorUserId || null,
      userName: authorName || "Team Member",
      action: parentCommentId ? "TASK_COMMENT_REPLIED" : "TASK_COMMENT_ADDED",
      module: "tasks",
      recordId: targetId,
      details: `${parentCommentId ? "Replied to comment #" + parentCommentId : "Added comment"} on task #${targetId}${
        recipientList.length ? ` (notified ${recipientList.join(", ")})` : ""
      }`,
    });

    return NextResponse.json({ success: true, commentId });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await ensureTaskColumns();
    const body = await req.json();
    const { commentId, commentText, actorUserId, actorName, actorRole } = body;
    if (!commentId || !String(commentText || "").trim()) {
      return NextResponse.json({ success: false, message: "commentId and commentText required" }, { status: 400 });
    }

    const existingRows: any[] = await queryDb(
      `SELECT * FROM task_comments WHERE id = ? AND is_deleted = 0 LIMIT 1`,
      [Number(commentId)]
    );
    if (!existingRows.length) {
      return NextResponse.json({ success: false, message: "Comment not found or already deleted." }, { status: 404 });
    }
    const existing = existingRows[0];

    const userMeta = await resolveUserRoleAndAvatar(actorUserId ? Number(actorUserId) : null);
    const effectiveRole = String(userMeta.role || actorRole || "").toLowerCase();
    const isOwner = actorUserId && existing.author_user_id && Number(actorUserId) === Number(existing.author_user_id);

    if (!isOwner && !isPrivilegeRole(effectiveRole)) {
      return NextResponse.json(
        { success: false, message: "Permission denied: You can only edit your own comments." },
        { status: 403 }
      );
    }

    const nextText = String(commentText).trim();
    await executeDb(
      `INSERT INTO task_comment_history (comment_id, task_id, action_type, actor_user_id, actor_name, previous_text, new_text)
       VALUES (?, ?, 'edited', ?, ?, ?, ?)`,
      [
        Number(commentId),
        Number(existing.task_id),
        actorUserId ? Number(actorUserId) : null,
        actorName || existing.author_name,
        existing.comment_text,
        nextText,
      ]
    );

    await executeDb(
      `UPDATE task_comments SET comment_text = ?, is_edited = 1 WHERE id = ? AND is_deleted = 0`,
      [nextText, Number(commentId)]
    );

    await logAudit({
      userId: actorUserId || null,
      userName: actorName || existing.author_name,
      action: "TASK_COMMENT_EDITED",
      module: "tasks",
      recordId: existing.task_id,
      details: `Edited comment #${commentId} on task #${existing.task_id}`,
    });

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
    const actorUserId = Number(searchParams.get("actorUserId") || 0) || null;
    const actorRole = String(searchParams.get("actorRole") || "").toLowerCase();

    if (!commentId) {
      return NextResponse.json({ success: false, message: "commentId required" }, { status: 400 });
    }

    const existingRows: any[] = await queryDb(
      `SELECT * FROM task_comments WHERE id = ? LIMIT 1`,
      [commentId]
    );
    if (!existingRows.length) {
      return NextResponse.json({ success: false, message: "Comment not found." }, { status: 404 });
    }
    const existing = existingRows[0];

    const userMeta = await resolveUserRoleAndAvatar(actorUserId);
    const effectiveRole = String(userMeta.role || actorRole || "").toLowerCase();
    const isOwner = actorUserId && existing.author_user_id && Number(actorUserId) === Number(existing.author_user_id);

    if (!isOwner && !isPrivilegeRole(effectiveRole)) {
      return NextResponse.json(
        { success: false, message: "Permission denied: Only Super Admin, Admin, or the comment author can delete this comment." },
        { status: 403 }
      );
    }

    await executeDb(
      `INSERT INTO task_comment_history (comment_id, task_id, action_type, actor_user_id, actor_name, previous_text)
       VALUES (?, ?, 'deleted', ?, ?, ?)`,
      [commentId, Number(existing.task_id), actorUserId, deletedBy, existing.comment_text]
    );

    await executeDb(
      `UPDATE task_comments SET is_deleted = 1, deleted_by_name = ?, deleted_at = NOW() WHERE id = ?`,
      [deletedBy, commentId]
    );

    await logAudit({
      userId: actorUserId,
      userName: deletedBy,
      action: "TASK_COMMENT_DELETED",
      module: "tasks",
      recordId: existing.task_id,
      details: `Deleted comment #${commentId} on task #${existing.task_id}`,
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
