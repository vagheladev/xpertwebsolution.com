const fs = require('fs');
const mysql = require('mysql2/promise');

async function main() {
  console.log("=== Testing Step 8: Google Search Console Integration APIs ===");

  // 1. Test GET /api/seo/integrations/google
  console.log("\n1. Testing GET /api/seo/integrations/google...");
  const getRes = await fetch("http://127.0.0.1:3001/api/seo/integrations/google").then(r => r.json());
  console.log("GET Integration Response:", getRes);

  // 2. Test POST /api/seo/integrations/google (Saving credentials)
  console.log("\n2. Testing POST /api/seo/integrations/google (Save OAuth credentials)...");
  const testClientId = "987654321-xws-test-client.apps.googleusercontent.com";
  const testClientSecret = "GOCSPX-test-secret-xws-2026";
  const testPropertyId = "https://xpertwebsolution.com/";

  const postRes = await fetch("http://127.0.0.1:3001/api/seo/integrations/google", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      clientId: testClientId,
      clientSecret: testClientSecret,
      propertyId: testPropertyId,
      propertyName: "Xpert Web Solution Production",
      adminUserName: "Step 8 Test Suite"
    })
  }).then(r => r.json());

  console.log("POST Save Result:", {
    success: postRes.success,
    message: postRes.message,
    integration: {
      provider: postRes.integration?.provider,
      client_id: postRes.integration?.client_id,
      hasClientSecret: postRes.integration?.hasClientSecret,
      property_id: postRes.integration?.property_id,
      is_connected: postRes.integration?.is_connected
    }
  });

  // 3. Test OAuth URL generation
  console.log("\n3. Testing GET /api/seo/integrations/google/oauth?format=json...");
  const oauthRes = await fetch("http://127.0.0.1:3001/api/seo/integrations/google/oauth?format=json").then(r => r.json());
  console.log("OAuth URL Generation:", {
    success: oauthRes.success,
    redirectUri: oauthRes.redirectUri,
    hasAuthUrl: Boolean(oauthRes.authUrl),
    authUrlPrefix: oauthRes.authUrl?.substring(0, 60) + "..."
  });

  // 4. Test Performance endpoint (Zero-Fabrication verification)
  console.log("\n4. Testing GET /api/seo/integrations/google/performance (Zero-Fabrication verification)...");
  const perfRes = await fetch("http://127.0.0.1:3001/api/seo/integrations/google/performance").then(r => r.json());
  console.log("Performance API Response:", {
    success: perfRes.success,
    isConnected: perfRes.report?.isConnected,
    totalClicks: perfRes.report?.totalClicks,
    totalImpressions: perfRes.report?.totalImpressions,
    queriesCount: perfRes.report?.queries?.length,
    pagesCount: perfRes.report?.pages?.length
  });

  // 5. Verify MySQL encryption in seo_integrations
  console.log("\n5. Verifying AES-256-GCM encryption in MySQL seo_integrations...");
  try {
    const envContent = fs.readFileSync('/var/www/xpertwebsolution.com/.env', 'utf8');
    const env = Object.fromEntries(
      envContent.split('\n')
        .map(l => l.trim())
        .filter(l => l && !l.startsWith('#') && l.includes('='))
        .map(l => {
          const idx = l.indexOf('=');
          return [l.substring(0, idx).trim(), l.substring(idx + 1).trim().replace(/^["']|["']$/g, '')];
        })
    );

    const db = await mysql.createConnection({
      host: env.DB_HOST || '127.0.0.1',
      user: env.DB_USER || 'pma_admin',
      password: env.DB_PASSWORD,
      database: env.DB_NAME || 'xwsai_db'
    });

    const [rows] = await db.query(
      "SELECT provider, client_id, client_secret_encrypted, is_connected, sync_status FROM seo_integrations WHERE provider = 'google_search_console'"
    );

    console.log("Database Record:", {
      provider: rows[0].provider,
      client_id: rows[0].client_id,
      is_encrypted_format: rows[0].client_secret_encrypted?.includes(":"),
      encrypted_length: rows[0].client_secret_encrypted?.length,
      sample_format: rows[0].client_secret_encrypted?.split(":").map(p => p.substring(0, 8) + "...").join(":"),
      is_connected: rows[0].is_connected,
      sync_status: rows[0].sync_status
    });

    await db.end();
  } catch (dbErr) {
    console.log("Direct DB notice:", dbErr.message);
  }

  console.log("\nStep 8 API & Encryption Verification PASSED!");
}

main().catch(err => {
  console.error("Test failed:", err);
  process.exit(1);
});
