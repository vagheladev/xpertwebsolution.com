import { executeDb, queryDb, logAudit } from "@/lib/db";
import { sendDailyPendingTasksEmail } from "@/lib/mailer";

let columnsEnsured = false;

export async function ensureTaskColumns() {
  if (columnsEnsured) return;
  const cols: Array<{ name: string; ddl: string }> = [
    { name: "accepted_at", ddl: "DATETIME NULL" },
    { name: "accepted_completion_date", ddl: "DATE NULL" },
    { name: "completed_at", ddl: "DATETIME NULL" },
    { name: "completion_date", ddl: "DATE NULL" },
    { name: "completion_notes", ddl: "TEXT NULL" },
    { name: "completion_zip_path", ddl: "VARCHAR(500) NULL" },
    { name: "completion_zip_name", ddl: "VARCHAR(255) NULL" },
    { name: "last_reminder_sent_at", ddl: "DATETIME NULL" },
  ];

  for (const col of cols) {
    try {
      const existing: any[] = await queryDb(
        `SHOW COLUMNS FROM tasks LIKE ?`,
        [col.name]
      );
      if (existing.length === 0) {
        await executeDb(`ALTER TABLE tasks ADD COLUMN ${col.name} ${col.ddl}`);
      }
    } catch (err) {
      // Non-fatal if column already exists or DB not ready yet
    }
  }

  try {
    await executeDb(`
      CREATE TABLE IF NOT EXISTS task_deliverables (
        id INT AUTO_INCREMENT PRIMARY KEY,
        task_id INT NOT NULL,
        project_id INT NULL,
        uploaded_by_user_id INT NULL,
        uploaded_by_name VARCHAR(150) NULL,
        upload_datetime DATETIME NOT NULL,
        description TEXT NULL,
        zip_path VARCHAR(500) NOT NULL,
        zip_name VARCHAR(255) NOT NULL,
        file_size BIGINT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_task_deliv_task (task_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await executeDb(`
      CREATE TABLE IF NOT EXISTS task_comments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        task_id INT NOT NULL,
        entity_type VARCHAR(40) NOT NULL DEFAULT 'task',
        entity_id INT NULL,
        parent_comment_id INT NULL,
        author_user_id INT NULL,
        author_name VARCHAR(150) NOT NULL,
        author_email VARCHAR(200) NULL,
        author_role VARCHAR(40) NOT NULL DEFAULT 'employee',
        author_avatar VARCHAR(500) NULL,
        comment_text TEXT NOT NULL,
        attachments JSON NULL,
        is_edited TINYINT(1) NOT NULL DEFAULT 0,
        is_deleted TINYINT(1) NOT NULL DEFAULT 0,
        deleted_by_name VARCHAR(150) NULL,
        deleted_at DATETIME NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_task_comments_task (task_id),
        INDEX idx_task_comments_parent (parent_comment_id),
        INDEX idx_task_comments_entity (entity_type, entity_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Ensure new columns exist on pre-existing task_comments tables
    const commentCols: Array<{ name: string; ddl: string }> = [
      { name: "entity_type", ddl: "VARCHAR(40) NOT NULL DEFAULT 'task'" },
      { name: "entity_id", ddl: "INT NULL" },
      { name: "parent_comment_id", ddl: "INT NULL" },
      { name: "author_avatar", ddl: "VARCHAR(500) NULL" },
      { name: "attachments", ddl: "JSON NULL" },
    ];
    for (const c of commentCols) {
      try {
        const ex: any[] = await queryDb(`SHOW COLUMNS FROM task_comments LIKE ?`, [c.name]);
        if (ex.length === 0) {
          await executeDb(`ALTER TABLE task_comments ADD COLUMN ${c.name} ${c.ddl}`);
        }
      } catch {}
    }

    await executeDb(`
      CREATE TABLE IF NOT EXISTS task_comment_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        comment_id INT NOT NULL,
        task_id INT NOT NULL,
        action_type ENUM('created', 'edited', 'deleted') NOT NULL,
        actor_user_id INT NULL,
        actor_name VARCHAR(150) NOT NULL,
        previous_text TEXT NULL,
        new_text TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_tch_comment (comment_id),
        INDEX idx_tch_task (task_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  } catch (err) {}

  columnsEnsured = true;
}

export async function runDailyPendingTasksReminder(force = false): Promise<{
  success: boolean;
  usersNotified: number;
  tasksCount: number;
  details: Array<{ email: string; name: string; count: number; sent: boolean }>;
}> {
  await ensureTaskColumns();

  const todayStr = new Date().toISOString().slice(0, 10);

  const pendingTasks: any[] = await queryDb(
    `SELECT t.*, p.title AS project_title, u.email AS user_email,
            CONCAT(COALESCE(u.first_name,''), ' ', COALESCE(u.last_name,'')) AS user_full_name
     FROM tasks t
     LEFT JOIN projects p ON t.project_id = p.id
     LEFT JOIN users u ON t.assigned_to = u.id
     WHERE LOWER(COALESCE(t.status, 'todo')) NOT IN ('done', 'completed', 'cancelled')
       AND t.assigned_to IS NOT NULL
       AND u.email IS NOT NULL AND u.email != ''
       ${force ? "" : "AND (t.last_reminder_sent_at IS NULL OR DATE(t.last_reminder_sent_at) < ?)"}
     ORDER BY t.priority DESC, t.due_date ASC`,
    force ? [] : [todayStr]
  );

  if (pendingTasks.length === 0) {
    return { success: true, usersNotified: 0, tasksCount: 0, details: [] };
  }

  const byUser = new Map<
    string,
    { email: string; name: string; taskIds: number[]; tasks: any[] }
  >();

  for (const t of pendingTasks) {
    const email = String(t.user_email).trim().toLowerCase();
    if (!email.includes("@")) continue;
    if (!byUser.has(email)) {
      byUser.set(email, {
        email,
        name: (t.user_full_name || t.assigned_name || "Team Member").trim(),
        taskIds: [],
        tasks: [],
      });
    }
    const group = byUser.get(email)!;
    group.taskIds.push(t.id);
    group.tasks.push({
      id: t.id,
      title: t.title,
      projectTitle: t.project_title || undefined,
      priority: t.priority,
      status: t.status,
      dueDate: t.due_date ? String(t.due_date).slice(0, 10) : undefined,
      acceptedCompletionDate: t.accepted_completion_date
        ? String(t.accepted_completion_date).slice(0, 10)
        : undefined,
    });
  }

  const details: Array<{ email: string; name: string; count: number; sent: boolean }> = [];
  let usersNotified = 0;

  for (const group of byUser.values()) {
    const res = await sendDailyPendingTasksEmail({
      recipientName: group.name,
      recipientEmail: group.email,
      tasks: group.tasks,
    });
    if (res.success) {
      usersNotified++;
      if (group.taskIds.length > 0) {
        const placeholders = group.taskIds.map(() => "?").join(",");
        await executeDb(
          `UPDATE tasks SET last_reminder_sent_at = NOW() WHERE id IN (${placeholders})`,
          group.taskIds
        );
      }
    }
    details.push({
      email: group.email,
      name: group.name,
      count: group.tasks.length,
      sent: res.success,
    });
  }

  await logAudit({
    action: "DAILY_TASK_REMINDER_9AM",
    module: "tasks",
    details: `Dispatched 9:00 AM pending task digest to ${usersNotified} user(s) covering ${pendingTasks.length} task(s).`,
  });

  return {
    success: true,
    usersNotified,
    tasksCount: pendingTasks.length,
    details,
  };
}
