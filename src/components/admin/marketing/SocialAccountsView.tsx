"use client";

import React, { useState, useEffect } from "react";
import { SocialPlatform } from "@/types/marketing";

interface PlatformAccountDisplay {
  id: number;
  platform: SocialPlatform;
  account_name: string;
  account_id: string;
  page_or_entity_id: string;
  masked_token: string;
  token_expires_at: string | null;
  is_expiring_soon: boolean;
  permissions: string[];
  connection_status: "connected" | "expired" | "error" | "disconnected";
  last_error_message: string | null;
  last_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

interface SocialAccountsViewProps {
  actorName?: string;
}

const PLATFORM_CONFIGS: Record<
  SocialPlatform,
  {
    name: string;
    icon: string;
    color: string;
    bgColor: string;
    borderColor: string;
    badgeColor: string;
    defaultEntityLabel: string;
    defaultEntityPlaceholder: string;
    defaultPermissions: string[];
  }
> = {
  linkedin: {
    name: "LinkedIn Organization",
    icon: "💼",
    color: "#0A66C2",
    bgColor: "bg-blue-900/10",
    borderColor: "border-blue-500/20",
    badgeColor: "bg-blue-500/10 text-blue-400 border-blue-500/30",
    defaultEntityLabel: "Organization URN / Page ID",
    defaultEntityPlaceholder: "urn:li:organization:105284920",
    defaultPermissions: ["w_member_social", "w_organization_social", "openid", "profile"],
  },
  facebook: {
    name: "Facebook Company Page",
    icon: "📘",
    color: "#1877F2",
    bgColor: "bg-indigo-900/10",
    borderColor: "border-indigo-500/20",
    badgeColor: "bg-indigo-500/10 text-indigo-400 border-indigo-500/30",
    defaultEntityLabel: "Facebook Page ID",
    defaultEntityPlaceholder: "10892837261908",
    defaultPermissions: ["pages_manage_posts", "pages_read_engagement", "pages_show_list"],
  },
  instagram: {
    name: "Instagram Business",
    icon: "📸",
    color: "#E4405F",
    bgColor: "bg-pink-900/10",
    borderColor: "border-pink-500/20",
    badgeColor: "bg-pink-500/10 text-pink-400 border-pink-500/30",
    defaultEntityLabel: "Instagram Business Account ID",
    defaultEntityPlaceholder: "178414001928374",
    defaultPermissions: ["instagram_basic", "instagram_content_publish"],
  },
  google_business: {
    name: "Google Business Profile",
    icon: "📍",
    color: "#4285F4",
    bgColor: "bg-sky-900/10",
    borderColor: "border-sky-500/20",
    badgeColor: "bg-sky-500/10 text-sky-400 border-sky-500/30",
    defaultEntityLabel: "Location Resource ID",
    defaultEntityPlaceholder: "locations/xws-surat-main",
    defaultPermissions: ["https://www.googleapis.com/auth/business.manage"],
  },
};

export default function SocialAccountsView({ actorName }: SocialAccountsViewProps) {
  const [accounts, setAccounts] = useState<PlatformAccountDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [testingId, setTestingId] = useState<number | null>(null);
  const [testResult, setTestResult] = useState<{ id: number; success: boolean; message: string } | null>(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [modalPlatform, setModalPlatform] = useState<SocialPlatform>("linkedin");
  const [formAccountName, setFormAccountName] = useState("");
  const [formAccountId, setFormAccountId] = useState("");
  const [formEntityId, setFormEntityId] = useState("");
  const [formAccessToken, setFormAccessToken] = useState("");
  const [formExpiresAt, setFormExpiresAt] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/marketing/integrations/accounts");
      const data = await res.json();
      if (data.success) {
        setAccounts(data.accounts || []);
      }
    } catch (err: any) {
      console.error("Error fetching accounts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const openConnectModal = (platform: SocialPlatform, existing?: PlatformAccountDisplay) => {
    setModalPlatform(platform);
    if (existing) {
      setFormAccountName(existing.account_name);
      setFormAccountId(existing.account_id);
      setFormEntityId(existing.page_or_entity_id);
      setFormAccessToken("");
      setFormExpiresAt(existing.token_expires_at ? existing.token_expires_at.slice(0, 10) : "");
    } else {
      setFormAccountName(
        platform === "linkedin"
          ? "Xpert Web Solution LinkedIn"
          : platform === "facebook"
          ? "Xpert Web Solution Facebook Page"
          : platform === "instagram"
          ? "@xpertwebsolution"
          : "Xpert Web Solution - Surat (GMB)"
      );
      setFormAccountId(PLATFORM_CONFIGS[platform].defaultEntityPlaceholder);
      setFormEntityId(PLATFORM_CONFIGS[platform].defaultEntityPlaceholder);
      setFormAccessToken("");
      setFormExpiresAt(new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10));
    }
    setFormError(null);
    setModalOpen(true);
  };

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formAccessToken) {
      setFormError("Please enter an Access Token or API Token.");
      return;
    }

