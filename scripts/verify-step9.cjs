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
  console.log("=== VERIFYING PHASE 3 MODULE 2 STAGE 9 (DUAL-SLOT SCHEDULER & DISPATCHER) ===");

  // Test 1: GET IST Info
  console.log("\n[Test 1] Testing GET /api/marketing/scheduler/dispatcher (IST calculation)...");
  const istRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/scheduler/dispatcher',
    method: 'GET',
  });
  console.log(`IST Status: ${istRes.status} | Time: ${istRes.body.ist?.fullString} | Next: ${istRes.body.ist?.nextSlotTime}`);
  if (istRes.status !== 200 || !istRes.body.ist?.activeSlot) {
    throw new Error("Failed to get valid IST slot data");
  }

  // Test 2: GET scheduled posts queue
  console.log("\n[Test 2] Testing GET /api/marketing/scheduler/posts...");
  const postsRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/scheduler/posts?status=all',
    method: 'GET',
  });
  console.log(`Queue Status: ${postsRes.status} | Total Posts: ${postsRes.body.posts?.length ?? 0}`);
  if (postsRes.status !== 200) {
    throw new Error("Failed to fetch scheduled posts queue");
  }

  // If there's a scheduled post, test dispatching it
  let targetPostId = postsRes.body.posts?.[0]?.id;
  if (!targetPostId) {
    console.log("Creating a mock scheduled post for testing dispatcher...");
    const createData = JSON.stringify({
      contentId: 2,
      slot: "morning",
      scheduledAt: new Date().toISOString(),
      platforms: ["linkedin", "facebook"],
    });
    const cRes = await request({
      hostname: '127.0.0.1',
      port: 3001,
      path: '/api/marketing/scheduler/posts',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(createData),
      },
    }, createData);
    targetPostId = cRes.body.id;
  }

  // Test 3: Force Dispatch target post
  console.log(`\n[Test 3] Testing POST /api/marketing/scheduler/dispatcher (Force Post #${targetPostId})...`);
  const dispatchData = JSON.stringify({ forcePostId: targetPostId });
  const dispRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/scheduler/dispatcher',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(dispatchData),
      'x-actor-name': 'Stage9Verifier',
    },
  }, dispatchData);

  console.log(`Dispatcher Status: ${dispRes.status} | Processed: ${dispRes.body.processedCount} | Published: ${dispRes.body.publishedCount}`);
  if (dispRes.status !== 200 || !dispRes.body.success) {
    throw new Error(`Dispatcher run failed: ${JSON.stringify(dispRes.body)}`);
  }

  console.log("\n=== ALL STAGE 9 CHECKS PASSED SUCCESSFULLY ===");
}

verify().catch((err) => {
  console.error("Verification error:", err);
  process.exit(1);
});
