import { NextResponse } from "next/server";
import { checkAndProcessRenewals } from "@/lib/revenue-reminder-engine";

export async function GET() {
  try {
    const result = await checkAndProcessRenewals();
    return NextResponse.json({
      success: true,
      message: `Processed ${result.totalSubscriptionsChecked} subscriptions. ${result.statusTransitionsCount} status transitions, ${result.remindersDispatchedCount} reminder notices dispatched.`,
      result,
    });
  } catch (error: any) {
    console.error("GET /api/revenue/reminders/check error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process renewals" },
      { status: 500 }
    );
  }
}

export async function POST() {
  return GET();
}
