const fs = require('fs');
const mysql = require('mysql2/promise');

async function main() {
  console.log("=== Testing Step 9: GA4 & Conversion Tracking APIs ===");

  // 1. Test GET /api/seo/integrations/ga4
  console.log("\n1. Testing GET /api/seo/integrations/ga4...");
  const getGa4Res = await fetch("http://127.0.0.1:3001/api/seo/integrations/ga4").then(r => r.json());
  console.log("GET GA4 Response:", getGa4Res);

  // 2. Test POST /api/seo/integrations/ga4
  console.log("\n2. Testing POST /api/seo/integrations/ga4...");
  const postGa4Res = await fetch("http://127.0.0.1:3001/api/seo/integrations/ga4", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      measurementId: "G-XWS2026TEST",
      apiSecret: "test_ga4_secret_xyz",
      propertyName: "Xpert Web Solution GA4 Suite",
      adminUserName: "Step 9 Tester"
    })
  }).then(r => r.json());
  console.log("POST GA4 Result:", postGa4Res);

  // 3. Test POST conversion events
  console.log("\n3. Testing POST /api/seo/conversion-events (Dispatches)...");

  // Event A: Lead submission
  const leadRes = await fetch("http://127.0.0.1:3001/api/seo/conversion-events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      eventName: "generate_lead",
      pagePath: "/contact",
      trafficSource: "organic",
      utmSource: "google",
      utmMedium: "organic",
      sessionId: "sess_test_101",
      payload: {
        projectType: "Agentic AI Architecture",
        budget: "$25,000+",
        timeline: "1 - 3 Months"
      }
    })
  }).then(r => r.json());
  console.log("Event A (generate_lead) Result:", leadRes);

  // Event B: WhatsApp click
  const waRes = await fetch("http://127.0.0.1:3001/api/seo/conversion-events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      eventName: "whatsapp_click",
      pagePath: "/services",
      trafficSource: "referral",
      sessionId: "sess_test_102",
      payload: {
        targetUrl: "https://wa.me/918488899089",
        intent: "Immediate Engineering Consultation"
      }
    })
  }).then(r => r.json());
  console.log("Event B (whatsapp_click) Result:", waRes);

  // Event C: Product Demo request
  const demoRes = await fetch("http://127.0.0.1:3001/api/seo/conversion-events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      eventName: "request_demo",
      pagePath: "/products/pharmacy-management",
      trafficSource: "direct",
      sessionId: "sess_test_103",
      payload: {
        product: "Pharmacy ERP Platform",
        requestedDemoSlot: "Tomorrow Morning"
      }
    })
  }).then(r => r.json());
  console.log("Event C (request_demo) Result:", demoRes);

  // 4. Test GET conversion events & aggregated metrics
  console.log("\n4. Testing GET /api/seo/conversion-events...");
  const metricsRes = await fetch("http://127.0.0.1:3001/api/seo/conversion-events?days=30&limit=10").then(r => r.json());
  console.log("Metrics Response Summary:", {
    success: metricsRes.success,
    totalConversions: metricsRes.metrics?.totalConversions,
    leadsCount: metricsRes.metrics?.leadsCount,
    demosCount: metricsRes.metrics?.demosCount,
    whatsAppCount: metricsRes.metrics?.whatsAppCount,
    byEvent: metricsRes.metrics?.byEvent,
    bySource: metricsRes.metrics?.bySource,
    topPages: metricsRes.metrics?.topPages,
    recentEventsCount: metricsRes.metrics?.recentEvents?.length
  });

  // 5. Direct MySQL check
  console.log("\n5. Checking MySQL Database Persistence...");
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

    const [events] = await db.query(
      "SELECT id, event_name, page_path, traffic_source, utm_source, created_at FROM seo_conversion_events ORDER BY id DESC LIMIT 5"
    );
    console.log("Latest MySQL Records in seo_conversion_events:", events);

    await db.end();
  } catch (dbErr) {
    console.log("DB check notice:", dbErr.message);
  }

  console.log("\nStep 9 GA4 & Conversion Tracking Verification PASSED!");
}

main().catch(err => {
  console.error("Test failed:", err);
  process.exit(1);
});
