import { NextRequest, NextResponse } from "next/server";
import { runTechnicalSeoAudit, getLatestAuditRun, getAuditHistory } from "@/lib/seo-audit";

export const dynamic = "force-dynamic";

// GET /api/seo/audit
export async function GET(req: NextRequest) {
  try {
    const { run, issues } = await getLatestAuditRun();
    const history = await getAuditHistory(5);

    return NextResponse.json({
      success: true,
      latestRun: run,
      issues,
      history,
    });
  } catch (error: any) {
    console.error("[API SEO Audit] GET Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load audit results" },
      { status: 500 }
    );
  }
}

// POST /api/seo/audit (Trigger live crawl audit)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const result = await runTechnicalSeoAudit(
      body.adminUserId ? Number(body.adminUserId) : undefined,
      body.adminUserName || "SEO Administrator"
    );

    return NextResponse.json({
      success: true,
      message: "Technical SEO audit completed successfully.",
      result,
    });
  } catch (error: any) {
    console.error("[API SEO Audit] POST Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to execute audit" },
      { status: 500 }
    );
  }
}
