import { NextResponse } from "next/server";
import { runScheduled11PmAudits } from "@/lib/site-monitor-queue";

export async function GET() {
  try {
    const result = await runScheduled11PmAudits({
      defaultRecipient: "vagheladevr@gmail.com",
    });
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    let defaultRecipient = "vagheladevr@gmail.com";
    let siteId: number | undefined;
    try {
      const body = await req.json();
      if (body?.recipientEmail) defaultRecipient = body.recipientEmail;
      if (body?.siteId) siteId = Number(body.siteId);
    } catch {}
    const result = await runScheduled11PmAudits({ siteId, defaultRecipient });
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
