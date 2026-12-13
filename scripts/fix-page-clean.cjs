const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'src', 'app', 'admin', 'page.tsx');
let c = fs.readFileSync(filePath, 'utf8');

const badStart = '  const handleRunSmtpTest = async (provider: "server" | "gmail") => {';
const badEnd = '// Save Company Email, Address & Location Handler';

const idxStart = c.indexOf(badStart);
const idxEnd = c.indexOf(badEnd);

if (idxStart === -1 || idxEnd === -1) {
  console.error('Could not find markers!', idxStart, idxEnd);
  process.exit(1);
}

const cleanCode = `  const handleRunSmtpTest = async (provider: "server" | "gmail") => {
    setTestingSmtpProvider(provider);
    setSmtpTestResult(null);
    try {
      const res = await fetch("/api/admin/test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          to: inquiryRecipientEmail || "vagheladevr@gmail.com",
        }),
      });
      const data = await res.json();
      setSmtpTestResult(data);
      if (data.success) {
        notify(\`✅ \${provider.toUpperCase()} SMTP verification passed! Sent to \${inquiryRecipientEmail || "vagheladevr@gmail.com"}\`);
      } else {
        notify(\`⚠️ \${provider.toUpperCase()} test failed: \${data.message || data.error}\`);
      }
    } catch (err: any) {
      const errObj = { success: false, message: err.message };
      setSmtpTestResult(errObj);
      notify(\`Test error: \${err.message}\`);
    } finally {
      setTestingSmtpProvider(null);
    }
  };

  const handleTestNotification = async () => {
    setTestingNotification(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test_notification" }),
      });
      const data = await res.json();
      if (data.success) {
        notify("✅ Notification test dispatched to " + (data.recipient || "vagheladevr@gmail.com"));
        fetchSettingsAndNotifs();
      } else {
        notify("⚠️ Notification dispatch failed: " + (data.error || "Unknown"));
      }
    } catch (err: any) {
      notify("Notification test error: " + err.message);
    } finally {
      setTestingNotification(false);
    }
  };

  `;

c = c.substring(0, idxStart) + cleanCode + c.substring(idxEnd);
fs.writeFileSync(filePath, c, 'utf8');
console.log('Successfully cleaned admin/page.tsx!');
