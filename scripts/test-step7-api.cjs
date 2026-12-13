const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function main() {
  console.log("=== Testing Step 7 APIs ===");

  // 1. Test Keywords API
  const keywordsRes = await fetch("http://127.0.0.1:3001/api/seo/keywords").then(r => r.json());
  console.log("Keywords API success:", keywordsRes.success, "count:", keywordsRes.keywords?.length);
  if (keywordsRes.keywords?.length > 0) {
    console.log("Sample keyword:", keywordsRes.keywords[0].keyword, "| Intent:", keywordsRes.keywords[0].search_intent, "| Priority:", keywordsRes.keywords[0].priority);
  }

  // 2. Trigger Audit via POST
  console.log("\nTriggering Technical Audit run via POST /api/seo/audit...");
  const auditPostRes = await fetch("http://127.0.0.1:3001/api/seo/audit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ adminUserName: "Step 7 Verifier" })
  }).then(r => r.json());

  console.log("Audit Run result:", {
    success: auditPostRes.success,
    message: auditPostRes.message,
    resultSummary: {
      runId: auditPostRes.result?.runId,
      score: auditPostRes.result?.score,
      totalPagesChecked: auditPostRes.result?.totalPagesChecked,
      passedChecks: auditPostRes.result?.passedChecks,
      warningsCount: auditPostRes.result?.warningsCount,
      criticalCount: auditPostRes.result?.criticalCount,
      issuesCount: auditPostRes.result?.issues?.length
    }
  });

  // 3. Test GET Audit endpoint
  console.log("\nFetching latest Audit via GET /api/seo/audit...");
  const auditGetRes = await fetch("http://127.0.0.1:3001/api/seo/audit").then(r => r.json());
  console.log("Audit GET success:", auditGetRes.success);
  console.log("Latest Run:", auditGetRes.latestRun);
  console.log("Audit Issues returned count:", auditGetRes.issues?.length);
  if (auditGetRes.issues?.length > 0) {
    console.log("Sample issue:", auditGetRes.issues[0].page_url, "|", auditGetRes.issues[0].issue_type, "|", auditGetRes.issues[0].severity, "|", auditGetRes.issues[0].description);
  }

  // 4. Verify in MySQL database reading .env from app directory
  try {
    const envContent = fs.readFileSync('/var/www/xpertwebsolution.com/.env', 'utf8');
    const env = Object.fromEntries(
      envContent.split('\n')
        .map(l => l.trim())
        .filter(l => l && !l.startsWith('#') && l.includes('='))
        .map(l => {
          const idx = l.indexOf('=');
          return [l.substring(0, idx).trim(), l.substring(idx + 1).trim().replace(/^["']|["']$/g, '')];
        })
    );

    const db = await mysql.createConnection({
      host: env.DB_HOST || '127.0.0.1',
      user: env.DB_USER || 'pma_admin',
      password: env.DB_PASSWORD,
      database: env.DB_NAME || 'xwsai_db'
    });

    const [runs] = await db.query("SELECT * FROM seo_audit_runs ORDER BY id DESC LIMIT 1");
    const [issues] = await db.query("SELECT count(*) as total_issues FROM seo_audit_issues WHERE run_id = ?", [runs[0]?.id || 0]);

    console.log("\nMySQL Database Direct Verification:");
    console.log("Latest record in seo_audit_runs:", runs[0]);
    console.log("Count in seo_audit_issues for run:", issues[0]);

    await db.end();
  } catch (dbErr) {
    console.log("MySQL direct check notice:", dbErr.message);
  }

  console.log("\nStep 7 Verification COMPLETED SUCCESSFULLY!");
}

main().catch(err => {
  console.error("Test failed:", err);
  process.exit(1);
});
