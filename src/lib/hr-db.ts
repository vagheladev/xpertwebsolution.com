import { executeDb, queryDb } from "@/lib/db";
import { promises as fs } from "fs";
import path from "path";
export { generateAiTeamProfile } from "@/lib/team-profile";

let schemaEnsured = false;

async function ensureColumn(table: string, column: string, definition: string) {
  try {
    const cols: any[] = await queryDb(`SHOW COLUMNS FROM \`${table}\` LIKE ?`, [column]);
    if (cols.length === 0) {
      await executeDb(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
    }
  } catch (err: any) {
    console.warn(`[HR Schema] Could not ensure ${table}.${column}:`, err?.message);
  }
}

export async function ensureHrSchema() {
  if (schemaEnsured) return;
  try {
    // 1. Vacancies enhancements (category + total required person)
    await ensureColumn("vacancies", "category", "VARCHAR(120) DEFAULT 'Engineering'");
    await ensureColumn("vacancies", "required_count", "INT NOT NULL DEFAULT 1");

    // 2. Job applications stage-wise tracking & resume extraction fields
    try {
      await executeDb(
        `ALTER TABLE job_applications MODIFY COLUMN status VARCHAR(40) NOT NULL DEFAULT 'applied'`
      );
    } catch {
      // ignore if already varchar or incompatible
    }
    await ensureColumn("job_applications", "resume_original_name", "VARCHAR(255) DEFAULT NULL");
    await ensureColumn("job_applications", "resume_viewed_at", "DATETIME DEFAULT NULL");
    await ensureColumn("job_applications", "interview_date", "VARCHAR(40) DEFAULT NULL");
    await ensureColumn("job_applications", "interview_time", "VARCHAR(40) DEFAULT NULL");
    await ensureColumn("job_applications", "interview_mode", "VARCHAR(60) DEFAULT NULL");
    await ensureColumn("job_applications", "interview_link", "VARCHAR(500) DEFAULT NULL");
    await ensureColumn("job_applications", "interview_notes", "TEXT DEFAULT NULL");
    await ensureColumn("job_applications", "offered_designation", "VARCHAR(180) DEFAULT NULL");
    await ensureColumn("job_applications", "offered_salary_monthly", "DECIMAL(12,2) DEFAULT NULL");
    await ensureColumn("job_applications", "joining_date", "VARCHAR(40) DEFAULT NULL");
    await ensureColumn("job_applications", "confirmation_sent_at", "DATETIME DEFAULT NULL");
    await ensureColumn("job_applications", "parsed_skills", "TEXT DEFAULT NULL");
    await ensureColumn("job_applications", "parsed_summary", "TEXT DEFAULT NULL");

    // 3. Team members rich profile, AI keywords/content, projects, socials & ratings
    await ensureColumn("team_members", "github_url", "VARCHAR(255) DEFAULT NULL");
    await ensureColumn("team_members", "twitter_url", "VARCHAR(255) DEFAULT NULL");
    await ensureColumn("team_members", "portfolio_url", "VARCHAR(255) DEFAULT NULL");
    await ensureColumn("team_members", "ai_keywords", "TEXT DEFAULT NULL");
    await ensureColumn("team_members", "ai_content", "TEXT DEFAULT NULL");
    await ensureColumn("team_members", "rating", "DECIMAL(3,2) NOT NULL DEFAULT 4.90");
    await ensureColumn("team_members", "reviews_count", "INT NOT NULL DEFAULT 12");
    await ensureColumn("team_members", "projects_completed", "INT NOT NULL DEFAULT 8");
    await ensureColumn("team_members", "featured_projects", "LONGTEXT DEFAULT NULL");
    await ensureColumn("team_members", "top_review", "TEXT DEFAULT NULL");
    await ensureColumn("team_members", "salary_monthly", "DECIMAL(12,2) NOT NULL DEFAULT 35000.00");
    await ensureColumn("team_members", "source_applicant_id", "INT DEFAULT NULL");

    // 4. Monthly Employee Salary Slips table
    await executeDb(`
      CREATE TABLE IF NOT EXISTS employee_salary_slips (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        team_member_id INT DEFAULT NULL,
        user_id INT DEFAULT NULL,
        employee_name VARCHAR(180) NOT NULL,
        employee_email VARCHAR(255) NOT NULL,
        designation VARCHAR(180) NOT NULL,
        department VARCHAR(120) DEFAULT 'Engineering',
        salary_month VARCHAR(20) NOT NULL,
        pay_date VARCHAR(30) NOT NULL,
        basic_salary DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        hra DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        allowances DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        bonus DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        pf_deduction DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        tds_deduction DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        other_deductions DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        gross_salary DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        net_salary DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        payment_mode VARCHAR(60) DEFAULT 'Bank Transfer (NEFT/IMPS)',
        bank_account VARCHAR(120) DEFAULT NULL,
        status VARCHAR(30) NOT NULL DEFAULT 'issued',
        notes TEXT DEFAULT NULL,
        emailed_at DATETIME DEFAULT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_salary_month (salary_month),
        INDEX idx_employee_email (employee_email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // 4B. Ensure extended .doc Payslip columns
    await ensureColumn("employee_salary_slips", "employee_code", "VARCHAR(60) DEFAULT NULL");
    await ensureColumn("employee_salary_slips", "client_name", "VARCHAR(180) DEFAULT 'XPERT WEB SOLUTION'");
    await ensureColumn("employee_salary_slips", "site_name", "VARCHAR(180) DEFAULT NULL");
    await ensureColumn("employee_salary_slips", "doj", "VARCHAR(40) DEFAULT NULL");
    await ensureColumn("employee_salary_slips", "dob", "VARCHAR(40) DEFAULT NULL");
    await ensureColumn("employee_salary_slips", "month_days", "DECIMAL(6,2) NOT NULL DEFAULT 30.00");
    await ensureColumn("employee_salary_slips", "payable_days", "DECIMAL(6,2) NOT NULL DEFAULT 30.00");
    await ensureColumn("employee_salary_slips", "working_days", "DECIMAL(6,2) NOT NULL DEFAULT 24.00");
    await ensureColumn("employee_salary_slips", "paid_holidays", "DECIMAL(6,2) NOT NULL DEFAULT 0.00");
    await ensureColumn("employee_salary_slips", "weekly_offs", "DECIMAL(6,2) NOT NULL DEFAULT 4.00");
    await ensureColumn("employee_salary_slips", "paid_leave", "DECIMAL(6,2) NOT NULL DEFAULT 0.00");
    await ensureColumn("employee_salary_slips", "absent_days", "DECIMAL(6,2) NOT NULL DEFAULT 0.00");
    await ensureColumn("employee_salary_slips", "pan_no", "VARCHAR(40) DEFAULT NULL");
    await ensureColumn("employee_salary_slips", "esic_no", "VARCHAR(60) DEFAULT NULL");
    await ensureColumn("employee_salary_slips", "epf_no", "VARCHAR(60) DEFAULT NULL");
    await ensureColumn("employee_salary_slips", "uan_no", "VARCHAR(60) DEFAULT NULL");
    await ensureColumn("employee_salary_slips", "aadhar_no", "VARCHAR(40) DEFAULT NULL");
    await ensureColumn("employee_salary_slips", "conveyance", "DECIMAL(12,2) NOT NULL DEFAULT 0.00");
    await ensureColumn("employee_salary_slips", "cca", "DECIMAL(12,2) NOT NULL DEFAULT 0.00");
    await ensureColumn("employee_salary_slips", "medical_allowance", "DECIMAL(12,2) NOT NULL DEFAULT 0.00");
    await ensureColumn("employee_salary_slips", "pt_deduction", "DECIMAL(12,2) NOT NULL DEFAULT 0.00");
    await ensureColumn("employee_salary_slips", "bank_name", "VARCHAR(120) DEFAULT NULL");

    // 5. Ensure extra Hire & Project Inquiry fields on projects table
    await ensureColumn("projects", "client_company", "VARCHAR(180) DEFAULT NULL");
    await ensureColumn("projects", "client_phone", "VARCHAR(60) DEFAULT NULL");
    await ensureColumn("projects", "client_address", "TEXT DEFAULT NULL");
    await ensureColumn("projects", "project_features", "TEXT DEFAULT NULL");
    await ensureColumn("projects", "project_notes", "TEXT DEFAULT NULL");
    await ensureColumn("projects", "handling_person", "VARCHAR(180) DEFAULT NULL");
    await ensureColumn("projects", "handling_person_email", "VARCHAR(255) DEFAULT NULL");

    schemaEnsured = true;
  } catch (err: any) {
    console.warn("[HR Schema] Ensure warning:", err?.message);
  }
}

const KNOWN_TECH_KEYWORDS = [
  "Next.js",
  "React",
  "TypeScript",
  "JavaScript",
  "Node.js",
  "Python",
  "FastAPI",
  "LangGraph",
  "LangChain",
  "OpenAI",
  "Claude",
  "MySQL",
  "PostgreSQL",
  "MongoDB",
  "Redis",
  "Docker",
  "Kubernetes",
  "AWS",
  "GCP",
  "Figma",
  "Tailwind CSS",
  "PHP",
  "Laravel",
  "Flutter",
  "React Native",
  "Java",
  "Spring Boot",
  "Playwright",
  "Cypress",
  "Jest",
  "RAG",
  "Agentic AI",
  "SEO",
  "UI/UX",
];

export async function extractResumeDetails(params: {
  resumePath?: string | null;
  coverNote?: string | null;
  portfolioLink?: string | null;
  vacancyTitle?: string | null;
  experienceYears?: string | null;
}): Promise<{
  extractedSkills: string[];
  extractedSummary: string;
  githubUrl: string | null;
  linkedinUrl: string | null;
  portfolioUrl: string | null;
}> {
  let rawText = `${params.coverNote || ""} ${params.portfolioLink || ""} ${params.vacancyTitle || ""}`;

  // Try reading local uploaded resume text where applicable (.txt, .csv, .md, or plain strings inside .pdf/.docx)
  if (params.resumePath && params.resumePath.startsWith("/uploads/")) {
    try {
      const fullPath = path.join(process.cwd(), "public", params.resumePath);
      const buf = await fs.readFile(fullPath);
      const ext = path.extname(fullPath).toLowerCase();
      if ([".txt", ".csv", ".md", ".rtf"].includes(ext)) {
        rawText += " " + buf.toString("utf8");
      } else if (ext === ".pdf" || ext === ".docx" || ext === ".doc") {
        // Pull printable ASCII runs as lightweight heuristic text extraction
        const ascii = buf.toString("latin1").replace(/[^\x20-\x7E\r\n]+/g, " ");
        rawText += " " + ascii.slice(0, 25000);
      }
    } catch {
      // File may not exist in dev/fallback; continue gracefully
    }
  }

  const lower = rawText.toLowerCase();
  const matchedSkills = KNOWN_TECH_KEYWORDS.filter((kw) =>
    lower.includes(kw.toLowerCase())
  );

  // Add role-appropriate baseline skills if few detected
  const roleLower = (params.vacancyTitle || "").toLowerCase();
  if (matchedSkills.length < 3) {
    if (roleLower.includes("ai") || roleLower.includes("ml")) {
      matchedSkills.push("Python", "Agentic AI", "RAG", "OpenAI");
    } else if (roleLower.includes("design") || roleLower.includes("ui")) {
      matchedSkills.push("Figma", "UI/UX", "Tailwind CSS", "Design Systems");
    } else if (roleLower.includes("qa") || roleLower.includes("test")) {
      matchedSkills.push("Playwright", "Cypress", "Jest", "CI/CD");
    } else {
      matchedSkills.push("Next.js", "TypeScript", "Node.js", "MySQL");
    }
  }

  const uniqueSkills = Array.from(new Set(matchedSkills)).slice(0, 8);

  const githubMatch = rawText.match(/https?:\/\/(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i);
  const linkedinMatch = rawText.match(/https?:\/\/(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);

  const pLink = (params.portfolioLink || "").trim();
  const githubUrl = githubMatch
    ? githubMatch[0]
    : pLink.toLowerCase().includes("github.com")
    ? pLink
    : null;
  const linkedinUrl = linkedinMatch
    ? linkedinMatch[0]
    : pLink.toLowerCase().includes("linkedin.com")
    ? pLink
    : "https://www.linkedin.com/in/xpert-web-solution-inc-52373184/";
  const portfolioUrl =
    pLink && !pLink.toLowerCase().includes("linkedin.com") && !pLink.toLowerCase().includes("github.com")
      ? pLink
      : githubUrl || null;

  const summary = params.coverNote?.trim()
    ? params.coverNote.trim()
    : `Experienced ${params.vacancyTitle || "Software Engineer"} (${
        params.experienceYears || "Industry Proven"
      }) specializing in ${uniqueSkills.slice(0, 4).join(", ")}.`;

  return {
    extractedSkills: uniqueSkills,
    extractedSummary: summary,
    githubUrl,
    linkedinUrl,
    portfolioUrl,
  };
}
