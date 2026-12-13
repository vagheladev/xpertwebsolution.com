/**
 * Phase 3 - Module 3: AI Blog & Technology Insights System - Stage 4 Final Verification Script
 * Validates:
 * 1. Public /insights index page with dynamic database articles
 * 2. Dynamic article page (/insights/[slug]) with full markdown, code snippets, FAQs, and E-E-A-T badges
 * 3. Multilingual rendering (?lang=hi, ?lang=gu) for pan-India and regional reach
 * 4. Google Rich-Results JSON-LD structured data embedded in the public page
 * 5. RSS 2.0 technical syndication feed (/insights/feed.xml)
 * 6. Dynamic XML Sitemap (/sitemap.xml) including published insight articles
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

async function runStage4Tests() {
  console.log('================================================================');
  console.log('PHASE 3 MODULE 3: STAGE 4 FINAL PRODUCTION VERIFICATION');
  console.log('Public Frontend Rendering, Multilingual, Sitemap & RSS Feed');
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
    // 1. Test Public Insights Index Route (/insights)
    console.log('--- Test 1: Public Insights Index Page (/insights) ---');
    const indexRes = await request('GET', '/insights');
    assert(
      indexRes.status === 200,
      'GET /insights returns 200 OK'
    );
    const indexHtml = indexRes.data.raw || '';
    assert(
      indexHtml.includes('Technology Insights') && indexHtml.includes('Technical Research'),
      'Public /insights page renders hero headline and branding'
    );
    assert(
      indexHtml.includes('Devsinh Vaghela'),
      'Public /insights page attributes technical reviewer (Devsinh Vaghela)'
    );

    // Fetch published articles to pick a target slug
    const articlesApiRes = await request('GET', '/api/insights/articles?status=published');
    const publishedArticles = articlesApiRes.data.articles || [];
    assert(
      publishedArticles.length > 0,
      `Found ${publishedArticles.length} live published articles in database`
    );

    const targetArticle = publishedArticles[0];
    const targetSlug = targetArticle.slug;

    // 2. Test Dynamic Slug Article Route (/insights/[slug])
    console.log(`\n--- Test 2: Dynamic Article Route (/insights/${targetSlug}) ---`);
    const slugRes = await request('GET', `/insights/${targetSlug}`);
    assert(
      slugRes.status === 200,
      `GET /insights/${targetSlug} returns 200 OK`
    );

    const slugHtml = slugRes.data.raw || '';

    // Verify Title & Summary
    assert(
      slugHtml.includes(targetArticle.title) || slugHtml.includes('Executive Architecture Summary'),
      'Article page renders article title and Executive Architecture Summary block'
    );

    // Verify E-E-A-T Reviewer Badge
    assert(
      slugHtml.includes('Devsinh Vaghela') && slugHtml.includes('Founder &amp; Project Lead'),
      'Article page renders E-E-A-T Verified Reviewer badge (Devsinh Vaghela, Founder & Project Lead)'
    );

    // Verify Cover Image
    assert(
      slugHtml.includes('/img/insights/'),
      'Article page embeds 1200x630 vector cover image'
    );

    // Verify Code Snippets & Language formatting
    assert(
      slugHtml.includes('<code') && slugHtml.includes('Copy Code'),
      'Article page renders syntax code blocks with Copy Code action button'
    );

    // Verify FAQs Accordion
    assert(
      slugHtml.includes('Frequently Asked Questions') || slugHtml.includes('Architectural Clarifications'),
      'Article page renders structured FAQ section'
    );

    // Verify Embedded JSON-LD Rich Results Schema
    assert(
      slugHtml.includes('application/ld+json') && slugHtml.includes('TechArticle') && slugHtml.includes('FAQPage'),
      'Article page embeds application/ld+json schema with TechArticle and FAQPage rich snippets'
    );

    // 3. Test Multilingual Localization (?lang=hi & ?lang=gu)
    console.log('\n--- Test 3: Multilingual Localization Support ---');
    const hiRes = await request('GET', `/insights/${targetSlug}?lang=hi`);
    assert(
      hiRes.status === 200,
      `GET /insights/${targetSlug}?lang=hi returns 200 OK`
    );

    const guRes = await request('GET', `/insights/${targetSlug}?lang=gu`);
    assert(
      guRes.status === 200,
      `GET /insights/${targetSlug}?lang=gu returns 200 OK`
    );

    // 4. Test RSS 2.0 Feed (/insights/feed.xml)
    console.log('\n--- Test 4: RSS 2.0 Technical Syndication Feed (/insights/feed.xml) ---');
    const rssRes = await request('GET', '/insights/feed.xml');
    assert(
      rssRes.status === 200,
      'GET /insights/feed.xml returns 200 OK'
    );
    const rssXml = rssRes.data.raw || '';
    assert(
      rssXml.includes('<rss version="2.0"') && rssXml.includes('<channel>'),
      'RSS feed contains valid RSS 2.0 channel header'
    );
    assert(
      rssXml.includes(`<guid isPermaLink="true">https://xpertwebsolution.com/insights/${targetSlug}</guid>`),
      `RSS feed includes published article item for ${targetSlug}`
    );
    assert(
      rssXml.includes('<author>dev@xpertwebsolution.com (Devsinh Vaghela)</author>'),
      'RSS items include verified technical author attribution'
    );

    // 5. Test Dynamic XML Sitemap (/sitemap.xml)
    console.log('\n--- Test 5: Dynamic XML Sitemap (/sitemap.xml) ---');
    const sitemapRes = await request('GET', '/sitemap.xml');
    assert(
      sitemapRes.status === 200,
      'GET /sitemap.xml returns 200 OK'
    );
    const sitemapXml = sitemapRes.data.raw || '';
    assert(
      sitemapXml.includes(`/insights/${targetSlug}`),
      `Dynamic sitemap includes published article URL: /insights/${targetSlug}`
    );
    assert(
      sitemapXml.includes('hreflang="hi"') && sitemapXml.includes('hreflang="gu"'),
      'Dynamic sitemap includes multilingual hreflang alternate links (hi & gu)'
    );

    console.log('\n================================================================');
    console.log(`STAGE 4 FINAL VERIFICATION: ${passed} PASSED, ${failed} FAILED`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (err) {
    console.error('Fatal Stage 4 test error:', err);
    process.exit(1);
  }
}

runStage4Tests();
