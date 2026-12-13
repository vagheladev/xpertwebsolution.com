import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/rate-limiter";
import { createLead, scheduleFollowUp } from "@/lib/crm-db";
import { sendLeadAcknowledgmentEmail } from "@/lib/crm-mailer";
import { recordConversionEvent } from "@/lib/seo-analytics";

const quickCaptureSchema = z.object({
  type: z.enum(["pharmacy_demo", "speed_ai_audit"]),
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(8, "Valid phone number required"),
  company: z.string().optional(),
  targetUrl: z.string().optional(),
  branchCount: z.string().optional(),
  notes: z.string().optional(),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
  landingPage: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";

    const rateCheck = checkRateLimit(ip, 6, 10 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many requests. Please wait a few moments." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const data = quickCaptureSchema.parse(body);

    const isPharma = data.type === "pharmacy_demo";

    const solutionType = isPharma
      ? "Pharmacy & Business Cloud ERP"
      : "Fullstack Architecture, Next.js Modernization & AI Readiness Audit";

    const industry = isPharma ? "Healthcare/Pharmacy" : "Software & Digital Business";

    let message = data.notes || "";
    if (isPharma && data.branchCount) {
      message = `Requested Live Demo. Retail/Wholesale Branch Count: ${data.branchCount}.\n${message}`;
    } else if (!isPharma && data.targetUrl) {
      message = `Requested Speed & AI Readiness Audit for target URL: ${data.targetUrl}.\n${message}`;
    }

    const lead = await createLead({
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company,
      industry,
      solution_type: solutionType,
      budget_range: isPharma ? "₹3,50,000 - ₹8,00,000" : "Flexible",
      estimated_cost_min: isPharma ? 350000 : 150000,
      estimated_cost_max: isPharma ? 800000 : 350000,
      timeline: "< 1 Month",
      score: "hot", // Direct demo/audit requests are high-intent
      score_points: 85,
      stage: "new",
      lead_source: isPharma ? "pharmacy_erp_demo" : "speed_ai_audit",
      utm_source: data.utmSource,
      utm_medium: data.utmMedium,
      utm_campaign: data.utmCampaign,
      landing_page: data.landingPage || (isPharma ? "/products/pharmacy-erp" : "/services/fullstack-nextjs15-modernization"),
      ip_address: ip,
      message,
    });

    // Schedule 2-hour uncontacted alert
    try {
      const twoHoursLater = new Date(Date.now() + 2 * 60 * 60 * 1000);
      await scheduleFollowUp(
        lead.id,
        twoHoursLater,
        `Priority Follow-up: Lead requested ${isPharma ? "Live Pharmacy ERP Demo" : "Speed & AI Readiness Audit"}. Confirm dispatch to Devsinh Vaghela.`,
        "uncontacted_2h"
      );
    } catch (schedErr: any) {
      console.warn("Followup schedule error:", schedErr.message);
    }

    // GA4 Conversion Event
    try {
      await recordConversionEvent({
        eventName: isPharma ? "demo_request" : "audit_request",
        pagePath: data.landingPage || "/contact",
        trafficSource: data.utmSource || "direct",
        payload: {
          leadId: lead.id,
          leadNumber: lead.lead_number,
          type: data.type,
          company: data.company,
        },
      });
    } catch (conversionErr) {
      console.warn("Non-blocking conversion logging error:", conversionErr);
    }

    // Dispatch acknowledgment email
    sendLeadAcknowledgmentEmail({ lead }).catch((err) =>
      console.warn("Email dispatch error:", err.message)
    );

    return NextResponse.json({
      success: true,
      leadId: lead.id,
      leadNumber: lead.lead_number,
      message: isPharma
        ? "Your Pharmacy ERP Demo request has been received. Our solutions team will reach out via WhatsApp/email within 2 hours to confirm your screen-share time slot."
        : "Your Speed & AI Readiness Audit request has been queued. Our technical team is running automated diagnostics and will email your full PDF audit within 24 hours.",
    });
  } catch (error: any) {
    console.error("Quick-capture API error:", error?.message || error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, errors: error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: "Submission failed. Please email us at dev@xpertwebsolution.com." },
      { status: 500 }
    );
  }
}
