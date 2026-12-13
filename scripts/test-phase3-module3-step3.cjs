/**
 * Phase 3 - Module 3: AI Blog & Technology Insights System - Stage 3 Verification Script
 * Validates:
 * 1. Automated 1200x630 Branded SVG Cover Generator
 * 2. FAQPage, TechArticle, and BreadcrumbList JSON-LD Schema Generation
 * 3. Smart Contextual Internal Linking to SEO Service Landing Pages
 * 4. Conversion CTA Consultation Banner Embedding
 * 5. Direct HTTP Asset Availability for all vector SVG banners
 */

const http = require('http');

const BASE_URL = process.env.TEST_BASE_URL || 'http://127.0.0.1:3001';

function request(method, pathUrl, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(pathUrl, BASE_URL);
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

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runStage3Tests() {
  console.log('================================================================');
  console.log('PHASE 3 MODULE 3: STAGE 3 VERIFICATION SUITE');
  console.log('Cover Graphics, FAQ Schema & Smart Internal Linking Engine');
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
    // 1. Generate Article through end-to-end pipeline
    console.log('--- Test 1: End-to-End AI Generation with Stage 3 Pipeline ---');
    const uniqueTitle = `Architecting Zero-Hallucination Multi-Agent Swarms with LangGraph ${Date.now()}`;
    const genRes = await request('POST', '/api/insights/generate', {
      customTopicTitle: uniqueTitle,
      industryFocus: 'healthcare_pharmacy',
      targetServiceSlug: 'agentic-ai',
      category: 'Agentic AI & Swarms',
      targetAudience: 'Enterprise CTOs & Software Leaders',
      saveDraft: true,
    });

    assert(
      genRes.status === 200 && genRes.data.success,
      'POST /api/insights/generate succeeds with 200',
      JSON.stringify(genRes.data)
    );

    const art = genRes.data.generated || {};
    const artId = genRes.data.articleId;

    assert(
      Boolean(artId),
      `Article successfully created in database as Draft #${artId}`
    );

    // 2. Cover image verification
    console.log('\n--- Test 2: 1200x630 Branded SVG Cover Banner ---');
    assert(
      art.cover_image && art.cover_image.endsWith('.svg'),
      `AI Article automatically generated 1200x630 vector SVG cover: ${art.cover_image}`
    );

    const coverHttpRes = await request('GET', art.cover_image);
    assert(
      coverHttpRes.status === 200,
      `Cover image ${art.cover_image} is publicly accessible over HTTP (Status 200)`
    );

    const rawSvg = coverHttpRes.data.raw || '';
    assert(
      rawSvg.includes('viewBox="0 0 1200 630"') && rawSvg.includes('width="1200"'),
      'Cover image contains exact 1200x630 canvas dimensions'
    );
    assert(
      rawSvg.includes('XPERT WEB SOLUTION'),
      'Cover image incorporates Xpert Web Solution corporate branding'
    );
    assert(
      rawSvg.includes('VERIFIED TECHNICAL REVIEW') && rawSvg.includes('Devsinh Vaghela'),
      'Cover image incorporates Google E-E-A-T technical reviewer attribution'
    );

    // 3. Smart Internal Linking Verification
    console.log('\n--- Test 3: Smart Internal Linking Engine ---');
    assert(
      art.content.includes('/services/agentic-ai') || art.content.includes('/services/'),
      'Article content has contextual internal links injected to SEO service landing pages'
    );
    assert(
      Array.isArray(art.internal_links) && art.internal_links.length >= 2,
      `Article records ${art.internal_links?.length} internal link relationships in database`
    );

    // 4. Conversion CTA Banner Injector Verification
    console.log('\n--- Test 4: Conversion CTA Banner Injector ---');
    assert(
      art.content.includes('### ⚡ Ready to Scale') || art.content.includes('Schedule Architecture Consultation'),
      'Article markdown content contains integrated service consultation CTA banner'
    );
    assert(
      art.content.includes('/contact'),
      'CTA banner button connects directly to contact/consultation flow'
    );

    // 5. JSON-LD Schema (FAQPage, TechArticle, BreadcrumbList)
    console.log('\n--- Test 5: Google Rich-Results JSON-LD Schema ---');
    const singleRes = await request('GET', `/api/insights/articles/${artId}`);
    assert(
      singleRes.status === 200 && singleRes.data.success,
      `GET /api/insights/articles/${artId} returns 200`
    );

    const jsonLd = singleRes.data.jsonLd;
    assert(
      jsonLd && jsonLd['@context'] === 'https://schema.org',
      'JSON-LD response has valid Schema.org context'
    );
    assert(
      Array.isArray(jsonLd['@graph']) && jsonLd['@graph'].length === 3,
      `JSON-LD contains complete 3-entity @graph (${jsonLd['@graph']?.length} entities loaded)`
    );

    const techArticleSchema = jsonLd['@graph'].find((e) => e['@type'] === 'TechArticle');
    assert(
      techArticleSchema && techArticleSchema.headline === uniqueTitle,
      'TechArticle schema entity correctly matches article headline'
    );
    assert(
      techArticleSchema?.reviewedBy?.name === 'Devsinh Vaghela',
      'TechArticle schema entity includes reviewedBy: Devsinh Vaghela (E-E-A-T)'
    );

    const breadcrumbsSchema = jsonLd['@graph'].find((e) => e['@type'] === 'BreadcrumbList');
    assert(
      breadcrumbsSchema && breadcrumbsSchema.itemListElement.length === 3,
      'BreadcrumbList schema includes 3-tier hierarchy (Home -> Technology Insights -> Article)'
    );

    const faqSchema = jsonLd['@graph'].find((e) => e['@type'] === 'FAQPage');
    assert(
      faqSchema && Array.isArray(faqSchema.mainEntity) && faqSchema.mainEntity.length >= 2,
      `FAQPage schema entity contains ${faqSchema?.mainEntity?.length} structured Q&As`
    );
    assert(
      faqSchema?.mainEntity[0]?.['@type'] === 'Question' && faqSchema?.mainEntity[0]?.acceptedAnswer?.['@type'] === 'Answer',
      'FAQPage schema conforms strictly to Google Rich Snippet question/answer specification'
    );

    // 6. Seeded SVG Asset Accessibility
    console.log('\n--- Test 6: Seeded SVG Assets Accessibility ---');
    const assetChecks = [
      '/img/insights/agentic-ai.svg',
      '/img/insights/pharmacy-erp.svg',
      '/img/insights/erp-architecture.svg',
      '/img/insights/enterprise-rag.svg',
      '/img/insights/web-perf.svg',
    ];

    for (const assetPath of assetChecks) {
      const aRes = await request('GET', assetPath);
      assert(
        aRes.status === 200,
        `Seeded asset ${assetPath} is accessible over HTTP (Status 200)`
      );
    }

    // Clean up test article
    if (artId) {
      await request('DELETE', `/api/insights/articles/${artId}`);
      console.log(`\nCleaned up ephemeral test article #${artId}`);
    }

    console.log('\n================================================================');
    console.log(`STAGE 3 VERIFICATION SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (err) {
    console.error('Fatal Stage 3 test error:', err);
    process.exit(1);
  }
}

runStage3Tests();
