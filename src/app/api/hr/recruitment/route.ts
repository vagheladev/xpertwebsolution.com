import { NextRequest, NextResponse } from "next/server";
import { queryDb, executeDb, logAudit } from "@/lib/db";
import { sendMailWithFailover } from "@/lib/mailer";
import {
  ensureHrSchema,
  extractResumeDetails,
  generateAiTeamProfile,
} from "@/lib/hr-db";
import { generateConfirmationLetterPdfBuffer } from "@/lib/hr-pdf";
import { COMPANY_INFO } from "@/data/company";

export const dynamic = "force-dynamic";

function wrapHrEmailHtml(params: {
  badge: string;
  heading: string;
  accentColor: string;
  bodyHtml: string;
}) {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>${params.heading}</title></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background:#f8fafc; margin:0; padding:24px; color:#1e293b;">
  <div style="max-width:640px; margin:0; background:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 8px 24px rgba(15,23,42,0.06); border:1px solid #cbd5e1;">
    <div style="background:#ffffff; border-top:4px solid #1d4ed8; border-bottom:1px solid #e2e8f0; padding:24px 32px; color:#0f172a;">
      <div style="margin-bottom:12px;">
        <img src="https://www.xpertwebsolution.com/logo.png" alt="Xpert Web Solution" style="height:30px; width:auto; display:block;" />
      </div>
      <div style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:1.2px; color:#1d4ed8;">
        ${params.badge}
      </div>
      <h2 style="font-size:21px; font-weight:800; margin:6px 0 0; color:#0f172a;">${params.heading}</h2>
    </div>
    <div style="padding:28px 32px; font-size:14px; line-height:1.65; color:#334155;">
      ${params.bodyHtml}
    </div>
    <div style="background:#f8fafc; border-top:1px solid #e2e8f0; padding:18px 32px; font-size:11px; color:#64748b; text-align:center;">
      <p style="margin:0; font-weight:700; color:#0f172a;">${COMPANY_INFO.name}</p>
      <p style="margin:3px 0 0;">505 - Valam Hub, Near Kapurai Chowkdi, NH-8, Vadodara - 390024, Gujarat, India</p>
      <p style="margin:4px 0 0;"><a href="https://www.xpertwebsolution.com" style="color:#2563eb; text-decoration:none;">www.xpertwebsolution.com</a> &bull; Phone: +91 84888 99089</p>
    </div>
  </div>
</body>
</html>`;
}

export async function GET(request: NextRequest) {
  try {
    await ensureHrSchema();
    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action");
    const applicantId = Number(searchParams.get("applicantId"));

    if (action === "confirmation_pdf" && applicantId) {
      const rows: any[] = await queryDb(
        "SELECT * FROM job_applications WHERE id = ? LIMIT 1",
        [applicantId]
      );
      if (rows.length === 0) {
        return NextResponse.json(
          { success: false, error: "Applicant not found" },
          { status: 404 }
        );
      }
      const app = rows[0];
      const pdfBuffer = generateConfirmationLetterPdfBuffer({
        referenceNo: `XWS/HR/CONF/${new Date().getFullYear()}/${String(app.id).padStart(4, "0")}`,
        issueDate: new Date().toISOString().slice(0, 10),
        candidateName: app.full_name,
        candidateEmail: app.email,
        candidatePhone: app.phone,
        designation: app.offered_designation || app.vacancy_title || "Software Engineer",
        department: "Engineering & Delivery",
        joiningDate: app.joining_date || new Date().toISOString().slice(0, 10),
        monthlySalary: Number(app.offered_salary_monthly || 35000),
        workMode: "Remote / Vadodara HQ Hybrid",
      });

      const safeName = (app.full_name || "Candidate")
        .replace(/[^a-zA-Z0-9_-]/g, "_");
      return new NextResponse(new Uint8Array(pdfBuffer), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="Confirmation-Letter-${safeName}.pdf"`,
        },
      });
    }

    if (action === "user_insights") {
      try {
        await queryDb(`SELECT is_active FROM job_applications LIMIT 1`);
      } catch {
        await executeDb(`ALTER TABLE job_applications ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1`).catch(() => {});
      }

      const [usersRows, tasksRows, eventsRows] = await Promise.all([
        queryDb(
          `SELECT id, first_name, last_name, email, mobile, role, status, birthdate, anniversary_date, created_at
           FROM users WHERE email IS NOT NULL AND email != ''`
        ).catch(() => []),
        queryDb(
          `SELECT t.id, t.title, t.priority, t.status, t.due_date, t.assigned_to, p.title AS project_title, u.email AS user_email
           FROM tasks t
           LEFT JOIN projects p ON t.project_id = p.id
           LEFT JOIN users u ON t.assigned_to = u.id
           ORDER BY t.created_at DESC`
        ).catch(() => []),
        queryDb(
          `SELECT e.id, e.event_type, e.event_name, e.event_date, e.recurrence_type, e.email_enabled, e.status, c.email AS contact_email
           FROM occasion_contact_events e
           INNER JOIN occasion_contacts c ON c.id = e.contact_id
           ORDER BY e.event_date ASC`
        ).catch(() => []),
      ]);

      const byEmail: Record<string, { user: any; tasks: any[]; events: any[] }> = {};
      const ensure = (email: string) => {
        const k = String(email || "").trim().toLowerCase();
        if (!k) return null;
        if (!byEmail[k]) byEmail[k] = { user: null, tasks: [], events: [] };
        return byEmail[k];
      };

      for (const u of usersRows as any[]) {
        const entry = ensure(u.email);
        if (entry) entry.user = u;
      }
      for (const t of tasksRows as any[]) {
        const entry = ensure(t.user_email);
        if (entry) entry.tasks.push(t);
      }
      for (const ev of eventsRows as any[]) {
        const entry = ensure(ev.contact_email);
        if (entry) entry.events.push(ev);
      }

      return NextResponse.json({ success: true, byEmail });
    }

    return NextResponse.json({ success: false, error: "Unknown GET action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureHrSchema();
    const body = await request.json();
    const { action, applicantId, actorId, actorName } = body;

    if (!applicantId) {
      return NextResponse.json(
        { success: false, error: "applicantId is required" },
        { status: 400 }
      );
    }

    const rows: any[] = await queryDb(
      "SELECT * FROM job_applications WHERE id = ? LIMIT 1",
      [Number(applicantId)]
    );
    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, error: "Applicant not found" },
        { status: 404 }
      );
    }
    const app = rows[0];

    // STAGE 1: MARK RESUME VIEWED (+ Optional stage email)
    if (action === "mark_resume_viewed") {
      const sendEmail = body.sendEmail === true;
      await executeDb(
        `UPDATE job_applications
         SET status = CASE WHEN status = 'applied' THEN 'resume_viewed' ELSE status END,
             resume_viewed_at = COALESCE(resume_viewed_at, NOW())
         WHERE id = ?`,
        [app.id]
      );

      let emailSent = false;
      if (sendEmail && app.email) {
        const html = wrapHrEmailHtml({
          badge: "Stage 1 Update • Resume Reviewed",
          heading: "Your Resume Has Been Reviewed",
          accentColor: "#93c5fd",
          bodyHtml: `
            <p>Dear <strong>${app.full_name}</strong>,</p>
            <p>Thank you for applying for the <strong>${app.vacancy_title || "Engineering"}</strong> position at <strong>XPERT WEB SOLUTION</strong>.</p>
            <p>Our recruitment & technical hiring team has opened and reviewed your resume. We will reach out shortly regarding shortlisting and interview scheduling.</p>
            <div style="margin-top:18px; padding:14px; background:#eff6ff; border:1px solid #bfdbfe; border-radius:10px; font-size:13px;">
              <strong>Application ID:</strong> #${app.id}<br/>
              <strong>Current Stage:</strong> Resume Viewed / Under Technical Screening
            </div>
          `,
        });
        const mailRes = await sendMailWithFailover({
          fromName: `${COMPANY_INFO.name} HR`,
          to: app.email,
          cc: "dev@xpertwebsolution.com",
          bcc: "hr@xpertwebsolution.com,vagheladevr@gmail.com",
          subject: `Application Update: Resume Reviewed for ${app.vacancy_title || "Open Role"} — Xpert Web Solution`,
          html,
        }).catch(() => ({ success: false }));
        emailSent = Boolean(mailRes?.success);
      }

      await logAudit({
        userId: actorId,
        userName: actorName || "Admin",
        action: "HR_RESUME_VIEWED",
        module: "recruitment",
        recordId: app.id,
        details: `Marked resume viewed for ${app.full_name}${emailSent ? " and emailed candidate" : ""}`,
      });

      return NextResponse.json({
        success: true,
        message: emailSent
          ? `Resume viewed & stage update email sent to ${app.email}!`
          : `Resume marked as Viewed for ${app.full_name}.`,
      });
    }

    // STAGE 2: SHORTLIST CANDIDATE + EMAIL
    if (action === "shortlist_candidate") {
      await executeDb(`UPDATE job_applications SET status = 'shortlisted' WHERE id = ?`, [
        app.id,
      ]);

      let emailSent = false;
      if (app.email) {
        const html = wrapHrEmailHtml({
          badge: "Stage 2 Update • Shortlisted",
          heading: "Congratulations! Your Profile is Shortlisted",
          accentColor: "#6ee7b7",
          bodyHtml: `
            <p>Dear <strong>${app.full_name}</strong>,</p>
            <p>We are happy to inform you that your application for <strong>${app.vacancy_title || "Software Engineering"}</strong> has been <strong>Shortlisted</strong> by our technical panel.</p>
            <p>Our HR Coordinator will send your interview date, time, and meeting link shortly.</p>
          `,
        });
        const mailRes = await sendMailWithFailover({
          fromName: `${COMPANY_INFO.name} HR`,
          to: app.email,
          cc: "dev@xpertwebsolution.com",
          bcc: "hr@xpertwebsolution.com,vagheladevr@gmail.com",
          subject: `Shortlisted for ${app.vacancy_title || "Role"} — Xpert Web Solution`,
          html,
        }).catch(() => ({ success: false }));
        emailSent = Boolean(mailRes?.success);
      }

      await logAudit({
        userId: actorId,
        userName: actorName || "Admin",
        action: "HR_SHORTLIST_CANDIDATE",
        module: "recruitment",
        recordId: app.id,
        details: `Shortlisted ${app.full_name} (${app.email})`,
      });

      return NextResponse.json({
        success: true,
        message: emailSent
          ? `${app.full_name} shortlisted and notified via email!`
          : `${app.full_name} marked as Shortlisted.`,
      });
    }

    // STAGE 3: SCHEDULE INTERVIEW & SEND INTERVIEW EMAIL
    if (action === "send_interview_email") {
      const {
        interviewDate,
        interviewTime,
        interviewMode,
        interviewLink,
        interviewNotes,
      } = body;

      if (!interviewDate || !interviewTime) {
        return NextResponse.json(
          { success: false, error: "Interview date and time are required." },
          { status: 400 }
        );
      }

      await executeDb(
        `UPDATE job_applications
         SET status = 'interview_scheduled',
             interview_date = ?,
             interview_time = ?,
             interview_mode = ?,
             interview_link = ?,
             interview_notes = ?
         WHERE id = ?`,
        [
          interviewDate,
          interviewTime,
          interviewMode || "Google Meet / Online Video",
          interviewLink || "",
          interviewNotes || "",
          app.id,
        ]
      );

      const html = wrapHrEmailHtml({
        badge: "Stage 3 • Official Interview Invitation",
        heading: `Interview Scheduled: ${app.vacancy_title || "Role"}`,
        accentColor: "#93c5fd",
        bodyHtml: `
          <p>Dear <strong>${app.full_name}</strong>,</p>
          <p>Following the review of your resume, we would like to invite you for an interview for the position of <strong>${app.vacancy_title || "Software Engineer"}</strong> at <strong>XPERT WEB SOLUTION</strong>.</p>
          <div style="margin:18px 0; padding:18px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:12px;">
            <div style="font-size:12px; font-weight:700; color:#1d4ed8; text-transform:uppercase; margin-bottom:10px;">Interview Schedule Details</div>
            <div><strong>Date:</strong> ${interviewDate}</div>
            <div><strong>Time:</strong> ${interviewTime}</div>
            <div><strong>Mode / Venue:</strong> ${interviewMode || "Google Meet / Online Video"}</div>
            ${
              interviewLink
                ? `<div><strong>Meeting Link / Address:</strong> <a href="${interviewLink}" style="color:#2563eb;">${interviewLink}</a></div>`
                : ""
            }
            ${
              interviewNotes
                ? `<div style="margin-top:8px;"><strong>Panel Notes / Instructions:</strong> ${interviewNotes}</div>`
                : ""
            }
          </div>
          <p>Please reply to this email to confirm your availability. We look forward to speaking with you!</p>
        `,
      });

      const mailRes = await sendMailWithFailover({
        fromName: `${COMPANY_INFO.name} HR`,
        to: app.email,
        cc: "dev@xpertwebsolution.com",
        bcc: "hr@xpertwebsolution.com,vagheladevr@gmail.com",
        subject: `Interview Invitation: ${app.vacancy_title || "Role"} on ${interviewDate} — Xpert Web Solution`,
        html,
      });

      await logAudit({
        userId: actorId,
        userName: actorName || "Admin",
        action: "HR_INTERVIEW_EMAIL",
        module: "recruitment",
        recordId: app.id,
        details: `Scheduled interview for ${app.full_name} on ${interviewDate} at ${interviewTime}`,
      });

      return NextResponse.json({
        success: true,
        message: `Interview invitation email sent to ${app.email} (${interviewDate} ${interviewTime})!`,
        provider: mailRes.provider,
      });
    }

    // STAGE 4: SEND CONFIRMATION EMAIL WITH ATTACHED BRANDED PDF LETTER + ONBOARD TO TEAM
    if (action === "send_confirmation_with_pdf") {
      const designation =
        (body.designation || app.vacancy_title || "Software Engineer").trim();
      const department = (body.department || "Engineering").trim();
      const monthlySalary = Number(body.monthlySalary) || 35000;
      const joiningDate =
        body.joiningDate || new Date().toISOString().slice(0, 10);
      const workMode = body.workMode || "Remote / Vadodara HQ Hybrid";
      const customNotes = body.notes || "";

      // 1. Update job_applications
      await executeDb(
        `UPDATE job_applications
         SET status = 'selected',
             selected_as_team_member = 1,
             offered_designation = ?,
             offered_salary_monthly = ?,
             joining_date = ?,
             confirmation_sent_at = NOW()
         WHERE id = ?`,
        [designation, monthlySalary, joiningDate, app.id]
      );

      // 2. Extract skills/socials from resume & application and generate AI Team Profile
      const parsedResume = await extractResumeDetails({
        resumePath: app.resume_path,
        coverNote: app.cover_note,
        portfolioLink: app.portfolio_link,
        vacancyTitle: designation,
        experienceYears: app.experience_years,
      });

      const aiProfile = generateAiTeamProfile({
        name: app.full_name,
        role: designation,
        skills: parsedResume.extractedSkills,
        experience: app.experience_years || "2+ Years Experience",
        bio: parsedResume.extractedSummary,
      });

      // 3. Auto-create/update Team Member with full details from resume + AI keywords/content + socials
      const nameParts = (app.full_name || "").trim().split(/\s+/);
      const fName = nameParts[0] || "Member";
      const sName = nameParts.slice(1).join(" ") || "XWS";
      const expNum = parseInt(String(app.experience_years || "2"), 10) || 2;
      const teamCategory =
        designation.toLowerCase().includes("lead") ||
        designation.toLowerCase().includes("architect")
          ? "team-leader"
          : designation.toLowerCase().includes("design")
          ? "lead-designer"
          : expNum >= 5
          ? "senior-programmer"
          : "junior-programmer";

      const existingTeam: any[] = await queryDb(
        "SELECT id FROM team_members WHERE email = ? OR source_applicant_id = ? LIMIT 1",
        [app.email, app.id]
      );

      let teamMemberId: number | null = null;
      if (existingTeam.length > 0) {
        teamMemberId = existingTeam[0].id;
        await executeDb(
          `UPDATE team_members
           SET name = ?, first_name = ?, surname = ?, role = ?, designation = ?, category = ?,
               experience = ?, experience_years = ?, phone = ?, resume_url = ?, bio = ?,
               skills = ?, linkedin_url = ?, github_url = ?, portfolio_url = ?,
               ai_keywords = ?, ai_content = ?, featured_projects = ?, top_review = ?,
               salary_monthly = ?, last_joining_date = ?, source_applicant_id = ?, is_active = 1
           WHERE id = ?`,
          [
            app.full_name,
            fName,
            sName,
            designation,
            designation,
            teamCategory,
            app.experience_years || `${expNum} Years Experience`,
            expNum,
            app.phone || "",
            app.resume_path || null,
            aiProfile.aiContent,
            JSON.stringify(parsedResume.extractedSkills),
            parsedResume.linkedinUrl,
            parsedResume.githubUrl,
            parsedResume.portfolioUrl,
            aiProfile.aiKeywords,
            aiProfile.aiContent,
            JSON.stringify(aiProfile.featuredProjects),
            aiProfile.topReview,
            monthlySalary,
            joiningDate,
            app.id,
            teamMemberId,
          ]
        );
      } else {
        const teamRes: any = await executeDb(
          `INSERT INTO team_members (
             name, first_name, surname, role, designation, category, experience, experience_years,
             email, phone, photo_url, resume_url, register_date, last_joining_date, joined_at,
             linkedin_url, github_url, portfolio_url, bio, skills, ai_keywords, ai_content,
             rating, reviews_count, projects_completed, featured_projects, top_review,
             salary_monthly, source_applicant_id, is_active
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '/img/team/prog-jr-1.jpg', ?, CURDATE(), ?, ?, ?, ?, ?, ?, ?, ?, ?, 4.95, 8, 5, ?, ?, ?, ?, 1)`,
          [
            app.full_name,
            fName,
            sName,
            designation,
            designation,
            teamCategory,
            app.experience_years || `${expNum} Years Experience`,
            expNum,
            app.email,
            app.phone || "",
            app.resume_path || null,
            joiningDate,
            joiningDate,
            parsedResume.linkedinUrl,
            parsedResume.githubUrl,
            parsedResume.portfolioUrl,
            aiProfile.aiContent,
            JSON.stringify(parsedResume.extractedSkills),
            aiProfile.aiKeywords,
            aiProfile.aiContent,
            JSON.stringify(aiProfile.featuredProjects),
            aiProfile.topReview,
            monthlySalary,
            app.id,
          ]
        );
        teamMemberId = teamRes.insertId;
      }

      // 4. Activate Employee Portal User Account
      const tempPassword =
        app.phone && app.phone.replace(/\D/g, "").length >= 6
          ? app.phone.replace(/\D/g, "").slice(-6)
          : "xws123";
      const staffPerms = JSON.stringify({
        can_view: true,
        can_create: true,
        can_update: true,
        can_delete: false,
        modules: ["projects", "tasks", "daily_updates", "wishes"],
      });

      const userByEmail: any[] = await queryDb(
        "SELECT id FROM users WHERE email = ? LIMIT 1",
        [app.email.trim().toLowerCase()]
      );
      if (userByEmail.length > 0) {
        await executeDb(
          `UPDATE users SET first_name = ?, last_name = ?, role = 'employee', status = 'active', permissions = ? WHERE id = ?`,
          [fName, sName, staffPerms, userByEmail[0].id]
        );
      } else {
        const cleanMobile = (app.phone || "").trim();
        let targetMobile = cleanMobile;
        if (cleanMobile) {
          const dupMob: any[] = await queryDb(
            "SELECT id FROM users WHERE mobile = ? LIMIT 1",
            [cleanMobile]
          );
          if (dupMob.length > 0) {
            targetMobile = `${cleanMobile}-${Math.floor(100 + Math.random() * 900)}`;
          }
        }
        await executeDb(
          `INSERT INTO users (first_name, last_name, email, mobile, password, role, is_verified, permissions, status)
           VALUES (?, ?, ?, ?, ?, 'employee', 1, ?, 'active')`,
          [
            fName,
            sName,
            app.email.trim().toLowerCase(),
            targetMobile,
            tempPassword,
            staffPerms,
          ]
        );
      }

      // 5. Generate Official Branded Confirmation Letter PDF (with Company Logo)
      const referenceNo = `XWS/HR/CONF/${new Date().getFullYear()}/${String(app.id).padStart(4, "0")}`;
      const pdfBuffer = generateConfirmationLetterPdfBuffer({
        referenceNo,
        issueDate: new Date().toISOString().slice(0, 10),
        candidateName: app.full_name,
        candidateEmail: app.email,
        candidatePhone: app.phone,
        designation,
        department,
        joiningDate,
        monthlySalary,
        workMode,
        notes: customNotes,
      });

      const safeFilename = `Confirmation-Letter-${(app.full_name || "Candidate").replace(
        /[^a-zA-Z0-9_-]/g,
        "_"
      )}.pdf`;

      const html = wrapHrEmailHtml({
        badge: "Official Appointment & Confirmation Letter Attached",
        heading: `Welcome to Xpert Web Solution, ${app.full_name}!`,
        accentColor: "#6ee7b7",
        bodyHtml: `
          <p>Dear <strong>${app.full_name}</strong>,</p>
          <p>Congratulations! Following your interview and profile review, we are thrilled to confirm your appointment as <strong>${designation}</strong> (${department}) at <strong>XPERT WEB SOLUTION</strong>.</p>
          <p>Please find your official <strong>Offer & Confirmation Letter PDF</strong> (with company letterhead and logo) attached to this email.</p>
          <div style="margin:18px 0; padding:18px; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:12px;">
            <div style="font-size:12px; font-weight:700; color:#166534; text-transform:uppercase; margin-bottom:8px;">Onboarding & Portal Details</div>
            <div><strong>Reference No:</strong> ${referenceNo}</div>
            <div><strong>Joining Date:</strong> ${joiningDate}</div>
            <div><strong>Monthly Compensation:</strong> INR ${monthlySalary.toLocaleString("en-IN")}</div>
            <div><strong>Employee Portal:</strong> <a href="https://www.xpertwebsolution.com/login" style="color:#059669;">https://www.xpertwebsolution.com/login</a></div>
            <div><strong>Login Email:</strong> ${app.email}</div>
            <div><strong>Temporary Password:</strong> <code>${tempPassword}</code></div>
          </div>
          <p>Your public engineering profile has also been created on our Team Directory with your verified skills and resume portfolio.</p>
        `,
      });

      const mailRes = await sendMailWithFailover({
        fromName: `${COMPANY_INFO.name} HR`,
        to: app.email,
        cc: "dev@xpertwebsolution.com",
        bcc: "hr@xpertwebsolution.com,vagheladevr@gmail.com",
        subject: `Official Confirmation Letter (${designation}) — Xpert Web Solution`,
        html,
        attachments: [
          {
            filename: safeFilename,
            content: pdfBuffer,
            contentType: "application/pdf",
          },
        ],
      });

      await logAudit({
        userId: actorId,
        userName: actorName || "Admin",
        action: "HR_CONFIRMATION_PDF_SENT",
        module: "recruitment",
        recordId: app.id,
        details: `Confirmed ${app.full_name} as ${designation}, added to Team (#${teamMemberId}), and sent Confirmation Letter PDF to ${app.email}`,
      });

      return NextResponse.json({
        success: true,
        teamMemberId,
        referenceNo,
        message: `Confirmation email with attached PDF letter sent to ${app.email}, and ${app.full_name} added to Our Team!`,
        provider: mailRes.provider,
      });
    }

    // STAGE 5: REJECT CANDIDATE
    if (action === "reject_candidate") {
      const sendEmail = body.sendEmail === true;
      await executeDb(`UPDATE job_applications SET status = 'rejected' WHERE id = ?`, [
        app.id,
      ]);

      if (sendEmail && app.email) {
        const html = wrapHrEmailHtml({
          badge: "Application Status Update",
          heading: "Thank You for Applying to Xpert Web Solution",
          accentColor: "#cbd5e1",
          bodyHtml: `
            <p>Dear <strong>${app.full_name}</strong>,</p>
            <p>Thank you for taking the time to apply for the <strong>${app.vacancy_title || "open"}</strong> position at XPERT WEB SOLUTION.</p>
            <p>After careful review, we will not be moving forward with your candidacy for this specific opening at this time. We have retained your profile for future roles that align closely with your experience.</p>
            <p>We wish you every success ahead.</p>
          `,
        });
        await sendMailWithFailover({
          fromName: `${COMPANY_INFO.name} HR`,
          to: app.email,
          cc: "dev@xpertwebsolution.com",
          bcc: "hr@xpertwebsolution.com,vagheladevr@gmail.com",
          subject: `Application Update — Xpert Web Solution`,
          html,
        }).catch(() => {});
      }

      await logAudit({
        userId: actorId,
        userName: actorName || "Admin",
        action: "HR_REJECT_CANDIDATE",
        module: "recruitment",
        recordId: app.id,
        details: `Marked application #${app.id} (${app.full_name}) as rejected`,
      });

      return NextResponse.json({
        success: true,
        message: `Application for ${app.full_name} marked as Rejected.`,
      });
    }

    // 7. TOGGLE APPLICANT ACTIVE / INACTIVE
    if (action === "toggle_applicant_active") {
      try {
        await queryDb(`SELECT is_active FROM job_applications LIMIT 1`);
      } catch {
        await executeDb(`ALTER TABLE job_applications ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1`).catch(() => {});
      }
      const { applicantId, isActive } = body;
      const nextVal = isActive ? 1 : 0;
      const rows: any[] = await queryDb(`SELECT * FROM job_applications WHERE id = ? LIMIT 1`, [applicantId]);
      if (rows.length === 0) return NextResponse.json({ success: false, error: "Applicant not found" }, { status: 404 });
      await executeDb(`UPDATE job_applications SET is_active = ? WHERE id = ?`, [nextVal, applicantId]);
      if (rows[0].email) {
        await executeDb(`UPDATE users SET status = ? WHERE LOWER(email) = LOWER(?)`, [
          nextVal ? "active" : "inactive",
          rows[0].email,
        ]).catch(() => {});
      }
      await logAudit({
        userId: actorId,
        userName: actorName || "Admin",
        action: "HR_TOGGLE_APPLICANT_STATUS",
        module: "recruitment",
        recordId: applicantId,
        details: `Set ${rows[0].full_name} to ${nextVal ? "active" : "inactive"}`,
      });
      return NextResponse.json({ success: true, is_active: nextVal });
    }

    // 8. EDIT APPLICANT
    if (action === "edit_applicant") {
      try {
        await queryDb(`SELECT is_active FROM job_applications LIMIT 1`);
      } catch {
        await executeDb(`ALTER TABLE job_applications ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1`).catch(() => {});
      }
      const {
        applicantId,
        full_name,
        email,
        phone,
        vacancy_title,
        experience_years,
        offered_designation,
        offered_salary_monthly,
        joining_date,
        status,
        is_active,
      } = body;
      if (!applicantId || !full_name || !email) {
        return NextResponse.json({ success: false, error: "applicantId, full_name and email are required." }, { status: 400 });
      }
      await executeDb(
        `UPDATE job_applications
         SET full_name=?, email=?, phone=?, vacancy_title=?, experience_years=?, offered_designation=?, offered_salary_monthly=?, joining_date=?, status=?, is_active=?
         WHERE id=?`,
        [
          full_name.trim(),
          email.trim().toLowerCase(),
          phone || "",
          vacancy_title || "",
          experience_years || "",
          offered_designation || null,
          offered_salary_monthly ? Number(offered_salary_monthly) : null,
          joining_date || null,
          status || "applied",
          is_active === false || is_active === 0 ? 0 : 1,
          applicantId,
        ]
      );
      await logAudit({
        userId: actorId,
        userName: actorName || "Admin",
        action: "HR_EDIT_APPLICANT",
        module: "recruitment",
        recordId: applicantId,
        details: `Updated applicant #${applicantId} (${full_name})`,
      });
      return NextResponse.json({ success: true });
    }

    // 9. DELETE APPLICANT
    if (action === "delete_applicant") {
      const { applicantId } = body;
      const rows: any[] = await queryDb(`SELECT full_name FROM job_applications WHERE id = ? LIMIT 1`, [applicantId]);
      await executeDb(`DELETE FROM job_applications WHERE id = ?`, [applicantId]);
      await logAudit({
        userId: actorId,
        userName: actorName || "Admin",
        action: "HR_DELETE_APPLICANT",
        module: "recruitment",
        recordId: applicantId,
        details: `Deleted applicant #${applicantId} (${rows[0]?.full_name || ""})`,
      });
      return NextResponse.json({ success: true });
    }

    // 10. TOGGLE VACANCY ACTIVE / INACTIVE
    if (action === "toggle_vacancy_active") {
      const { vacancyId, status } = body;
      const nextStatus = status === "inactive" ? "inactive" : "active";
      await executeDb(`UPDATE vacancies SET status = ? WHERE id = ?`, [nextStatus, vacancyId]);
      await logAudit({
        userId: actorId,
        userName: actorName || "Admin",
        action: "HR_TOGGLE_VACANCY_STATUS",
        module: "vacancies",
        recordId: vacancyId,
        details: `Set vacancy #${vacancyId} to ${nextStatus}`,
      });
      return NextResponse.json({ success: true, status: nextStatus });
    }

    return NextResponse.json(
      { success: false, error: "Invalid recruitment action" },
      { status: 400 }
    );
  } catch (err: any) {
    console.error("POST /api/hr/recruitment error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Recruitment operation failed" },
      { status: 500 }
    );
  }
}
