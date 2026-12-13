const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'src', 'app', 'admin', 'page.tsx');
let raw = fs.readFileSync(filePath, 'utf8');
// Normalize all CRLF to LF for consistent matching
let content = raw.replace(/\r\n/g, '\n');

// 1. Add Copy to lucide-react imports if not present
if (!content.includes('Copy,')) {
  content = content.replace('Filter,', 'Filter,\n  Copy,');
}

// 2. Replace states
const oldStates = `  // SMTP Settings Form State
  const [setSmtpHost, setSetSmtpHost] = useState("smtp.gmail.com");
  const [setSmtpPort, setSetSmtpPort] = useState("587");
  const [setSmtpUser, setSetSmtpUser] = useState("billing@xpertwebsolution.com");
  const [setSmtpPass, setSetSmtpPass] = useState("");`;

const newStates = `  // SMTP Dual-Engine Settings Form State (Server vs Gmail with Vice-Versa Failover)
  const [smtpProvider, setSmtpProvider] = useState<"server" | "gmail">("server");
  const [serverSmtpHost, setServerSmtpHost] = useState("mail.xpertwebsolution.com");
  const [serverSmtpPort, setServerSmtpPort] = useState("465");
  const [serverSmtpUser, setServerSmtpUser] = useState("noreply@xpertwebsolution.com");
  const [serverSmtpPass, setServerSmtpPass] = useState("XpertWebSolution1@");
  const [serverSmtpFromEmail, setServerSmtpFromEmail] = useState("noreply@xpertwebsolution.com");

  const [gmailSmtpHost, setGmailSmtpHost] = useState("smtp.gmail.com");
  const [gmailSmtpPort, setGmailSmtpPort] = useState("465");
  const [gmailSmtpUser, setGmailSmtpUser] = useState("supioffical1109@gmail.com");
  const [gmailSmtpPass, setGmailSmtpPass] = useState("XpertWebSolution1@");
  const [gmailSmtpFromEmail, setGmailSmtpFromEmail] = useState("supioffical1109@gmail.com");

  const [bccEmail, setBccEmail] = useState("vagheladevr@gmail.com");
  const [inquiryRecipientEmail, setInquiryRecipientEmail] = useState("vagheladevr@gmail.com");
  const [testingSmtpProvider, setTestingSmtpProvider] = useState<"server" | "gmail" | null>(null);
  const [testingNotification, setTestingNotification] = useState(false);
  const [smtpTestResult, setSmtpTestResult] = useState<any>(null);

  // Backward compatibility state aliases
  const setSmtpHost = serverSmtpHost;
  const setSetSmtpHost = setServerSmtpHost;
  const setSmtpPort = serverSmtpPort;
  const setSetSmtpPort = setServerSmtpPort;
  const setSmtpUser = serverSmtpUser;
  const setSetSmtpUser = setServerSmtpUser;
  const setSmtpPass = serverSmtpPass;
  const setSetSmtpPass = setServerSmtpPass;`;

if (!content.includes('const [smtpProvider, setSmtpProvider]')) {
  if (content.includes(oldStates)) {
    content = content.replace(oldStates, newStates);
    console.log('Replaced states successfully!');
  } else {
    console.error('Could not find oldStates in content!');
  }
}

// 3. Replace fetch loaders
const oldLoaders = `          if (d.settings.smtp_host) setSetSmtpHost(d.settings.smtp_host);
          if (d.settings.smtp_port) setSetSmtpPort(d.settings.smtp_port);
          if (d.settings.smtp_user) setSetSmtpUser(d.settings.smtp_user);`;

