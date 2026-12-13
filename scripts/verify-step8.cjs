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
  console.log("=== VERIFYING PHASE 3 MODULE 2 STAGE 8 (SOCIAL ACCOUNTS INTEGRATION) ===");

  // Test 1: GET accounts
  console.log("\n[Test 1] Testing GET /api/marketing/integrations/accounts...");
  const getRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/integrations/accounts',
    method: 'GET',
  });
  console.log(`GET Status: ${getRes.status} | Total Accounts: ${getRes.body.accounts?.length ?? 0}`);
  if (getRes.status !== 200) {
    throw new Error(`Failed to GET accounts: status ${getRes.status}`);
  }

  // Test 2: POST connect account
  console.log("\n[Test 2] Testing POST /api/marketing/integrations/accounts (LinkedIn Org)...");
  const postData = JSON.stringify({
    platform: "linkedin",
    accountName: "Xpert Web Solution Official",
    accountId: "urn:li:organization:105284920",
    pageOrEntityId: "urn:li:organization:105284920",
    accessToken: "test_oauth_access_token_linkedin_secret_long_lived_12345",
    expiresAt: "2027-01-01",
    permissions: ["w_member_social", "w_organization_social", "openid", "profile"],
    validateImmediately: true,
  });

  const postRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/integrations/accounts',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
    },
  }, postData);

  console.log(`POST Status: ${postRes.status} | Inserted ID: ${postRes.body.id} | Connection Status: ${postRes.body.status}`);
  if (postRes.status !== 200 || !postRes.body.id) {
    throw new Error(`Failed to save account: ${JSON.stringify(postRes.body)}`);
  }
  const createdId = postRes.body.id;

  // Test 3: PUT test connection
  console.log(`\n[Test 3] Testing PUT /api/marketing/integrations/accounts (Test Connection for ID ${createdId})...`);
  const putData = JSON.stringify({ id: createdId });
  const putRes = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/integrations/accounts',
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(putData),
    },
  }, putData);

  console.log(`PUT Status: ${putRes.status} | Valid: ${putRes.body.valid} | Message: ${putRes.body.message}`);
  if (putRes.status !== 200 || !putRes.body.valid) {
    throw new Error(`Connection test failed: ${JSON.stringify(putRes.body)}`);
  }

  // Test 4: Masked token verification
  console.log("\n[Test 4] Verifying token masking in GET response...");
  const getRes2 = await request({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/marketing/integrations/accounts',
    method: 'GET',
  });
  const savedAcc = getRes2.body.accounts?.find(a => a.id === createdId);
  console.log(`Masked Token format: ${savedAcc?.masked_token}`);
  if (!savedAcc || !savedAcc.masked_token.includes('••••••••')) {
    throw new Error(`Token masking check failed! Masked token is: ${savedAcc?.masked_token}`);
  }

  console.log("\n=== ALL STAGE 8 CHECKS PASSED SUCCESSFULLY ===");
}

verify().catch((err) => {
  console.error("Verification error:", err);
  process.exit(1);
});
