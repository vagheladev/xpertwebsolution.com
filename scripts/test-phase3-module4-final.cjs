/**
 * Phase 3 - Module 4: Lead Generation, Interactive AI Estimator & CRM Pipeline
 * Final End-to-End Verification Test Suite
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const BASE_URL = process.env.TEST_BASE_URL || 'http://127.0.0.1:3001';

function request(method, pathUrl, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(pathUrl, BASE_URL);
    const postData = body ? JSON.stringify(body) : null;

    const options = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    };

    if (postData) {
      options.headers['Content-Length'] = Buffer.byteLength(postData);
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch (e) {
          json = { raw: data, contentType: res.headers['content-type'] };
        }
        resolve({ status: res.statusCode, headers: res.headers, data: json });
      });
    });

    req.on('error', (err) => reject(err));
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timed out'));
    });

    if (postData) {
      req.write(postData);
    }
    req.end();
  });
}

async function runVerification() {
  console.log('=================================================================');
  console.log('PHASE 3 – MODULE 4: FINAL SYSTEM AUDIT & INTEGRATION VERIFICATION');
  console.log(`Target Host: ${BASE_URL}`);
  console.log('=================================================================\n');

  let passedTests = 0;
  let testLeadId = null;

  // 1. Verify Public /get-a-quote Page
  console.log('1. Testing Public /get-a-quote Page Rendering...');
  try {
    const pageRes = await request('GET', '/get-a-quote');
    assert.strictEqual(pageRes.status, 200, `Expected HTTP 200, got ${pageRes.status}`);
    const rawHtml = pageRes.data.raw || '';
    assert(rawHtml.includes('AI &amp; Software Project Scope Estimator') || rawHtml.includes('AI & Software Project Scope Estimator'), 'Must include meta title');
    assert(rawHtml.includes('schema.org') && rawHtml.includes('FAQPage'), 'Must include valid FAQPage JSON-LD schema');
    assert(rawHtml.includes('Which industry defines your business?'), 'Must contain industry selector step');
    console.log('  ✓ /get-a-quote loads successfully with valid SEO metadata & FAQPage Schema (HTTP 200).');
    passedTests++;
  } catch (err) {
    console.error('  ✗ /get-a-quote failed:', err.message);
    throw err;
  }

  // 2. Test Estimator Calculation & Lead Creation API
  console.log('\n2. Testing POST /api/estimator/calculate Endpoint...');
  try {
    const calcPayload = {
      industry: 'Healthcare/Pharmacy',
      solutionType: 'Autonomous Agentic AI',
      features: [
        'Autonomous Multi-Agent Task Delegation',
        'Enterprise Role-Based Access Control (RBAC)',
        'WhatsApp Bot & Automated Client Alerts',
        'Automated GST E-Invoicing & E-Way Bill'
      ],
      timeline: 'Standard Production (1 - 3 Months)',
      name: 'Dr. Alok Verma',
      email: 'alok.verma@vermapharma.com',
      phone: '+91 98250 99887',
      company: 'Verma Life Sciences Ltd',
      message: 'Need autonomous agents to cross-verify drug batch numbers with supplier e-way bills and tally ledger.',
      utmSource: 'linkedin_campaign',
      utmMedium: 'social',
      utmCampaign: 'agentic_ai_2026'
    };

    const res = await request('POST', '/api/estimator/calculate', calcPayload);
    assert.strictEqual(res.status, 200, `Expected HTTP 200, got ${res.status}`);
    assert.strictEqual(res.data.success, true, 'API response must have success: true');
    assert(res.data.leadId > 0, 'Must return a numeric leadId');
    assert(/^LEAD-\d{4}-\d{4}$/.test(res.data.leadNumber), `Invalid leadNumber format: ${res.data.leadNumber}`);
    assert(res.data.ballparkCostMin > 0, 'Ballpark cost min must be > 0');
    assert(res.data.ballparkCostMax > res.data.ballparkCostMin, 'Max cost must exceed min cost');
    assert(res.data.architecture.layers.length >= 4, 'Must have at least 4 architectural layers');
    assert(res.data.roi.weeklyHoursSaved > 0, 'ROI weekly hours saved must be > 0');

    testLeadId = res.data.leadId;
    console.log(`  ✓ Lead generated: ${res.data.leadNumber} (ID: ${res.data.leadId})`);
    console.log(`  ✓ Blueprint: "${res.data.architecture.blueprintTitle}"`);
    console.log(`  ✓ Cost Range: ₹${(res.data.ballparkCostMin/100000).toFixed(1)}L - ₹${(res.data.ballparkCostMax/100000).toFixed(1)}L`);
    console.log(`  ✓ ROI Projection: ~${res.data.roi.weeklyHoursSaved} hrs/wk saved | Payback: ${res.data.roi.paybackPeriodMonths} mos`);
    passedTests++;
  } catch (err) {
    console.error('  ✗ POST /api/estimator/calculate failed:', err.message);
    throw err;
  }

  // 3. Test Quick Capture - Pharmacy ERP Demo
  console.log('\n3. Testing POST /api/leads/quick-capture (Pharmacy Demo)...');
  try {
    const demoPayload = {
      type: 'pharmacy_demo',
      name: 'Sunil Mehta',
      email: 'sunil@mehtamedicos.in',
      phone: '+91 98980 11224',
      company: 'Mehta Medicos Chain',
      branchCount: '6 - 15 Branches (Regional Distribution)',
      notes: 'Requesting morning slot demo for 8 regional wholesale locations.'
    };

    const res = await request('POST', '/api/leads/quick-capture', demoPayload);
    assert.strictEqual(res.status, 200, `Expected HTTP 200, got ${res.status}`);
    assert.strictEqual(res.data.success, true);
    assert(res.data.leadId > 0);
    console.log(`  ✓ Pharmacy Demo Lead registered: ${res.data.leadNumber} (ID: ${res.data.leadId})`);
    passedTests++;
  } catch (err) {
    console.error('  ✗ Pharmacy Demo Quick Capture failed:', err.message);
    throw err;
  }

  // 4. Test Quick Capture - Website Speed & AI Readiness Audit
  console.log('\n4. Testing POST /api/leads/quick-capture (Speed & AI Audit)...');
  try {
    const auditPayload = {
      type: 'speed_ai_audit',
      name: 'Kavita Chawla',
      email: 'kavita@chawlatech.io',
      phone: '+91 97110 33445',
      company: 'Chawla FinTech Solutions',
      targetUrl: 'https://chawlatech.io',
      notes: 'Experiencing 2.5s checkout latency and want to evaluate RAG model latency.'
    };

    const res = await request('POST', '/api/leads/quick-capture', auditPayload);
    assert.strictEqual(res.status, 200, `Expected HTTP 200, got ${res.status}`);
    assert.strictEqual(res.data.success, true);
    assert(res.data.leadId > 0);
    console.log(`  ✓ Speed & AI Audit Lead registered: ${res.data.leadNumber} (ID: ${res.data.leadId})`);
    passedTests++;
  } catch (err) {
    console.error('  ✗ Speed & AI Audit Quick Capture failed:', err.message);
    throw err;
  }

  // 5. Test CRM Leads List & Metric Aggregation API
  console.log('\n5. Testing GET /api/crm/leads & Metrics...');
  try {
    const res = await request('GET', '/api/crm/leads');
    assert.strictEqual(res.status, 200, `Expected HTTP 200, got ${res.status}`);
    assert.strictEqual(res.data.success, true);
    assert(Array.isArray(res.data.leads), 'Must return leads array');
    assert(res.data.leads.length >= 3, 'Must contain at least 3 leads');
    assert(res.data.metrics.totalLeads >= 3, 'Must count total leads');
    assert(res.data.metrics.pipelineValueInr >= 0, 'Pipeline value must be numeric');
    console.log(`  ✓ Fetched ${res.data.leads.length} leads. Total: ${res.data.metrics.totalLeads} | Pipeline: ₹${(res.data.metrics.pipelineValueInr/100000).toFixed(1)}L`);
    passedTests++;
  } catch (err) {
    console.error('  ✗ GET /api/crm/leads failed:', err.message);
    throw err;
  }

  // 6. Test Lead Detail & Timeline Fetching
  console.log(`\n6. Testing GET /api/crm/leads/${testLeadId}...`);
  try {
    const res = await request('GET', `/api/crm/leads/${testLeadId}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert.strictEqual(res.data.lead.id, testLeadId);
    assert(res.data.lead.utm_source === 'linkedin_campaign', 'Must retain UTM attribution');
    assert(Array.isArray(res.data.activities), 'Must return activities array');
    console.log(`  ✓ Verified lead details & activities timeline for Ref: ${res.data.lead.lead_number}.`);
    passedTests++;
  } catch (err) {
    console.error(`  ✗ GET /api/crm/leads/${testLeadId} failed:`, err.message);
    throw err;
  }

  // 7. Test Stage Transition (new -> qualified)
  console.log(`\n7. Testing POST /api/crm/leads/${testLeadId}/stage (Stage Shift)...`);
  try {
    const res = await request('POST', `/api/crm/leads/${testLeadId}/stage`, {
      stage: 'qualified',
      performedBy: 'Devsinh Vaghela'
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert.strictEqual(res.data.lead.stage, 'qualified');
    console.log(`  ✓ Lead stage transitioned: NEW → QUALIFIED.`);
    passedTests++;
  } catch (err) {
    console.error('  ✗ Stage shift failed:', err.message);
    throw err;
  }

  // 8. Test Activity Logger
  console.log(`\n8. Testing POST /api/crm/leads/${testLeadId}/activities (Log Activity)...`);
  try {
    const res = await request('POST', `/api/crm/leads/${testLeadId}/activities`, {
      activityType: 'whatsapp',
      title: 'Dispatched Preliminary Architecture Scope',
      description: 'Shared LangGraph + Schedule H regulatory blueprint via WhatsApp with Dr. Alok Verma.',
      performedBy: 'Devsinh Vaghela'
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert(res.data.activities.some(a => a.activity_type === 'whatsapp'), 'Must contain logged whatsapp activity');
    console.log('  ✓ Activity logged successfully.');
    passedTests++;
  } catch (err) {
    console.error('  ✗ Activity logger failed:', err.message);
    throw err;
  }

  // 9. Test Follow-Up Reminders & SLA Check
  console.log('\n9. Testing GET /api/crm/reminders/check (Reminder Engine)...');
  try {
    const res = await request('GET', '/api/crm/reminders/check');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    console.log(`  ✓ Reminders check completed. Uncontacted: ${res.data.uncontactedCount} | Due: ${res.data.dueRemindersCount}`);
    passedTests++;
  } catch (err) {
    console.error('  ✗ Reminders check failed:', err.message);
    throw err;
  }

  // 10. Check Admin Page Navigation & Non-Regression
  console.log('\n10. Checking Zero-Regression & Admin Tabs...');
  try {
    const adminPath = fs.existsSync('/var/www/xpertwebsolution.com/src/app/admin/page.tsx')
      ? '/var/www/xpertwebsolution.com/src/app/admin/page.tsx'
      : path.resolve(__dirname, '../src/app/admin/page.tsx');
    const adminContent = fs.readFileSync(adminPath, 'utf8');

    assert(adminContent.includes('id: "crm_leads"'), 'Admin must register crm_leads tab');
    assert(adminContent.includes('id: "technology_insights"'), 'Module 3 technology_insights must remain intact');
    assert(adminContent.includes('id: "ai_marketing"'), 'Module 2 ai_marketing must remain intact');
    assert(adminContent.includes('id: "seo_growth"'), 'Module 1 seo_growth must remain intact');
    console.log('  ✓ All 4 Phase 3 tabs registered cleanly without regressions.');
    passedTests++;
  } catch (err) {
    console.error('  ✗ Admin tabs verification failed:', err.message);
    throw err;
  }

  console.log('\n=================================================================');
  console.log(`FINAL AUDIT RESULT: ALL ${passedTests}/${passedTests} INTEGRATION TESTS PASSED!`);
  console.log('PHASE 3 – MODULE 4 IS FULLY VERIFIED, TESTED & OPERATIONAL!');
  console.log('=================================================================\n');
}

runVerification().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
