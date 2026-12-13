import { NextResponse } from "next/server";
import { runScheduledKeywordMarketReports } from "@/lib/keyword-market-engine";

export async function GET() {
  try {
    const res = await runScheduledKeywordMarketReports();
    return NextResponse.json(res);
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST() {
  try {
    const res = await runScheduledKeywordMarketReports();
    return NextResponse.json(res);
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
