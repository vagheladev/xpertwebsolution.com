import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { executeDb, queryDb, logAudit } from "@/lib/db";
import { ensureTaskColumns } from "@/lib/tasks-db";
import { sendTaskNotificationEmail } from "@/lib/mailer";

export async function POST(req: Request) {
  try {
    await ensureTaskColumns();

    const formData = await req.formData();
    const taskId = Number(formData.get("taskId"));
    const completionDate = String(formData.get("completionDate") || "").trim();
    const completionDescription = String(formData.get("completionDescription") || "").trim();
    const userId = formData.get("userId") ? Number(formData.get("userId")) : null;
    const userName = String(formData.get("userName") || "Team Member").trim();
    const file = formData.get("zipFile") as File | null;

    if (!taskId || !completionDate || !completionDescription) {
      return NextResponse.json(
        { success: false, message: "Task ID, completion date, and completion description are required." },
        { status: 400 }
      );
    }

    if (!file || file.size === 0) {
      return NextResponse.json(
        { success: false, message: "Please upload a .zip file of your completed work." },
        { status: 400 }
      );
    }

    const originalName = file.name || "deliverable.zip";
    if (!originalName.toLowerCase().endsWith(".zip")) {
      return NextResponse.json(
        { success: false, message: "Only .zip archive files are allowed for task completion upload." },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads", "tasks");
    await fs.mkdir(uploadDir, { recursive: true });

    const safeFileName = originalName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const diskFileName = `task-${taskId}-${Date.now()}-${safeFileName}`;
    const diskFilePath = path.join(uploadDir, diskFileName);
    const publicPath = `/uploads/tasks/${diskFileName}`;

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(diskFilePath, buffer);

    await executeDb(
      `UPDATE tasks
       SET status = 'completed',
           completed_at = NOW(),
           completion_date = ?,
           completion_notes = ?,
           completion_zip_path = ?,
           completion_zip_name = ?
       WHERE id = ?`,
      [completionDate, completionDescription, publicPath, originalName, taskId]
    );

    const taskRows: any[] = await queryDb(
      `SELECT t.*, p.title AS project_title, u.email AS user_email
       FROM tasks t
       LEFT JOIN projects p ON t.project_id = p.id
       LEFT JOIN users u ON t.assigned_to = u.id
       WHERE t.id = ? LIMIT 1`,
      [taskId]
    );

    const task = taskRows[0];

    await sendTaskNotificationEmail({
      action: "completed",
      taskTitle: task?.title || `Task #${taskId}`,
      projectTitle: task?.project_title || (task?.project_id ? `Project #${task.project_id}` : undefined),
      assignedName: task?.assigned_name || userName,
      assignedEmail: task?.user_email || undefined,
      priority: task?.priority || "medium",
      status: "completed",
      dueDate: task?.due_date ? String(task.due_date).slice(0, 10) : undefined,
      acceptedCompletionDate: task?.accepted_completion_date
        ? String(task.accepted_completion_date).slice(0, 10)
        : undefined,
      completionDate,
      description: task?.description || undefined,
      completionNotes: completionDescription,
      zipFileName: originalName,
      attachments: [
        {
          filename: originalName,
          path: diskFilePath,
          contentType: "application/zip",
        },
      ],
    });

    await logAudit({
      userId,
      userName,
      action: "COMPLETE_TASK_WITH_ZIP",
      module: "tasks",
      recordId: taskId,
      details: `Completed task #${taskId} ("${task?.title || ""}") on ${completionDate} with ZIP ${originalName}`,
    });

    return NextResponse.json({
      success: true,
      message: "Task marked completed, ZIP uploaded, and confirmation email with attachment sent!",
      zipPath: publicPath,
      zipName: originalName,
    });
  } catch (err: any) {
    console.error("Task completion error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to complete task: " + err.message },
      { status: 500 }
    );
  }
}
