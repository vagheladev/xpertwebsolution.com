import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { FileText, ShieldAlert, Scale, Cloud, CreditCard, Lock, Mail } from "lucide-react";
import { generateSeoMetadata } from "@/lib/seo-metadata";
import { generateWebPageSchema, JsonLd } from "@/lib/seo-schema";

export async function generateMetadata(): Promise<Metadata> {
  return generateSeoMetadata({
    pageKey: "terms",
    locale: "en",
    path: "/terms",
    fallbackTitle: "Terms & Conditions | Xpert Web Solution",
    fallbackDescription:
      "Official Terms and Conditions governing the use of Xpert Web Solution websites, software platforms, Google Cloud / OAuth 2.0 integrations, billing, liability, and jurisdiction.",
    keywords: [
      "Xpert Web Solution Terms and Conditions",
      "Terms of Service",
      "Google Cloud OAuth Terms",
      "Software Development Terms India",
    ],
  });
}

export default function TermsAndConditionsPage() {
  const pageSchema = generateWebPageSchema({
    name: "Terms & Conditions | Xpert Web Solution",
    description:
      "Official Terms and Conditions for Xpert Web Solution services, platforms, and Google Cloud / OAuth 2.0 integrations.",
    url: "/terms",
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "Terms & Conditions", url: "/terms" },
    ],
  });

  return (
    <div className="relative pt-28 pb-20 md:pt-32 md:pb-28 bg-transparent text-slate-100 overflow-hidden">
      <JsonLd data={pageSchema} />

      <div className="absolute top-0 right-1/4 w-[700px] h-[420px] bg-violet-600/15 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/4 w-[600px] h-[380px] bg-blue-600/15 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="text-center space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/25 text-violet-300 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
            <FileText className="w-3.5 h-3.5 text-cyan-400" />
            <span>Terms of Service &amp; Legal Agreement</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
            Terms &amp; Conditions
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Effective Date: <strong className="text-white">December 21, 2026</strong> &nbsp;|&nbsp; Last Updated:{" "}
            <strong className="text-white">December 21, 2026</strong>
          </p>
          <p className="text-xs text-slate-400 max-w-2xl mx-auto">
            Applicable to <strong className="text-slate-200">Xpert Web Solution</strong> (
            <span className="text-cyan-400">https://www.xpertwebsolution.com</span>) and all connected portals &amp; Google Cloud OAuth integrations.
          </p>
        </div>

        {/* Main Terms Body */}
        <div className="space-y-8 rounded-3xl bg-slate-900/65 border border-slate-800/90 p-6 sm:p-10 backdrop-blur-md text-slate-300 text-sm sm:text-[15px] leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using{" "}
              <Link href="/" className="text-cyan-400 hover:underline">
                https://www.xpertwebsolution.com
              </Link>
              , our client/admin dashboards, APIs, hosting services, SEO intelligence modules, or authenticating via Google OAuth 2.0 (collectively, the &ldquo;Services&rdquo;), you agree to be legally bound by these Terms &amp; Conditions (&ldquo;Terms&rdquo;) and our{" "}
              <Link href="/privacy" className="text-cyan-400 hover:underline">
                Privacy Policy
              </Link>
              . If you are entering into these Terms on behalf of a company or legal entity, you represent that you have full authority to bind that entity. If you do not agree, you must immediately discontinue use of the Services.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white">
              2. Eligibility, Accounts &amp; Security
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>You must be at least 18 years old and legally capable of entering into a binding contract under applicable law.</li>
              <li>You are solely responsible for maintaining the confidentiality of your login credentials, API keys, and Two-Step Verification (2FA) access, and for all activities conducted under your account.</li>
              <li>You must notify Xpert Web Solution immediately at{" "}
                <a href="mailto:dev@xpertwebsolution.com" className="text-cyan-400 hover:underline">
                  dev@xpertwebsolution.com
                </a>{" "}
                upon suspecting any unauthorized access or security breach.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Cloud className="w-5 h-5 text-cyan-400" />
              3. Google Cloud Platform, OAuth 2.0 &amp; Third-Party APIs
            </h2>
            <p>
              Certain Services integrate with Google Cloud Platform (<code>https://console.cloud.google.com/</code>) and Google APIs (such as Google OAuth 2.0 authentication, Google Search Console, Google Analytics 4, and authorized workspace relays). By connecting a Google Account:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>You represent that you are the lawful owner or authorized administrator of the connected Google Account, website properties, and analytics profiles.</li>
              <li>You authorize Xpert Web Solution to access and process only the scopes you explicitly approve, in strict accordance with our{" "}
                <Link href="/privacy" className="text-cyan-400 hover:underline">
                  Privacy Policy
                </Link>{" "}
                and the Google API Services User Data Policy (Limited Use).
              </li>
              <li>Your use of Google services remains subject to Google&rsquo;s own Terms of Service. Xpert Web Solution is not responsible for Google API downtime, quota limits, policy updates, or third-party service changes.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white">
              4. Acceptable Use &amp; Strict Prohibitions
            </h2>
            <p>You agree NOT to:</p>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>Use the Services for any unlawful, fraudulent, defamatory, infringing, or unauthorized commercial purpose.</li>
              <li>Attempt to bypass authentication, probe or scan server vulnerabilities, scrape protected data, or disrupt system availability.</li>
              <li>Reverse-engineer, decompile, resell, sublicense, or redistribute Xpert Web Solution&rsquo;s proprietary software, source code, or dashboards without prior written consent.</li>
              <li>Use Google API integrations in any way that violates Google&rsquo;s Terms of Service or Acceptable Use Policies.</li>
            </ul>
            <p>
              We reserve the right to immediately suspend or terminate access, without prior notice or refund, if we detect a violation of this section.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Lock className="w-5 h-5 text-blue-400" />
              5. Intellectual Property Rights
            </h2>
            <p>
              All platform architecture, source code, UI designs, trademarks, logos, documentation, AI workflows, and analytical tools provided by Xpert Web Solution remain the exclusive intellectual property of Xpert Web Solution unless explicitly transferred under a separate signed written agreement and upon receipt of full payment. Custom client deliverables are governed by the respective project contract or quotation.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-400" />
              6. Fees, Invoicing, Renewals &amp; Payments
            </h2>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>All project fees, monthly retainers, domain/hosting renewals, and software subscriptions are payable as specified in the issued invoice or written proposal.</li>
              <li>Unless otherwise agreed in writing, payments made for completed milestones, active retainers, domain registrations/renewals, and third-party API/cloud usage are non-refundable once provisioned.</li>
              <li>Overdue invoices may result in temporary suspension of non-essential services, reporting automation, or portal access until outstanding balances are settled.</li>
            </ul>
          </section>

          <section className="space-y-3 p-5 rounded-2xl bg-amber-950/25 border border-amber-500/30">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              7. Disclaimer of Warranties
            </h2>
            <p>
              THE SERVICES, REPORTS, SEO METRICS, AI RECOMMENDATIONS, AND THIRD-PARTY INTEGRATIONS ARE PROVIDED ON AN <strong>&ldquo;AS IS&rdquo;</strong> AND <strong>&ldquo;AS AVAILABLE&rdquo;</strong> BASIS WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS, IMPLIED, OR STATUTORY, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, NON-INFRINGEMENT, OR UNINTERRUPTED AVAILABILITY. SEO rankings, search engine algorithms, and third-party analytics depend on external factors outside our control, and no specific ranking or revenue outcome is guaranteed.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white">
              8. Limitation of Liability &amp; Indemnification
            </h2>
            <p>
              <strong className="text-white">Limitation of Liability:</strong> To the maximum extent permitted by applicable law, Xpert Web Solution, its founders, directors, employees, and affiliates shall not be liable for any indirect, incidental, special, consequential, exemplary, or punitive damages, or any loss of profits, revenue, data, goodwill, or business interruption arising out of or related to your use of or inability to use the Services. In all cases, our total aggregate liability for any claim arising under these Terms shall not exceed the total fees actually paid by you to Xpert Web Solution for the specific Service giving rise to the claim during the <strong>three (3) months</strong> immediately preceding the event.
            </p>
            <p>
              <strong className="text-white">Indemnification:</strong> You agree to defend, indemnify, and hold harmless Xpert Web Solution and its personnel from and against any claims, liabilities, damages, losses, and expenses (including reasonable legal fees) arising out of your breach of these Terms, misuse of the Services, violation of any law or third-party rights, or unauthorized use of Google APIs or third-party data.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white">
              9. Force Majeure &amp; Termination
            </h2>
            <p>
              Neither party shall be liable for delays or failure in performance resulting from causes beyond reasonable control, including natural disasters, war, government actions, power/internet failures, cyberattacks, or third-party cloud/API outages. We may modify, suspend, or terminate access to the Services at any time for maintenance, security, legal compliance, or breach of these Terms.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Scale className="w-5 h-5 text-violet-400" />
              10. Governing Law, Dispute Resolution &amp; Jurisdiction
            </h2>
            <p>
              These Terms shall be governed by and construed in accordance with the laws of <strong>India</strong>, without regard to conflict-of-law principles. Any dispute, controversy, or claim arising out of or relating to these Terms or the Services shall be subject to the exclusive jurisdiction of the competent courts in <strong>Vadodara, Gujarat, India</strong>.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Mail className="w-5 h-5 text-cyan-400" />
              11. Modifications &amp; Contact Information
            </h2>
            <p>
              We reserve the right to update these Terms at any time by posting the revised version on this page with an updated effective date. Continued use of the Services constitutes acceptance of the updated Terms.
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
