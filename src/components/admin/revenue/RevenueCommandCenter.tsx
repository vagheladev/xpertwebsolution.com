"use client";

import React, { useState } from "react";
import {
  CreditCard,
  Package,
  FileText,
  Building2,
  DollarSign,
  TrendingUp,
  Receipt,
  Sparkles,
} from "lucide-react";
import { SubscriptionsManagerView } from "./SubscriptionsManagerView";
import { PackagesManagerView } from "./PackagesManagerView";
import { InvoicesManagerView } from "./InvoicesManagerView";
import { BillingSettingsView } from "./BillingSettingsView";

interface RevenueCommandCenterProps {
  actorName?: string;
}

export function RevenueCommandCenter({ actorName = "Devsinh Vaghela" }: RevenueCommandCenterProps) {
  const [activeSubTab, setActiveSubTab] = useState<"subscriptions" | "packages" | "invoices" | "settings">("subscriptions");

  return (
    <div className="space-y-6">
      {/* Top Banner / Header */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950/40 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                Phase 3 • Module 5
              </span>
              <span className="text-xs text-slate-400">Recurring Income & Invoicing Engine</span>
            </div>
            <h1 className="text-2xl font-extrabold text-black tracking-tight flex items-center gap-2">
              <CreditCard className="w-6 h-6 text-cyan-400" />
              Revenue, Subscriptions & Invoicing Center
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Systematize recurring web hosting and AMC client subscriptions, track real database MRR/ARR, trigger automated WhatsApp renewal notices, and manage productized solution packages.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400 self-start md:self-auto bg-slate-900/80 px-3 py-2 rounded-xl border border-slate-800">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Operator: <strong className="text-black">{actorName}</strong></span>
          </div>
        </div>

        {/* Sub Navigation Tabs */}
        <div className="flex items-center gap-2 mt-6 border-t border-slate-800/80 pt-4 overflow-x-auto">
          {[
            { id: "subscriptions", label: "Client Subscriptions & Renewals", icon: CreditCard },
            { id: "packages", label: "Packages & Pricing Catalog", icon: Package },
            { id: "invoices", label: "Proforma & Tax Invoices", icon: Receipt },
            { id: "settings", label: "Billing & Settlement Settings", icon: Building2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  active
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-lg shadow-cyan-500/10"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-cyan-400" : "text-slate-400"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Panels */}
      {activeSubTab === "subscriptions" && <SubscriptionsManagerView />}

      {activeSubTab === "packages" && <PackagesManagerView />}

      {activeSubTab === "invoices" && <InvoicesManagerView />}

      {activeSubTab === "settings" && <BillingSettingsView />}
    </div>
  );
}
