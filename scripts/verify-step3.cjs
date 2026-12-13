const http = require('http');

function request(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(body) });
        } catch {
          resolve({ status: res.statusCode, body });
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function verify() {
  console.log("=== VERIFYING PHASE 3 MODULE 2 STAGE 3 ON SERVER ===");

  // 1. GET Settings
  console.log("\n[Test 1] Fetching Brand Settings via GET /api/marketing/settings...");
  const getRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/settings',
    method: 'GET',
  });
  console.log(`GET Status: ${getRes.status}`);
  if (getRes.status === 200 && getRes.body.success) {
    const s = getRes.body.settings;
    console.log(`Company: ${s.company_name}`);
    console.log(`Website: ${s.website_url}`);
    console.log(`Phone: ${s.contact_phone}`);
    console.log(`Email: ${s.contact_email}`);
    console.log(`Slots: ${s.morning_slot_time} & ${s.evening_slot_time} (${s.timezone})`);
    console.log(`Watermark: ${s.watermark_enabled ? 'Enabled' : 'Disabled'} (${s.watermark_position})`);
  } else {
    console.error("GET test failed:", getRes.body);
    process.exit(1);
  }

  // 2. POST Settings Update Test
  console.log("\n[Test 2] Updating Brand Settings via POST /api/marketing/settings...");
  const postData = JSON.stringify({
    default_cta: "Get in Touch with our AI Engineering Experts",
    monthly_generation_limit: 150,
  });
  const postRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/settings',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
      'x-actor-name': 'Stage3Verification',
    },
  }, postData);
  console.log(`POST Status: ${postRes.status}`);
  if (postRes.status === 200 && postRes.body.success) {
    console.log(`Updated Monthly Limit: ${postRes.body.settings.monthly_generation_limit}`);
    console.log("POST update test PASSED!");
  } else {
    console.error("POST test failed:", postRes.body);
    process.exit(1);
  }

  console.log("\n=== ALL STAGE 3 CHECKS PASSED SUCCESSFULLY ===");
}

verify().catch((err) => {
  console.error("Verification error:", err);
  process.exit(1);
});
