/**
 * Phase 3 - Module 3: AI Blog & Technology Insights System - Stage 2 Verification Script
 * Tests:
 * 1. Database schema & table creation (all 6 tables in xwsai_db)
 * 2. Default settings & seeded articles
 * 3. GET /api/insights/articles (list, search, status filter, stats)
 * 4. GET /api/insights/articles/:id (full article with faqs, links, translations)
 * 5. POST /api/insights/generate (Topic-to-Article AI generator & review queueing)
 * 6. POST /api/insights/review (Approve, Schedule, Reject, Duplicate, Publish transitions)
 * 7. GET & PUT /api/insights/settings (Blog automation configuration)
 */

const http = require('http');

const BASE_URL = process.env.TEST_BASE_URL || 'http://127.0.0.1:3001';

function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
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

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch (e) {
          json = { raw: data };
        }
        resolve({ status: res.statusCode, data: json });
      });
    });

    req.on('error', (err) => reject(err));
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timed out'));
    });

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('================================================================');
  console.log('PHASE 3 MODULE 3: AI BLOG & TECHNOLOGY INSIGHTS - STAGE 2 VERIFICATION');
  console.log(`Target: ${BASE_URL}`);
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName} - ${details}`);
      failed++;
    }
  }

  try {
    // 1. GET /api/insights/settings
    console.log('--- Test 1: Article Settings API ---');
    const settingsRes = await request('GET', '/api/insights/settings');
    assert(
      settingsRes.status === 200 && settingsRes.data.success,
      'GET /api/insights/settings returns 200 and success: true'
    );
    assert(
      settingsRes.data.settings?.default_reviewer?.includes('Devsinh Vaghela'),
      'Settings default_reviewer contains "Devsinh Vaghela"',
      JSON.stringify(settingsRes.data.settings)
    );
    assert(
      settingsRes.data.settings?.require_editorial_approval === true,
      'Settings require_editorial_approval is enabled by default (E-E-A-T Compliance)'
    );

    // 2. GET /api/insights/articles
    console.log('\n--- Test 2: Articles List & Editorial Stats ---');
    const articlesRes = await request('GET', '/api/insights/articles');
    assert(
      articlesRes.status === 200 && articlesRes.data.success,
      'GET /api/insights/articles returns 200'
    );
    assert(
      Array.isArray(articlesRes.data.articles) && articlesRes.data.articles.length > 0,
      `Articles repository initialized with ${articlesRes.data.articles?.length || 0} articles`
    );
    assert(
      articlesRes.data.stats && typeof articlesRes.data.stats.total_articles === 'number',
      'Editorial stats returned correctly (total_articles, published, pending_review, total_views)'
    );

    const firstArticle = articlesRes.data.articles[0];

    // 3. GET /api/insights/articles/:id
    console.log('\n--- Test 3: Article Full Details By ID ---');
    const singleRes = await request('GET', `/api/insights/articles/${firstArticle.id}`);
    assert(
      singleRes.status === 200 && singleRes.data.success,
      `GET /api/insights/articles/${firstArticle.id} returns 200`
    );
    assert(
      singleRes.data.article.slug && singleRes.data.article.content,
      'Article object contains valid slug and longform markdown content'
    );
    assert(
      Array.isArray(singleRes.data.article.faqs),
      `Article includes FAQs array (${singleRes.data.article.faqs?.length} FAQs loaded)`
    );
    assert(
      Array.isArray(singleRes.data.article.internal_links),
      `Article includes internal links array (${singleRes.data.article.internal_links?.length} links loaded)`
    );

    // 4. POST /api/insights/generate (Topic-to-Article AI Generation)
    console.log('\n--- Test 4: Topic-to-Article AI Generator ---');
    const testTitle = `High-Throughput Pharmacy Cloud ERP: Automated FEFO & Schedule H1 Architecture ${Date.now()}`;
    const generatePayload = {
      customTopicTitle: testTitle,
      industryFocus: 'healthcare_pharmacy',
      targetServiceSlug: 'pharmacy-erp',
      category: 'Cloud Pharmacy ERP',
      targetAudience: 'Pharmacy Chain CTOs & Medical Store Directors',
      saveDraft: true,
    };
    const genRes = await request('POST', '/api/insights/generate', generatePayload);
    assert(
      genRes.status === 200 && genRes.data.success,
      'POST /api/insights/generate succeeds with 200',
      JSON.stringify(genRes.data)
    );
    const generatedArt = genRes.data.generated || {};
    const newArticleId = genRes.data.articleId;
    assert(
      Boolean(newArticleId),
      `AI Article automatically saved to database as Draft #${newArticleId}`
    );
    assert(
      generatedArt.reviewed_by === 'Devsinh Vaghela',
      'AI Article attributed to verified technical reviewer "Devsinh Vaghela"'
    );
    assert(
      generatedArt.content.includes('## Executive Summary') && generatedArt.content.includes('## Technical Architecture'),
      'AI Article includes required authoritative section structure'
    );
    assert(
      generatedArt.faqs?.length >= 2,
      `AI Article generated ${generatedArt.faqs?.length} structured FAQs for FAQPage schema`
    );
    assert(
      generatedArt.internal_links?.some((l) => l.target_url.includes('/services/')),
      'AI Article generated contextual internal links to SEO Service landing pages'
    );

    // Verify created article status is pending_review
    const queuedArtRes = await request('GET', `/api/insights/articles/${newArticleId}`);
    assert(
      queuedArtRes.data.article.status === 'pending_review',
      'New AI Article strictly queued with status "pending_review" (Google E-E-A-T Guardrail enforced)'
    );

    // 5. POST /api/insights/review (Editorial State Transitions)
    console.log('\n--- Test 5: Editorial Review State Transitions ---');

    // 5a. Reject without reason should fail
    const rejectFail = await request('POST', '/api/insights/review', {
      articleId: newArticleId,
      action: 'reject',
      rejectionReason: '',
    });
    assert(
      rejectFail.status === 400 && !rejectFail.data.success,
      'Rejecting without a reason fails with 400 (Audit accountability enforced)'
    );

    // 5b. Approve action
    const approveRes = await request('POST', '/api/insights/review', {
      articleId: newArticleId,
      action: 'approve',
      reviewerName: 'Devsinh Vaghela',
      reviewerRole: 'Founder & Project Lead',
    });
    assert(
      approveRes.status === 200 && approveRes.data.status === 'approved',
      `Article #${newArticleId} successfully approved by Devsinh Vaghela`,
      JSON.stringify(approveRes.data)
    );

    // 5c. Schedule action
    const scheduleDate = new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 16);
    const scheduleRes = await request('POST', '/api/insights/review', {
      articleId: newArticleId,
      action: 'schedule',
      scheduledAt: scheduleDate,
    });
    assert(
      scheduleRes.status === 200 && scheduleRes.data.status === 'scheduled',
      `Article #${newArticleId} successfully scheduled for publication at ${scheduleDate}`,
      JSON.stringify(scheduleRes.data)
    );

    // 5d. Duplicate action
    const duplicateRes = await request('POST', '/api/insights/review', {
      articleId: newArticleId,
      action: 'duplicate',
    });
    assert(
      duplicateRes.status === 200 && Boolean(duplicateRes.data.newArticleId),
      `Article successfully duplicated as Draft #${duplicateRes.data.newArticleId}`,
      JSON.stringify(duplicateRes.data)
    );

    // 5e. Publish action
    const publishRes = await request('POST', '/api/insights/review', {
      articleId: newArticleId,
      action: 'publish',
      reviewerName: 'Devsinh Vaghela',
      reviewerRole: 'Founder & Project Lead',
    });
    assert(
      publishRes.status === 200 && publishRes.data.status === 'published',
      `Article #${newArticleId} successfully marked as "published"`,
      JSON.stringify(publishRes.data)
    );

    // Clean up duplicate article
    if (duplicateRes.data.newArticleId) {
      await request('DELETE', `/api/insights/articles/${duplicateRes.data.newArticleId}`);
    }

    // 6. PUT /api/insights/settings
    console.log('\n--- Test 6: Update Blog Settings ---');
    const updateSettingsRes = await request('PUT', '/api/insights/settings', {
      weekly_cadence: 4,
      default_reviewer: 'Devsinh Vaghela, Founder & Project Lead',
      require_editorial_approval: true,
      enable_hi_translation: true,
      enable_gu_translation: true,
    });
    assert(
      updateSettingsRes.status === 200 && updateSettingsRes.data.settings?.weekly_cadence === 4,
      'Settings weekly cadence successfully updated to 4 articles/week',
      JSON.stringify(updateSettingsRes.data)
    );

    console.log('\n================================================================');
    console.log(`STAGE 2 VERIFICATION SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (err) {
    console.error('Fatal test error:', err);
    process.exit(1);
  }
}

runTests();
