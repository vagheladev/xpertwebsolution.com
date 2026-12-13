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
  console.log("=== VERIFYING PHASE 3 MODULE 2 STAGE 11 (MARKETING ANALYTICS & UTM) ===");

  // Test 1: POST Sync Analytics
  console.log("\n[Test 1] Testing POST /api/marketing/analytics (Sync Telemetry)...");
  const syncRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/analytics',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  }, JSON.stringify({}));

  console.log(`Sync Status: ${syncRes.status} | Message: ${syncRes.body.message}`);
  if (syncRes.status !== 200 || !syncRes.body.success) {
    throw new Error(`Sync analytics failed: ${JSON.stringify(syncRes.body)}`);
  }

  // Test 2: GET Analytics Summary
  console.log("\n[Test 2] Testing GET /api/marketing/analytics (Summary & Attribution)...");
  const getRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/analytics',
    method: 'GET',
  });

  console.log(`GET Status: ${getRes.status}`);
  console.log(`Posts Tracked: ${getRes.body.summary?.total_posts_tracked}`);
  console.log(`Total Impressions: ${getRes.body.summary?.total_impressions}`);
  console.log(`Total Clicks: ${getRes.body.summary?.total_clicks}`);
  console.log(`Platforms Analyzed: ${getRes.body.platforms?.length}`);
  console.log(`UTM Attribution Rows: ${getRes.body.utmAttribution?.length}`);

  if (getRes.status !== 200 || !getRes.body.summary) {
    throw new Error("Failed to get marketing analytics telemetry");
  }

  console.log("\n=== ALL STAGE 11 CHECKS PASSED SUCCESSFULLY ===");
}

verify().catch((err) => {
  console.error("Verification error:", err);
  process.exit(1);
});
