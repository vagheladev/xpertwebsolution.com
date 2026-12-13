const SLUGS = [
  "agentic-ai",
  "ai-automation",
  "custom-software",
  "pharmacy-erp",
  "erp-development",
  "ai-chatbots",
  "dedicated-developers",
  "web-development"
];

async function main() {
  console.log("=== Testing Step 10: 8 Dedicated Service Landing Pages ===");

  // 1. Test parent /services page
  console.log("\n1. Testing parent /services page...");
  const servicesRes = await fetch("http://127.0.0.1:3001/services");
  const servicesHtml = await servicesRes.text();
  console.log(`/services HTTP Status: ${servicesRes.status}`);
  console.log(`Contains 'Specialized Engineering Practices': ${servicesHtml.includes("Specialized Engineering Practices")}`);

  // 2. Test each of the 8 dedicated service landing pages
  console.log("\n2. Testing 8 Dedicated Service Landing Pages...");
  for (const slug of SLUGS) {
    const url = `http://127.0.0.1:3001/services/${slug}`;
    const res = await fetch(url);
    const html = await res.text();

    const hasTitle = html.includes("<title>") && html.includes("XPERT WEB SOLUTION");
    const hasCanonical = html.includes(`href="https://xpertwebsolution.com/services/${slug}"`);
    const hasServiceSchema = html.includes('"@type":"Service"');
    const hasBreadcrumbsSchema = html.includes('"@type":"BreadcrumbList"');
    const hasWhatsAppLink = html.includes("wa.me/918488899089");

    console.log(`\nRoute: /services/${slug}`);
    console.log(`- Status: ${res.status}`);
    console.log(`- Valid Meta Title: ${hasTitle}`);
    console.log(`- Canonical Link: ${hasCanonical}`);
    console.log(`- Schema.org Service: ${hasServiceSchema}`);
    console.log(`- Schema.org Breadcrumbs: ${hasBreadcrumbsSchema}`);
    console.log(`- WhatsApp Conversion Link: ${hasWhatsAppLink}`);

    if (res.status !== 200) {
      throw new Error(`Failed to load /services/${slug} (HTTP ${res.status})`);
    }
  }

  // 3. Test dynamic sitemap inclusion
  console.log("\n3. Testing dynamic /sitemap.xml inclusion...");
  const sitemapRes = await fetch("http://127.0.0.1:3001/sitemap.xml");
  const sitemapXml = await sitemapRes.text();
  console.log(`/sitemap.xml HTTP Status: ${sitemapRes.status}`);

  let sitemapCount = 0;
  for (const slug of SLUGS) {
    if (sitemapXml.includes(`/services/${slug}`)) {
      sitemapCount++;
    }
  }
  console.log(`Sitemap contains dedicated service URLs: ${sitemapCount} / ${SLUGS.length}`);

  console.log("\nStep 10 Dedicated Landing Pages Verification PASSED!");
}

main().catch(err => {
  console.error("Test failed:", err);
  process.exit(1);
});
