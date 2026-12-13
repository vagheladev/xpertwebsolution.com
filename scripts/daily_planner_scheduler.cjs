#!/usr/bin/env node
/**
 * XPERT WEB SOLUTION — DAILY ROUTINE PLANNER & AI COACH SCHEDULER
 *
 * Persistent cron worker executing every 5 minutes in Asia/Kolkata (IST):
 *   every-5-min (cron: 0/5 * * * *) PORT=3001 node /var/www/xpertwebsolution.com/scripts/daily_planner_scheduler.cjs
 *
 * Triggers:
 *   - 08:00 AM IST -> Morning Action & Execution Plan Email (MORNING_PLAN)
 *   - 09:00 PM IST -> End-of-Day AI Audit & Growth Email (EVENING_REVIEW)
 * Duplicate-send protection enforced in MySQL planner_email_logs (dedup_key).
 */

const http = require('http');

function postScheduler() {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ action: 'auto_check' });
    const port = Number(process.env.PORT) || 3001;
    const cronKey = process.env.ADMIN_SECURITY_KEY || 'XWS-SECURE-2026';

    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: '/api/planner/scheduler',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(data),
          'x-planner-cron-key': cronKey,
        },
        timeout: 25000,
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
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
    req.on('timeout', () => {
      req.destroy(new Error('Planner scheduler HTTP timeout'));
    });
    req.write(data);
    req.end();
  });
}

(async () => {
  const ist = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  console.log(`[${ist} IST] Running Daily Planner Scheduler check...`);
  try {
    const res = await postScheduler();
    console.log('Result:', JSON.stringify(res));
    if (res.status !== 200) process.exitCode = 1;
  } catch (err) {
    console.error('Daily Planner Scheduler error:', err.message);
    process.exitCode = 1;
  }
})();
