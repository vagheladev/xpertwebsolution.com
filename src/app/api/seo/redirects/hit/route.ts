import { NextRequest, NextResponse } from "next/server";
import { incrementRedirectHit } from "@/lib/seo-db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (id && !isNaN(id)) {
      await incrementRedirectHit(id);
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const id = Number(body.id);
    if (id && !isNaN(id)) {
      await incrementRedirectHit(id);
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false });
  }
}