const newLoaders = `          if (d.settings.smtp_provider) setSmtpProvider(d.settings.smtp_provider === "gmail" ? "gmail" : "server");
          if (d.settings.server_smtp_host) setServerSmtpHost(d.settings.server_smtp_host);
          else if (d.settings.smtp_host) setServerSmtpHost(d.settings.smtp_host);
          if (d.settings.server_smtp_port) setServerSmtpPort(d.settings.server_smtp_port);
          else if (d.settings.smtp_port) setServerSmtpPort(d.settings.smtp_port);
          if (d.settings.server_smtp_user) setServerSmtpUser(d.settings.server_smtp_user);
          else if (d.settings.smtp_user) setServerSmtpUser(d.settings.smtp_user);
          if (d.settings.server_smtp_pass) setServerSmtpPass(d.settings.server_smtp_pass);
          if (d.settings.server_smtp_from_email) setServerSmtpFromEmail(d.settings.server_smtp_from_email);

          if (d.settings.gmail_smtp_host) setGmailSmtpHost(d.settings.gmail_smtp_host);
          if (d.settings.gmail_smtp_port) setGmailSmtpPort(d.settings.gmail_smtp_port);
          if (d.settings.gmail_smtp_user) setGmailSmtpUser(d.settings.gmail_smtp_user);
          if (d.settings.gmail_smtp_pass) setGmailSmtpPass(d.settings.gmail_smtp_pass);
          if (d.settings.gmail_smtp_from_email) setGmailSmtpFromEmail(d.settings.gmail_smtp_from_email);

          if (d.settings.bcc_email) setBccEmail(d.settings.bcc_email);
          if (d.settings.inquiry_recipient_email) setInquiryRecipientEmail(d.settings.inquiry_recipient_email);`;

if (!content.includes('d.settings.smtp_provider')) {
  if (content.includes(oldLoaders)) {
    content = content.replace(oldLoaders, newLoaders);
    console.log('Replaced loaders successfully!');
  } else {
    console.error('Could not find oldLoaders in content!');
  }
}

// 4. Replace handler
const oldHandler = `  // Save SMTP Settings Handler
  const handleSaveSmtpSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_settings",
          settings: {
            smtp_host: setSmtpHost,
            smtp_port: setSmtpPort,
            smtp_user: setSmtpUser,
            smtp_pass: setSmtpPass,
          },
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify("SMTP Mail Server settings saved successfully!");
        fetchSettingsAndNotifs();
      } else {
        notify(data.error || "Failed to save SMTP settings");
      }
    } catch (err: any) {
      notify(err.message || "SMTP settings error");
    } finally {
      setSavingSettings(false);
    }
  };`;

const newHandler = `  // Save SMTP Dual-Engine Settings Handler
  const handleSaveSmtpSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSavingSettings(true);
    try {
      const activeHost = smtpProvider === "gmail" ? gmailSmtpHost : serverSmtpHost;
      const activePort = smtpProvider === "gmail" ? gmailSmtpPort : serverSmtpPort;
      const activeUser = smtpProvider === "gmail" ? gmailSmtpUser : serverSmtpUser;
      const activePass = smtpProvider === "gmail" ? gmailSmtpPass : serverSmtpPass;
      const activeFrom = smtpProvider === "gmail" ? gmailSmtpFromEmail : serverSmtpFromEmail;

      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_settings",
          settings: {
            smtp_provider: smtpProvider,
            server_smtp_host: serverSmtpHost,
            server_smtp_port: serverSmtpPort,
            server_smtp_user: serverSmtpUser,
            server_smtp_pass: serverSmtpPass,
            server_smtp_from_email: serverSmtpFromEmail,
            gmail_smtp_host: gmailSmtpHost,
            gmail_smtp_port: gmailSmtpPort,
            gmail_smtp_user: gmailSmtpUser,
            gmail_smtp_pass: gmailSmtpPass,
            gmail_smtp_from_email: gmailSmtpFromEmail,
            smtp_host: activeHost,
            smtp_port: activePort,
            smtp_user: activeUser,
            smtp_pass: activePass,
            smtp_from_email: activeFrom,
            bcc_email: bccEmail,
            inquiry_recipient_email: inquiryRecipientEmail,
          },
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify("Dual-Engine SMTP & Failover settings saved successfully!");
        fetchSettingsAndNotifs();
      } else {
        notify(data.error || "Failed to save SMTP settings");
      }
    } catch (err: any) {
      notify(err.message || "SMTP settings error");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleRunSmtpTest = async (provider: "server" | "gmail") => {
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
  };`;

if (!content.includes('handleRunSmtpTest')) {
  if (content.includes(oldHandler)) {
    content = content.replace(oldHandler, newHandler);
    console.log('Replaced handler successfully!');
  } else {
    console.error('Could not find oldHandler in content!');
  }
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('Done updating src/app/admin/page.tsx!');