    try {
      setSaving(true);
      setFormError(null);

      const res = await fetch("/api/marketing/integrations/accounts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-actor-name": actorName || "AdminUser",
        },
        body: JSON.stringify({
          platform: modalPlatform,
          accountName: formAccountName,
          accountId: formAccountId,
          pageOrEntityId: formEntityId,
          accessToken: formAccessToken,
          expiresAt: formExpiresAt ? `${formExpiresAt} 23:59:59` : null,
          permissions: PLATFORM_CONFIGS[modalPlatform].defaultPermissions,
          validateImmediately: true,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || "Failed to save account");
      }

      setModalOpen(false);
      fetchAccounts();
    } catch (err: any) {
      setFormError(err.message || "Failed to connect account");
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async (account: PlatformAccountDisplay) => {
    try {
      setTestingId(account.id);
      setTestResult(null);

      const res = await fetch("/api/marketing/integrations/accounts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: account.id }),
      });

      const data = await res.json();
      setTestResult({
        id: account.id,
        success: Boolean(data.valid),
        message: data.message || (data.valid ? "Connection verified!" : "Validation failed"),
      });

      fetchAccounts();
    } catch (err: any) {
      setTestResult({
        id: account.id,
        success: false,
        message: err.message || "Test connection failed",
      });
    } finally {
      setTestingId(null);
    }
  };

