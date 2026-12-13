const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'src', 'app', 'admin', 'page.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Add Copy to lucide-react imports if not present
if (!content.includes('Copy,')) {
  content = content.replace('Filter,', 'Filter,\n  Copy,');
}

// 2. Replace SMTP states
const targetStates = `  // SMTP Settings Form State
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
  content = content.replace(targetStates, newStates);
}

// 3. Update fetchSettingsAndNotifs loaders
const targetLoaders = `          if (d.settings.smtp_host) setSetSmtpHost(d.settings.smtp_host);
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

content = content.replace(targetLoaders, newLoaders);

// 4. Replace handleSaveSmtpSettings with dual engine handler & tests
const targetHandler = `  // Save SMTP Settings Handler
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

content = content.replace(targetHandler, newHandler);

// 5. Replace Section 5 UI
const section5Start = '{/* SECTION 5: SMTP MAIL SERVER SETTINGS */}';
const section6Start = '{/* SECTION 6: COMPANY CONTACT, EMAIL & ADDRESS */}';

const section5Index = content.indexOf(section5Start);
const section6Index = content.indexOf(section6Start);

if (section5Index !== -1 && section6Index !== -1) {
  const section5NewUI = `{/* SECTION 5: DUAL-ENGINE SMTP & AUTO-FAILOVER SETTINGS */}
              <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="pb-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                      <Server className="w-5 h-5 text-sky-600" />
                      <span>SMTP Mail Relay & Dual-Engine Failover Settings</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Choose between Server SMTP and Gmail SMTP. Automatic Vice-Versa failover delivers emails via backup engine if primary fails.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-mono text-[11px] font-bold border border-emerald-200 flex items-center gap-1.5 shadow-sm">
                      <Repeat className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Vice-Versa Failover Active</span>
                    </span>
                  </div>
                </div>

                {/* Primary Outbound Engine Selector */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-50/70 via-indigo-50/50 to-emerald-50/60 border border-sky-100/80">
                  <div className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <Settings className="w-4 h-4 text-sky-600" />
                    <span>Select Active Primary SMTP Mail Engine:</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setSmtpProvider("server")}
                      className={\`p-4 rounded-xl border text-left transition-all flex items-start gap-3 \${
                        smtpProvider === "server"
                          ? "bg-white border-sky-500 shadow-md ring-2 ring-sky-500/20"
                          : "bg-white/60 border-slate-200 hover:bg-white hover:border-slate-300"
                      }\`}
                    >
                      <div className={\`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 \${
                        smtpProvider === "server" ? "border-sky-600 bg-sky-600 text-white" : "border-slate-300"
                      }\`}>
                        {smtpProvider === "server" && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                          <span>🏢 Server SMTP Relay</span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-sky-100 text-sky-800 font-semibold">Recommended</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">mail.xpertwebsolution.com:465 (SSL)</div>
                        <div className="text-[11px] text-slate-600 mt-1">Sender: noreply@xpertwebsolution.com</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSmtpProvider("gmail")}
                      className={\`p-4 rounded-xl border text-left transition-all flex items-start gap-3 \${
                        smtpProvider === "gmail"
                          ? "bg-white border-red-500 shadow-md ring-2 ring-red-500/20"
                          : "bg-white/60 border-slate-200 hover:bg-white hover:border-slate-300"
                      }\`}
                    >
                      <div className={\`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 \${
                        smtpProvider === "gmail" ? "border-red-600 bg-red-600 text-white" : "border-slate-300"
                      }\`}>
                        {smtpProvider === "gmail" && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                          <span>🔴 Gmail SMTP Relay</span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-red-100 text-red-800 font-semibold">Google Auth</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">smtp.gmail.com:465 (SSL)</div>
                        <div className="text-[11px] text-slate-600 mt-1">Sender: supioffical1109@gmail.com</div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Form Inputs for Both Engines */}
                <form onSubmit={handleSaveSmtpSettings} className="space-y-6">
                  {/* ENGINE 1: SERVER SMTP */}
                  <div className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-slate-50/50 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span>
                        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                          Server SMTP Relay (mail.xpertwebsolution.com)
                        </h4>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href="/api/admin/test-email?provider=server"
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-[11px] font-mono font-medium flex items-center gap-1 transition-all"
                          title="Open Server SMTP test endpoint"
                        >
                          <ExternalLink className="w-3 h-3 text-sky-600" />
                          <span>Test URL</span>
                        </a>
                        <button
                          type="button"
                          disabled={testingSmtpProvider === "server"}
                          onClick={() => handleRunSmtpTest("server")}
                          className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all disabled:opacity-50"
                        >
                          {testingSmtpProvider === "server" ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Send className="w-3.5 h-3.5" />
                          )}
                          <span>Test Server SMTP</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">Incoming / Outgoing Host</label>
                        <input
                          type="text"
                          value={serverSmtpHost}
                          onChange={(e) => setServerSmtpHost(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-sky-500 bg-white"
                          placeholder="mail.xpertwebsolution.com"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Port</label>
                        <input
                          type="text"
                          value={serverSmtpPort}
                          onChange={(e) => setServerSmtpPort(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-sky-500 bg-white"
                          placeholder="465"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Encryption Mode</label>
                        <input
                          type="text"
                          readOnly
                          value="SSL / TLS (Port 465)"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-500 bg-slate-100 font-mono"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">Server Username / Account</label>
                        <input
                          type="text"
                          value={serverSmtpUser}
                          onChange={(e) => setServerSmtpUser(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-sky-500 bg-white"
                          placeholder="noreply@xpertwebsolution.com"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">Server Password</label>
                        <input
                          type="password"
                          value={serverSmtpPass}
                          onChange={(e) => setServerSmtpPass(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-sky-500 bg-white"
                          placeholder="••••••••••••••••"
                        />
                      </div>
                    </div>
                  </div>

                  {/* ENGINE 2: GMAIL SMTP */}
                  <div className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-slate-50/50 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                          Gmail SMTP Relay (smtp.gmail.com)
                        </h4>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href="/api/admin/test-email?provider=gmail"
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-[11px] font-mono font-medium flex items-center gap-1 transition-all"
                          title="Open Gmail SMTP test endpoint"
                        >
                          <ExternalLink className="w-3 h-3 text-red-600" />
                          <span>Test URL</span>
                        </a>
                        <button
                          type="button"
                          disabled={testingSmtpProvider === "gmail"}
                          onClick={() => handleRunSmtpTest("gmail")}
                          className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all disabled:opacity-50"
                        >
                          {testingSmtpProvider === "gmail" ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Send className="w-3.5 h-3.5" />
                          )}
                          <span>Test Gmail SMTP</span>
                        </button>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200/80 text-xs text-amber-900 leading-relaxed space-y-1">
                      <div className="font-bold flex items-center gap-1.5 text-amber-800">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        <span>Google 2-Step Verification & App Password Requirement</span>
                      </div>
                      <p className="text-[11px] text-amber-700">
                        If 2FA is active on <span className="font-mono font-bold">supioffical1109@gmail.com</span>, Google will reject standard account passwords with error <span className="font-mono font-bold">534-5.7.9 Application-specific password required</span>. Generate a 16-character App Password at{" "}
                        <a
                          href="https://myaccount.google.com/apppasswords"
                          target="_blank"
                          rel="noreferrer"
                          className="underline font-bold text-amber-900 hover:text-amber-950 inline-flex items-center gap-0.5"
                        >
                          myaccount.google.com/apppasswords
                          <ExternalLink className="w-3 h-3" />
                        </a>{" "}
                        and paste it into the password field below.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">Gmail SMTP Host</label>
                        <input
                          type="text"
                          value={gmailSmtpHost}
                          onChange={(e) => setGmailSmtpHost(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-red-500 bg-white"
                          placeholder="smtp.gmail.com"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Port</label>
                        <input
                          type="text"
                          value={gmailSmtpPort}
                          onChange={(e) => setGmailSmtpPort(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-red-500 bg-white"
                          placeholder="465"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Encryption Mode</label>
                        <input
                          type="text"
                          readOnly
                          value="SSL (465) / TLS (587)"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-500 bg-slate-100 font-mono"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">Gmail Account Email</label>
                        <input
                          type="text"
                          value={gmailSmtpUser}
                          onChange={(e) => setGmailSmtpUser(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-red-500 bg-white"
                          placeholder="supioffical1109@gmail.com"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">Google App Password (16 characters)</label>
                        <input
                          type="password"
                          value={gmailSmtpPass}
                          onChange={(e) => setGmailSmtpPass(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-red-500 bg-white"
                          placeholder="••••••••••••••••"
                        />
                      </div>
                    </div>
                  </div>

                  {/* GLOBAL RECIPIENT & BCC SETTINGS */}
                  <div className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-slate-50/50 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4 text-emerald-600" />
                        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                          Notification Recipient & Global BCC Email Settings
                        </h4>
                      </div>
                      <button
                        type="button"
                        disabled={testingNotification}
                        onClick={handleTestNotification}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all disabled:opacity-50"
                      >
                        {testingNotification ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Bell className="w-3.5 h-3.5" />
                        )}
                        <span>Send Test System Notification</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Inbound Inquiries & Notifications Recipient Email
                        </label>
                        <input
                          type="email"
                          value={inquiryRecipientEmail}
                          onChange={(e) => setInquiryRecipientEmail(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-emerald-500 bg-white"
                          placeholder="vagheladevr@gmail.com"
                        />
                        <p className="text-[11px] text-slate-500 mt-1">
                          All contact forms, applications, orders, and system alerts are sent here.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Global Outbound BCC Email (Receives copy of ALL outbound emails)
                        </label>
                        <input
                          type="email"
                          value={bccEmail}
                          onChange={(e) => setBccEmail(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-emerald-500 bg-white"
                          placeholder="vagheladevr@gmail.com"
                        />
                        <p className="text-[11px] text-slate-500 mt-1">
                          Invoices, welcome emails, domain quotations, and task notifications are BCCed to this address.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* LIVE SMTP TEST RESULTS BANNER */}
                  {smtpTestResult && (
                    <div
                      className={\`p-4 rounded-2xl border text-xs leading-relaxed transition-all \${
                        smtpTestResult.success
                          ? "bg-emerald-50/90 border-emerald-300 text-emerald-900"
                          : "bg-rose-50/90 border-rose-300 text-rose-900"
                      }\`}
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-current/10 font-bold">
                        <span className="flex items-center gap-1.5">
                          {smtpTestResult.success ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-rose-600" />
                          )}
                          <span>
                            {smtpTestResult.success
                              ? "SMTP Connection & Dispatch Succeeded"
                              : "SMTP Dispatch / Authentication Failed"}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setSmtpTestResult(null)}
                          className="text-xs opacity-60 hover:opacity-100"
                        >
                          ✕ Close
                        </button>
                      </div>
                      <p className="mt-2 text-xs font-medium">{smtpTestResult.message}</p>
                      {smtpTestResult.hint && (
                        <div className="mt-2 p-2.5 rounded-lg bg-amber-100/70 border border-amber-300 text-amber-900 text-[11px] font-semibold">
                          💡 Diagnostic Tip: {smtpTestResult.hint}
                        </div>
                      )}
                      {smtpTestResult.details && (
                        <div className="mt-2 p-2 rounded-lg bg-white/70 border border-current/10 font-mono text-[11px] text-slate-700">
                          <div><strong>Engine:</strong> {smtpTestResult.details.provider}</div>
                          <div><strong>Host:</strong> {smtpTestResult.details.host}:{smtpTestResult.details.port}</div>
                          <div><strong>Sender:</strong> {smtpTestResult.details.user}</div>
                          <div><strong>Recipient:</strong> {smtpTestResult.details.targetEmail}</div>
                          {smtpTestResult.details.messageId && (
                            <div><strong>Message ID:</strong> {smtpTestResult.details.messageId}</div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* SAVE BUTTON */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                    <div className="text-xs text-slate-500">
                      Active: <strong className="font-mono text-slate-800">{smtpProvider === "gmail" ? "Gmail SMTP" : "Server SMTP"}</strong> &bull; Backup: <strong className="font-mono text-slate-800">{smtpProvider === "gmail" ? "Server SMTP" : "Gmail SMTP"}</strong>
                    </div>
                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-md shadow-sky-600/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                    >
                      {savingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                      <span>Save All SMTP & Failover Settings</span>
                    </button>
                  </div>
                </form>
              </div>

              `;

  content = content.substring(0, section5Index) + section5NewUI + content.substring(section6Index);
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('Successfully updated src/app/admin/page.tsx with Dual-Engine SMTP & Failover UI!');
