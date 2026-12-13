async function main() {
  const schemaTest = await fetch("https://xpertwebsolution.com/api/seo/schema", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      schema: {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "Custom AI Development",
      },
    }),
  }).then((r) => r.json());
  console.log("Schema validation result:", schemaTest);

  const redirectsList = await fetch("https://xpertwebsolution.com/api/seo/redirects").then((r) => r.json());
  console.log("Redirects list result:", redirectsList);

  // Test creating a redirect rule
  const createRes = await fetch("https://xpertwebsolution.com/api/seo/redirects", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      source_url: "/test-legacy-service",
      destination_url: "/services",
      http_status: 301,
      is_active: true,
      notes: "Test 301 redirect for Step 5 verification",
      adminUserName: "Antigravity Verifier",
    }),
  }).then((r) => r.json());
  console.log("Create redirect result:", createRes);

  if (createRes.success && createRes.id) {
    // Wait 1 second for cache warmup, then test redirect with HEAD request
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const headRes = await fetch("https://xpertwebsolution.com/test-legacy-service", {
      redirect: "manual",
    });
    console.log("Redirect HTTP Status:", headRes.status);
    console.log("Redirect Location Header:", headRes.headers.get("location"));

    // Verify hit count recorded
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const verifyList = await fetch("https://xpertwebsolution.com/api/seo/redirects").then((r) => r.json());
    const rule = verifyList.redirects?.find((r) => r.id === createRes.id);
    console.log("Created rule stats in DB:", rule);

    // Delete test redirect to leave production clean
    const delRes = await fetch(`https://xpertwebsolution.com/api/seo/redirects?id=${createRes.id}`, {
      method: "DELETE",
    }).then((r) => r.json());
    console.log("Clean up delete result:", delRes);
  }
}

main().catch(console.error);
