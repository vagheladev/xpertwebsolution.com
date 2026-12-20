import { NextRequest, NextResponse } from "next/server";
import { sendTestSmtpEmail, getSmtpConfig } from "@/lib/mailer";
import { logAudit } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const providerParam = searchParams.get("provider");
    const provider: "server" | "gmail" | undefined =
      providerParam === "gmail" ? "gmail" : providerParam === "server" ? "server" : undefined;
    const toParam = searchParams.get("to") || undefined;
    const format = searchParams.get("format");
    const isBrowser = request.headers.get("accept")?.includes("text/html") && format !== "json";

    const result = await sendTestSmtpEmail(toParam, provider);

    await logAudit({
      action: "SMTP_TEST_GET",
      module: "settings",
      details: `Provider: ${provider || "active"} | Recipient: ${toParam || "default"} | Status: ${result.success ? "success" : "failed"} | ${result.message || result.error || ""}`,
    });

    if (isBrowser) {
      const isGmail534 =
        !result.success &&
        (result.error?.includes("534") ||
          result.error?.includes("Application-specific password") ||
          result.hint?.includes("App Password"));

      const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>SMTP Engine Diagnostics — Xpert Web Solution</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #0b1329; color: #f1f5f9; padding: 24px; min-height: 100vh; display: flex; align-items: center; justify-content: center; }
    .card { background: #131d38; border: 1px solid #1e2d56; border-radius: 20px; max-width: 680px; width: 100%; padding: 32px; box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
    .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #1e2d56; padding-bottom: 20px; margin-bottom: 24px; }
    .title { font-size: 20px; font-weight: 800; color: #ffffff; display: flex; align-items: center; gap: 10px; }
    .badge { font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 4px 12px; border-radius: 9999px; letter-spacing: 0.5px; }
    .badge-success { background: rgba(16, 185, 129, 0.2); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.4); }
    .badge-warning { background: rgba(245, 158, 11, 0.2); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.4); }
    .badge-error { background: rgba(239, 68, 68, 0.2); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.4); }
    .status-box { padding: 18px 20px; border-radius: 14px; margin-bottom: 20px; font-size: 14px; line-height: 1.6; }
    .status-box.success { background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); color: #a7f3d0; }
    .status-box.warning { background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.3); color: #fde68a; }
    .status-box.error { background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); color: #fecaca; }
    .info-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 13px; }
    .info-table td { padding: 10px 12px; border-bottom: 1px solid #1e2d56; }
    .info-table td.label { color: #94a3b8; font-weight: 600; width: 35%; }
    .info-table td.value { color: #f1f5f9; font-family: monospace; }
    .action-guide { background: #0d152a; border: 1px solid #1e2d56; border-radius: 14px; padding: 20px; margin-bottom: 24px; }
    .action-title { font-size: 13px; font-weight: 700; color: #fbbf24; text-transform: uppercase; margin-bottom: 12px; display: flex; align-items: center; gap: 8px; }
    .action-steps { font-size: 13px; color: #cbd5e1; line-height: 1.8; padding-left: 20px; }
    .action-steps li { margin-bottom: 6px; }
    .action-steps strong { color: #ffffff; }
    .btn-row { display: flex; flex-wrap: wrap; gap: 12px; justify-content: flex-end; }
    .btn { display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; border-radius: 10px; font-size: 13px; font-weight: 700; text-decoration: none; cursor: pointer; border: none; transition: all 0.2s; }
    .btn-primary { background: #0284c7; color: #ffffff; }
    .btn-primary:hover { background: #0369a1; }
    .btn-google { background: #dc2626; color: #ffffff; }
    .btn-google:hover { background: #b91c1c; }
    .btn-secondary { background: #1e2d56; color: #cbd5e1; border: 1px solid #2d3f6f; }
    .btn-secondary:hover { background: #2d3f6f; color: #ffffff; }
    .failover-notice { background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.3); border-radius: 12px; padding: 14px 16px; font-size: 12px; color: #93c5fd; line-height: 1.5; margin-bottom: 24px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div class="title">
        <span>⚡ SMTP Diagnostics</span>
      </div>
      <span class="badge ${result.success ? "badge-success" : isGmail534 ? "badge-warning" : "badge-error"}">
        ${result.success ? "Connection Verified" : isGmail534 ? "Action Required" : "Failed"}
      </span>
    </div>

    ${
      result.success
        ? `
      <div class="status-box success">
        <strong>✅ Dispatched Successfully!</strong><br>
        ${result.message}
      </div>
    `
        : `
      <div class="status-box ${isGmail534 ? "warning" : "error"}">
        <strong>${isGmail534 ? "⚠️ Google 2-Step Verification Active" : "❌ Connection Failed"}</strong><br>
        ${result.message}
      </div>
    `
    }

    <table class="info-table">
      <tr>
        <td class="label">Tested Engine:</td>
        <td class="value">${(provider || "active").toUpperCase()} SMTP</td>
      </tr>
      <tr>
        <td class="label">SMTP Host & Port:</td>
        <td class="value">${result.details?.host || "smtp.gmail.com"}:${result.details?.port || "465"}</td>
      </tr>
      <tr>
        <td class="label">Sender Account:</td>
        <td class="value">${result.details?.user || "xpertwebsolution@gmail.com"}</td>
      </tr>
      <tr>
        <td class="label">Test Recipient:</td>
        <td class="value">${result.details?.targetEmail || "vagheladevr@gmail.com"}</td>
      </tr>
      ${
        (result.details as any)?.messageId
          ? `
      <tr>
        <td class="label">Message ID:</td>
        <td class="value">${(result.details as any).messageId}</td>
      </tr>
      `
          : ""
      }
    </table>

    ${
      isGmail534
        ? `
      <div class="action-guide">
        <div class="action-title">
          <span>🔑 How to Resolve in 30 Seconds:</span>
        </div>
        <p style="font-size: 12px; color: #94a3b8; margin-bottom: 12px;">
          Google strictly prohibits standard passwords for automated SMTP when 2-Step Verification is active. Follow these 4 quick steps:
        </p>
        <ol class="action-steps">
          <li>Open Google Security: <strong><a href="https://myaccount.google.com/apppasswords" target="_blank" style="color: #60a5fa; text-decoration: underline;">myaccount.google.com/apppasswords</a></strong></li>
          <li>Log in with <strong>xpertwebsolution@gmail.com</strong></li>
          <li>Under <strong>App name</strong>, type <strong>XpertWebSolution</strong> and click <strong>Create</strong></li>
          <li>Google will display a <strong>16-character code</strong> (e.g., <code>abcd efgh ijkl mnop</code>). Copy it!</li>
          <li>Go to the <a href="/admin" style="color: #60a5fa; text-decoration: underline;">Admin Settings Console</a>, paste the 16 characters into <strong>Google App Password</strong>, and click <strong>Save</strong>.</li>
        </ol>
      </div>

      <div class="failover-notice">
        <strong>🛡️ Zero Downtime Protection:</strong><br>
        While you generate your 16-character Google App Password, the system's <strong>Vice-Versa Auto-Failover</strong> is automatically routing all inquiries, job applications, and notifications through <strong>Server SMTP (mail.xpertwebsolution.com:465)</strong>. No emails are dropped.
      </div>
    `
        : ""
    }

    <div class="btn-row">
      ${
        isGmail534
          ? `
        <a href="https://myaccount.google.com/apppasswords" target="_blank" class="btn btn-google">
          🔑 Open Google App Passwords &rarr;
        </a>
      `
          : ""
      }
      <a href="/admin" class="btn btn-primary">
        ⚙️ Open Admin Console
      </a>
      <a href="?provider=${provider === "gmail" ? "server" : "gmail"}" class="btn btn-secondary">
        🔄 Test ${provider === "gmail" ? "Server SMTP" : "Gmail SMTP"}
      </a>
    </div>
  </div>
</body>
</html>`;

      return new NextResponse(html, {
        status: result.success ? 200 : 400,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error during SMTP test execution.",
        error: error.message,
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const providerParam = body.provider;
    const provider: "server" | "gmail" | undefined =
      providerParam === "gmail" ? "gmail" : providerParam === "server" ? "server" : undefined;
    const toParam = body.to || undefined;

    const result = await sendTestSmtpEmail(toParam, provider);

    await logAudit({
      action: "SMTP_TEST_POST",
      module: "settings",
      details: `Provider: ${provider || "active"} | Recipient: ${toParam || "default"} | Status: ${result.success ? "success" : "failed"} | ${result.message || result.error || ""}`,
    });

    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error during SMTP test execution.",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
