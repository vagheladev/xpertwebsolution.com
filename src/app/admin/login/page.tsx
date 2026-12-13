"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Lock,
  Mail,
  KeyRound,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  User,
} from "lucide-react";
import { usePortal } from "@/context/PortalContext";

interface LastLoginUser {
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  role?: string;
}

export default function AdminLoginPage() {
  const router = useRouter();
  const { currentUser, setCurrentUser } = usePortal();

  const [mode, setMode] = useState<"credentials" | "verify" | "forgot">("credentials");
  const [forgotStep, setForgotStep] = useState<"email" | "reset">("email");
  const [forgotCode, setForgotCode] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Timeout / Locked Last Logged-In User Quick Re-Auth
  const [lastLoginUser, setLastLoginUser] = useState<LastLoginUser | null>(null);
  const [passwordOnlyMode, setPasswordOnlyMode] = useState(false);

  // 2FA Verification Code
  const [otp, setOtp] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const reason = params.get("reason");
    if (currentUser && reason !== "timeout" && reason !== "locked") {
      router.replace("/admin");
      return;
    }
  }, [currentUser, router]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const reason = params.get("reason");

    if (reason === "timeout") {
      setErrorMsg("Session expired after 10 minutes of inactivity. Enter your password to continue.");
    } else if (reason === "locked") {
      setErrorMsg("Screen lock (Windows + L) detected — logged out automatically. Enter your password to continue.");
    }

    try {
      const rawLast = localStorage.getItem("xws_last_login_user");
      if (rawLast) {
        const parsed = JSON.parse(rawLast) as LastLoginUser;
        if (parsed?.email) {
          setLastLoginUser(parsed);
          setEmail(parsed.email);
          // Show last logged-in user + password only after timeout/lock or returning admin session
          if (reason === "timeout" || reason === "locked" || parsed.role === "admin") {
            setPasswordOnlyMode(true);
          }
        }
      }
    } catch {}
  }, []);

  const handleSwitchAccount = () => {
    setPasswordOnlyMode(false);
    setLastLoginUser(null);
    setEmail("");
    setPassword("");
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      localStorage.removeItem("xws_last_login_user");
    } catch {}
  };

  const handleAdminCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const targetEmail = (passwordOnlyMode && lastLoginUser?.email ? lastLoginUser.email : email).trim();
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "admin-login",
          email: targetEmail,
          password,
        }),
      });

      const data = await res.json();
      if (data.success && data.requires2FA) {
        if (data.userName) {
          setLastLoginUser((prev) => ({
            name: data.userName,
            email: data.email || targetEmail,
            role: "admin",
            ...prev,
          }));
        }
        setEmail(data.email || targetEmail);
        setOtp("");
        setMode("verify");
        setSuccessMsg(
          data.message || `Verification Code sent to ${data.email || targetEmail}. Please enter it below.`
        );
      } else if (data.success && data.user) {
        try {
          localStorage.setItem("xws_user", JSON.stringify(data.user));
        } catch {}
        setCurrentUser(data.user);
        setSuccessMsg(data.message || "Authenticated! Opening Admin Command Center...");
        setTimeout(() => {
          router.push("/admin");
        }, 400);
      } else {
        setErrorMsg(data.message || "Administrative access denied.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Connection failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleAdminForgotSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const targetEmail = (passwordOnlyMode && lastLoginUser?.email ? lastLoginUser.email : email).trim();
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "forgot-password", email: targetEmail }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setEmail(data.email || targetEmail);
        setForgotStep("reset");
        setSuccessMsg(data.message);
      } else {
        setErrorMsg(data.message || "Failed to send reset code.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to send reset code.");
    } finally {
      setLoading(false);
    }
  };

  const handleAdminForgotReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (forgotNewPassword !== forgotConfirmPassword) {
      setErrorMsg("New password and confirm password do not match.");
      return;
    }
    setLoading(true);
    try {
      const targetEmail = (passwordOnlyMode && lastLoginUser?.email ? lastLoginUser.email : email).trim();
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset-password",
          email: targetEmail,
          otp: forgotCode.trim(),
          newPassword: forgotNewPassword,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMode("credentials");
        setForgotStep("email");
        setForgotCode("");
        setForgotNewPassword("");
        setForgotConfirmPassword("");
        setPassword("");
        setSuccessMsg(data.message || "Password updated! Enter your new password below.");
      } else {
        setErrorMsg(data.message || "Invalid code or reset failed.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Reset failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAdminOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const targetEmail = (passwordOnlyMode && lastLoginUser?.email ? lastLoginUser.email : email).trim();
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify-otp",
          email: targetEmail,
          otp: otp.trim(),
          isAdminVerification: true,
        }),
      });

      const data = await res.json();
      if (data.success && data.user) {
        setCurrentUser(data.user);
        router.push("/admin");
      } else {
        setErrorMsg(data.message || "Invalid or expired Verification Code.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const initials = (lastLoginUser?.name || lastLoginUser?.email || "A")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-50 text-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Subtle Sky Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(37,99,235,0.08)_0,transparent_65%)] pointer-events-none" />

      <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-xl p-6 sm:p-8 relative z-10">
        {/* Header with Official Logo */}
        <div className="text-center mb-6">
          <Link
            href="/"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 shadow-sm mb-4 hover:scale-[1.02] transition-transform"
          >
            <img
              src="/logo.png"
              alt="Xpert Web Solution"
              className="h-9 sm:h-10 w-auto object-contain"
            />
          </Link>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Administrative Access
          </h2>
        </div>

        {/* Last Logged-In User Card */}
        {passwordOnlyMode && lastLoginUser && (
          <div className="mb-5 p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-black font-extrabold text-sm flex items-center justify-center shrink-0 shadow-sm">
                {initials || <User className="w-4 h-4" />}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">
                  {lastLoginUser.name}
                </div>
                <div className="text-[11px] text-slate-500 font-mono truncate">
                  {lastLoginUser.email}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSwitchAccount}
              className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 shrink-0 underline underline-offset-2"
            >
              Switch
            </button>
          </div>
        )}

        {/* Feedback alerts */}
        {errorMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* MODE 1: CREDENTIALS */}
        {mode === "credentials" && (
          <form onSubmit={handleAdminCredentialsSubmit} className="space-y-4">
            {!passwordOnlyMode && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Admin Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@xpertwebsolution.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {passwordOnlyMode ? "Enter Password to Unlock" : "Administrative Password"}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoFocus={passwordOnlyMode}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="flex justify-end mt-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setMode("forgot");
                    setForgotStep("email");
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className="text-[11px] font-bold text-blue-600 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2 mt-4"
            >
              {loading ? (
                <span>Sending Verification Code...</span>
              ) : (
                <>
                  <span>Continue & Send Verification Code</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* MODE 1B: FORGOT PASSWORD */}
        {mode === "forgot" && (
          <div className="space-y-4">
            {forgotStep === "email" ? (
              <form onSubmit={handleAdminForgotSendCode} className="space-y-4">
                <p className="text-xs text-slate-600 bg-blue-50 border border-blue-200 rounded-xl p-3">
                  Enter your account email. We will send a 6-digit verification code directly to your email to reset your password.
                </p>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@xpertwebsolution.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-black font-bold text-xs uppercase tracking-wider disabled:opacity-50"
                >
                  {loading ? "Sending Code..." : "Send Reset Code to Email"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("credentials");
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className="w-full py-2 text-xs text-slate-600 hover:text-slate-900 font-semibold"
                >
                  ← Back to Admin Login
                </button>
              </form>
            ) : (
              <form onSubmit={handleAdminForgotReset} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">6-Digit Email Code</label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={forgotCode}
                    onChange={(e) => setForgotCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-center text-lg font-mono tracking-[0.4em] text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={forgotNewPassword}
                    onChange={(e) => setForgotNewPassword(e.target.value)}
                    placeholder="New password"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={forgotConfirmPassword}
                    onChange={(e) => setForgotConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-black font-bold text-xs uppercase tracking-wider disabled:opacity-50"
                >
                  {loading ? "Updating Password..." : "Verify Code & Change Password"}
                </button>
                <button
                  type="button"
                  onClick={() => setForgotStep("email")}
                  className="w-full py-2 text-xs text-slate-600 hover:text-slate-900 font-semibold"
                >
                  ← Resend Code
                </button>
              </form>
            )}
          </div>
        )}

        {/* MODE 2: VERIFICATION CODE (6-Digit OTP) */}
        {mode === "verify" && (
          <form onSubmit={handleVerifyAdminOtp} className="space-y-6">
            <div className="text-center py-2">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto mb-2">
                <KeyRound className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-slate-900">Enter Verification Code</h4>
              <p className="text-xs text-slate-500 mt-1">
                Enter the 6-digit Verification Code sent to {email}
              </p>
            </div>

            <div>
              <input
                type="text"
                maxLength={6}
                required
                autoFocus
                pattern="[0-9]{6}"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="w-full max-w-xs mx-auto block text-center text-2xl font-mono tracking-[0.5em] py-3 px-4 rounded-2xl bg-slate-50 border-2 border-blue-500 text-slate-900 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-2">
              <button
                type="submit"
                disabled={loading || otp.length < 6}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
              >
                {loading ? (
                  <span>Verifying Code...</span>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Verify Code & Sign In</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setMode("credentials")}
                className="w-full py-2.5 rounded-xl bg-slate-100 text-slate-600 hover:text-slate-900 text-xs font-medium"
              >
                Back to Password
              </button>
            </div>
          </form>
        )}

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-slate-200 text-center text-[11px] text-slate-500">
          <Link href="/" className="hover:text-blue-600">
            ← Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
