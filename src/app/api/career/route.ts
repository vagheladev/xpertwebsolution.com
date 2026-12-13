import { NextResponse } from "next/server";
import { queryDb, executeDb, logAudit } from "@/lib/db";
import { createSystemNotification } from "@/lib/notifications";
import { ensureHrSchema, extractResumeDetails } from "@/lib/hr-db";

export async function GET() {
  try {
    await ensureHrSchema();
    const vacancies = await queryDb(
      `SELECT * FROM vacancies WHERE status = 'active' ORDER BY created_at DESC`
    );
    return NextResponse.json({ success: true, vacancies });
  } catch (err: any) {
    console.error("Failed to fetch vacancies from database:", err);
    return NextResponse.json({
      success: true,
      vacancies: [
        {
          id: 1,
          title: "Senior Full Stack Developer",
          category: "Web & Full-Stack Engineering",
          department: "Engineering",
          required_count: 3,
          location: "Remote / India",
          type: "Full-time",
          experience: "3-5 Years",
          salary_range: "₹8,00,000 - ₹14,00,000 P.A.",
          summary:
            "Build enterprise web platforms and AI-driven APIs using Next.js, Node.js, and cloud-native architecture.",
          requirements:
            "Strong proficiency in TypeScript, React, Next.js, PostgreSQL/MySQL, Docker, and REST/GraphQL APIs.",
          status: "active",
        },
        {
          id: 2,
          title: "UI/UX Product Designer",
          category: "UI/UX & Product Design",
          department: "Design",
          required_count: 2,
          location: "Remote / Global",
          type: "Full-time",
          experience: "2-4 Years",
          salary_range: "₹6,00,000 - ₹10,00,000 P.A.",
          summary:
            "Design high-conversion interfaces, SaaS design systems, and mobile interfaces.",
          requirements:
            "Portfolio in Figma, responsive prototyping, user journey mapping, design tokens.",
          status: "active",
        },
        {
          id: 3,
          title: "Quality Assurance & Automation Engineer",
          category: "QA & DevOps",
          department: "Quality Assurance",
          required_count: 2,
          location: "Hybrid / India",
          type: "Full-time",
          experience: "2-4 Years",
          salary_range: "₹5,00,000 - ₹9,00,000 P.A.",
          summary:
            "Lead test automation, API testing, performance validation and release readiness for digital products.",
          requirements:
            "Cypress, Playwright, Jest, API postman automation, CI/CD integration.",
          status: "active",
        },
        {
          id: 4,
          title: "AI & Machine Learning Engineer",
          category: "AI & Agentic Engineering",
          department: "AI Research",
          required_count: 3,
          location: "Remote / India",
          type: "Full-time",
          experience: "3+ Years",
          salary_range: "₹10,00,000 - ₹18,00,000 P.A.",
          summary:
            "Develop and fine-tune LLM pipelines, autonomous agent frameworks, and enterprise vector search.",
          requirements:
            "Python, LangChain, OpenAI / Claude APIs, Vector DBs, PyTorch/TensorFlow.",
          status: "active",
        },
      ],
    });
  }
}

export async function POST(req: Request) {
  try {
    await ensureHrSchema();
    const body = await req.json();
    const {
      vacancyId,
      vacancyTitle,
      fullName,
      email,
      phone,
      experienceYears,
      portfolioLink,
      coverNote,
      resumePath,
      resumeOriginalName,
    } = body;

    if (!fullName || !email || !phone) {
      return NextResponse.json(
        {
          success: false,
          message: "Full name, email, and phone number are required.",
        },
        { status: 400 }
      );
    }

    const parsed = await extractResumeDetails({
      resumePath,
      coverNote,
      portfolioLink,
      vacancyTitle,
      experienceYears,
    });

    const result: any = await executeDb(
      `INSERT INTO job_applications (
         vacancy_id, vacancy_title, full_name, email, phone, experience_years,
         portfolio_link, resume_path, resume_original_name, cover_note,
         parsed_skills, parsed_summary, status
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'applied')`,
      [
        vacancyId || null,
        vacancyTitle || "General Application",
        fullName,
        email,
        phone,
        experienceYears || "",
        portfolioLink || "",
        resumePath || null,
        resumeOriginalName || null,
        coverNote || "",
        JSON.stringify(parsed.extractedSkills),
        parsed.extractedSummary,
      ]
    );

    const applicationId = result.insertId;

    await logAudit({
      action: "APPLY_JOB",
      module: "career",
      recordId: applicationId,
      details: `New job application from ${fullName} (${email}) for ${
        vacancyTitle || "General Application"
      }${
        resumePath
          ? ` with resume: ${resumeOriginalName || resumePath}`
          : ""
      }`,
    });

    try {
      await createSystemNotification({
        type: "job_application",
        title: `New Job Application: ${fullName} (${
          vacancyTitle || "General Application"
        })`,
        message: `A candidate has submitted an application for ${
          vacancyTitle || "General Application"
        }.\n\nCandidate: ${fullName}\nEmail: ${email}\nPhone: ${phone}\nExperience: ${
          experienceYears || "Not specified"
        }\nSkills Detected: ${parsed.extractedSkills.join(", ")}\nPortfolio: ${
          portfolioLink || "None"
        }\nCover Note: ${coverNote || "None"}`,
        link: "/admin?tab=vacancies",
        metadata: {
          candidate_name: fullName,
          role: vacancyTitle || "General Application",
          email,
          phone,
          experience: experienceYears || "N/A",
          resume: resumeOriginalName || resumePath || "None",
          skills: parsed.extractedSkills.join(", "),
        },
      });
    } catch (notifErr) {
      console.warn(
        "Failed to dispatch job application notification email:",
        notifErr
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Your application and resume have been submitted successfully! Our HR team will review your profile and reach out shortly.",
      applicationId,
    });
  } catch (err: any) {
    console.error("Job application submission error:", err);
    return NextResponse.json(
      {
        success: false,
        message: "Server error saving application: " + err.message,
      },
      { status: 500 }
    );
  }
}
