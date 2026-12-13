import { sendMailWithFailover } from "@/lib/mailer";
import { Lead, RecommendedArchitecture, RoiProjection } from "@/types/crm";
import { COMPANY_INFO } from "@/data/company";
import { generateAdminWhatsAppLink } from "@/lib/crm-client-utils";

export { generateAdminWhatsAppLink };

export interface SendEstimatorAckParams {
  lead: Lead;
  architecture?: RecommendedArchitecture;
  roi?: RoiProjection;
}

export async function sendLeadAcknowledgmentEmail({
  lead,
  architecture,
  roi,
}: SendEstimatorAckParams) {
  const subject = `[Project Architecture & Scope] Preliminary Estimate for ${lead.company || lead.name} [Ref: ${lead.lead_number}]`;

  const formattedCost =
    lead.estimated_cost_min && lead.estimated_cost_max
      ? `₹${(lead.estimated_cost_min / 100000).toFixed(1)} Lakhs - ₹${(lead.estimated_cost_max / 100000).toFixed(1)} Lakhs`
      : lead.budget_range || "Custom Enterprise Quote";

  const adminWaLink = generateAdminWhatsAppLink(lead);

  const clientHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${subject}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0B1120; margin: 0; padding: 24px; color: #E2E8F0; }
    .container { max-width: 650px; margin: 0 auto; background: #0F172A; border-radius: 16px; overflow: hidden; border: 1px solid #1E293B; box-shadow: 0 20px 40px rgba(0,0,0,0.5); }
    .header { background: linear-gradient(135deg, #090E1A 0%, #1E3A8A 50%, #4F46E5 100%); padding: 36px 32px; color: #FFFFFF; }
    .badge { background: #2563EB; color: #FFFFFF; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; display: inline-block; }
    .title { font-size: 24px; font-weight: 800; margin: 16px 0 6px 0; color: #FFFFFF; }
    .content { padding: 32px; }
    .card { background: #1E293B; border: 1px solid #334155; border-radius: 12px; padding: 20px; margin-bottom: 24px; }
    .meta-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px dashed #334155; font-size: 13px; }
    .meta-label { color: #94A3B8; font-weight: 500; }
    .meta-val { color: #F8FAFC; font-weight: 700; }
    .highlight-box { background: linear-gradient(135deg, rgba(37,99,235,0.15) 0%, rgba(79,70,229,0.15) 100%); border: 1px solid #3B82F6; border-radius: 12px; padding: 20px; margin-bottom: 24px; text-align: center; }
    .cost-val { font-size: 26px; font-weight: 900; color: #60A5FA; margin-top: 6px; }
    .layer-box { background: #0B1120; border-left: 3px solid #3B82F6; padding: 12px 16px; margin-bottom: 10px; border-radius: 0 8px 8px 0; }
    .btn-primary { background: #2563EB; color: #FFFFFF; padding: 14px 28px; border-radius: 10px; font-weight: 700; text-decoration: none; font-size: 14px; display: inline-block; }
    .btn-wa { background: #16A34A; color: #FFFFFF; padding: 14px 28px; border-radius: 10px; font-weight: 700; text-decoration: none; font-size: 14px; display: inline-block; margin-left: 10px; }
    .footer { background: #0B1120; border-top: 1px solid #1E293B; padding: 24px 32px; font-size: 12px; color: #64748B; text-align: center; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div style="display: flex; align-items: center; justify-content: space-between;">
        <span style="font-size: 18px; font-weight: 800; letter-spacing: -0.5px; color: #FFFFFF;">XPERT WEB SOLUTION</span>
        <span class="badge">Architecture Estimate</span>
      </div>
      <div class="title">Preliminary Architecture & ROI Scope</div>
      <div style="font-size: 13px; color: #93C5FD; font-family: monospace;">Ref: ${lead.lead_number} &bull; Date: ${new Date().toLocaleDateString("en-IN", { dateStyle: "long" })}</div>
    </div>

    <div class="content">
      <p style="font-size: 15px; line-height: 1.6; color: #CBD5E1; margin-top: 0;">
        Dear <strong>${lead.name}</strong>,
      </p>
      <p style="font-size: 14px; line-height: 1.6; color: #94A3B8;">
        Thank you for configuring your project scope with our Interactive AI & Engineering Estimator. Based on your industry (<strong>${lead.industry || "Enterprise"}</strong>) and requirements, our engineering pipeline has formulated the preliminary architecture blueprint below.
      </p>

      <div class="highlight-box">
        <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #93C5FD;">Estimated Investment & Timeline Range</div>
        <div class="cost-val">${formattedCost}</div>
        <div style="font-size: 13px; color: #94A3B8; margin-top: 4px;">Target Timeline: <strong>${lead.timeline || "6 - 10 Weeks"}</strong></div>
      </div>

      <div class="card">
        <div style="font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #38BDF8; margin-bottom: 12px;">Project Configuration Details</div>
        <div class="meta-row">
          <span class="meta-label">Selected Solution:</span>
          <span class="meta-val">${lead.solution_type || "Custom Software"}</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">Target Industry:</span>
          <span class="meta-val">${lead.industry || "General Enterprise"}</span>
        </div>
        ${lead.company ? `
        <div class="meta-row">
          <span class="meta-label">Organization:</span>
          <span class="meta-val">${lead.company}</span>
        </div>` : ""}
        <div class="meta-row">
          <span class="meta-label">Primary Contact:</span>
          <span class="meta-val">${lead.email} &bull; ${lead.phone}</span>
        </div>
      </div>

      ${architecture ? `
      <div style="margin-bottom: 24px;">
        <div style="font-size: 14px; font-weight: 700; color: #FFFFFF; margin-bottom: 12px;">Recommended Architectural Layers</div>
        ${architecture.layers.map(l => `
          <div class="layer-box">
            <div style="font-weight: 700; color: #60A5FA; font-size: 13px;">${l.layer}</div>
            <div style="font-size: 12px; color: #E2E8F0; margin-top: 2px;">${l.technologies.join(" &bull; ")}</div>
            <div style="font-size: 11px; color: #94A3B8; margin-top: 4px;">${l.purpose}</div>
          </div>
        `).join("")}
      </div>` : ""}

      ${roi ? `
      <div class="card" style="background: rgba(16, 185, 129, 0.08); border-color: rgba(16, 185, 129, 0.3);">
        <div style="font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #34D399; margin-bottom: 8px;">Projected Efficiency Impact & ROI</div>
        <div style="font-size: 13px; color: #CBD5E1; line-height: 1.6;">
          &bull; Estimated Staff Hours Saved: <strong>~${roi.weeklyHoursSaved} hrs/week</strong><br>
          &bull; Projected Annual Operational Savings: <strong>${roi.estimatedAnnualSavingsInr}</strong><br>
          &bull; Estimated Payback Period: <strong>${roi.paybackPeriodMonths} Months</strong>
        </div>
      </div>` : ""}

      <div style="margin-top: 32px; text-align: center;">
        <a href="https://wa.me/918488899089?text=Hi%20Devsinh,%20I%20just%20received%20my%20architecture%20estimate%20[${lead.lead_number}].%20Let's%20discuss%20next%20steps." 
           class="btn-wa">
          Chat Directly on WhatsApp &rarr;
        </a>
      </div>
    </div>

    <div class="footer">
      <strong>XPERT WEB SOLUTION</strong> &bull; Global Offshore Software & AI Engineering<br>
      Lead Architect: <strong>Devsinh Vaghela</strong> (dev@xpertwebsolution.com &bull; +91 84888 99089)<br>
      Confidential &copy; ${new Date().getFullYear()} Xpert Web Solution. All rights reserved.
    </div>
  </div>
</body>
</html>
  `;

  // Internal Alert to admin with one-click WhatsApp action
  const adminSubject = `[Hot Inbound Lead] ${lead.name} (${lead.company || "Direct"}) - ${lead.solution_type} [Ref: ${lead.lead_number}]`;
  const adminHtml = `
<!DOCTYPE html>
<html>
<body style="font-family: sans-serif; background: #f8fafc; padding: 20px; color: #0f172a;">
  <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px;">
    <h2 style="margin-top: 0; color: #1e3a8a;">New Qualified CRM Lead Ingested</h2>
    <p><strong>Lead Ref:</strong> ${lead.lead_number}</p>
    <p><strong>Name:</strong> ${lead.name} (${lead.company || "N/A"})</p>
    <p><strong>Email:</strong> <a href="mailto:${lead.email}">${lead.email}</a></p>
    <p><strong>Phone:</strong> <a href="tel:${lead.phone}">${lead.phone}</a></p>
    <p><strong>Solution:</strong> ${lead.solution_type || "N/A"}</p>
    <p><strong>Industry:</strong> ${lead.industry || "N/A"}</p>
    <p><strong>Lead Score:</strong> <span style="font-weight: 800; color: ${lead.score === 'hot' ? '#dc2626' : '#2563eb'};">${lead.score.toUpperCase()} (${lead.score_points} pts)</span></p>
    <p><strong>Estimated Budget:</strong> ${formattedCost}</p>
    <p><strong>UTM Attribution:</strong> Source=${lead.utm_source || "direct"} | Medium=${lead.utm_medium || "none"} | Campaign=${lead.utm_campaign || "none"}</p>
    ${lead.message ? `<div style="background: #f1f5f9; padding: 12px; border-radius: 8px; margin: 16px 0;"><strong>Message:</strong><br>${lead.message}</div>` : ""}

    <div style="margin-top: 24px; text-align: center;">
      <a href="${adminWaLink}" 
         style="background: #16a34a; color: #ffffff; padding: 12px 24px; border-radius: 8px; font-weight: 700; text-decoration: none; display: inline-block;">
        WhatsApp Lead Now (One-Click) &rarr;
      </a>
      <a href="https://www.xpertwebsolution.com/admin" 
         style="background: #2563eb; color: #ffffff; padding: 12px 24px; border-radius: 8px; font-weight: 700; text-decoration: none; display: inline-block; margin-left: 8px;">
        Open CRM Pipeline &rarr;
      </a>
    </div>
  </div>
</body>
</html>
  `;

  // 1. Send client confirmation email
  try {
    await sendMailWithFailover({
      fromName: "Devsinh Vaghela | Xpert Web Solution",
      to: lead.email,
      replyTo: "dev@xpertwebsolution.com",
      subject,
      html: clientHtml,
    });
    console.log(`[CRM ACK SENT] Confirmation delivered to client ${lead.email}`);
  } catch (err: any) {
    console.warn(`[CRM ACK NOTICE] Could not deliver to ${lead.email}: ${err.message}`);
  }

  // 2. Send internal alert to admin team
  try {
    await sendMailWithFailover({
      fromName: "XWS Lead Dispatcher",
      to: "dev@xpertwebsolution.com",
      replyTo: lead.email,
      subject: adminSubject,
      html: adminHtml,
    });
    console.log(`[CRM ADMIN ALERT SENT] Dispatched to dev@xpertwebsolution.com`);
  } catch (err: any) {
    console.warn(`[CRM ADMIN ALERT NOTICE] Could not deliver internal alert: ${err.message}`);
  }
}
