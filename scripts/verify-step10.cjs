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
  console.log("=== VERIFYING PHASE 3 MODULE 2 STAGE 10 (MARKETING CALENDAR & HISTORY) ===");

  // Test 1: GET Calendar Events
  console.log("\n[Test 1] Testing GET /api/marketing/calendar?year=2026&month=11...");
  const calRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/calendar?year=2026&month=11',
    method: 'GET',
  });
  console.log(`Calendar Status: ${calRes.status} | Year: ${calRes.body.year} | Events: ${calRes.body.events?.length ?? 0}`);
  if (calRes.status !== 200 || !Array.isArray(calRes.body.events)) {
    throw new Error("Failed to get valid calendar events");
  }

  // Test 2: GET Publishing History Logs
  console.log("\n[Test 2] Testing GET /api/marketing/history...");
  const histRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/history?limit=10',
    method: 'GET',
  });
  console.log(`History Status: ${histRes.status} | Total Logs: ${histRes.body.logs?.length ?? 0}`);
  if (histRes.status !== 200 || !Array.isArray(histRes.body.logs)) {
    throw new Error("Failed to fetch publishing history logs");
  }

  if (histRes.body.logs.length > 0) {
    const latest = histRes.body.logs[0];
    console.log(`Latest Log ID: ${latest.id} | Platform: ${latest.platform} | Status: ${latest.status} | URL: ${latest.remote_post_url}`);
  }

  console.log("\n=== ALL STAGE 10 CHECKS PASSED SUCCESSFULLY ===");
}

verify().catch((err) => {
  console.error("Verification error:", err);
  process.exit(1);
});
