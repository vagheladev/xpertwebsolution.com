#!/usr/bin/env node

/**
 * XPERT WEB SOLUTION - REVENUE & SUBSCRIPTION RENEWAL REMINDER WORKER
 *
 * Runs daily at 09:00 AM via cron:
 *   0 9 * * * node /var/www/xpertwebsolution.com/scripts/revenue_reminder_worker.cjs >> /var/log/revenue_reminder_worker.log 2>&1
 *
 * Responsibilities:
 * 1. Checks all client hosting & AMC subscriptions for lifecycle transitions (active -> expiring_soon -> expired -> suspended).
 * 2. Checks T-30, T-7, T-1, T+1, and T+7 reminder windows.
 * 3. Dispatches automated branded HTML renewal notices with Punjab National Bank settlement details.
 */

const http = require('http');

const PORT = process.env.PORT || 3001;
const HOST = process.env.APP_HOST || '127.0.0.1';

function getJson(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: HOST,
      port: PORT,
      path: path,
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'x-actor-name': 'RevenueReminderWorker',
      },
      timeout: 30000,
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(body) });
        } catch {
          resolve({ status: res.statusCode, body });
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timed out'));
    });
    req.end();
  });
}

async function run() {
  const now = new Date();
  console.log(`[${now.toISOString()}] Executing Revenue & Subscription Renewal Check on port ${PORT}...`);

  try {
    const response = await getJson('/api/revenue/reminders/check');
    console.log(`[STATUS ${response.status}] Result:`, JSON.stringify(response.body, null, 2));
  } catch (error) {
    console.error(`[ERROR] Renewal Worker encountered error:`, error.message);
    process.exit(1);
  }
}

run();
