"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ShieldCheck,
  Lock,
  Mail,
  User,
  Phone,
  Calendar,
  KeyRound,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Zap,
  Cpu,
  Globe,
  Server,
  Layers,
} from "lucide-react";
import { usePortal } from "@/context/PortalContext";
import { COMPANY_INFO } from "@/data/company";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "register" ? "register" : "login";

  const { currentUser, setCurrentUser } = usePortal();
  const [isMounted, setIsMounted] = useState(false);

  const [mode, setMode] = useState<"login" | "verify" | "register" | "forgot">(initialTab);
  const [forgotStep, setForgotStep] = useState<"email" | "reset">("email");
  const [forgotCode, setForgotCode] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [lastLoginUser, setLastLoginUser] = useState<{ name: string; email: string; role?: string } | null>(null);
  const [passwordOnlyMode, setPasswordOnlyMode] = useState(false);

  React.useEffect(() => {
    const reason = searchParams.get("reason");
    if (currentUser && reason !== "timeout" && reason !== "locked") {
      router.replace(currentUser.role === "admin" ? "/admin" : "/dashboard");
    }
  }, [currentUser, searchParams, router]);

  React.useEffect(() => {
    setIsMounted(true);
    const reason = searchParams.get("reason");
    const oauthError = searchParams.get("oauth_error");
    const oauthToken = searchParams.get("oauth_token");
    if (oauthError) {
      setErrorMsg(oauthError);
    }
    if (oauthToken) {
      setLoading(true);
      fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "oauth-complete", token: oauthToken }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.success && data.user) {
            setCurrentUser(data.user);
            router.replace(data.user.role === "admin" ? "/admin" : "/dashboard");
          } else {
            setErrorMsg(data.message || "Social sign-in failed.");
          }
        })
        .catch((err) => setErrorMsg(err.message || "Social sign-in failed."))
        .finally(() => setLoading(false));
    }
    if (reason === "timeout") {
      setErrorMsg("Your session expired after 10 minutes of inactivity. Enter your password to continue.");
    } else if (reason === "locked") {
      setErrorMsg("Screen lock (Windows + L) detected — logged out automatically. Enter your password to continue.");
    }
    try {
      const rawLast = localStorage.getItem("xws_last_login_user");
      if (rawLast) {
        const parsed = JSON.parse(rawLast);
        if (parsed?.email) {
          setLastLoginUser(parsed);
          setEmail(parsed.email);
          if (reason === "timeout" || reason === "locked") {
            setPasswordOnlyMode(true);
          }
        }
      }
    } catch {}
  }, [searchParams]);

  // Registration fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [mobile, setMobile] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [birthdate, setBirthdate] = useState("");
  const [anniversaryDate, setAnniversaryDate] = useState("");
  const [regRole, setRegRole] = useState<"user" | "employee">("employee");

  // 2FA OTP state
  const [otp, setOtp] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "login",
          email: email.trim(),
          password,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        if (data.requires2FA) {
          setMode("verify");
          setSuccessMsg(data.message || "A 6-digit verification code has been sent to your email. Please enter it below.");
        } else if (data.user) {
          setCurrentUser(data.user);
          router.push(data.user.role === "admin" ? "/admin" : "/dashboard");
        }
      } else {
        setErrorMsg(data.message || "Invalid credentials.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred during login.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify-otp",
          email: email.trim(),
          otp: otp.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success && data.user) {
        setCurrentUser(data.user);
        router.push(data.user.role === "admin" ? "/admin" : "/dashboard");
      } else {
        setErrorMsg(data.message || "Invalid or expired OTP code.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "forgot-password",
          email: email.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setForgotStep("reset");
        setSuccessMsg(data.message);
      } else {
        setErrorMsg(data.message || "Could not send reset code.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to send reset code.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (forgotNewPassword !== forgotConfirmPassword) {
      setErrorMsg("New password and confirm password do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset-password",
          email: email.trim(),
          otp: forgotCode.trim(),
          newPassword: forgotNewPassword,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMode("login");
        setForgotStep("email");
        setForgotCode("");
        setForgotNewPassword("");
        setForgotConfirmPassword("");
        setPassword("");
        setSuccessMsg(data.message || "Password changed successfully! Sign in below.");
      } else {
        setErrorMsg(data.message || "Invalid code or failed to reset password.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "register",
          firstName,
          lastName,
          email,
          mobile,
          password: regPassword,
          birthdate,
          anniversary_date: anniversaryDate,
          role: regRole,
        }),
      });

      const data = await res.json();
      if (data.success && data.requires2FA) {
        setMode("verify");
        setSuccessMsg(data.message || "A 6-digit confirmation code has been sent to your email.");
      } else {
        setErrorMsg(data.message || "Registration failed.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred during registration.");
    } finally {
      setLoading(false);
    }
  };

  if (!isMounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-ping"></span>
          <span>Initializing Secure Workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-slate-900 text-slate-100">
      {/* =================================================================== */}
      {/* LEFT SIDE: FULL-HEIGHT ENTERPRISE SHOWCASE & BRANDING */}
      {/* =================================================================== */}
      <div className="lg:w-1/2 p-8 sm:p-12 lg:p-16 flex flex-col justify-between bg-gradient-to-br from-[#040817] via-[#09122c] to-[#0a1638] border-b lg:border-b-0 lg:border-r border-slate-800 relative overflow-hidden">
        {/* Ambient Glow Orbs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Brand Header */}
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-xs font-semibold uppercase tracking-wider mb-5">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            <span>Secure Enterprise Workspace</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight mb-5">
            Architecting Intelligent{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-sky-400">
              Software & AI Platforms
            </span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl mb-8">
            Powering mission-critical custom web portals, cross-platform mobile apps, autonomous AI agents, and enterprise cloud infrastructure for high-growth businesses.
          </p>

          {/* Core Strengths Grid */}
          <div className="grid grid-cols-2 gap-3.5 mb-8 max-w-lg">
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="text-blue-400 font-extrabold text-sm mb-0.5">12+ Years</div>
              <div className="text-xs text-slate-400">Engineering Excellence</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="text-emerald-400 font-extrabold text-sm mb-0.5">100% In-House</div>
              <div className="text-xs text-slate-400">Senior Developers</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="text-sky-400 font-extrabold text-sm mb-0.5">99.98% SLA</div>
              <div className="text-xs text-slate-400">Cloud Uptime Guarantee</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="text-purple-400 font-extrabold text-sm mb-0.5">NDA Protected</div>
              <div className="text-xs text-slate-400">100% Client IP Ownership</div>
            </div>
          </div>
        </div>

        {/* Security Footer Note */}
        <div className="pt-6 border-t border-white/10 text-xs text-slate-400 flex items-center justify-between relative z-10 font-mono">
          <span className="flex items-center gap-1.5 text-slate-400">
            <Lock className="w-3.5 h-3.5 text-blue-400" />
            <span>256-Bit Bank-Grade TLS Encryption</span>
          </span>
          <span className="text-emerald-400 font-semibold">Strict Multi-Factor Protection</span>
        </div>
      </div>

      {/* =================================================================== */}
      {/* RIGHT SIDE: AUTHENTICATION FORM (FULL-HEIGHT WHITE PANEL) */}
      {/* =================================================================== */}
      <div className="lg:w-1/2 p-8 sm:p-12 lg:p-16 flex flex-col justify-center bg-white text-slate-900 relative">
        <div className="w-full max-w-lg mx-auto">
          {/* Top Bar with Back to Home Link */}
          <div className="flex items-center justify-between pb-6 mb-8 border-b border-slate-100">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-600 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>

            {mode !== "verify" && (
              <div className="flex p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setErrorMsg(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all ${
                    mode === "login" ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setErrorMsg(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all ${
                    mode === "register" ? "bg-amber-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Register
                </button>
              </div>
            )}
          </div>

          {/* Form Header */}
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {mode === "login" && (passwordOnlyMode ? "Session Locked — Re-Authenticate" : "Sign In to Your Account")}
              {mode === "verify" && "Enter Verification Code"}
              {mode === "register" && "Create New Account"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {mode === "login" &&
                (passwordOnlyMode
                  ? "Enter your password to receive a 6-digit Verification Code."
                  : "Enter your email credentials to access your dashboard.")}
              {mode === "verify" && "Enter the 6-digit Verification Code sent to your email."}
              {mode === "register" && "Fill out your profile details to register on Xpert Web Solution."}
            </p>
          </div>

          {mode === "login" && passwordOnlyMode && lastLoginUser && (
            <div className="mb-5 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                  {(lastLoginUser.name || "U").slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 truncate">{lastLoginUser.name}</div>
                  <div className="text-xs text-slate-500 font-mono truncate">{lastLoginUser.email}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPasswordOnlyMode(false);
                  setLastLoginUser(null);
                  setEmail("");
                  setPassword("");
                }}
                className="text-xs font-bold text-blue-600 hover:underline shrink-0"
              >
                Switch
              </button>
            </div>
          )}

          {/* Feedback Alerts */}
          {errorMsg && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* MODE 1: LOGIN */}
          {mode === "login" && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {!passwordOnlyMode && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@xpertwebsolution.com"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all font-medium"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-3 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-slate-600 select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-0"
                  />
                  <span>Remember Me</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMode("forgot");
                    setForgotStep("email");
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className="text-blue-600 hover:text-blue-700 font-bold"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 mt-4 cursor-pointer"
              >
                {loading ? (
                  <span>Checking Credentials...</span>
                ) : (
                  <>
                    <span>Sign In to Workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Social OAuth Login Options */}
              <div className="pt-4">
                <div className="relative flex items-center justify-center mb-4">
                  <div className="border-t border-slate-200 w-full" />
                  <span className="bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 shrink-0">
                    Or continue with
                  </span>
                  <div className="border-t border-slate-200 w-full" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <a
                    href="/api/auth/oauth/google"
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-700 font-semibold text-xs shadow-sm transition-all"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                      <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.2-1.4 3.6-5.4 3.6-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z" />
                    </svg>
                    <span>Gmail / Google</span>
                  </a>

                  <a
                    href="/api/auth/oauth/facebook"
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-[#1877F2]/25 bg-[#1877F2]/5 hover:bg-[#1877F2]/10 text-[#1877F2] font-semibold text-xs shadow-sm transition-all"
                  >
                    <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24">
                      <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.77l-.44 2.89h-2.33v6.99A10 10 0 0 0 22 12z" />
                    </svg>
                    <span>Facebook</span>
                  </a>

                  <a
                    href="/api/auth/oauth/instagram"
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-pink-200 bg-gradient-to-r from-pink-50 to-amber-50 hover:from-pink-100 hover:to-amber-100 text-pink-700 font-semibold text-xs shadow-sm transition-all"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                    </svg>
                    <span>Instagram</span>
                  </a>
                </div>
              </div>
            </form>
          )}

          {/* MODE 1B: FORGOT PASSWORD */}
          {mode === "forgot" && (
            <div className="space-y-4">
              {forgotStep === "email" ? (
                <form onSubmit={handleForgotSendCode} className="space-y-4">
                  <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-900">
                    Enter your registered email address. We will send a 6-digit verification code directly to your email so you can set a new password.
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Registered Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@xpertwebsolution.com"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider shadow-lg transition-all"
                  >
                    {loading ? "Sending Verification Code..." : "Send Reset Code to Email"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setErrorMsg(null);
                      setSuccessMsg(null);
                    }}
                    className="w-full py-2 text-xs text-slate-600 hover:text-slate-900 font-semibold"
                  >
                    ← Back to Sign In
                  </button>
                </form>
              ) : (
                <form onSubmit={handleForgotResetPassword} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      6-Digit Email Verification Code *
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={forgotCode}
                      onChange={(e) => setForgotCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="123456"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 text-base font-mono tracking-[0.4em] text-center text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      New Password *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={4}
                      value={forgotNewPassword}
                      onChange={(e) => setForgotNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Confirm New Password *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={4}
                      value={forgotConfirmPassword}
                      onChange={(e) => setForgotConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider shadow-lg transition-all"
                  >
                    {loading ? "Updating Password..." : "Verify Code & Change Password"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotStep("email");
                      setErrorMsg(null);
                    }}
                    className="w-full py-2 text-xs text-slate-600 hover:text-slate-900 font-semibold"
                  >
                    ← Resend Code / Change Email
                  </button>
                </form>
              )}
            </div>
          )}

          {/* MODE 2: 2FA VERIFICATION */}
          {mode === "verify" && (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="text-center py-2">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
                  <KeyRound className="w-7 h-7" />
                </div>
                <h4 className="text-base font-bold text-slate-900">Enter 6-Digit Verification PIN</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Sent to <strong className="text-slate-900">{email}</strong>
                </p>
              </div>

              <div>
                <label className="block text-center text-xs font-semibold text-slate-700 mb-2">
                  Verification Code (Numbers Only)
                </label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  autoFocus
                  pattern="[0-9]{6}"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  className="w-full max-w-xs mx-auto block text-center text-2xl font-mono tracking-[0.5em] py-3 px-4 rounded-2xl bg-slate-50 border-2 border-blue-500 text-slate-900 focus:outline-none focus:border-blue-600 shadow-inner"
                />
              </div>

              <div className="space-y-2">
                <button
                  type="submit"
                  disabled={loading || otp.length < 6}
                  className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <span>Verifying Code...</span>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Verify & Open Workspace</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all border border-slate-200"
                >
                  Back to Sign In
                </button>
              </div>
            </form>
          )}

          {/* MODE 3: REGISTER */}
          {mode === "register" && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First name"
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last name"
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Create Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Account Type
                  </label>
                  <select
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  >
                    <option value="employee">Staff / Developer</option>
                    <option value="user">Client / Business Account</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-2 mt-4"
              >
                {loading ? (
                  <span>Registering...</span>
                ) : (
                  <>
                    <span>Register & Send 2FA PIN</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">Loading Workspace...</div>}>
      <LoginFormContent />
    </React.Suspense>
  );
}
