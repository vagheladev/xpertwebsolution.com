import { NextResponse } from "next/server";
import {
  getDateInTimeZone,
  getOccasionSettings,
  runDueScheduledCampaignsAndReminders,
  runPersonalOccasionAutomation,
} from "@/lib/occasions/engine";

export async function GET() {
  try {
    const settings = await getOccasionSettings();
    const tz = settings.timezone || "Asia/Kolkata";
    const nowInfo = getDateInTimeZone(new Date(), tz);
    const sendTime = settings.send_time || "00:00";

    let personalResult: any = { skipped: true };
    if (nowInfo.hhmm === sendTime) {
      personalResult = await runPersonalOccasionAutomation();
    }
    await runDueScheduledCampaignsAndReminders();

    return NextResponse.json({
      success: true,
      timezone: tz,
      currentTime: nowInfo.hhmm,
      configuredSendTime: sendTime,
      personalResult,
    });
  } catch (error: any) {
    console.error("GET /api/occasions/cron error:", error.message);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
