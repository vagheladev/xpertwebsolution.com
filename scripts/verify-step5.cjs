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
  console.log("=== VERIFYING PHASE 3 MODULE 2 STAGE 5 (AI CONTENT GENERATOR) ===");

  // 1. Generate Multi-Platform Content
  console.log("\n[Test 1] Generating AI Copy via POST /api/marketing/content/generate...");
  const postData = JSON.stringify({
    customTopicTitle: "Autonomous Agentic AI in High-Scale Banking & Finance",
    contentType: "educational",
    targetAudience: "Chief Technology Officers & Banking Directors",
  });
  const postRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/content/generate',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
      'x-actor-name': 'Stage5Verifier',
    },
  }, postData);
  console.log(`POST Status: ${postRes.status}`);

  let generatedId = null;
  if (postRes.status === 200 && postRes.body.success) {
    generatedId = postRes.body.id;
    const c = postRes.body.content;
    console.log(`Generated Content ID: ${generatedId}`);
    console.log(`Heading: "${c.main_heading}"`);
    console.log(`LinkedIn Caption Length: ${c.caption_linkedin?.length} chars`);
    console.log(`Facebook Caption Length: ${c.caption_facebook?.length} chars`);
    console.log(`Instagram Caption Length: ${c.caption_instagram?.length} chars`);
    console.log(`Google Business Caption Length: ${c.caption_gmb?.length} chars`);
    console.log(`UTM Target URL: ${c.target_url}`);
    console.log(`Hashtags Count: ${c.hashtags?.length}`);
    console.log("Multi-Platform Copy Generation PASSED!");
  } else {
    console.error("POST generation test failed:", postRes.body);
    process.exit(1);
  }

  // 2. Fetch Content List
  console.log("\n[Test 2] Fetching Content List via GET /api/marketing/content...");
  const getRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/content',
    method: 'GET',
  });
  console.log(`GET Status: ${getRes.status}`);
  if (getRes.status === 200 && getRes.body.success) {
    console.log(`Retrieved ${getRes.body.count} content records.`);
  } else {
    console.error("GET test failed:", getRes.body);
    process.exit(1);
  }

  // 3. Update / Approve Content
  if (generatedId) {
    console.log(`\n[Test 3] Updating Content ID ${generatedId} via PATCH /api/marketing/content...`);
    const patchData = JSON.stringify({
      id: generatedId,
      status: "approved",
      approved_by: "Stage5Verifier",
      approved_at: new Date().toISOString(),
    });
    const patchRes = await request({
      hostname: '127.0.0.1',
      port: 3001,
      path: '/api/marketing/content',
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(patchData),
        'x-actor-name': 'Stage5Verifier',
      },
    }, patchData);
    console.log(`PATCH Status: ${patchRes.status}`);
    if (patchRes.status === 200 && patchRes.body.success) {
      console.log(`Content ID ${generatedId} updated to status: ${patchRes.body.content.status}`);
      console.log("PATCH update test PASSED!");
    } else {
      console.error("PATCH test failed:", patchRes.body);
      process.exit(1);
    }
  }

  console.log("\n=== ALL STAGE 5 CHECKS PASSED SUCCESSFULLY ===");
}

verify().catch((err) => {
  console.error("Verification error:", err);
  process.exit(1);
});
