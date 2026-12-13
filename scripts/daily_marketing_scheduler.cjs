#!/usr/bin/env node

/**
 * XPERT WEB SOLUTION - DAILY AI MARKETING SCHEDULER & DISPATCHER
 *
 * Runs every 5 minutes via cron:
 *   */5 * * * * node /var/www/xpertwebsolution.com/scripts/daily_marketing_scheduler.cjs >> /var/log/marketing_scheduler.log 2>&1
 *
 * Dual Daily Slots (Asia/Kolkata):
 *   - Morning Slot: 09:00 AM IST (AI, Agentic AI, Architecture)
 *   - Evening Slot: 09:00 PM IST (ERP, Pharmacy ERP, Custom Software)
 */

const http = require('http');

function postJson(path, payload) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(payload || {});
    const options = {
      hostname: '127.0.0.1',
      port: 3001,
      path: path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
        'x-actor-name': 'CronDailyScheduler',
      },
    };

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
    req.write(data);
    req.end();
  });
}

async function run() {
  const now = new Date();
  const istTimeStr = now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  console.log(`\n======================================================`);
  console.log(`[${istTimeStr} IST] Running Marketing Dispatcher Check`);
  console.log(`======================================================`);

  try {
    const res = await postJson('/api/marketing/scheduler/dispatcher', {});
    console.log(`HTTP Status: ${res.status}`);

    if (res.status === 200 && res.body.success) {
      console.log(`Processed: ${res.body.processedCount}`);
      console.log(`Published: ${res.body.publishedCount}`);
      console.log(`Failed:    ${res.body.failedCount}`);
      if (res.body.details && res.body.details.length > 0) {
        console.log("Post Details:", JSON.stringify(res.body.details, null, 2));
      }
    } else {
      console.error("Dispatcher returned error:", res.body);
    }
  } catch (err) {
    console.error("Dispatcher connection failed:", err.message);
  }
}

run();
