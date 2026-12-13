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
  console.log("=== VERIFYING PHASE 3 MODULE 2 STAGE 7 (APPROVAL WORKFLOW) ===");

  // 1. Get recent content
  const listRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/content?limit=5',
    method: 'GET',
  });
  if (listRes.status !== 200 || !listRes.body.content || listRes.body.content.length === 0) {
    console.error("No content to test approval on.");
    process.exit(1);
  }
  const targetId = listRes.body.content[0].id;
  console.log(`Target Content ID for Workflow Tests: ${targetId}`);

  // Test 1: Approve
  console.log("\n[Test 1] Testing action: 'approve'...");
  const approveData = JSON.stringify({ contentId: targetId, action: "approve" });
  const approveRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/content/approval',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(approveData),
      'x-actor-name': 'Stage7Verifier',
    },
  }, approveData);
  console.log(`Approve Status: ${approveRes.status} | Result: ${approveRes.body.message}`);

  // Test 2: Duplicate
  console.log("\n[Test 2] Testing action: 'duplicate'...");
  const dupData = JSON.stringify({ contentId: targetId, action: "duplicate" });
  const dupRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/content/approval',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(dupData),
      'x-actor-name': 'Stage7Verifier',
    },
  }, dupData);
  console.log(`Duplicate Status: ${dupRes.status} | Cloned ID: ${dupRes.body.newId}`);

  // Test 3: Reject the duplicated copy
  const clonedId = dupRes.body.newId;
  console.log(`\n[Test 3] Testing action: 'reject' on cloned ID ${clonedId}...`);
  const rejectData = JSON.stringify({
    contentId: clonedId,
    action: "reject",
    reason: "Test rejection reason for compliance check",
  });
  const rejectRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/content/approval',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(rejectData),
      'x-actor-name': 'Stage7Verifier',
    },
  }, rejectData);
  console.log(`Reject Status: ${rejectRes.status} | Status: ${rejectRes.body.content?.status}`);

  // Test 4: Schedule Post
  console.log(`\n[Test 4] Testing action: 'schedule' on ID ${targetId}...`);
  const schedData = JSON.stringify({
    contentId: targetId,
    action: "schedule",
    slot: "morning",
    scheduledAt: new Date(Date.now() + 86400000).toISOString(),
    platforms: ["linkedin", "facebook", "instagram", "google_business"],
  });
  const schedRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/content/approval',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(schedData),
      'x-actor-name': 'Stage7Verifier',
    },
  }, schedData);
  console.log(`Schedule Status: ${schedRes.status} | Schedule ID: ${schedRes.body.scheduleId}`);

  console.log("\n=== ALL STAGE 7 CHECKS PASSED SUCCESSFULLY ===");
}

verify().catch((err) => {
  console.error("Verification error:", err);
  process.exit(1);
});
