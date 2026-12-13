import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/rate-limiter";
import { calculateProjectEstimate } from "@/lib/estimator-engine";
import { createLead, saveEstimatorSubmission, scheduleFollowUp } from "@/lib/crm-db";
import { sendLeadAcknowledgmentEmail } from "@/lib/crm-mailer";
import { recordConversionEvent } from "@/lib/seo-analytics";

const estimatorSchema = z.object({
  industry: z.string().min(2, "Industry is required"),
  solutionType: z.string().min(2, "Solution type is required"),
  features: z.array(z.string()).default([]),
  timeline: z.string().default("1 - 3 Months"),
  name: z.string().min(2, "Please enter your full name"),
  email: z.string().email("Please provide a valid work email"),
  phone: z.string().min(8, "Please enter a valid phone number"),
  company: z.string().optional(),
  message: z.string().optional(),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
  utmTerm: z.string().optional(),
  utmContent: z.string().optional(),
  landingPage: z.string().optional(),
  referrer: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";

    // 1. IP Rate Limiting (5 requests per 10 minutes)
    const rateCheck = checkRateLimit(ip, 5, 10 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many estimate requests from your IP. Please try again in a few minutes or reach out on WhatsApp.",
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const data = estimatorSchema.parse(body);

    // 2. Compute architecture and ballpark investment range
    const estimate = calculateProjectEstimate({
      industry: data.industry,
      solutionType: data.solutionType,
      selectedFeatures: data.features,
      timelinePreference: data.timeline,
    });

    // 3. Create CRM lead
    const lead = await createLead({
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company,
      industry: data.industry,
      solution_type: data.solutionType,
      budget_range: `₹${(estimate.ballparkCostMin / 100000).toFixed(1)}L - ₹${(estimate.ballparkCostMax / 100000).toFixed(1)}L`,
      estimated_cost_min: estimate.ballparkCostMin,
      estimated_cost_max: estimate.ballparkCostMax,
      currency: "INR",
      timeline: estimate.timelineText,
      estimated_days: estimate.estimatedDays,
      lead_source: "ai_estimator",
      utm_source: data.utmSource,
      utm_medium: data.utmMedium,
      utm_campaign: data.utmCampaign,
      utm_term: data.utmTerm,
      utm_content: data.utmContent,
      landing_page: data.landingPage || "/get-a-quote",
      referrer: data.referrer,
      ip_address: ip,
      message: data.message,
    });

    // 4. Save full estimator submission details
    try {
      await saveEstimatorSubmission({
        lead_id: lead.id,
        industry: data.industry,
        solution_type: data.solutionType,
        selected_features: data.features,
        timeline_preference: data.timeline,
        recommended_architecture: estimate.architecture,
        roi_projection: estimate.roi,
        client_name: data.name,
        client_email: data.email,
        client_phone: data.phone,
        company_name: data.company,
      });
    } catch (saveErr: any) {
      console.warn("Non-blocking estimator submission error:", saveErr.message);
    }

    // 5. Schedule 2-hour uncontacted reminder
    try {
      const twoHoursLater = new Date(Date.now() + 2 * 60 * 60 * 1000);
      await scheduleFollowUp(
        lead.id,
        twoHoursLater,
        `Uncontacted Lead Alert: Verify if initial WhatsApp or phone consultation was held for ${lead.name} (${lead.company || "Direct"}).`,
        "uncontacted_2h"
      );
    } catch (schedErr: any) {
      console.warn("Reminder schedule notice:", schedErr.message);
    }

    // 6. Record GA4 Conversion Event (Phase 3 Module 1)
    try {
      await recordConversionEvent({
        eventName: "estimator_submission",
        pagePath: data.landingPage || "/get-a-quote",
        trafficSource: data.utmSource || "direct",
        payload: {
          leadId: lead.id,
          leadNumber: lead.lead_number,
          industry: data.industry,
          solutionType: data.solutionType,
          score: lead.score,
          ballparkMin: estimate.ballparkCostMin,
          ballparkMax: estimate.ballparkCostMax,
        },
      });
    } catch (conversionErr) {
      console.warn("Non-blocking conversion logging error:", conversionErr);
    }

    // 7. Dispatch instant branded confirmation email (non-blocking)
    sendLeadAcknowledgmentEmail({
      lead,
      architecture: estimate.architecture,
      roi: estimate.roi,
    }).catch((err) => console.warn("Email dispatch error:", err.message));

    return NextResponse.json({
      success: true,
      leadId: lead.id,
      leadNumber: lead.lead_number,
      architecture: estimate.architecture,
      roi: estimate.roi,
      ballparkCostMin: estimate.ballparkCostMin,
      ballparkCostMax: estimate.ballparkCostMax,
      currency: estimate.currency,
      timelineText: estimate.timelineText,
      message: "Architecture blueprint and ballpark estimate generated successfully.",
    });
  } catch (error: any) {
    console.error("Estimator API error:", error?.message || error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          errors: error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: "Failed to generate estimate. Please contact us directly at dev@xpertwebsolution.com.",
      },
      { status: 500 }
    );
  }
}
