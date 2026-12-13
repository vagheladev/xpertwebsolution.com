const fs = require('fs');
const path = require('path');
const http = require('http');
const mysql = require('mysql2/promise');

function loadEnv() {
  const envPath = fs.existsSync('/var/www/xpertwebsolution.com/.env')
    ? '/var/www/xpertwebsolution.com/.env'
    : path.resolve(__dirname, '../.env');
  const env = {};
  if (fs.existsSync(envPath)) {
    fs.readFileSync(envPath, 'utf8').split('\n').forEach((line) => {
      const t = line.trim();
      if (t && !t.startsWith('#') && t.includes('=')) {
        const i = t.indexOf('=');
        env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, '');
      }
    });
  }
  return env;
}

function requestHttp(reqPath, method = 'GET', body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: Number(process.env.PORT) || 3001,
        path: reqPath,
        method,
        headers: {
          ...(data ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } : {}),
          ...headers,
        },
        timeout: 15000,
      },
      (res) => {
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(raw) });
          } catch {
            resolve({ status: res.statusCode, body: raw });
          }
        });
      }
    );
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function runLiveVerification() {
  console.log('=== LIVE XPERTWEBSOLUTION.COM SELF-VERIFICATION (PHASE 4 + DAILY PLANNER) ===');
  const env = loadEnv();
  let passed = 0;
  let failed = 0;

  function check(cond, name, extra = '') {
    if (cond) {
      console.log(`[PASS] ${name}${extra ? ` (${extra})` : ''}`);
      passed++;
    } else {
      console.error(`[FAIL] ${name}${extra ? ` (${extra})` : ''}`);
      failed++;
    }
  }

  // 1. Verify MySQL tables for both Daily Planner & Phase 4 SEO Intel
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || env.DB_PORT) || 3306,
    user: process.env.DB_USER || env.DB_USER || 'pma_admin',
    password: process.env.DB_PASSWORD || env.DB_PASSWORD || 'MyNewStrongPass123!',
    database: process.env.DB_NAME || env.DB_NAME || 'xwsai_db',
  });
  const [plannerTables] = await conn.query("SHOW TABLES LIKE 'daily_planner_%'");
  check(plannerTables.length >= 3, 'MySQL daily_planner_* tables exist', `count=${plannerTables.length}`);
  const [seoIntelTables] = await conn.query("SHOW TABLES LIKE 'seo_intel_%'");
  check(seoIntelTables.length >= 15, 'MySQL seo_intel_* tables exist', `count=${seoIntelTables.length}`);
  await conn.end();

  // 2. Verify homepage footer, /daily-planner, and Phase 4 country routes
  const homeRes = await requestHttp('/');
  check(homeRes.status === 200 && String(homeRes.body).includes('/daily-planner'), 'Homepage footer contains /daily-planner link');

  const plannerPage = await requestHttp('/daily-planner');
  check(plannerPage.status === 200, '/daily-planner route responds HTTP 200');

  const usPage = await requestHttp('/us/software-development');
  check(usPage.status === 200, '/us/software-development country page responds HTTP 200');

  const seoOverview = await requestHttp('/api/seo-intel/overview');
  check(seoOverview.status === 200 && seoOverview.body?.success === true, 'GET /api/seo-intel/overview returns live verified structure');

  // 3. Verify unauthenticated planner API request is strictly blocked with 401
  const unauthRes = await requestHttp('/api/planner/overview');
  check(unauthRes.status === 401, 'Unauthenticated GET /api/planner/overview returns 401');

  // 4. Verify authenticated planner API flow (settings, overview, ai-review)
  const cronKey = process.env.ADMIN_SECURITY_KEY || env.ADMIN_SECURITY_KEY || 'XWS-SECURE-2026';
  const settingsRes = await requestHttp('/api/planner/settings', 'GET', null, { 'x-planner-cron-key': cronKey });
  check(settingsRes.status === 200 && settingsRes.body?.success === true, 'Authenticated GET /api/planner/settings succeeds');

  const overviewRes = await requestHttp('/api/planner/overview', 'GET', null, { 'x-planner-cron-key': cronKey });
  check(overviewRes.status === 200 && overviewRes.body?.success === true, 'Authenticated GET /api/planner/overview succeeds');

  const aiRes = await requestHttp('/api/planner/ai-review', 'POST', {}, { 'x-planner-cron-key': cronKey });
  check(aiRes.status === 200 && aiRes.body?.success === true, 'POST /api/planner/ai-review generates grounded review');

  console.log(`\nLive Verification Summary: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exitCode = 1;
}

runLiveVerification().catch((err) => {
  console.error('Live verification error:', err);
  process.exit(1);
});
