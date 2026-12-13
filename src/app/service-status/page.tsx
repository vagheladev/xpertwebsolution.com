import React from "react";
import type { Metadata } from "next";
import {
  ShieldAlert,
  ShieldCheck,
  Clock,
  Landmark,
  MessageCircle,
  PhoneCall,
  Mail,
  Search,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Globe,
} from "lucide-react";
import Link from "next/link";
import { queryDb } from "@/lib/db";
import { formatCurrencyINR } from "@/lib/revenue-client-utils";

export const metadata: Metadata = {
  title: "Service & Hosting Status Verification | Xpert Web Solution",
  description:
    "Verify domain hosting validity, grace period status, and settlement instructions for Xpert Web Solution client services.",
};

interface PageProps {
  searchParams: Promise<{ domain?: string; status?: string }>;
}

export default async function ServiceStatusPage({ searchParams }: PageProps) {
  const { domain, status: queryStatus } = await searchParams;

  let subscription: any = null;
  if (domain) {
    try {
      const cleanDomain = domain.replace(/https?:\/\//, "").replace(/\/.*$/, "").trim();
      const rows: any[] = await queryDb(
        `SELECT * FROM client_subscriptions WHERE domain_or_url LIKE ? LIMIT 1`,
        [`%${cleanDomain}%`]
      );
      if (rows && rows.length > 0) {
        subscription = rows[0];
      }
    } catch (err) {
      console.error("Domain lookup error:", err);
    }
  }

  const effectiveStatus = subscription?.billing_status || queryStatus || "maintenance";
  const displayDomain = subscription?.domain_or_url || domain || "your-domain.com";

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 pt-32 pb-24 selection:bg-cyan-500 selection:text-slate-950 flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-2xl bg-slate-900/90 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl space-y-8 relative overflow-hidden backdrop-blur-xl">
        {/* Glow backdrop */}
        <div className="absolute -top-32 -left-32 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Brand Header */}
        <div className="text-center space-y-2 border-b border-slate-800 pb-6">
          <Link href="/" className="inline-block">
            <span className="text-2xl font-black tracking-tight text-white">
              XPERT <span className="text-cyan-400">WEB SOLUTION</span>
            </span>
          </Link>
          <div className="text-xs text-slate-400">
            Enterprise Cloud Hosting & Autonomous AI Systems
          </div>
        </div>

        {/* Status Badge & Notification */}
        <div className="text-center space-y-4">
          {effectiveStatus === "suspended" ? (
            <div className="space-y-3">
              <div className="w-16 h-16 rounded-3xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto shadow-lg shadow-rose-500/10">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-500/10 border border-rose-500/30 text-rose-400">
                Service Suspended
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Hosting & Domain Service Suspended
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                The hosting service for <strong className="text-white font-mono">{displayDomain}</strong> has been suspended due to overdue annual renewal payment.
              </p>
            </div>
          ) : effectiveStatus === "expired" ? (
            <div className="space-y-3">
              <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto shadow-lg shadow-amber-500/10">
                <Clock className="w-8 h-8 animate-pulse" />
              </div>
              <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/10 border border-amber-500/30 text-amber-400">
                Grace Period Active
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Subscription Expired — Pending Renewal
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                Service for <strong className="text-white font-mono">{displayDomain}</strong> expired recently. A temporary grace period is active. Please complete renewal to avoid suspension.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                Service Active
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Service Operational & Protected
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                All cloud servers, SSL certificates, and database instances for <strong className="text-white font-mono">{displayDomain}</strong> are operating normally with 99.9% uptime SLA.
              </p>
            </div>
          )}
        </div>

        {/* Subscription Info Card (if matched from database) */}
        {subscription && (
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 text-xs space-y-2">
            <div className="flex justify-between items-center text-slate-400 pb-2 border-b border-slate-800">
              <span>Account / Client:</span>
              <span className="text-white font-semibold">{subscription.client_name}</span>
            </div>
            <div className="flex justify-between items-center text-slate-400 pb-2 border-b border-slate-800">
              <span>Active Plan:</span>
              <span className="text-white font-semibold">{subscription.package_name}</span>
            </div>
            <div className="flex justify-between items-center text-slate-400 pb-2 border-b border-slate-800">
              <span>Expiry Date:</span>
              <span className="text-amber-400 font-mono font-semibold">{String(subscription.expiry_date).slice(0, 10)}</span>
            </div>
            <div className="flex justify-between items-center text-slate-400">
              <span>Renewal Amount:</span>
              <span className="text-cyan-300 font-bold font-mono text-sm">{formatCurrencyINR(subscription.amount)}</span>
            </div>
          </div>
        )}

        {/* Punjab National Bank Settlement Details */}
        <div className="bg-slate-950/70 border border-cyan-500/30 rounded-2xl p-6 text-xs space-y-3">
          <div className="text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-2">
            <Landmark className="w-4 h-4" />
            Official Settlement Bank Account (Punjab National Bank):
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-300">
            <div><strong>Bank:</strong> Punjab National Bank</div>
            <div><strong>A/C Name:</strong> VAGHELA DIPALI DHARMENDRASINH</div>
            <div><strong>A/C Number:</strong> <span className="font-mono text-cyan-300 font-bold">9192000100012502</span></div>
            <div><strong>IFSC Code:</strong> <span className="font-mono text-cyan-300 font-bold">PUNB0919200</span></div>
            <div><strong>Branch:</strong> TARSALI, VADODARA</div>
            <div><strong>Official UPI ID:</strong> <span className="font-mono text-emerald-400 font-bold">8488899089@upi</span></div>
          </div>
        </div>

        {/* Immediate Action Buttons */}
        <div className="space-y-3 pt-2">
          <a
            href={`https://wa.me/918488899089?text=${encodeURIComponent(
              `Hello Devsinh Vaghela, I am contacting you regarding the service status and renewal of ${displayDomain}. Please verify and restore service.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Confirm Renewal & Restore on WhatsApp (+91 8488899089)</span>
          </a>

          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href="tel:+918488899089"
              className="flex-1 py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5 text-cyan-400" />
              <span>Call Lead Architect</span>
            </a>

            <a
              href="mailto:dev@xpertwebsolution.com"
              className="flex-1 py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-blue-400" />
              <span>dev@xpertwebsolution.com</span>
            </a>
          </div>
        </div>

        {/* Search Another Domain */}
        <div className="pt-4 border-t border-slate-800 text-center">
          <form action="/service-status" method="GET" className="flex items-center gap-2 max-w-sm mx-auto">
            <input
              type="text"
              name="domain"
              placeholder="Check another domain..."
              className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-xs font-semibold"
            >
              Check
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
