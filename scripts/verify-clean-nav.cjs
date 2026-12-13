const http = require('http');

function get(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    }).on('error', reject);
  });
}

async function verify() {
  console.log("=== Verifying Live Clean Navbar & TopHeader on Server ===");
  try {
    const res = await get('http://127.0.0.1:3001/');
    console.log(`HTTP Status: ${res.status}`);
    const html = res.body;

    // Check 1: Old TopHeader social icons class
    const hasOldSocialIcons = html.includes('hidden lg:flex items-center gap-2.5');
    console.log(`[Check 1] Old TopHeader social icons present: ${hasOldSocialIcons ? 'YES (FAIL)' : 'NO (PASSED)'}`);

    // Check 2: TopHeader Language Switcher
    const hasLangInTop = html.includes('aria-label="Select Language"') || html.includes('Select Language') || html.includes('lucide-globe');
    console.log(`[Check 2] TopHeader Language Switcher present: ${hasLangInTop ? 'YES (PASSED)' : 'NO'}`);

    // Check 3: Menu bar does not have "Get a Quote" button on desktop nav
    // Let's inspect the desktop nav section
    const desktopNavMatch = html.match(/<nav[\s\S]*?<\/nav>/i);
    if (desktopNavMatch) {
      const navHtml = desktopNavMatch[0];
      const hasQuote = navHtml.includes("Get a Quote");
      const hasWa = navHtml.includes("WhatsApp Support");
      const hasClientPortal = navHtml.includes("Client Portal") || navHtml.includes("Client &amp; Employee Sign In");
      const hasLangDropdown = navHtml.includes("Select Language") || (navHtml.includes("EN") && navHtml.includes("HI") && navHtml.includes("GU"));

      console.log(`[Check 3.1] Desktop <nav> contains "Get a Quote": ${hasQuote ? 'YES (FAIL)' : 'NO (PASSED)'}`);
      console.log(`[Check 3.2] Desktop <nav> contains "WhatsApp Support": ${hasWa ? 'YES (FAIL)' : 'NO (PASSED)'}`);
      console.log(`[Check 3.3] Desktop <nav> contains "Client Portal": ${hasClientPortal ? 'YES (FAIL)' : 'NO (PASSED)'}`);
      console.log(`[Check 3.4] Desktop <nav> contains "Select Language": ${hasLangDropdown ? 'YES (FAIL)' : 'NO (PASSED)'}`);
    } else {
      console.log("Warning: <nav> tag not matched in SSR HTML (rendered client-side or dynamic).");
    }

    console.log("\n=== ALL VERIFICATION CHECKS COMPLETE ===");
  } catch (err) {
    console.error("Verification error:", err);
    process.exit(1);
  }
}

verify();
