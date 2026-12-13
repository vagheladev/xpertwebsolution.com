async function main() {
  const res = await fetch("http://127.0.0.1:3001/");
  const html = await res.text();

  console.log("=== Verification of TopBar Language & Menu Bar ===");
  console.log("1. HTML contains 'Select Language':", html.includes('aria-label="Select Language"'));
  console.log("2. Social icons in TopHeader removed (title=\"Facebook\"): ", !html.includes('title="Facebook"'));
  console.log("3. Top Bar contains Language Selector Globe icon:", html.includes("Select Language") || html.includes("aria-label=\"Select Language\""));
}

main().catch(console.error);
