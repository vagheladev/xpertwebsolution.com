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
  console.log("=== VERIFYING PHASE 3 MODULE 2 STAGE 6 (AI IMAGE COMPOSITOR) ===");

  // 1. Generate Branded Images (Both 1:1 and 16:9)
  console.log("\n[Test 1] Generating Branded Visuals via POST /api/marketing/images/generate...");
  const postData = JSON.stringify({
    title: "Autonomous Agentic AI in High-Scale Banking & Finance",
    category: "AGENTIC AI",
    aspectRatio: "both",
    themeStyle: "cyber_neural",
  });
  const postRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/images/generate',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
      'x-actor-name': 'Stage6Verifier',
    },
  }, postData);
  console.log(`POST Status: ${postRes.status}`);

  let imgSquareId = null;
  if (postRes.status === 200 && postRes.body.success) {
    const imgs = postRes.body.images;
    console.log(`Generated ${imgs.length} visual asset(s).`);
    imgs.forEach((img) => {
      console.log(`- Image ID ${img.id}: [${img.aspect_ratio}] ${img.width}x${img.height} | Path: ${img.file_path}`);
      if (img.aspect_ratio === "1:1") imgSquareId = img.id;
    });
    console.log("Visual Generation PASSED!");
  } else {
    console.error("POST generation test failed:", postRes.body);
    process.exit(1);
  }

  // 2. Fetch Images List
  console.log("\n[Test 2] Fetching Images List via GET /api/marketing/images...");
  const getRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/images',
    method: 'GET',
  });
  console.log(`GET Status: ${getRes.status}`);
  if (getRes.status === 200 && getRes.body.success) {
    console.log(`Retrieved ${getRes.body.count} image record(s) from media library.`);
  } else {
    console.error("GET test failed:", getRes.body);
    process.exit(1);
  }

  // 3. Approve Image
  if (imgSquareId) {
    console.log(`\n[Test 3] Approving Image ID ${imgSquareId} via PATCH /api/marketing/images...`);
    const patchData = JSON.stringify({
      id: imgSquareId,
      is_approved: true,
    });
    const patchRes = await request({
      hostname: '127.0.0.1',
      port: 3001,
      path: '/api/marketing/images',
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(patchData),
        'x-actor-name': 'Stage6Verifier',
      },
    }, patchData);
    console.log(`PATCH Status: ${patchRes.status}`);
    if (patchRes.status === 200 && patchRes.body.success) {
      console.log(`Image ID ${imgSquareId} approved successfully!`);
    } else {
      console.error("PATCH test failed:", patchRes.body);
      process.exit(1);
    }
  }

  console.log("\n=== ALL STAGE 6 CHECKS PASSED SUCCESSFULLY ===");
}

verify().catch((err) => {
  console.error("Verification error:", err);
  process.exit(1);
});
