import { NextResponse } from "next/server";
import { runDailyPendingTasksReminder } from "@/lib/tasks-db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const force = searchParams.get("force") === "1";
    const result = await runDailyPendingTasksReminder(force);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    let force = true;
    try {
      const body = await req.json();
      if (typeof body?.force === "boolean") force = body.force;
    } catch {}
    const result = await runDailyPendingTasksReminder(force);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message },
      { status: 500 }
    );
  }
}
