"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  User,
  ShieldCheck,
  Server,
  MessageSquare,
  Bell,
  Save,
  LogOut,
  Calendar,
  MapPin,
  Mail,
  Phone,
  CheckCircle2,
  Clock,
  ArrowRight,
  ExternalLink,
  Plus,
} from "lucide-react";
import { usePortal } from "@/context/PortalContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default function UserDashboard() {
  const {
    currentUser,
    userHostings,
    inquiries,
    notifications,
    updateUserProfile,
    logout,
    login,
    triggerToast,
  } = usePortal();

  // Profile Edit State
  const [firstName, setFirstName] = useState(currentUser?.firstName || "");
  const [lastName, setLastName] = useState(currentUser?.lastName || "");
  const [phone, setPhone] = useState(currentUser?.phone || "");
  const [birthday, setBirthday] = useState(currentUser?.birthday || "");
  const [address, setAddress] = useState(currentUser?.address || "");

  // Fallback login state if user accesses /dashboard without logging in
  const [loginEmail, setLoginEmail] = useState("amit.kumar@example.com");
  const [loginPin, setLoginPin] = useState("1234");

  if (!currentUser) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full p-8 rounded-3xl bg-[#0B1120] border border-slate-800 shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center mx-auto text-blue-400">
            <User className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white">Client Portal Authentication</h2>
            <p className="text-xs text-slate-400">
              Sign in with your email and 4-digit numeric password to access your dashboard.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-left space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs text-slate-300 font-medium">Demo User Login:</div>
              <Link href="/login" className="text-xs font-bold text-blue-400 hover:underline">
                Full Account Login &rarr;
              </Link>
            </div>
            <div className="space-y-2">
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="Email address"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
              />
              <div className="flex gap-2">
                <input
                  type="password"
                  maxLength={4}
                  value={loginPin}
                  onChange={(e) => setLoginPin(e.target.value.replace(/\D/g, ""))}
                  placeholder="PIN: 1234"
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono text-sm tracking-widest"
                />
                <Button
                  onClick={() => login(loginEmail, loginPin)}
                  size="sm"
                  variant="primary"
                >
                  Log In
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Filter inquiries belonging to current user
  const userFirst = (currentUser.firstName || currentUser.name || "").toLowerCase();
  const userMail = (currentUser.email || "").toLowerCase();

  const myInquiries = inquiries.filter(
    (inq) =>
      (inq.email && inq.email.toLowerCase() === userMail) ||
      (userFirst && inq.fullName && inq.fullName.toLowerCase().includes(userFirst))
  );

  // Filter hosting subscriptions belonging to current user
  const myHostings = userHostings.filter(
    (sub) =>
      (sub.userEmail && sub.userEmail.toLowerCase() === userMail) ||
      (userFirst && sub.userName && sub.userName.toLowerCase().includes(userFirst))
  );

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile(currentUser.id, {
      firstName,
      lastName,
      phone,
      birthday,
      address,
    });
  };

  return (
    <div className="min-h-screen pt-8 pb-24 max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 mb-8 border-b border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">
              Verified Client Dashboard
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
            Welcome back, {currentUser.firstName} {currentUser.lastName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Account Email: <strong className="text-white">{currentUser.email}</strong> • Client ID: <span className="font-mono text-blue-400">{currentUser.id}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center min-w-[100px]">
            <div className="text-[10px] font-mono text-slate-400 uppercase">My Inquiries</div>
            <div className="text-lg font-bold text-blue-400 font-mono">{myInquiries.length}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center min-w-[100px]">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Hosting Plans</div>
            <div className="text-lg font-bold text-emerald-400 font-mono">{myHostings.length}</div>
          </div>
          <button
            onClick={logout}
            className="px-4 py-3 rounded-xl bg-red-950/40 hover:bg-red-900/60 border border-red-800 text-red-300 font-medium text-xs flex items-center gap-2 transition-colors min-h-[44px]"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Col: Profile Details & Editor (4 cols) */}
        <div className="lg:col-span-5 space-y-8">
          <div className="p-6 sm:p-8 rounded-3xl bg-[#0B1120] border border-slate-800 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-blue-400" />
                <h3 className="text-lg font-bold text-white">Profile & Contact Details</h3>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                GMAIL CONFIRMED
              </span>
            </div>

            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">First Name</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Last Name</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">Primary Email (Locked)</label>
                <input
                  type="email"
                  disabled
                  value={currentUser.email}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 text-xs cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:border-blue-500 focus:outline-none font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Birthday</label>
                  <input
                    type="date"
                    value={birthday}
                    onChange={(e) => setBirthday(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:border-blue-500 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">Physical / Office Address</label>
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter full address for billing and verification..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:border-blue-500 focus:outline-none resize-none"
                />
              </div>

              <Button type="submit" variant="primary" size="md" className="w-full">
                <Save className="w-4 h-4" />
                <span>Update Profile Details</span>
              </Button>
            </form>
          </div>

          {/* Real-time Notifications Card */}
          <div className="p-6 rounded-3xl bg-[#0B1120] border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-blue-400" />
                <h3 className="text-sm font-bold text-white">Live System Notifications</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">3-second on-screen alerts</span>
            </div>

            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-1"
                >
                  <div className="font-semibold text-white flex items-center justify-between">
                    <span>{n.title}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{n.time}</span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    {n.message}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Inquiries and Active Hostings (7 cols) */}
        <div className="lg:col-span-7 space-y-8">
          {/* Section 1: User's Inquiries */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[#0B1120] border border-slate-800 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-blue-400" />
                  <span>My Project Inquiries ({myInquiries.length})</span>
                </h3>
                <p className="text-xs text-slate-400">Track architectural evaluations and official engineering replies.</p>
              </div>
              <Button href="/contact" size="sm" variant="outline">
                <Plus className="w-3.5 h-3.5" />
                <span>New Inquiry</span>
              </Button>
            </div>

            {myInquiries.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs font-mono">
                You haven't submitted any inquiries yet. Click "New Inquiry" to begin.
              </div>
            ) : (
              <div className="space-y-4">
                {myInquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-blue-400">{inq.id}</span>
                        <span className="text-xs font-semibold text-white">{inq.projectType}</span>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                          inq.status === "New"
                            ? "bg-blue-950 text-blue-400 border border-blue-800"
                            : inq.status === "In Progress"
                            ? "bg-amber-950 text-amber-300 border border-amber-800"
                            : inq.status === "Resolved"
                            ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {inq.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
                      "{inq.message}"
                    </p>

                    {inq.adminReply ? (
                      <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-800/40 space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-indigo-300">
                          <span className="flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                            <span>Engineering Team Response:</span>
                          </span>
                          <span className="font-mono text-slate-400 text-[10px]">
                            {inq.adminReplyDate}
                          </span>
                        </div>
                        <p className="text-xs text-slate-200 leading-relaxed">
                          {inq.adminReply}
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 italic">
                        <Clock className="w-3.5 h-3.5" />
                        <span>A senior architect is reviewing your specifications. Typical response in &lt;24 hours.</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 2: User's Hosting Plans */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[#0B1120] border border-slate-800 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Server className="w-5 h-5 text-emerald-400" />
                  <span>My Active Hosting Infrastructure ({myHostings.length})</span>
                </h3>
                <p className="text-xs text-slate-400">DNS endpoints, renewal dates, and payment confirmation status.</p>
              </div>
              <Button href="/hosting" size="sm" variant="secondary">
                <Plus className="w-3.5 h-3.5" />
                <span>Order New Plan</span>
              </Button>
            </div>

            {myHostings.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs font-mono">
                No hosting plans subscribed. Visit the <Link href="/hosting" className="text-blue-400 underline">Hosting</Link> page to choose a plan.
              </div>
            ) : (
              <div className="space-y-4">
                {myHostings.map((sub) => (
                  <div
                    key={sub.id}
                    className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-white">{sub.planName}</div>
                        <div className="text-xs font-mono text-blue-400">
                          Domain: {sub.domainName}
                        </div>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-mono font-bold uppercase ${
                          sub.paymentStatus === "Confirmed"
                            ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                            : "bg-amber-950 text-amber-300 border border-amber-800"
                        }`}
                      >
                        Payment: {sub.paymentStatus}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800 text-[11px] font-mono text-slate-300">
                      <div>
                        <div className="text-slate-500 text-[9px] uppercase">Server IP</div>
                        <div className="font-bold text-white">{sub.serverIp}</div>
                      </div>
                      <div>
                        <div className="text-slate-500 text-[9px] uppercase">Annual Fee</div>
                        <div className="font-bold text-emerald-400">₹{sub.amount.toLocaleString("en-IN")}</div>
                      </div>
                      <div>
                        <div className="text-slate-500 text-[9px] uppercase">Provisioned</div>
                        <div>{sub.startDate}</div>
                      </div>
                      <div>
                        <div className="text-slate-500 text-[9px] uppercase">Renewal Due</div>
                        <div>{sub.endDate}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
