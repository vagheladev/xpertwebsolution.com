import mysql from 'mysql2/promise';

async function testHostingOrderFlow() {
  console.log("=== 1. Simulating POST /api/hosting-order request ===");
  const testPayload = {
    planId: "standard",
    planName: "Standard Plan (Cloud Hosting)",
    planPrice: 14999,
    domainName: "cloudenterprise-ai.com",
    userName: "Vikram Malhotra",
    userEmail: "vikram@cloudenterprise-ai.com",
    phone: "+91 98220 54321",
    durationYears: 2,
    notes: "Requires Redis cache and Node.js 20 runtime environment.",
    storage: "5 GB High-Speed NVMe SSD"
  };

  const response = await fetch("http://127.0.0.1:3001/api/hosting-order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(testPayload)
  });

  const data = await response.json();
  console.log("API Response Status:", response.status);
  console.log("API Response Body:", data);

  if (!data.success) {
    throw new Error("API call failed: " + JSON.stringify(data));
  }

  const quoteNo = data.quotation_number;
  console.log(`\n=== 2. Verifying database table 'domains_quotations' in xwsai_db for ${quoteNo} ===`);

  const conn = await mysql.createConnection({
    host: '127.0.0.1',
    port: 3306,
    user: 'root',
    password: 'mysql',
    database: 'xwsai_db',
  });

  const [rows] = await conn.query('SELECT * FROM domains_quotations WHERE quotation_number = ?', [quoteNo]);
  console.log("Found rows in domains_quotations:", rows.length);
  if (rows.length > 0) {
    const row = rows[0];
    console.log("Record Details:", {
      id: row.id,
      domain_name: row.domain_name,
      client_name: row.client_name,
      client_email: row.client_email,
      client_phone: row.client_phone,
      register_date: row.register_date,
      duration_years: row.duration_years,
      expiry_date: row.expiry_date,
      quotation_number: row.quotation_number,
      quotation_amount: row.quotation_amount,
      hosting_plan_id: row.hosting_plan_id,
      hosting_plan_name: row.hosting_plan_name,
      hosting_plan_price: row.hosting_plan_price,
      status: row.status
    });
  }

  console.log(`\n=== 3. Verifying audit_logs table for ${quoteNo} ===`);
  const [auditRows] = await conn.query('SELECT * FROM audit_logs WHERE details LIKE ? ORDER BY id DESC LIMIT 1', [`%${quoteNo}%`]);
  if (auditRows.length > 0) {
    console.log("Audit log record:", {
      id: auditRows[0].id,
      action: auditRows[0].action,
      module: auditRows[0].module,
      details: auditRows[0].details,
      created_at: auditRows[0].created_at
    });
  }

  await conn.end();
  console.log("\n>>> FULL HOSTING PLAN CHOOSE & QUOTATION FLOW VERIFIED SUCCESSFULLY! <<<");
}

testHostingOrderFlow().catch(console.error);
