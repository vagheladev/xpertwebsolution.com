import { NextRequest, NextResponse } from "next/server";
import { runMarketingDispatcher, getISTTimeInfo } from "@/lib/marketing-dispatcher";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const istInfo = getISTTimeInfo();
    return NextResponse.json({
      success: true,
      ist: istInfo,
    });
  } catch (err: any) {
    console.error("GET /api/marketing/scheduler/dispatcher error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    let body: any = {};
    try {
      body = await req.json();
    } catch {
      // no body
    }

    const actor = req.headers.get("x-actor-name") || body.actorName || "AdminDispatcher";
    const result = await runMarketingDispatcher({
      forcePostId: body.forcePostId,
      actorName: actor,
    });

    return NextResponse.json(result);
  } catch (err: any) {
    console.error("POST /api/marketing/scheduler/dispatcher error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
