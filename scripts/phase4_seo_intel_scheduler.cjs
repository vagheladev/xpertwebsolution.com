#!/usr/bin/env node
/**
 * XPERT WEB SOLUTION — PHASE 4 BACKGROUND SEO & COMPETITOR SCHEDULER
 * Executes independently of dashboard sessions via cron / PM2.
 *
 * Suggested crontab entry (runs hourly to trigger due daily/15d/30d/60d/90d jobs):
 *   0 * * * * node /var/www/xpertwebsolution.com/scripts/phase4_seo_intel_scheduler.cjs >> /var/log/seo_intel_scheduler.log 2>&1
 */

const http = require('http');

function postScheduler(payload) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(payload || { action: 'run_due' });
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: Number(process.env.PORT) || 3001,
        path: '/api/seo-intel/scheduler',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(data),
        },
      },
      (res) => {
        let body = '';
        res.on('data', (c) => (body += c));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(body) });
          } catch {
            resolve({ status: res.statusCode, body });
          }
        });
      }
    );
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

(async () => {
  const ts = new Date().toISOString();
  console.log(`[${ts}] Checking due Phase 4 SEO Intelligence schedules...`);
  try {
    const res = await postScheduler({ action: 'run_due' });
    console.log('Response:', JSON.stringify(res));
  } catch (err) {
    console.error('Scheduler failed:', err.message);
    process.exitCode = 1;
  }
})();
