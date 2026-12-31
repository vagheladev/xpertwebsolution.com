import { NextResponse } from "next/server";
import { z } from "zod";
import { executeDb, logAudit } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limiter";
import { sendContactInquiryEmail } from "@/lib/mailer";
import { recordConversionEvent } from "@/lib/seo-analytics";

const contactSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters."),
  email: z.string().email("Please provide a valid work email address."),
  phone: z.string().min(8, "Please enter a valid contact phone number."),
  organization: z.string().optional(),
  projectType: z.string().min(1, "Please select a project category."),
  timeline: z.string().optional(),
  budget: z.string().optional(),
  message: z.string().min(10, "Please provide brief details regarding your project requirements."),
  website_url: z.string().optional(),
  consentAccepted: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";

    const rateCheck = checkRateLimit(ip, 5, 10 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, message: "Too many inquiry requests. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const validatedData = contactSchema.parse(body);

    // Honeypot bot check: silently succeed without saving/emailing
    if (validatedData.website_url && validatedData.website_url.trim().length > 0) {
      return NextResponse.json({
        success: true,
        message: "Thank you for contacting Xpert Web Solution.",
        inquiryId: "XWS-BOT",
      });
    }

    const inquiryId = "XWS-" + Math.floor(100000 + Math.random() * 900000);

    // 1. Insert into inquiries MySQL table
    try {
      await executeDb(
        `INSERT INTO inquiries (name, email, phone, subject, message, is_support, created_at)
         VALUES (?, ?, ?, ?, ?, 0, NOW())`,
        [
          validatedData.fullName,
          validatedData.email,
          validatedData.phone,
          `[${validatedData.projectType}] Inquiry from ${validatedData.fullName} (${validatedData.organization || "Direct"})`,
          `Category: ${validatedData.projectType}\nBudget: ${validatedData.budget || "N/A"}\nTimeline: ${validatedData.timeline || "N/A"}\n\nMessage:\n${validatedData.message}`,
        ]
      );
    } catch (dbErr: any) {
      console.warn("Failed to insert into inquiries table:", dbErr.message);
    }

    // 1b. Record SEO Conversion Event (Phase 3 Module 1)
    try {
      await recordConversionEvent({
        eventName: "generate_lead",
        pagePath: "/contact",
        trafficSource: "direct",
        payload: {
          inquiryId,
          projectType: validatedData.projectType,
          budget: validatedData.budget,
          timeline: validatedData.timeline,
        },
      });
    } catch (conversionErr) {
      console.warn("Non-blocking conversion logging error:", conversionErr);
    }

    // 2. Dispatch Email via SMTP to vagheladevr@gmail.com
    const emailResult = await sendContactInquiryEmail({
      ...validatedData,
      inquiryId,
    });

    // 3. Log Audit
    try {
      await logAudit({
        userName: validatedData.fullName,
        action: "SUBMIT_CONTACT_INQUIRY",
        module: "contact",
        details: `Inquiry ref ${inquiryId} received from ${validatedData.email} (${validatedData.phone}) for ${validatedData.projectType}`,
      });
    } catch (auditErr) {}

    return NextResponse.json(
      {
        success: true,
        message: "Thank you for contacting Xpert Web Solution. Your requirements have been dispatched to our engineering team at vagheladevr@gmail.com and we will respond within 24 hours.",
        inquiryId,
        sentViaSmtp: emailResult.sentViaSmtp,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Contact API error:", error?.message || error);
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
        message: "An internal error occurred while processing your request. Please email us directly at dev@xpertwebsolution.com.",
      },
      { status: 500 }
    );
  }
}
