import { NextRequest, NextResponse } from "next/server";
import { executeDb, queryDb, logAudit } from "@/lib/db";
import {
  getActualWebsiteLeadAnalytics,
  getCompetitors,
  getExperiments,
  getIntelKeywords,
  getMonitoredWebsites,
} from "@/lib/seo-intel/db";
import {
  createContentBrief,
  generateStrategicIntelligenceAnalysis,
} from "@/lib/seo-intel/ai-engine";
import { ExperimentCreateSchema, RecommendationStatusSchema } from "@/types/seo-intel";

export const dynamic = "force-dynamic";

function parseJsonSafe<T>(v: any, fallback: T): T {
  if (v === null || v === undefined) return fallback;
  if (typeof v === "object") return v as T;
  try {
    return JSON.parse(String(v)) as T;
  } catch {
    return fallback;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;

    // 1. Run AI Competitor Intelligence & Strategic Comparison (10 + 12 Questions)
    if (action === "run_analysis") {
      const targetCountry = (body.target_country || "GLOBAL").toUpperCase();
      const websites = await getMonitoredWebsites();
      const primary = websites.find((w) => w.is_primary) || websites[0];
      const domain = primary?.domain || "xpertwebsolution.com";

      const [competitors, keywords, actualLeads, audits, changes, smo, experiments] = await Promise.all([
        getCompetitors(),
        getIntelKeywords(),
        getActualWebsiteLeadAnalytics().catch(() => ({
          total_leads: 0,
          organic_leads: 0,
          by_landing_page: [],
        })),
        queryDb<any>(`SELECT * FROM seo_intel_page_audits WHERE is_demo = 0 ORDER BY collected_at DESC LIMIT 30`),
        queryDb<any>(`SELECT * FROM seo_intel_competitor_changes WHERE is_demo = 0 ORDER BY detected_at DESC LIMIT 30`),
        queryDb<any>(`SELECT * FROM seo_intel_smo_snapshots WHERE is_demo = 0 ORDER BY collected_at DESC LIMIT 30`),
        getExperiments(),
      ]);

      const parsedAudits = audits.map((a) => ({
        ...a,
        missing_elements: parseJsonSafe(a.missing_elements, []),
        lead_gen_signals: parseJsonSafe(a.lead_gen_signals, {}),
      }));

      const ownAudit = parsedAudits.find((a) => !a.is_competitor && a.target_website === domain) || null;
      const compAudits = parsedAudits.filter((a) => Boolean(a.is_competitor));

      const analysis = await generateStrategicIntelligenceAnalysis({
        target_website: domain,
        target_country: targetCountry,
        own_latest_audit: ownAudit,
        competitor_audits: compAudits,
        competitors,
        keywords,
        actual_leads: actualLeads,
        smo_snapshots: smo,
        experiments,
        competitor_changes: changes,
      });

      const res: any = await executeDb(
        `INSERT INTO seo_intel_ai_analyses (
          target_website, target_country, analysis_type, answers_json, evidence_refs, provider_used, confidence_level, is_demo
        ) VALUES (?, ?, 'strategic_comparison', ?, ?, ?, ?, 0)`,
        [
          domain,
          targetCountry,
          JSON.stringify(analysis),
          JSON.stringify(analysis.evidence_refs),
          analysis.provider_used,
          analysis.confidence_level,
        ]
      );

      return NextResponse.json({ success: true, id: res?.insertId, analysis });
    }

    // 2. Recommendation Status & Approval Management (with Backup before Approved execution)
    if (action === "update_recommendation") {
      const parsed = RecommendationStatusSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 400 });
      }

      const { id, status, assigned_person } = parsed.data;
      const rows = await queryDb<any>(`SELECT * FROM seo_intel_recommendations WHERE id = ? LIMIT 1`, [id]);
      if (!rows.length) {
        return NextResponse.json({ success: false, error: "Recommendation not found" }, { status: 404 });
      }
      const rec = rows[0];

      let backupId = rec.backup_id;
      if (status === "Approved" && !backupId) {
        const bRes: any = await executeDb(
          `INSERT INTO seo_intel_change_backups (
            recommendation_id, target_table, target_record_key, previous_state, applied_state, applied_by
          ) VALUES (?, 'seo_intel_recommendations', ?, ?, ?, ?)`,
          [
            id,
            rec.affected_url,
            JSON.stringify({ status: rec.status, current_issue: rec.current_issue }),
            JSON.stringify({ status: "Approved", suggested_solution: rec.suggested_solution }),
            body.actorName || "Admin",
          ]
        );
        backupId = bRes?.insertId || null;
      }

      const verifiedAt = status === "Verified" ? new Date().toISOString().slice(0, 19).replace("T", " ") : rec.verified_at;
      await executeDb(
        `UPDATE seo_intel_recommendations
         SET status = ?, assigned_person = COALESCE(?, assigned_person), backup_id = ?, verified_at = ?
         WHERE id = ?`,
        [status, assigned_person || null, backupId, verifiedAt, id]
      );

      await logAudit({
        userName: body.actorName || "Admin",
        action: "RECOMMENDATION_STATUS",
        module: "SEO_INTEL",
        recordId: String(id),
        details: `Recommendation #${id} transitioned to ${status}`,
      });

      return NextResponse.json({ success: true, backup_id: backupId });
    }

    // 3. Rollback an approved/applied change using stored backup
    if (action === "rollback_recommendation") {
      const id = Number(body.id);
      const backups = await queryDb<any>(
        `SELECT * FROM seo_intel_change_backups WHERE recommendation_id = ? AND is_rolled_back = 0 ORDER BY id DESC LIMIT 1`,
        [id]
      );
      if (!backups.length) {
        return NextResponse.json({ success: false, error: "No active backup found for rollback." }, { status: 404 });
      }
      const b = backups[0];
      const prev = parseJsonSafe(b.previous_state, { status: "Pending Approval" });

      await executeDb(`UPDATE seo_intel_change_backups SET is_rolled_back = 1, rolled_back_at = NOW() WHERE id = ?`, [b.id]);
      await executeDb(`UPDATE seo_intel_recommendations SET status = ? WHERE id = ?`, [prev.status || "Pending Approval", id]);

      return NextResponse.json({ success: true, message: `Rolled back recommendation #${id} to ${prev.status || "Pending Approval"}.` });
    }

    // 4. Create SEO Experiment (15/30/60/90d tracking)
    if (action === "create_experiment") {
      const parsed = ExperimentCreateSchema.safeParse(body.data);
      if (!parsed.success) {
        return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 400 });
      }
      const d = parsed.data;
      const actualLeads = await getActualWebsiteLeadAnalytics().catch(() => ({ total_leads: 0, organic_leads: 0 }));
      const baseline = {
        captured_at: new Date().toISOString(),
        actual_total_leads: actualLeads.total_leads,
        actual_organic_leads: actualLeads.organic_leads,
      };

      const res: any = await executeDb(
        `INSERT INTO seo_intel_experiments (
          recommendation_id, title, what_changed, why_changed, previous_condition, new_condition,
          implemented_at, affected_url, target_keywords, target_country, baseline_metrics, confounding_factors_note
        ) VALUES (?, ?, ?, ?, ?, ?, NOW(), ?, ?, ?, ?, ?)`,
        [
          d.recommendation_id || null,
          d.title,
          d.what_changed,
          d.why_changed,
          d.previous_condition,
          d.new_condition,
          d.affected_url,
          JSON.stringify(d.target_keywords),
          d.target_country.toUpperCase(),
          JSON.stringify(baseline),
          d.confounding_factors_note,
        ]
      );
      return NextResponse.json({ success: true, id: res?.insertId, message: "SEO Experiment logged with baseline snapshot." });
    }

    // 5. Evaluate 15/30/60/90-day Experiment Milestones (Section 19E)
    if (action === "evaluate_experiment") {
      const id = Number(body.id);
      const exps = await queryDb<any>(`SELECT * FROM seo_intel_experiments WHERE id = ? LIMIT 1`, [id]);
      if (!exps.length) {
        return NextResponse.json({ success: false, error: "Experiment not found" }, { status: 404 });
      }
      const exp = exps[0];
      const ageDays = Math.floor((Date.now() - new Date(exp.implemented_at).getTime()) / 86400000);
      const actualLeads = await getActualWebsiteLeadAnalytics().catch(() => ({
        total_leads: 0,
        organic_leads: 0,
        inquiry_conversion_rate: null,
      }));
      const snapshot = {
        captured_at: new Date().toISOString(),
        age_days: ageDays,
        actual_total_leads: actualLeads.total_leads,
        actual_organic_leads: actualLeads.organic_leads,
        conversion_rate: actualLeads.inquiry_conversion_rate,
      };

      const col =
        ageDays >= 90
          ? "day_90_metrics"
          : ageDays >= 60
          ? "day_60_metrics"
          : ageDays >= 30
          ? "day_30_metrics"
          : "day_15_metrics";

      await executeDb(
        `UPDATE seo_intel_experiments SET ${col} = ?, status = ? WHERE id = ?`,
        [JSON.stringify(snapshot), ageDays >= 90 ? "completed" : "active", id]
      );
      return NextResponse.json({ success: true, milestone: col, snapshot, message: `Recorded ${col} evaluation.` });
    }

    // 6. Generate Content Brief
    if (action === "create_content_brief") {
      const id = await createContentBrief({
        opportunity_type: body.opportunity_type || "missing_country_page",
        target_keyword: body.target_keyword || "Custom Software Development",
        target_country: body.target_country || "US",
        service_name: body.service_name || "Custom Software Development",
        evidence_source: body.evidence_source || "seo_intel_countries",
      });
      return NextResponse.json({ success: true, id, message: "Original content brief generated." });
    }

    return NextResponse.json({ success: false, error: "Unknown AI action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "AI engine error" }, { status: 500 });
  }
}
