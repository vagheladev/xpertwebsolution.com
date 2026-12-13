#!/usr/bin/env node

/**
 * XPERT WEB SOLUTION - CRM FOLLOW-UP & SLA REMINDER WORKER
 *
 * Runs every 30 minutes via cron:
 *   */30 * * * * node /var/www/xpertwebsolution.com/scripts/crm_reminder_worker.cjs >> /var/log/crm_reminder_worker.log 2>&1
 *
 * Responsibilities:
 * 1. Checks for inbound leads exceeding the 2-hour uncontacted SLA window.
 * 2. Checks for scheduled follow-up reminders due today.
 * 3. Triggers consolidated HTML alert dispatch and internal system notifications.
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
        'x-actor-name': 'CrmReminderWorker',
      },
      timeout: 20000,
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
  console.log(`[${now.toISOString()}] Executing CRM Follow-Up & SLA Reminder Check on port ${PORT}...`);

  try {
    const response = await getJson('/api/crm/reminders/check');
    if (response.status === 200 && response.body && response.body.success) {
      console.log(`[SUCCESS] Reminder check completed.`);
      console.log(`  - Uncontacted Leads (>2h): ${response.body.uncontactedCount}`);
      console.log(`  - Due Reminders: ${response.body.dueRemindersCount}`);
      console.log(`  - Alert Dispatched: ${response.body.alertSent ? 'YES' : 'NO'}`);
    } else {
      console.warn(`[NOTICE] Unexpected response (${response.status}):`, response.body);
    }
  } catch (err) {
    console.error(`[ERROR] Reminder worker failed:`, err.message);
  }
}

run();
