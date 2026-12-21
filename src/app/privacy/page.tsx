import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Lock, Database, Trash2, Mail, Scale, FileCheck2, Globe2 } from "lucide-react";
import { generateSeoMetadata } from "@/lib/seo-metadata";
import { generateWebPageSchema, JsonLd } from "@/lib/seo-schema";

export async function generateMetadata(): Promise<Metadata> {
  return generateSeoMetadata({
    pageKey: "privacy",
    locale: "en",
    path: "/privacy",
    fallbackTitle: "Privacy Policy & Google OAuth Data Protection | Xpert Web Solution",
    fallbackDescription:
      "Official Privacy Policy of Xpert Web Solution detailing Google OAuth 2.0 user data access, Limited Use compliance, security safeguards, retention, deletion, and legal protections.",
    keywords: [
      "Xpert Web Solution Privacy Policy",
      "Google OAuth 2.0 Privacy Policy",
      "Google API Services User Data Policy",
      "Data Protection Vadodara India",
    ],
  });
}

export default function PrivacyPolicyPage() {
  const pageSchema = generateWebPageSchema({
    name: "Privacy Policy | Xpert Web Solution",
    description:
      "Official Privacy Policy and Google OAuth 2.0 User Data Protection Notice for Xpert Web Solution.",
    url: "/privacy",
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "Privacy Policy", url: "/privacy" },
    ],
  });

  return (
    <div className="relative pt-28 pb-20 md:pt-32 md:pb-28 bg-transparent text-slate-100 overflow-hidden">
      <JsonLd data={pageSchema} />

      <div className="absolute top-0 right-1/4 w-[700px] h-[420px] bg-blue-600/15 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/4 w-[600px] h-[380px] bg-violet-600/15 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="text-center space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-400 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>Legal &amp; Google OAuth 2.0 Compliance</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
            Privacy Policy
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Effective Date: <strong className="text-white">December 21, 2026</strong> &nbsp;|&nbsp; Last Updated:{" "}
            <strong className="text-white">December 21, 2026</strong>
          </p>
          <p className="text-xs text-slate-400 max-w-2xl mx-auto">
            Published by <strong className="text-slate-200">Xpert Web Solution</strong> (
            <span className="text-cyan-400">https://www.xpertwebsolution.com</span>)
          </p>
        </div>

        {/* Quick Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
          <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 backdrop-blur-sm">
            <div className="flex items-center gap-2.5 text-cyan-400 font-bold text-sm mb-2">
              <Lock className="w-4 h-4" />
              Google API Limited Use
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              We strictly adhere to the Google API Services User Data Policy, including the Limited Use requirements. Google user data is never sold or used for ads.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 backdrop-blur-sm">
            <div className="flex items-center gap-2.5 text-emerald-400 font-bold text-sm mb-2">
              <Trash2 className="w-4 h-4" />
              Revocation &amp; Data Deletion
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              You may revoke Google OAuth 2.0 access anytime via Google Account Permissions or request deletion by emailing{" "}
              <a href="mailto:dev@xpertwebsolution.com" className="text-cyan-400 underline">
                dev@xpertwebsolution.com
              </a>
              .
            </p>
          </div>
        </div>

        {/* Main Policy Body */}
        <div className="space-y-8 rounded-3xl bg-slate-900/65 border border-slate-800/90 p-6 sm:p-10 backdrop-blur-md text-slate-300 text-sm sm:text-[15px] leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Globe2 className="w-5 h-5 text-blue-400" />
              1. Introduction &amp; Scope
            </h2>
            <p>
              This Privacy Policy describes how <strong>Xpert Web Solution</strong> (&ldquo;Company,&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;), operating{" "}
              <Link href="/" className="text-cyan-400 hover:underline">
                https://www.xpertwebsolution.com
              </Link>{" "}
              and its associated subdomains, web applications, client portals, and Google Cloud / OAuth 2.0 integrations (collectively, the &ldquo;Services&rdquo;), collects, accesses, uses, stores, protects, and deletes information.
            </p>
            <p>
              By accessing our website, signing in via Google OAuth 2.0, authorizing our Google Cloud application, or using any of our Services, you acknowledge and agree to the practices described in this Privacy Policy and our{" "}
              <Link href="/terms" className="text-cyan-400 hover:underline">
                Terms and Conditions
              </Link>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-cyan-400" />
              2. Google Account Information &amp; Data We Access (Google OAuth 2.0)
            </h2>
            <p>
              When you choose to connect or authenticate with our Services using <strong>Google OAuth 2.0</strong> (configured via Google Cloud Console), we request only the minimum permissions (scopes) explicitly authorized by you on the Google consent screen. Depending on the specific feature you enable, our application may access:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-slate-300">
              <li>
                <strong className="text-white">Basic Google Profile &amp; Identity Data:</strong> Your name, email address, Google account ID, and profile picture (<code>openid</code>, <code>userinfo.email</code>, <code>userinfo.profile</code>) for secure authentication, account verification, and session management.
              </li>
              <li>
                <strong className="text-white">Google Search Console Data (Read-Only, if authorized):</strong> Verified website property list, organic search queries, clicks, impressions, click-through rates (CTR), and average search positions for SEO reporting and keyword rank monitoring.
              </li>
              <li>
                <strong className="text-white">Google Analytics 4 (GA4) Data (Read-Only, if authorized):</strong> Website traffic metrics, sessions, pageviews, and conversion summaries for authorized client properties.
              </li>
              <li>
                <strong className="text-white">Google Mail / Workspace Integration Data (Only if explicitly enabled):</strong> Authorized SMTP/OAuth relay metadata strictly needed to send transactional invoices, system alerts, or client reports configured by the account administrator.
              </li>
            </ul>
            <p>
              We do <strong>not</strong> access your Google password, personal contacts, private Google Drive files, or unrelated Google services unless you explicitly grant a specific scope for a documented feature.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white">
              3. Non-Google Information We Collect
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong className="text-white">Account, Project &amp; Billing Information:</strong> Business name, contact person details, billing address, domain names, project specifications, invoices, and payment confirmation records provided directly by clients or administrators.
              </li>
              <li>
                <strong className="text-white">Technical &amp; Security Telemetry:</strong> IP address, browser type, device metadata, timestamps, and audit logs generated to prevent unauthorized access, detect abuse, and maintain system integrity.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-emerald-400" />
              4. How Google User Data Is Used, Stored &amp; Shared
            </h2>
            <p>
              <strong className="text-white">Use of Data:</strong> Google user data is used strictly to:
            </p>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>Authenticate your identity and maintain your authorized session.</li>
              <li>Retrieve and display SEO, Search Console, and Analytics metrics inside your dedicated dashboard and scheduled PDF/Email reports.</li>
              <li>Deliver transactional emails or system notifications explicitly configured by you or your organization&rsquo;s administrator.</li>
              <li>Maintain security audit trails, prevent fraud, and comply with applicable law.</li>
            </ul>
            <p>
              <strong className="text-white">Storage:</strong> OAuth 2.0 tokens and authorized project metrics are stored on secured, access-controlled servers and encrypted databases with tenant-level isolation.
            </p>
            <p>
              <strong className="text-white">Sharing &amp; Disclosure:</strong> We <strong>never sell, rent, lease, or trade</strong> Google user data or personal data to any third party. We only share data:
            </p>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>With essential infrastructure providers (such as cloud hosting or transactional mail relays) bound by strict confidentiality and security obligations, solely to operate the Services.</li>
              <li>When required by applicable law, court order, subpoena, or valid governmental request.</li>
              <li>With your explicit written consent or direction.</li>
            </ul>
          </section>

          <section className="space-y-3 p-5 rounded-2xl bg-blue-950/35 border border-blue-500/30">
            <h2 className="text-xl font-bold text-white">
              5. Strict Restrictions &amp; Google API Services User Data Policy (Limited Use)
            </h2>
            <p>
              Xpert Web Solution&rsquo;s use and transfer to any other app of information received from Google APIs will adhere to the{" "}
              <a
                href="https://developers.google.com/terms/api-services-user-data-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 underline"
              >
                Google API Services User Data Policy
              </a>
              , including the <strong>Limited Use</strong> requirements. Specifically:
            </p>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>We limit our use of Google user data strictly to providing or improving user-facing features visible in our application.</li>
              <li>We do <strong>not</strong> transfer Google user data to third parties except as necessary to provide or improve user-facing features, as required by law, or with explicit user consent.</li>
              <li>We do <strong>not</strong> use or transfer Google user data for serving advertisements, retargeting, personalized ads, or interest-based advertising.</li>
              <li>We do <strong>not</strong> allow humans to read Google user data except with the user&rsquo;s affirmative consent for specific support/debugging, for security purposes (e.g., investigating abuse), or to comply with applicable law.</li>
              <li>We do <strong>not</strong> use Google Workspace or Google OAuth user data to train generalized artificial intelligence (AI) or machine learning (ML) models.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white">
              6. Data Retention &amp; Deletion Policy
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong className="text-white">Active Retention:</strong> We retain Google OAuth tokens and synchronized analytics/SEO data only for as long as your account or project integration remains active and authorized.
              </li>
              <li>
                <strong className="text-white">Immediate Revocation:</strong> You can revoke our application&rsquo;s access to your Google Account at any time via{" "}
                <a
                  href="https://myaccount.google.com/permissions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 underline"
                >
                  https://myaccount.google.com/permissions
                </a>
                . Upon revocation, our application immediately loses API access to your Google data.
              </li>
              <li>
                <strong className="text-white">Deletion Requests:</strong> You may request permanent deletion of your account data, OAuth tokens, and stored Google user data at any time by emailing{" "}
                <a href="mailto:dev@xpertwebsolution.com" className="text-cyan-400 underline">
                  dev@xpertwebsolution.com
                </a>{" "}
                with the subject line <em>&ldquo;Data Deletion Request&rdquo;</em>. Verified requests are processed and purged from active systems within <strong>7 to 15 business days</strong>, except where retention is strictly mandated by Indian tax, accounting, or statutory audit laws.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white">
              7. Security Safeguards
            </h2>
            <p>
              We implement industry-standard technical, administrative, and physical safeguards designed to protect your information against unauthorized access, alteration, disclosure, or destruction, including:
            </p>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>End-to-end TLS/HTTPS encryption for all data in transit.</li>
              <li>Server-side environment isolation so API secrets and OAuth client credentials are never exposed in frontend code.</li>
              <li>Role-based access control (RBAC), tenant-level data isolation, and optional Two-Step Verification (2FA) for administrative accounts.</li>
              <li>Automated security audit logging and encrypted backup procedures.</li>
            </ul>
            <p className="text-xs text-slate-400">
              While we employ rigorous security measures, no electronic transmission or storage system is 100% immune to risk; users are responsible for safeguarding their own login credentials.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Scale className="w-5 h-5 text-violet-400" />
              8. Legal Compliance, Limitation of Liability &amp; Governing Law
            </h2>
            <p>
              This Privacy Policy is governed by the laws of <strong>India</strong>, including the Information Technology Act, 2000, the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011, and the Digital Personal Data Protection Act, 2023 (DPDP Act), as applicable.
            </p>
            <p>
              To the maximum extent permitted by applicable law, Xpert Web Solution disclaims liability for indirect, incidental, consequential, special, or punitive damages arising from third-party service outages (including Google Cloud or Google API interruptions), unauthorized third-party actions beyond our reasonable control, or user failure to safeguard credentials. Any disputes arising out of or relating to this Privacy Policy shall be subject to the exclusive jurisdiction of the competent courts in <strong>Vadodara, Gujarat, India</strong>.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Mail className="w-5 h-5 text-cyan-400" />
              9. Contact Us &amp; Grievance Officer
            </h2>
            <p>
              For privacy inquiries, Google OAuth data concerns, or data deletion requests, please contact our Privacy &amp; Grievance Officer:
            </p>
            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1 text-xs sm:text-sm">
              <p className="font-bold text-white">Xpert Web Solution</p>
              <p>505 - Valam Hub, The Business Harbour, Near Kapurai Chowkdi, NH-8, Vadodara - 390024, Gujarat, India</p>
              <p>
                Email:{" "}
                <a href="mailto:dev@xpertwebsolution.com" className="text-cyan-400 hover:underline">
                  dev@xpertwebsolution.com
                </a>
              </p>
              <p>Phone: +91 84888 99089</p>
              <p>
                Website:{" "}
                <Link href="/" className="text-cyan-400 hover:underline">
                  https://www.xpertwebsolution.com
                </Link>
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
