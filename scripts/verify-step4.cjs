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
  console.log("=== VERIFYING PHASE 3 MODULE 2 STAGE 4 (AI TOPIC RESEARCH) ===");

  // 1. GET Topics
  console.log("\n[Test 1] Fetching Topics via GET /api/marketing/topics...");
  const getRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/topics',
    method: 'GET',
  });
  console.log(`GET Status: ${getRes.status}`);
  if (getRes.status === 200 && getRes.body.success) {
    console.log(`Loaded ${getRes.body.count} research topics.`);
    const sample = getRes.body.topics[0];
    console.log(`Sample Topic: "${sample.topic}"`);
    console.log(`Category: ${sample.category} | Intent: ${sample.search_intent} | Slot: ${sample.suggested_slot}`);
  } else {
    console.error("GET test failed:", getRes.body);
    process.exit(1);
  }

  // 2. Generate Topic Test
  console.log("\n[Test 2] Generating AI Topic via POST /api/marketing/topics (action: generate)...");
  const postData = JSON.stringify({
    action: "generate",
    category: "pharmacy_erp",
    slot: "evening",
    targetDate: new Date().toISOString().split("T")[0],
  });
  const postRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/topics',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
      'x-actor-name': 'Stage4Verifier',
    },
  }, postData);
  console.log(`POST Status: ${postRes.status}`);
  if (postRes.status === 200 && postRes.body.success) {
    console.log(`Generated Topic ID: ${postRes.body.id}`);
    console.log(`Topic: "${postRes.body.topic.topic}"`);
    console.log("Topic Generation PASSED!");

    // 3. Status Update Test
    console.log("\n[Test 3] Approving Topic via PATCH /api/marketing/topics...");
    const patchData = JSON.stringify({
      id: postRes.body.id,
      status: "approved",
    });
    const patchRes = await request({
      hostname: '127.0.0.1',
      port: 3001,
      path: '/api/marketing/topics',
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(patchData),
        'x-actor-name': 'Stage4Verifier',
      },
    }, patchData);
    console.log(`PATCH Status: ${patchRes.status}`);
    if (patchRes.status === 200 && patchRes.body.success) {
      console.log("Topic status successfully updated to 'approved'!");
    } else {
      console.error("PATCH test failed:", patchRes.body);
      process.exit(1);
    }
  } else {
    console.error("POST generate test failed:", postRes.body);
    process.exit(1);
  }

  console.log("\n=== ALL STAGE 4 CHECKS PASSED SUCCESSFULLY ===");
}

verify().catch((err) => {
  console.error("Verification error:", err);
  process.exit(1);
});
