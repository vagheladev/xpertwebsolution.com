import { NextResponse } from "next/server";
import { getLeads, initCrmTables } from "@/lib/crm-db";
import { queryDb } from "@/lib/db";
import { LeadStage, LeadScore } from "@/types/crm";

export async function GET(request: Request) {
  try {
    await initCrmTables();

    const { searchParams } = new URL(request.url);
    const stage = searchParams.get("stage") as LeadStage | null;
    const score = searchParams.get("score") as LeadScore | null;
    const search = searchParams.get("search") || undefined;
    const limit = Number(searchParams.get("limit")) || 100;
    const offset = Number(searchParams.get("offset")) || 0;

    const { leads, total } = await getLeads({
      stage: stage || undefined,
      score: score || undefined,
      search,
      limit,
      offset,
    });

    // Compute KPI metrics for CRM Command Center
    const [counts]: any[] = await queryDb(`
      SELECT 
        COUNT(*) as totalLeads,
        SUM(CASE WHEN score = 'hot' THEN 1 ELSE 0 END) as hotCount,
        SUM(CASE WHEN score = 'warm' THEN 1 ELSE 0 END) as warmCount,
        SUM(CASE WHEN score = 'cold' THEN 1 ELSE 0 END) as coldCount,
        SUM(CASE WHEN stage = 'new' THEN 1 ELSE 0 END) as newCount,
        SUM(CASE WHEN stage = 'qualified' THEN 1 ELSE 0 END) as qualifiedCount,
        SUM(CASE WHEN stage = 'proposal_sent' THEN 1 ELSE 0 END) as proposalSentCount,
        SUM(CASE WHEN stage = 'negotiation' THEN 1 ELSE 0 END) as negotiationCount,
        SUM(CASE WHEN stage = 'converted' THEN 1 ELSE 0 END) as convertedCount,
        SUM(CASE WHEN stage = 'lost' THEN 1 ELSE 0 END) as lostCount,
        SUM(CASE WHEN is_contacted = 0 AND stage = 'new' THEN 1 ELSE 0 END) as uncontactedCount,
        COALESCE(SUM(CASE WHEN stage IN ('qualified', 'proposal_sent', 'negotiation') THEN estimated_cost_min ELSE 0 END), 0) as pipelineValueInr
      FROM leads
    `);

    const [overdueRows]: any[] = await queryDb(`
      SELECT COUNT(*) as overdueCount
      FROM follow_up_reminders
      WHERE is_completed = 0 AND due_at <= NOW()
    `);

    const metrics = {
      totalLeads: Number(counts?.totalLeads || 0),
      hotCount: Number(counts?.hotCount || 0),
      warmCount: Number(counts?.warmCount || 0),
      coldCount: Number(counts?.coldCount || 0),
      stageCounts: {
        new: Number(counts?.newCount || 0),
        qualified: Number(counts?.qualifiedCount || 0),
        proposal_sent: Number(counts?.proposalSentCount || 0),
        negotiation: Number(counts?.negotiationCount || 0),
        converted: Number(counts?.convertedCount || 0),
        lost: Number(counts?.lostCount || 0),
      },
      uncontactedCount: Number(counts?.uncontactedCount || 0),
      pipelineValueInr: Number(counts?.pipelineValueInr || 0),
      overdueCount: Number(overdueRows[0]?.overdueCount || 0),
    };

    return NextResponse.json({
      success: true,
      leads,
      total,
      metrics,
    });
  } catch (error: any) {
    console.error("GET /api/crm/leads error:", error.message);
    return NextResponse.json(
      { success: false, error: "Failed to fetch CRM leads" },
      { status: 500 }
    );
  }
}
