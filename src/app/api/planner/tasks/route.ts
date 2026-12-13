import { NextRequest, NextResponse } from "next/server";
import { verifyPlannerAdminRequest } from "@/lib/planner-auth";
import {
  carryForwardTaskToDate,
  clearPlannerTask,
  createPlannerTask,
  deletePlannerTask,
  getPlannerSettings,
  updateTaskFinishStrategy,
} from "@/lib/planner-db";
import {
  buildExecutionTipsForTask,
  sendTaskClearedMotivationalEmail,
} from "@/lib/planner-mailer";
import { PlannerTaskCreateSchema } from "@/types/planner";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const auth = verifyPlannerAdminRequest(req);
  if (!auth.authenticated) {
    return NextResponse.json({ success: false, error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const action = body.action || "create";

    if (action === "create") {
      const parsed = PlannerTaskCreateSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 400 });
      }
      const tips = buildExecutionTipsForTask(parsed.data);
      const task = await createPlannerTask(parsed.data);
      await updateTaskFinishStrategy({
        taskId: task.id,
        finishStrategyNote: task.finish_strategy_note || "",
        aiExecutionTips: tips,
      });
      return NextResponse.json({ success: true, task: { ...task, ai_execution_tips: tips }, message: "Task added." });
    }

    if (action === "clear") {
      const taskId = Number(body.id);
      if (!taskId || Number.isNaN(taskId)) {
        return NextResponse.json({ success: false, error: "Valid task id required." }, { status: 400 });
      }

      const { clearedTask, nextPendingTask, remainingPendingCount } = await clearPlannerTask(taskId);
      if (!clearedTask) {
        return NextResponse.json({ success: false, error: "Task not found." }, { status: 404 });
      }

      const settings = await getPlannerSettings();
      let emailStatus: { sent: boolean; provider?: string; error?: string; skipped?: boolean } = {
        sent: false,
        skipped: true,
      };

      if (settings.enable_task_clear_emails) {
        emailStatus = await sendTaskClearedMotivationalEmail({
          recipientEmail: settings.recipient_email,
          clearedTask,
          nextPendingTask,
          remainingPendingCount,
        });
      }

      return NextResponse.json({
        success: true,
        clearedTask,
        nextPendingTask,
        remainingPendingCount,
        emailStatus,
        message: emailStatus.sent
          ? `Cleared "${clearedTask.title}"! Motivational email sent to ${settings.recipient_email}.`
          : `Cleared "${clearedTask.title}"!`,
      });
    }

    if (action === "carry_forward") {
      const taskId = Number(body.id);
      if (!taskId || Number.isNaN(taskId)) {
        return NextResponse.json({ success: false, error: "Valid task id required." }, { status: 400 });
      }
      const tips = buildExecutionTipsForTask({
        title: body.title || "Pending Task",
        priority: body.priority || "High",
        description: body.finish_strategy_note,
      });

      const newTask = await carryForwardTaskToDate({
        taskId,
        targetDate: body.target_date,
        finishStrategyNote: body.finish_strategy_note || null,
        aiExecutionTips: tips,
      });
      if (!newTask) {
        return NextResponse.json({ success: false, error: "Task not found." }, { status: 404 });
      }
      return NextResponse.json({
        success: true,
        task: newTask,
        message: `Task moved to ${newTask.task_date} with fast execution steps.`,
      });
    }

    if (action === "update_strategy") {
      const taskId = Number(body.id);
      if (!taskId || Number.isNaN(taskId)) {
        return NextResponse.json({ success: false, error: "Valid task id required." }, { status: 400 });
      }
      const tips = buildExecutionTipsForTask({
        title: body.title || "Pending Task",
        priority: body.priority || "Medium",
        description: body.finish_strategy_note,
      });
      await updateTaskFinishStrategy({
        taskId,
        finishStrategyNote: body.finish_strategy_note || "",
        aiExecutionTips: tips,
      });
      return NextResponse.json({ success: true, ai_execution_tips: tips, message: "Finish plan saved." });
    }

    return NextResponse.json({ success: false, error: "Unknown task action." }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "Task action failed" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = verifyPlannerAdminRequest(req);
  if (!auth.authenticated) {
    return NextResponse.json({ success: false, error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!id || Number.isNaN(id)) {
      return NextResponse.json({ success: false, error: "Valid task id required." }, { status: 400 });
    }
    await deletePlannerTask(id);
    return NextResponse.json({ success: true, message: "Task deleted." });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "Failed to delete task" }, { status: 500 });
  }
}