  const handleDisconnect = async (id: number) => {
    if (!confirm("Are you sure you want to disconnect this platform account? Automated posting to this channel will pause.")) {
      return;
    }

    try {
      const res = await fetch(`/api/marketing/integrations/accounts?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        fetchAccounts();
      }
    } catch (err: any) {
      alert("Failed to disconnect account: " + err.message);
    }
  };

  const platforms: SocialPlatform[] = ["linkedin", "facebook", "instagram", "google_business"];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/60 p-5 rounded-2xl border border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-black flex items-center gap-2">
            <span>🔗</span> Social Media Platform Integrations
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Connect and manage live publishing channels for autonomous 9:00 AM & 9:00 PM IST broadcasts.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchAccounts}
            disabled={loading}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition-colors border border-slate-700 flex items-center gap-2"
          >
            <span>🔄</span> Refresh
          </button>
        </div>
      </div>

      {/* Security Info Card */}
      <div className="bg-slate-900/40 p-4 rounded-xl border border-emerald-500/20 flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-xl shrink-0">
          🔒
        </div>
        <div>
          <h4 className="text-sm font-semibold text-emerald-400">AES-256-GCM Token Encryption Active</h4>
          <p className="text-xs text-slate-400 mt-0.5">
            All OAuth access tokens, page tokens, and client secrets are encrypted at rest with hardware-accelerated AES-256-GCM. Unencrypted tokens are never transmitted to client browsers.
          </p>
        </div>
      </div>

      {/* Platform Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {platforms.map((platform) => {
          const cfg = PLATFORM_CONFIGS[platform];
          const connected = accounts.find((a) => a.platform === platform);
          const isConnected = connected && connected.connection_status === "connected";
          const isTesting = testingId === connected?.id;

          return (
            <div
              key={platform}
              className={`p-6 rounded-2xl border transition-all ${
                isConnected
                  ? "bg-slate-900/80 border-slate-700/80 shadow-lg"
                  : "bg-slate-900/30 border-slate-800 border-dashed"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl border"
                    style={{
                      backgroundColor: `${cfg.color}15`,
                      borderColor: `${cfg.color}35`,
                      color: cfg.color,
                    }}
                  >
                    {cfg.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-black text-base">{cfg.name}</h3>
                    <p className="text-xs text-slate-400">
                      {connected ? connected.account_name : "Not yet connected"}
                    </p>
                  </div>
                </div>

                {/* Status Badge */}
                <div>
                  {isConnected ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Connected
                    </span>
                  ) : connected && connected.connection_status === "error" ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/30">
                      ⚠️ Needs Re-auth
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700">
                      ⚪ Inactive
                    </span>
                  )}
                </div>
              </div>

              {/* Account Details if Connected */}
              {connected && (
                <div className="mt-4 pt-4 border-t border-slate-800/80 space-y-2.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Account ID / URN:</span>
                    <span className="font-mono text-slate-300 bg-slate-800/80 px-2 py-0.5 rounded text-[11px] max-w-[200px] truncate">
                      {connected.page_or_entity_id}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Token Status:</span>
                    <span className="font-mono text-slate-400 text-[11px]">
                      {connected.masked_token}
                    </span>
                  </div>
                  {connected.token_expires_at && (
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Token Expiry:</span>
                      <span
                        className={`text-[11px] font-medium ${
                          connected.is_expiring_soon ? "text-amber-400 font-bold" : "text-slate-300"
                        }`}
                      >
                        {connected.token_expires_at.slice(0, 10)}
                        {connected.is_expiring_soon && " (Expiring Soon!)"}
                      </span>
                    </div>
                  )}

                  {/* Permissions Chips */}
                  <div className="pt-1">
                    <span className="text-[11px] text-slate-500 block mb-1.5">Granted Scopes:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {connected.permissions.map((perm) => (
                        <span
                          key={perm}
                          className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-[10px] font-mono border border-slate-700"
                        >
                          {perm}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Feedback Message */}
                  {testResult && testResult.id === connected.id && (
                    <div
                      className={`p-2.5 rounded-lg text-xs mt-2 border ${
                        testResult.success
                          ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-300"
                          : "bg-red-950/40 border-red-500/30 text-red-300"
                      }`}
                    >
                      {testResult.message}
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
                {connected ? (
                  <>
                    <button
                      onClick={() => handleTestConnection(connected)}
                      disabled={isTesting}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition-colors border border-slate-700 flex items-center gap-1.5"
                    >
                      {isTesting ? (
                        <>
                          <span className="animate-spin text-xs">⚙️</span> Testing...
                        </>
                      ) : (
                        <>
                          <span>⚡</span> Test Connection
                        </>
                      )}
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openConnectModal(platform, connected)}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg transition-colors border border-slate-700"
                      >
                        Update
                      </button>
                      <button
                        onClick={() => handleDisconnect(connected.id)}
                        className="px-2.5 py-1.5 bg-red-950/40 hover:bg-red-900/60 text-red-400 text-xs font-medium rounded-lg transition-colors border border-red-800/40"
                      >
                        Disconnect
                      </button>
                    </div>
                  </>
                ) : (
                  <button
                    onClick={() => openConnectModal(platform)}
                    className="w-full py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-black text-xs font-semibold rounded-lg shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <span>➕</span> Connect {cfg.name}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Connect / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-black text-lg font-bold"
            >
              ✕
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-xl border"
                style={{
                  backgroundColor: `${PLATFORM_CONFIGS[modalPlatform].color}20`,
                  borderColor: `${PLATFORM_CONFIGS[modalPlatform].color}40`,
                  color: PLATFORM_CONFIGS[modalPlatform].color,
                }}
              >
                {PLATFORM_CONFIGS[modalPlatform].icon}
              </div>
              <div>
                <h3 className="font-bold text-black text-base">
                  Connect {PLATFORM_CONFIGS[modalPlatform].name}
                </h3>
                <p className="text-xs text-slate-400">
                  Provide credentials or page tokens for automated scheduling.
                </p>
              </div>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-lg bg-red-950/50 border border-red-500/30 text-xs text-red-300">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveAccount} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Account / Profile Name</label>
                <input
                  type="text"
                  value={formAccountName}
                  onChange={(e) => setFormAccountName(e.target.value)}
                  required
                  placeholder="e.g. Xpert Web Solution"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-black placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  {PLATFORM_CONFIGS[modalPlatform].defaultEntityLabel}
                </label>
                <input
                  type="text"
                  value={formEntityId}
                  onChange={(e) => {
                    setFormEntityId(e.target.value);
                    setFormAccountId(e.target.value);
                  }}
                  required
                  placeholder={PLATFORM_CONFIGS[modalPlatform].defaultEntityPlaceholder}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-black font-mono placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  OAuth Access Token / Long-Lived Token
                </label>
                <textarea
                  value={formAccessToken}
                  onChange={(e) => setFormAccessToken(e.target.value)}
                  required
                  rows={3}
                  placeholder="Paste Bearer token or Page Access Token from developer portal..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-black font-mono placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Encrypted immediately with AES-256-GCM before saving to database.
                </p>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Token Expiration Date (Optional)</label>
                <input
                  type="date"
                  value={formExpiresAt}
                  onChange={(e) => setFormExpiresAt(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-black placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-black font-semibold rounded-lg shadow transition-colors flex items-center gap-2"
                >
                  {saving ? (
                    <>
                      <span className="animate-spin">⚙️</span> Verifying & Saving...
                    </>
                  ) : (
                    "Verify & Save Account"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
