"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  User,
  LogOut,
  MapPin,
  Gift,
  Lightbulb,
  FolderKanban,
  CheckSquare,
  FileUp,
  StickyNote,
  Mail,
  Users,
  Send,
  RefreshCw,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldCheck,
  Download,
  Search,
  Sparkles,
  Lock,
} from "lucide-react";
import { usePortal } from "@/context/PortalContext";

type DashTab = "overview" | "profile" | "projects" | "tasks" | "documents" | "notes" | "email_contacts";

export default function UserDashboardPage() {
  const { currentUser, setCurrentUser, logout, triggerToast } = usePortal();

  const [activeTab, setActiveTab] = useState<DashTab>("overview");
  const [loading, setLoading] = useState(true);
  const [dashData, setDashData] = useState<any>(null);
  const [tipIndex, setTipIndex] = useState(0);
  const [mapMode, setMapMode] = useState<"office" | "personal">("office");

  // Profile state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [mobile, setMobile] = useState("");
  const [birthdate, setBirthdate] = useState("");
  const [anniversaryDate, setAnniversaryDate] = useState("");
  const [address, setAddress] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Document upload state (with "Add Name" option)
  const [docName, setDocName] = useState("");
  const [docPersonName, setDocPersonName] = useState("");
  const [docProjectId, setDocProjectId] = useState("");
  const [docNotes, setDocNotes] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  // Follow-up Notes state
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteDueDate, setNoteDueDate] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  // Contacts & Send Email state
  const [contactSearch, setContactSearch] = useState("");
  const [newContactName, setNewContactName] = useState("");
  const [newContactEmail, setNewContactEmail] = useState("");
  const [newContactPhone, setNewContactPhone] = useState("");
  const [syncingGoogle, setSyncingGoogle] = useState(false);

  const [emailTo, setEmailTo] = useState("");
  const [emailCc, setEmailCc] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!currentUser?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/dashboard?userId=${encodeURIComponent(String(currentUser.id))}`);
      const data = await res.json();
      if (data.success) {
        setDashData(data);
        setTipIndex(data.todayTipIndex || 0);
        setFirstName(data.user.firstName || "");
        setLastName(data.user.lastName || "");
        setMobile(data.user.mobile || "");
        setBirthdate(data.user.birthdate || "");
        setAnniversaryDate(data.user.anniversary_date || "");
        setAddress(data.user.address || "");
        setDocPersonName(data.user.name || "");
      }
    } catch (err) {
      console.error("Dashboard load error:", err);
    } finally {
      setLoading(false);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (!currentUser) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-4 bg-slate-950">
        <div className="max-w-md w-full p-8 rounded-3xl bg-[#0B1120] border border-slate-800 shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center mx-auto text-blue-400">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white">Sign In Required</h2>
            <p className="text-xs text-slate-400">
              Sign in with your email, Gmail, Facebook, or Instagram account to access your personalized dashboard.
            </p>
          </div>
          <Link
            href="/login"
            className="block w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider transition-all"
          >
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  const perms = dashData?.user?.permissions || {
    isAdmin: currentUser.role === "admin",
    modules: (currentUser as any)?.permissions?.modules || [],
  };
  const isAdmin = Boolean(perms.isAdmin);
  const assignedModules: string[] = Array.isArray(perms.modules) ? perms.modules : [];
  const hasModule = (id: string) => isAdmin || assignedModules.includes("*") || assignedModules.includes(id);

  const canProjects = hasModule("projects");
  const canTasks = hasModule("tasks");
  const canDocuments = hasModule("project_files") || hasModule("documents");
  const canNotes = hasModule("notes");
  const canEmailOrContacts = hasModule("send_email") || hasModule("contacts");

  const tabs: Array<{ id: DashTab; label: string; icon: any; show: boolean; badge?: number }> = [
    { id: "overview", label: "Dashboard & Maps", icon: MapPin, show: true },
    { id: "profile", label: "Profile Change", icon: User, show: true },
    { id: "projects", label: "Assigned Projects", icon: FolderKanban, show: canProjects, badge: dashData?.assignedProjects?.length },
    { id: "tasks", label: "Assigned Tasks", icon: CheckSquare, show: canTasks, badge: dashData?.assignedTasks?.length },
    { id: "documents", label: "Upload Document", icon: FileUp, show: canDocuments, badge: dashData?.documents?.length },
    { id: "notes", label: "Follow-Up Notes", icon: StickyNote, show: canNotes, badge: dashData?.followUpNotes?.length },
    { id: "email_contacts", label: "Email & Contacts", icon: Mail, show: canEmailOrContacts, badge: dashData?.contacts?.length },
  ];

  const visibleTabs = tabs.filter((t) => t.show);
  const tips = dashData?.dailyTips || [];
  const currentTip = tips[tipIndex % Math.max(1, tips.length)];
  const connectedProviders: any[] = dashData?.connectedProviders || [];
  const hasGoogleConnected = connectedProviders.some((p) => p.provider === "google");

  const officeAddress = dashData?.siteInfo?.officeAddress || "505 - Valam Hub, Near Kapurai Chowkdi, Vadodara, Gujarat, India";
  const activeMapAddress = mapMode === "personal" && address.trim() ? address.trim() : officeAddress;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(activeMapAddress)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/dashboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_profile",
          userId: currentUser.id,
          firstName,
          lastName,
          mobile,
          birthdate,
          anniversary_date: anniversaryDate,
          address,
          newPassword: newPassword.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (data.success) {
        triggerToast(data.message || "Profile updated!", "success");
        setCurrentUser({
          ...currentUser,
          firstName,
          lastName,
          name: `${firstName} ${lastName}`.trim(),
          mobile,
          phone: mobile,
          birthdate,
          anniversary_date: anniversaryDate,
          address,
        });
        setNewPassword("");
        loadDashboard();
      } else {
        triggerToast(data.message || "Failed to update profile.", "warning");
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUploadDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docFile || !docName.trim()) {
      triggerToast("Please provide a Document Name and choose a file.", "warning");
      return;
    }
    setUploadingDoc(true);
    try {
      const fd = new FormData();
      fd.append("userId", String(currentUser.id));
      fd.append("documentName", docName.trim());
      fd.append("personName", docPersonName.trim() || `${firstName} ${lastName}`.trim());
      if (docProjectId) fd.append("projectId", docProjectId);
      if (docNotes.trim()) fd.append("notes", docNotes.trim());
      fd.append("file", docFile);

      const res = await fetch("/api/dashboard", { method: "POST", body: fd });
      const data = await res.json();
      if (data.success) {
        triggerToast("Document uploaded with name!", "success");
        setDocName("");
        setDocNotes("");
        setDocFile(null);
        loadDashboard();
      } else {
        triggerToast(data.message || "Upload failed.", "warning");
      }
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleTaskStatusChange = async (taskId: number, status: string) => {
    const res = await fetch("/api/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_task_status", userId: currentUser.id, taskId, status }),
    });
    const data = await res.json();
    if (data.success) {
      triggerToast("Task status updated.", "success");
      loadDashboard();
    } else {
      triggerToast(data.message || "Update failed.", "warning");
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingNote(true);
    try {
      const res = await fetch("/api/dashboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_follow_up_note",
          userId: currentUser.id,
          title: noteTitle,
          noteContent,
          dueDate: noteDueDate || null,
        }),
      });
      const data = await res.json();
      if (data.success) {
        triggerToast("Follow-up note added.", "success");
        setNoteTitle("");
        setNoteContent("");
        setNoteDueDate("");
        loadDashboard();
      } else {
        triggerToast(data.message || "Failed to add note.", "warning");
      }
    } finally {
      setSavingNote(false);
    }
  };

  const handleToggleNote = async (noteId: number, status: string) => {
    const res = await fetch("/api/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_follow_up_note", userId: currentUser.id, noteId, status }),
    });
    const data = await res.json();
    if (data.success) loadDashboard();
  };

  const handleDeleteNote = async (noteId: number) => {
    const res = await fetch("/api/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_follow_up_note", userId: currentUser.id, noteId }),
    });
    const data = await res.json();
    if (data.success) {
      triggerToast("Follow-up note deleted.", "info");
      loadDashboard();
    }
  };

  const handleSyncGoogleContacts = async () => {
    setSyncingGoogle(true);
    try {
      const res = await fetch("/api/dashboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync_google_contacts", userId: currentUser.id }),
      });
      const data = await res.json();
      if (data.success) {
        triggerToast(data.message || "Synced Gmail contacts!", "success");
        loadDashboard();
      } else if (data.needsGoogleConnect) {
        window.location.href = `/api/auth/oauth/google?connectUserId=${currentUser.id}`;
      } else {
        triggerToast(data.message || "Could not sync contacts.", "warning");
      }
    } finally {
      setSyncingGoogle(false);
    }
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_contact",
        userId: currentUser.id,
        fullName: newContactName,
        email: newContactEmail,
        phone: newContactPhone,
      }),
    });
    const data = await res.json();
    if (data.success) {
      triggerToast(data.message, "success");
      setNewContactName("");
      setNewContactEmail("");
      setNewContactPhone("");
      loadDashboard();
    } else {
      triggerToast(data.message || "Failed to add contact.", "warning");
    }
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingEmail(true);
    try {
      const res = await fetch("/api/dashboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send_email",
          userId: currentUser.id,
          to: emailTo,
          cc: emailCc,
          subject: emailSubject,
          message: emailMessage,
        }),
      });
      const data = await res.json();
      if (data.success) {
        triggerToast(data.message, "success");
        setEmailSubject("");
        setEmailMessage("");
      } else {
        triggerToast(data.message || "Email failed.", "warning");
      }
    } finally {
      setSendingEmail(false);
    }
  };

  const handleSendWish = async (w: any) => {
    if (!w.email) {
      triggerToast("No email address available for this contact.", "warning");
      return;
    }
    const res = await fetch("/api/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "send_wish",
        userId: currentUser.id,
        toEmail: w.email,
        recipientName: w.name,
        wishType: w.type,
      }),
    });
    const data = await res.json();
    triggerToast(data.message || "Wish processed.", data.success ? "success" : "warning");
  };

  const filteredContacts = (dashData?.contacts || []).filter((c: any) => {
    if (!contactSearch.trim()) return true;
    const q = contactSearch.toLowerCase();
    return (
      (c.name || "").toLowerCase().includes(q) ||
      (c.email || "").toLowerCase().includes(q) ||
      (c.phone || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pt-8 pb-24">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="p-6 rounded-3xl bg-[#0B1120] border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-black text-lg flex items-center justify-center shrink-0">
              {(firstName || currentUser.name || "U").slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-white">
                  Welcome, {firstName || currentUser.name} {lastName}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-500/15 text-blue-300 border border-blue-500/30">
                  {currentUser.role || "user"}
                </span>
                {connectedProviders.map((cp) => (
                  <span
                    key={cp.provider}
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                  >
                    {cp.provider} linked
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {currentUser.email} • Assigned Modules:{" "}
                <strong className="text-slate-200">
                  {isAdmin ? "Full Admin Access" : assignedModules.length > 0 ? assignedModules.join(", ") : "None assigned yet"}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isAdmin && (
              <Link
                href="/admin"
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-2 transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Admin Panel</span>
              </Link>
            )}
            <button
              onClick={loadDashboard}
              className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
            <button
              onClick={() => logout()}
              className="px-4 py-2.5 rounded-xl bg-rose-950/50 hover:bg-rose-900/70 border border-rose-800 text-rose-200 text-xs font-bold flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs (Strictly Filtered by Assigned Modules) */}
        <div className="flex flex-wrap gap-2">
          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all ${
                  isActive
                    ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20"
                    : "bg-[#0B1120] border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {typeof tab.badge === "number" && (
                  <span className="px-1.5 py-0.5 rounded-md text-[10px] bg-black/30 font-mono">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW (MAPS, ANNIVERSARY WISHES, DAILY TIPS) */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {!isAdmin && assignedModules.length === 0 && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0" />
                <span>
                  Workspace modules (Projects, Tasks, Document Upload, Follow-up Notes, Send Email &amp; Contacts) are hidden until an administrator assigns them to your account.
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Daily Tips Card */}
              <div className="p-6 rounded-3xl bg-gradient-to-br from-[#0B1120] to-[#111c36] border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-amber-400">
                    <Lightbulb className="w-5 h-5" />
                    <h2 className="text-base font-bold text-white">Daily Tip for You</h2>
                  </div>
                  <button
                    onClick={() => setTipIndex((prev) => prev + 1)}
                    className="text-[11px] font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Next Tip</span>
                  </button>
                </div>
                {currentTip && (
                  <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
                    <span className="inline-block px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 text-[10px] font-bold uppercase">
                      {currentTip.category}
                    </span>
                    <h3 className="text-sm font-bold text-white">{currentTip.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{currentTip.tip}</p>
                  </div>
                )}
              </div>

              {/* Anniversary & Birthday Wishes Card */}
              <div className="p-6 rounded-3xl bg-[#0B1120] border border-slate-800 space-y-4 lg:col-span-2">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Gift className="w-5 h-5 text-pink-400" />
                    <h2 className="text-base font-bold text-white">
                      Anniversary &amp; Birthday Wishes ({dashData?.wishes?.length || 0})
                    </h2>
                  </div>
                  <span className="text-[11px] text-slate-400">Next 30 days (IST)</span>
                </div>

                {(!dashData?.wishes || dashData.wishes.length === 0) ? (
                  <p className="text-xs text-slate-400 py-4">
                    No upcoming anniversaries or birthdays in the next 30 days.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
                    {dashData.wishes.map((w: any) => (
                      <div
                        key={w.id}
                        className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white truncate">{w.name}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                w.type === "Anniversary"
                                  ? "bg-pink-500/15 text-pink-300"
                                  : "bg-indigo-500/15 text-indigo-300"
                              }`}
                            >
                              {w.type}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {w.daysAway === 0 ? "Today!" : `In ${w.daysAway} day(s)`} • Date: {w.dateLabel}
                          </div>
                        </div>
                        {w.email && (
                          <button
                            onClick={() => handleSendWish(w)}
                            className="px-3 py-1.5 rounded-lg bg-pink-600 hover:bg-pink-700 text-white text-[11px] font-bold shrink-0"
                          >
                            Send Wish
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Interactive Maps Section */}
            <div className="p-6 rounded-3xl bg-[#0B1120] border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h2 className="text-base font-bold text-white">Location &amp; Interactive Map</h2>
                    <p className="text-xs text-slate-400">{activeMapAddress}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setMapMode("office")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      mapMode === "office" ? "bg-emerald-600 text-white" : "bg-slate-900 text-slate-300 border border-slate-700"
                    }`}
                  >
                    Office HQ
                  </button>
                  {address.trim() && (
                    <button
                      onClick={() => setMapMode("personal")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                        mapMode === "personal" ? "bg-emerald-600 text-white" : "bg-slate-900 text-slate-300 border border-slate-700"
                      }`}
                    >
                      My Address
                    </button>
                  )}
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeMapAddress)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-blue-400 text-xs font-bold flex items-center gap-1"
                  >
                    <span>Open Map</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
              <div className="w-full h-72 rounded-2xl overflow-hidden border border-slate-800 bg-slate-900">
                <iframe
                  title="Workspace Location Map"
                  src={mapEmbedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PROFILE CHANGE */}
        {activeTab === "profile" && (
          <div className="max-w-2xl p-6 sm:p-8 rounded-3xl bg-[#0B1120] border border-slate-800 space-y-5">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <User className="w-5 h-5 text-blue-400" />
              <span>Update Profile Details</span>
            </h2>
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    disabled
                    value={currentUser.email}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Birthdate</label>
                  <input
                    type="date"
                    value={birthdate}
                    onChange={(e) => setBirthdate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Anniversary Date</label>
                  <input
                    type="date"
                    value={anniversaryDate}
                    onChange={(e) => setAnniversaryDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Address (also shown on Map)</label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter your city / office / home address..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">New Password (optional)</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Leave blank to keep current password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider"
              >
                {savingProfile ? "Saving..." : "Save Profile Changes"}
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: ASSIGNED PROJECTS (ONLY IF ASSIGNED) */}
        {activeTab === "projects" && canProjects && (
          <div className="p-6 rounded-3xl bg-[#0B1120] border border-slate-800 space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <FolderKanban className="w-5 h-5 text-blue-400" />
              <span>Assigned Projects ({dashData?.assignedProjects?.length || 0})</span>
            </h2>
            {(!dashData?.assignedProjects || dashData.assignedProjects.length === 0) ? (
              <p className="text-xs text-slate-400">No projects have been assigned to you yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {dashData.assignedProjects.map((p: any) => (
                  <div key={p.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-white truncate">{p.name}</h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/15 text-blue-300">
                        {p.status || "Active"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">Client: {p.client_name || "Internal"}</p>
                    {p.role_in_project && (
                      <p className="text-[11px] text-emerald-400">Role: {p.role_in_project}</p>
                    )}
                    {p.deadline && (
                      <p className="text-[11px] text-slate-400 font-mono">
                        Deadline: {String(p.deadline).slice(0, 10)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: ASSIGNED TASKS (ONLY IF ASSIGNED) */}
        {activeTab === "tasks" && canTasks && (
          <div className="p-6 rounded-3xl bg-[#0B1120] border border-slate-800 space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-emerald-400" />
              <span>Assigned Tasks ({dashData?.assignedTasks?.length || 0})</span>
            </h2>
            {(!dashData?.assignedTasks || dashData.assignedTasks.length === 0) ? (
              <p className="text-xs text-slate-400">No tasks assigned to you yet.</p>
            ) : (
              <div className="space-y-3">
                {dashData.assignedTasks.map((t: any) => (
                  <div
                    key={t.id}
                    className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{t.title}</span>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-amber-500/15 text-amber-300">
                          {t.priority}
                        </span>
                      </div>
                      {t.description && <p className="text-xs text-slate-400">{t.description}</p>}
                      <div className="text-[11px] text-slate-500 flex items-center gap-3">
                        {t.project_name && <span>Project: {t.project_name}</span>}
                        {t.due_date && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Due: {String(t.due_date).slice(0, 10)}
                          </span>
                        )}
                      </div>
                    </div>
                    <select
                      value={t.status}
                      onChange={(e) => handleTaskStatusChange(t.id, e.target.value)}
                      className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-white"
                    >
                      <option value="todo">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="review">Review</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: UPLOAD DOCUMENT WITH "ADD NAME" OPTION (ONLY IF ASSIGNED) */}
        {activeTab === "documents" && canDocuments && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 p-6 rounded-3xl bg-[#0B1120] border border-slate-800 space-y-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <FileUp className="w-5 h-5 text-blue-400" />
                <span>Upload Document</span>
              </h2>
              <form onSubmit={handleUploadDocument} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Add Document Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    placeholder="e.g. Signed Agreement / ID Proof / Design Spec"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Person / Author Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={docPersonName}
                    onChange={(e) => setDocPersonName(e.target.value)}
                    placeholder="Enter person name"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
                {canProjects && dashData?.assignedProjects?.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Project (Optional)</label>
                    <select
                      value={docProjectId}
                      onChange={(e) => setDocProjectId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                    >
                      <option value="">Default / General</option>
                      {dashData.assignedProjects.map((p: any) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Notes</label>
                  <textarea
                    rows={2}
                    value={docNotes}
                    onChange={(e) => setDocNotes(e.target.value)}
                    placeholder="Optional description..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Select File *</label>
                  <input
                    type="file"
                    required
                    onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white file:font-bold"
                  />
                </div>
                <button
                  type="submit"
                  disabled={uploadingDoc}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider"
                >
                  {uploadingDoc ? "Uploading..." : "Upload Document"}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 p-6 rounded-3xl bg-[#0B1120] border border-slate-800 space-y-4">
              <h2 className="text-lg font-bold text-white">Uploaded Documents ({dashData?.documents?.length || 0})</h2>
              <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                {(!dashData?.documents || dashData.documents.length === 0) ? (
                  <p className="text-xs text-slate-400">No documents uploaded yet.</p>
                ) : (
                  dashData.documents.map((d: any) => (
                    <div
                      key={d.id}
                      className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white truncate">{d.title}</div>
                        <div className="text-[11px] text-slate-400">
                          Name: {d.person_name} • {d.original_name} • {String(d.file_date).slice(0, 10)}
                        </div>
                      </div>
                      <a
                        href={d.file_path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-300 text-xs font-bold flex items-center gap-1 shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>View</span>
                      </a>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: FOLLOW-UP NOTES (ONLY IF ASSIGNED) */}
        {activeTab === "notes" && canNotes && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 p-6 rounded-3xl bg-[#0B1120] border border-slate-800 space-y-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <StickyNote className="w-5 h-5 text-amber-400" />
                <span>Add Follow-Up Note</span>
              </h2>
              <form onSubmit={handleAddNote} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Note Title *</label>
                  <input
                    type="text"
                    required
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    placeholder="e.g. Call client regarding domain renewal"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Follow-Up Details *</label>
                  <textarea
                    rows={4}
                    required
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder="Write follow-up notes..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={noteDueDate}
                    onChange={(e) => setNoteDueDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingNote}
                  className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold uppercase tracking-wider"
                >
                  {savingNote ? "Saving..." : "Save Follow-Up Note"}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 p-6 rounded-3xl bg-[#0B1120] border border-slate-800 space-y-4">
              <h2 className="text-lg font-bold text-white">My Follow-Up Notes ({dashData?.followUpNotes?.length || 0})</h2>
              <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                {(!dashData?.followUpNotes || dashData.followUpNotes.length === 0) ? (
                  <p className="text-xs text-slate-400">No follow-up notes yet.</p>
                ) : (
                  dashData.followUpNotes.map((n: any) => (
                    <div
                      key={`${n.source}-${n.id}`}
                      className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-sm font-bold ${
                              n.status === "resolved" ? "line-through text-slate-500" : "text-white"
                            }`}
                          >
                            {n.title}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">
                            {n.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300">{n.note_content}</p>
                        {n.due_date && (
                          <p className="text-[11px] text-slate-400 font-mono">
                            Due: {String(n.due_date).slice(0, 10)}
                          </p>
                        )}
                      </div>
                      {n.source === "personal" && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => handleToggleNote(n.id, n.status)}
                            className="p-2 rounded-lg bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                            title="Toggle Resolved"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteNote(n.id)}
                            className="p-2 rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                            title="Delete Note"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: SEND EMAIL & ALL EMAIL CONTACT LIST (ONLY IF ASSIGNED) */}
        {activeTab === "email_contacts" && canEmailOrContacts && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: All Email Contact List */}
            <div className="lg:col-span-7 p-6 rounded-3xl bg-[#0B1120] border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-400" />
                  <span>All Email Contact List ({filteredContacts.length})</span>
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  {hasGoogleConnected ? (
                    <button
                      onClick={handleSyncGoogleContacts}
                      disabled={syncingGoogle}
                      className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncingGoogle ? "animate-spin" : ""}`} />
                      <span>{syncingGoogle ? "Syncing..." : "Sync Gmail Contacts"}</span>
                    </button>
                  ) : (
                    <a
                      href={`/api/auth/oauth/google?connectUserId=${currentUser.id}`}
                      className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Connect Gmail Contacts</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={contactSearch}
                  onChange={(e) => setContactSearch(e.target.value)}
                  placeholder="Search contacts by name, email, or phone..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                />
              </div>

              {/* Add Contact Inline */}
              <form onSubmit={handleAddContact} className="grid grid-cols-1 sm:grid-cols-4 gap-2 p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
                <input
                  type="text"
                  required
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  placeholder="Contact Name *"
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                />
                <input
                  type="email"
                  required
                  value={newContactEmail}
                  onChange={(e) => setNewContactEmail(e.target.value)}
                  placeholder="Email *"
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                />
                <input
                  type="tel"
                  value={newContactPhone}
                  onChange={(e) => setNewContactPhone(e.target.value)}
                  placeholder="Phone (optional)"
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Contact</span>
                </button>
              </form>

              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {filteredContacts.map((c: any) => (
                  <div
                    key={c.email}
                    className="p-3 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{c.name}</div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {c.email} {c.phone ? `• ${c.phone}` : ""}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 text-[10px]">
                        {c.source}
                      </span>
                      <button
                        onClick={() => setEmailTo(c.email)}
                        className="px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white text-[11px] font-bold transition-colors"
                      >
                        Select
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Send Email Composer */}
            <div className="lg:col-span-5 p-6 rounded-3xl bg-[#0B1120] border border-slate-800 space-y-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Send className="w-5 h-5 text-emerald-400" />
                <span>Send Email</span>
              </h2>
              <form onSubmit={handleSendEmail} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">To (Email) *</label>
                  <input
                    type="text"
                    required
                    value={emailTo}
                    onChange={(e) => setEmailTo(e.target.value)}
                    placeholder="client@example.com (comma-separated for multiple)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">CC (Optional)</label>
                  <input
                    type="text"
                    value={emailCc}
                    onChange={(e) => setEmailCc(e.target.value)}
                    placeholder="cc@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Subject *</label>
                  <input
                    type="text"
                    required
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    placeholder="Email subject..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Message *</label>
                  <textarea
                    rows={6}
                    required
                    value={emailMessage}
                    onChange={(e) => setEmailMessage(e.target.value)}
                    placeholder="Write your email message..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={sendingEmail}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{sendingEmail ? "Sending Email..." : "Send Email Now"}</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
