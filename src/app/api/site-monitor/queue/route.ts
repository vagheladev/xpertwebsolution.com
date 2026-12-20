import { NextResponse } from "next/server";
import { processSiteMonitorEmailQueue } from "@/lib/site-monitor-queue";

export async function GET() {
  try {
    const result = await processSiteMonitorEmailQueue();
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST() {
  try {
    const result = await processSiteMonitorEmailQueue();
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
