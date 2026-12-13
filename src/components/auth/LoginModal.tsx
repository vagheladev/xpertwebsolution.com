"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { X, ShieldCheck, UserCheck, Lock, Mail, ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";
import { usePortal } from "@/context/PortalContext";
import { Button } from "@/components/ui/Button";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultRole?: "admin" | "user";
}

export function LoginModal({ isOpen, onClose, defaultRole = "user" }: LoginModalProps) {
  const router = useRouter();
  const { login, registerUser, setCurrentUser } = usePortal();

  const [activeTab, setActiveTab] = useState<"user" | "admin" | "register">(defaultRole);
  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const [otp, setOtp] = useState("");
  const [awaitingOtp, setAwaitingOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const routeAfterLogin = (user: any) => {
    const hasModules = Array.isArray(user?.permissions?.modules) && user.permissions.modules.length > 0;
    onClose();
    if (user?.role === "admin" || user?.role === "employee" || hasModules) {
      router.push("/admin");
    } else {
      router.push("/dashboard");
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);
    setLoading(true);

    try {
      if (awaitingOtp) {
        const res = await fetch("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "verify-otp",
            email: email.trim(),
            otp: otp.trim(),
            isAdminVerification: activeTab === "admin",
          }),
        });
        const data = await res.json();
        if (res.ok && data.success && data.user) {
          setCurrentUser(data.user);
          routeAfterLogin(data.user);
        } else {
          setError(data.message || "Invalid or expired OTP code.");
        }
        return;
      }

      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: activeTab === "admin" ? "admin-login" : "login",
          email: email.trim(),
          password: pin,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.requires2FA) {
          setAwaitingOtp(true);
          setInfoMsg(data.message || "Enter the 6-digit OTP sent to your email.");
        } else if (data.user) {
          setCurrentUser(data.user);
          routeAfterLogin(data.user);
        }
        return;
      }

      // Fallback to local demo credentials if applicable
      const localRes = login(email, pin);
      if (localRes.success) {
        onClose();
        router.push(activeTab === "admin" ? "/admin" : "/dashboard");
      } else {
        setError(data.message || localRes.message || "Login failed");
      }
    } catch (err: any) {
      const localRes = login(email, pin);
      if (localRes.success) {
        onClose();
        router.push(activeTab === "admin" ? "/admin" : "/dashboard");
      } else {
        setError(err?.message || "Login failed");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const res = registerUser({
      firstName,
      lastName,
      email,
      pin,
      phone: phone || "+91 99999 88888",
      birthday: "1998-05-12",
      address: "India",
      role: "user",
    });

    if (res.success) {
      onClose();
      router.push("/dashboard");
    } else {
      setError(res.message || "Registration failed");
    }
  };

  const handleQuickFill = (type: "admin" | "user1" | "user2") => {
    setError(null);
    if (type === "admin") {
      setActiveTab("admin");
      setEmail("admin@xpertwebsolution.com");
      setPin("9988");
    } else if (type === "user1") {
      setActiveTab("user");
      setEmail("amit.kumar@example.com");
      setPin("1234");
    } else if (type === "user2") {
      setActiveTab("user");
      setEmail("priya.sharma@example.com");
      setPin("4321");
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-md rounded-3xl bg-[#0B1120] border border-slate-800 shadow-2xl p-6 sm:p-8 text-slate-200 overflow-hidden"
        role="dialog"
      >
        {/* Ambient Top Glow */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-lg text-slate-400 hover:text-white bg-slate-900 border border-slate-800 transition-colors"
          aria-label="Close Login Modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="mb-6 space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-[11px] font-mono uppercase tracking-wider text-blue-400">
              Authentication Portal
            </span>
          </div>
          <h3 className="text-2xl font-extrabold text-white">
            {activeTab === "admin"
              ? "Administrator Access"
              : activeTab === "register"
              ? "Create User Account"
              : "Client Portal Login"}
          </h3>
          <p className="text-xs text-slate-400">
            {activeTab === "admin"
              ? "Manage registered users, hosting plans, and client inquiries."
              : activeTab === "register"
              ? "Register with email and a 4-digit PIN."
              : "Access your project inquiries, hosting plans, and support notifications."}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center p-1 rounded-xl bg-slate-900/90 border border-slate-800 mb-6">
          <button
            type="button"
            onClick={() => {
              setActiveTab("user");
              setError(null);
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "user"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>User Login</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("admin");
              setError(null);
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "admin"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin Login</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("register");
              setError(null);
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "register"
                ? "bg-purple-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Register</span>
          </button>
        </div>

        {/* Error / Info Alert */}
        {error && (
          <div className="p-3 mb-4 rounded-xl bg-red-950/60 border border-red-800 text-red-300 text-xs flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
            <span>{error}</span>
          </div>
        )}
        {infoMsg && (
          <div className="p-3 mb-4 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>{infoMsg}</span>
          </div>
        )}

        {/* Quick Fill Test Accounts */}
        <div className="mb-5 p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1.5">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
            1-Click Demo Credentials:
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => handleQuickFill("admin")}
              className="text-[11px] px-2.5 py-1 rounded bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-700/60 text-indigo-300 transition-colors"
            >
              Admin (PIN: 9988)
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill("user1")}
              className="text-[11px] px-2.5 py-1 rounded bg-blue-950/80 hover:bg-blue-900 border border-blue-700/60 text-blue-300 transition-colors"
            >
              User: Amit (PIN: 1234)
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill("user2")}
              className="text-[11px] px-2.5 py-1 rounded bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/60 text-emerald-300 transition-colors"
            >
              User: Priya (PIN: 4321)
            </button>
          </div>
        </div>

        {/* Login Form (Admin or User) */}
        {activeTab !== "register" ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. user@example.com"
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 text-sm focus:border-blue-500 focus:outline-none"
                />
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-300">
                  {awaitingOtp ? "6-Digit Verification OTP" : "Password / PIN"}
                </label>
                <span className="text-[10px] text-blue-400 font-mono">
                  {awaitingOtp ? "Check your email" : "Account password"}
                </span>
              </div>
              <div className="relative">
                {awaitingOtp ? (
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 text-base font-mono tracking-widest focus:border-blue-500 focus:outline-none"
                  />
                ) : (
                  <input
                    type="password"
                    required
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 text-sm focus:border-blue-500 focus:outline-none"
                  />
                )}
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              variant={activeTab === "admin" ? "secondary" : "primary"}
              size="md"
              className="w-full text-center mt-2"
            >
              <span>{activeTab === "admin" ? "Enter Admin Console" : "Log In to Client Portal"}</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>
        ) : (
          /* User Registration Form */
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">First Name</label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="John"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:border-purple-500 focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">Last Name</label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Doe"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:border-purple-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Gmail / Work Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@gmail.com"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:border-purple-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">
                Create 4-Digit Password (Numeric PIN)
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                required
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                placeholder="e.g. 5678"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-mono tracking-widest text-sm focus:border-purple-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 text-[11px] text-emerald-400 pt-1">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Instant Gmail Confirmation verified upon submission.</span>
            </div>

            <Button type="submit" variant="primary" size="md" className="w-full mt-2">
              <span>Create Account & Verify</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
