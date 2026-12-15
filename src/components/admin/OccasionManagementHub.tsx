"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  FileText,
  Gift,
  Globe,
  History,
  Loader2,
  Mail,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Users,
  X,
  AlertTriangle,
} from "lucide-react";

type SubTab =
  | "dashboard"
  | "contacts"
  | "calendar"
  | "festivals"
  | "campaigns"
  | "templates"
  | "logs"
  | "settings";

interface OccasionHubProps {
  currentUser: any;
  notify: (msg: string) => void;
}

export default function OccasionManagementHub({ currentUser, notify }: OccasionHubProps) {
  const [subTab, setSubTab] = useState<SubTab>("dashboard");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  // Filters
  const [contactSearch, setContactSearch] = useState("");
  const [contactCatFilter, setContactCatFilter] = useState("all");
  const [calView, setCalView] = useState<"today" | "tomorrow" | "week" | "month" | "year" | "upcoming">("month");
  const [calCatFilter, setCalCatFilter] = useState("all");
  const [calSearch, setCalSearch] = useState("");
  const [calLang, setCalLang] = useState<"en" | "gu" | "both">("both");
  const [calMonth, setCalMonth] = useState(() => new Date().getMonth());
  const [calYear, setCalYear] = useState(() => new Date().getFullYear());
  const [selectedCalItem, setSelectedCalItem] = useState<any>(null);
  const [panchangLookupDate, setPanchangLookupDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [lookupPanchang, setLookupPanchang] = useState<any>(null);

  // Logs filter
  const [logSearch, setLogSearch] = useState("");
  const [logStatusFilter, setLogStatusFilter] = useState("all");
  const [viewLogContent, setViewLogContent] = useState<any>(null);

  // Contact Modal (supports Add More Event)
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [cForm, setCForm] = useState<any>({
    id: 0,
    full_name: "",
    email: "",
    mobile: "",
    company_name: "",
    category: "customer",
    notes: "",
    status: "active",
    email_consent: true,
    unsubscribed: false,
    events: [{ event_type: "birthday", event_name: "Birthday", event_date: "", recurrence_type: "annual", template_id: "", email_enabled: true, status: "active" }],
  });

  // Festival Modal
  const [festivalModalOpen, setFestivalModalOpen] = useState(false);
  const [fForm, setFForm] = useState<any>({
    id: 0,
    event_name: "",
    event_name_gujarati: "",
    event_category: "religious_festival",
    is_public_holiday: false,
    event_date: "",
    recurrence_type: "tithi_annual",
    description: "",
    template_id: "",
    status: "active",
  });

  // Template Modal
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [tForm, setTForm] = useState<any>({
    id: 0,
    template_name: "",
    category: "birthday",
    festival_slug: "",
    subject: "",
    body_html: "",
    is_default: false,
    status: "active",
  });
  const [testEmailAddress, setTestEmailAddress] = useState(currentUser?.email || "");

  // Campaign Modal
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [campForm, setCampForm] = useState<any>({
    festival_id: "",
    campaign_name: "",
    subject: "",
    email_content: "",
    audience_type: "all_active",
    contactIds: [] as number[],
    customEmailsText: "",
    scheduled_at: "",
  });
  const [audiencePreview, setAudiencePreview] = useState<any>(null);
  const [scheduleCampaignId, setScheduleCampaignId] = useState<number | null>(null);
  const [scheduleDateTime, setScheduleDateTime] = useState("");

  // Settings form
  const [sForm, setSForm] = useState<any>(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/occasions", { cache: "no-store" });
      const json = await res.json();
      if (json.success) {
        setData(json);
        if (json.settings) {
          setCalLang(json.settings.calendar_language || "both");
          let timings = [0, 1, 3, 7];
          try {
            timings = JSON.parse(json.settings.reminder_timings_json || "[0,1,3,7]");
          } catch {}
          setSForm({
            personal_master_enabled: Boolean(json.settings.personal_master_enabled),
            personal_scheduler_enabled: Boolean(json.settings.personal_scheduler_enabled),
            send_time: json.settings.send_time || "00:00",
            timezone: json.settings.timezone || "Asia/Kolkata",
            feb29_policy: json.settings.feb29_policy || "feb28",
            birthday_enabled: Boolean(json.settings.birthday_enabled),
            wedding_anniversary_enabled: Boolean(json.settings.wedding_anniversary_enabled),
            work_anniversary_enabled: Boolean(json.settings.work_anniversary_enabled),
            other_personal_event_enabled: Boolean(json.settings.other_personal_event_enabled),
            festival_campaign_enabled: Boolean(json.settings.festival_campaign_enabled),
            approval_reminder_enabled: Boolean(json.settings.approval_reminder_enabled),
            preferred_festival_time: json.settings.preferred_festival_time || "09:00",
            calendar_language: json.settings.calendar_language || "both",
            panchang_location: json.settings.panchang_location || "Vadodara, Gujarat, India",
            panchang_lat: String(json.settings.panchang_lat || "22.3072"),
            panchang_lon: String(json.settings.panchang_lon || "73.1812"),
            reminder_timings: timings,
            admin_reminder_emails: json.settings.admin_reminder_emails || "",
          });
        }
      }
    } catch (e: any) {
      notify(e.message || "Failed to load occasions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const postAction = async (payload: any) => {
    setBusy(true);
    try {
      const res = await fetch("/api/occasions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          actorName: currentUser?.name || "Admin",
          actorRole: currentUser?.role || "admin",
        }),
      });
      const json = await res.json();
      if (!json.success) {
        notify(json.error || "Action failed");
        return null;
      }
      return json;
    } catch (e: any) {
      notify(e.message || "Network error");
      return null;
    } finally {
      setBusy(false);
    }
  };

  const filteredContacts = useMemo(() => {
    const list = data?.contacts || [];
    return list.filter((c: any) => {
      if (contactCatFilter !== "all" && c.category !== contactCatFilter) return false;
      if (contactSearch.trim()) {
        const q = contactSearch.toLowerCase();
        return (
          String(c.full_name || "").toLowerCase().includes(q) ||
          String(c.email || "").toLowerCase().includes(q) ||
          String(c.company_name || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [data, contactSearch, contactCatFilter]);

  const filteredCalendarItems = useMemo(() => {
    const items = data?.calendarItems || [];
    return items.filter((item: any) => {
      if (calCatFilter !== "all" && item.category !== calCatFilter) return false;
      if (calSearch.trim()) {
        const q = calSearch.toLowerCase();
        if (
          !String(item.title || "").toLowerCase().includes(q) &&
          !String(item.title_gu || "").toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      if (calView === "today") return item.days_remaining === 0;
      if (calView === "tomorrow") return item.days_remaining === 1;
      if (calView === "week") return item.days_remaining >= 0 && item.days_remaining <= 7;
      if (calView === "month") {
        const [y, m] = String(item.english_date).split("-").map(Number);
        return y === calYear && m === calMonth + 1;
      }
      if (calView === "year") {
        const y = Number(String(item.english_date).slice(0, 4));
        return y === calYear;
      }
      return true;
    });
  }, [data, calCatFilter, calSearch, calView, calMonth, calYear]);

  const filteredLogs = useMemo(() => {
    const logs = data?.emailLogs || [];
    return logs.filter((l: any) => {
      if (logStatusFilter !== "all" && l.status !== logStatusFilter) return false;
      if (logSearch.trim()) {
        const q = logSearch.toLowerCase();
        return (
          String(l.recipient_email || "").toLowerCase().includes(q) ||
          String(l.recipient_name || "").toLowerCase().includes(q) ||
          String(l.event_name || "").toLowerCase().includes(q) ||
          String(l.subject || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [data, logSearch, logStatusFilter]);

  const openAddContact = () => {
    setCForm({
      id: 0,
      full_name: "",
      email: "",
      mobile: "",
      company_name: "",
      category: "customer",
      notes: "",
      status: "active",
      email_consent: true,
      unsubscribed: false,
      events: [
        {
          event_type: "birthday",
          event_name: "Birthday",
          event_date: "",
          recurrence_type: "annual",
          template_id: "",
          email_enabled: true,
          status: "active",
        },
      ],
    });
    setContactModalOpen(true);
  };

  const openEditContact = (c: any) => {
    setCForm({
      id: c.id,
      full_name: c.full_name || "",
      email: c.email || "",
      mobile: c.mobile || "",
      company_name: c.company_name || "",
      category: c.category || "customer",
      notes: c.notes || "",
      status: c.status || "active",
      email_consent: Boolean(c.email_consent),
      unsubscribed: Boolean(c.unsubscribed),
      events:
        c.events && c.events.length > 0
          ? c.events.map((e: any) => ({
              id: e.id,
              event_type: e.event_type,
              event_name: e.event_name,
              event_date: String(e.event_date).slice(0, 10),
              recurrence_type: e.recurrence_type || "annual",
              template_id: e.template_id || "",
              email_enabled: Boolean(e.email_enabled),
              status: e.status || "active",
            }))
          : [],
    });
    setContactModalOpen(true);
  };

  const openCreateCampaignForFestival = (fest?: any) => {
    const tpl =
      (data?.templates || []).find((t: any) => t.id === fest?.template_id) ||
      (data?.templates || []).find((t: any) => t.category === "festival" && t.is_default) ||
      (data?.templates || []).find((t: any) => t.category === "festival");

    setCampForm({
      festival_id: fest?.id || "",
      campaign_name: fest ? `${fest.event_name} Greetings (${fest.calendar_year})` : "Festival Greeting Campaign",
      subject: tpl?.subject || "Warm Wishes on {{event_name}} — {{company_name}}",
      email_content: tpl?.body_html || "<p>Dear {{person_name}}, wishing you a joyful {{event_name}}!</p>",
      audience_type: "all_active",
      contactIds: [],
      customEmailsText: "",
      scheduled_at: "",
    });
    setAudiencePreview(null);
    setCampaignModalOpen(true);
  };

  if (loading && !data) {
    return (
      <div className="p-12 flex items-center justify-center gap-3 text-slate-600 text-sm font-semibold">
        <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
        <span>Loading Occasion, Festival &amp; Gujarati Calendar Hub...</span>
      </div>
    );
  }

  const summary = data?.summary || {};
  const todayPanchang = data?.todayPanchang;
  const tomorrowPanchang = data?.tomorrowPanchang;

  const badgeColors: Record<string, string> = {
    birthday: "bg-pink-100 text-pink-800 border-pink-200",
    wedding_anniversary: "bg-rose-100 text-rose-800 border-rose-200",
    work_anniversary: "bg-indigo-100 text-indigo-800 border-indigo-200",
    other: "bg-amber-100 text-amber-800 border-amber-200",
    religious_festival: "bg-orange-100 text-orange-800 border-orange-200",
    regional_festival: "bg-purple-100 text-purple-800 border-purple-200",
    national_holiday: "bg-emerald-100 text-emerald-800 border-emerald-200",
    international_event: "bg-sky-100 text-sky-800 border-sky-200",
    company_event: "bg-blue-100 text-blue-800 border-blue-200",
    custom_occasion: "bg-slate-100 text-slate-800 border-slate-200",
  };

  return (
    <div className="space-y-6">
      {/* Top Sub-Navigation Bar */}
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-bold">
                Integrated Occasion Engine
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 text-[11px] font-bold">
                ગુજરાતી પંચાંગ &amp; વિક્રમ સંવત
              </span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 mt-1.5">
              Birthday, Anniversary, Festival &amp; Gujarati Calendar
            </h2>
            <p className="text-xs text-slate-500">
              Midnight personal wishes automation, multi-event contacts, mandatory-approval festival campaigns &amp; Vadodara Panchang.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                const res = await postAction({ action: "run_personal_automation_now" });
                if (res) {
                  notify(`Personal Wishes Automation ran: ${res.sentCount || 0} sent, ${res.failedCount || 0} failed.`);
                  fetchAll();
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Run Personal Wishes Now</span>
            </button>
            <button
              type="button"
              onClick={openAddContact}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Contact &amp; Events</span>
            </button>
            <button
              type="button"
              onClick={fetchAll}
              className="p-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
          {[
            { id: "dashboard", label: "Dashboard", icon: Sparkles },
            { id: "contacts", label: `Contacts (${summary.totalContacts || 0})`, icon: Users },
            { id: "calendar", label: "Calendar & Panchang", icon: Calendar },
            { id: "festivals", label: "Festivals & Holidays", icon: Sun },
            { id: "campaigns", label: `Festival Approvals (${summary.pendingFestivalApprovals || 0})`, icon: ShieldCheck },
            { id: "templates", label: "Email Templates", icon: FileText },
            { id: "logs", label: "Email History & Logs", icon: History },
            { id: "settings", label: "Settings", icon: Settings },
          ].map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id as SubTab)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  active
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-slate-100 hover:bg-slate-200/70 text-slate-700"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================= 1. DASHBOARD ================= */}
      {subTab === "dashboard" && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: "Total Contacts", val: summary.totalContacts || 0, color: "text-slate-900" },
              { label: "Active Events", val: summary.activeEvents || 0, color: "text-indigo-700" },
              { label: "Today's Events", val: summary.todayEventsCount || 0, color: "text-emerald-700" },
              { label: "Tomorrow's Events", val: summary.tomorrowEventsCount || 0, color: "text-blue-700" },
              { label: "Upcoming Events", val: summary.upcomingEventsCount || 0, color: "text-violet-700" },
              { label: "Upcoming Birthdays", val: summary.upcomingBirthdays || 0, color: "text-pink-700" },
              { label: "Anniversaries", val: summary.upcomingAnniversaries || 0, color: "text-rose-700" },
              { label: "Gujarati Festivals", val: summary.upcomingFestivals || 0, color: "text-orange-700" },
              { label: "Pending Approvals", val: summary.pendingFestivalApprovals || 0, color: "text-amber-700" },
              { label: "Emails Sent", val: summary.emailsSent || 0, color: "text-emerald-700" },
              { label: "Failed Emails", val: summary.failedEmails || 0, color: "text-rose-700" },
              {
                label: "Automation Status",
                val: summary.automationEnabled ? "ACTIVE" : "PAUSED",
                color: summary.automationEnabled ? "text-emerald-700" : "text-slate-500",
              },
            ].map((card) => (
              <div key={card.label} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                <div className="text-[11px] font-bold text-slate-500">{card.label}</div>
                <div className={`text-xl font-extrabold mt-1 ${card.color}`}>{card.val}</div>
              </div>
            ))}
          </div>

          {/* Today & Tomorrow Gujarati Panchang Banner */}
          {todayPanchang && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-white rounded-3xl border border-orange-200 p-5 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-orange-700 uppercase">
                    Today&apos;s Panchang ({data?.todayStr})
                  </span>
                  <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {todayPanchang.locationName}
                  </span>
                </div>
                <div className="text-sm font-extrabold text-slate-900">{todayPanchang.gujaratiDateLabelGu}</div>
                <div className="text-xs font-semibold text-slate-700">{todayPanchang.gujaratiDateLabelEn}</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-[11px]">
                  <div className="p-2 rounded-xl bg-orange-50/70">
                    <span className="text-slate-500 block">Nakshatra</span>
                    <strong className="text-slate-900">{todayPanchang.nakshatraEn} ({todayPanchang.nakshatraGu})</strong>
                  </div>
                  <div className="p-2 rounded-xl bg-orange-50/70">
                    <span className="text-slate-500 block">Yoga</span>
                    <strong className="text-slate-900">{todayPanchang.yogaEn}</strong>
                  </div>
                  <div className="p-2 rounded-xl bg-orange-50/70">
                    <span className="text-slate-500 block">Sunrise</span>
                    <strong className="text-slate-900">{todayPanchang.sunrise}</strong>
                  </div>
                  <div className="p-2 rounded-xl bg-orange-50/70">
                    <span className="text-slate-500 block">Sunset</span>
                    <strong className="text-slate-900">{todayPanchang.sunset}</strong>
                  </div>
                </div>
              </div>

              {tomorrowPanchang && (
                <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-indigo-700 uppercase">
                      Tomorrow&apos;s Panchang ({data?.tomorrowStr})
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">{tomorrowPanchang.sourceProvider}</span>
                  </div>
                  <div className="text-sm font-extrabold text-slate-900">{tomorrowPanchang.gujaratiDateLabelGu}</div>
                  <div className="text-xs font-semibold text-slate-700">{tomorrowPanchang.gujaratiDateLabelEn}</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-[11px]">
                    <div className="p-2 rounded-xl bg-slate-50">
                      <span className="text-slate-500 block">Nakshatra</span>
                      <strong className="text-slate-900">{tomorrowPanchang.nakshatraEn}</strong>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50">
                      <span className="text-slate-500 block">Karana</span>
                      <strong className="text-slate-900">{tomorrowPanchang.karanaEn}</strong>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50">
                      <span className="text-slate-500 block">Sunrise</span>
                      <strong className="text-slate-900">{tomorrowPanchang.sunrise}</strong>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50">
                      <span className="text-slate-500 block">Sunset</span>
                      <strong className="text-slate-900">{tomorrowPanchang.sunset}</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TODAY & TOMORROW */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs">
              <h3 className="text-sm font-extrabold text-slate-900 mb-3">A. TODAY ({data?.todayEvents?.length || 0})</h3>
              {(data?.todayEvents || []).length === 0 ? (
                <p className="text-xs text-slate-500 py-4">No personal occasions or festivals scheduled for today.</p>
              ) : (
                <div className="space-y-2">
                  {data.todayEvents.map((ev: any) => (
                    <div key={ev.uid} className="p-3 rounded-2xl border border-emerald-200 bg-emerald-50/40 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-slate-900">{ev.title}</div>
                        <div className="text-[11px] text-slate-600">{ev.gujarati_date}</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeColors[ev.category] || "bg-slate-100 text-slate-700"}`}>
                        {String(ev.category).replace(/_/g, " ")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs">
              <h3 className="text-sm font-extrabold text-slate-900 mb-3">B. TOMORROW ({data?.tomorrowEvents?.length || 0})</h3>
              {(data?.tomorrowEvents || []).length === 0 ? (
                <p className="text-xs text-slate-500 py-4">No events scheduled for tomorrow.</p>
              ) : (
                <div className="space-y-2">
                  {data.tomorrowEvents.map((ev: any) => (
                    <div key={ev.uid} className="p-3 rounded-2xl border border-blue-200 bg-blue-50/40 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-slate-900">{ev.title}</div>
                        <div className="text-[11px] text-slate-600">{ev.gujarati_date}</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeColors[ev.category] || "bg-slate-100 text-slate-700"}`}>
                        {String(ev.category).replace(/_/g, " ")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* C. NEXT UPCOMING EVENTS & D. NEXT 7 / 30 DAYS */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs">
            <h3 className="text-sm font-extrabold text-slate-900 mb-3">C. Next Upcoming Events (Chronological)</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pr-3">Person / Event</th>
                    <th className="py-2.5 pr-3">Type</th>
                    <th className="py-2.5 pr-3">English Date</th>
                    <th className="py-2.5 pr-3">Gujarati Date</th>
                    <th className="py-2.5 pr-3">Countdown</th>
                    <th className="py-2.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(data?.calendarItems || []).slice(0, 15).map((ev: any) => (
                    <tr key={ev.uid} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-3 font-bold text-slate-900">
                        {ev.title}
                        {ev.title_gu && <span className="block text-[11px] font-normal text-orange-700">{ev.title_gu}</span>}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeColors[ev.category] || "bg-slate-100 text-slate-700"}`}>
                          {String(ev.category).replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-slate-700">{ev.english_date}</td>
                      <td className="py-2.5 pr-3 text-slate-600">{calLang === "gu" ? ev.gujarati_date_gu : ev.gujarati_date}</td>
                      <td className="py-2.5 pr-3 font-mono font-bold text-indigo-700">
                        {ev.days_remaining === 0 ? "Today" : ev.days_remaining === 1 ? "Tomorrow" : `In ${ev.days_remaining} Days`}
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedCalItem(ev)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= 2. CONTACTS & MULTIPLE EVENTS ================= */}
      {subTab === "contacts" && (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={contactSearch}
                  onChange={(e) => setContactSearch(e.target.value)}
                  placeholder="Search contacts..."
                  className="pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white w-56"
                />
              </div>
              <select
                value={contactCatFilter}
                onChange={(e) => setContactCatFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-800 bg-white"
              >
                <option value="all">All Categories</option>
                <option value="customer">Customer</option>
                <option value="lead">Lead</option>
                <option value="business">Business Contact</option>
                <option value="employee">Employee</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  const res = await postAction({ action: "sync_from_users_and_crm" });
                  if (res) {
                    notify(`Synced ${res.added || 0} contacts from Users & CRM Leads.`);
                    fetchAll();
                  }
                }}
                className="px-3.5 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold"
              >
                Sync Users &amp; CRM
              </button>
              <button
                type="button"
                onClick={openAddContact}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Contact
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 pr-3">Contact</th>
                  <th className="py-2.5 pr-3">Category</th>
                  <th className="py-2.5 pr-3">Events (Independent)</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredContacts.map((c: any) => (
                  <tr key={c.id} className="hover:bg-slate-50 align-top">
                    <td className="py-3 pr-3">
                      <div className="font-bold text-slate-900">{c.full_name}</div>
                      <div className="font-mono text-[11px] text-slate-500">{c.email}</div>
                      {c.company_name && <div className="text-[11px] text-slate-500">{c.company_name}</div>}
                    </td>
                    <td className="py-3 pr-3 capitalize font-semibold text-slate-700">{c.category}</td>
                    <td className="py-3 pr-3 space-y-1.5">
                      {(c.events || []).length === 0 ? (
                        <span className="text-slate-400">No events</span>
                      ) : (
                        c.events.map((ev: any) => (
                          <div key={ev.id} className="flex items-center gap-2 flex-wrap">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeColors[ev.event_type] || "bg-slate-100"}`}>
                              {ev.event_name}
                            </span>
                            <span className="font-mono text-[11px] text-slate-700">{String(ev.event_date).slice(0, 10)}</span>
                            <button
                              type="button"
                              onClick={async () => {
                                await postAction({ action: "toggle_event_email", id: ev.id, email_enabled: !ev.email_enabled });
                                fetchAll();
                              }}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                                ev.email_enabled ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-500 border-slate-200"
                              }`}
                            >
                              Email {ev.email_enabled ? "ON" : "OFF"}
                            </button>
                          </div>
                        ))
                      )}
                    </td>
                    <td className="py-3 pr-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${c.status === "active" ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700"}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditContact(c)}
                        className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold"
                      >
                        Edit / +Event
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm(`Delete contact ${c.full_name} and all its events?`)) return;
                          await postAction({ action: "delete_contact", id: c.id });
                          notify("Contact deleted");
                          fetchAll();
                        }}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= 3. INTEGRATED CALENDAR & PANCHANG ================= */}
      {subTab === "calendar" && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "today", label: "Today" },
                  { id: "tomorrow", label: "Tomorrow" },
                  { id: "week", label: "This Week" },
                  { id: "month", label: "Monthly" },
                  { id: "year", label: "Yearly" },
                  { id: "upcoming", label: "Upcoming" },
                ].map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setCalView(v.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                      calView === v.id ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={calSearch}
                  onChange={(e) => setCalSearch(e.target.value)}
                  placeholder="Search calendar..."
                  className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-white"
                />
                <select
                  value={calCatFilter}
                  onChange={(e) => setCalCatFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                >
                  <option value="all">All Categories</option>
                  <option value="birthday">Birthdays</option>
                  <option value="wedding_anniversary">Wedding Anniversaries</option>
                  <option value="work_anniversary">Work Anniversaries</option>
                  <option value="other">Other Personal</option>
                  <option value="religious_festival">Religious Festivals</option>
                  <option value="regional_festival">Gujarati Festivals</option>
                  <option value="national_holiday">National Holidays</option>
                  <option value="international_event">International Events</option>
                </select>
                <select
                  value={calLang}
                  onChange={(e) => setCalLang(e.target.value as any)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                >
                  <option value="both">English + ગુજરાતી</option>
                  <option value="en">English Only</option>
                  <option value="gu">ગુજરાતી Only</option>
                </select>
              </div>
            </div>

            {(calView === "month" || calView === "year") && (
              <div className="flex items-center gap-3">
                {calView === "month" && (
                  <select
                    value={calMonth}
                    onChange={(e) => setCalMonth(Number(e.target.value))}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i} value={i}>
                        {new Date(2026, i, 1).toLocaleString("en-US", { month: "long" })}
                      </option>
                    ))}
                  </select>
                )}
                <select
                  value={calYear}
                  onChange={(e) => setCalYear(Number(e.target.value))}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                >
                  {[2025, 2026, 2027, 2028].map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Panchang Date Lookup */}
            <div className="p-4 rounded-2xl border border-orange-200 bg-orange-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={panchangLookupDate}
                  onChange={(e) => setPanchangLookupDate(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-orange-300 text-xs font-mono bg-white"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const r = await fetch(`/api/occasions?panchangDate=${panchangLookupDate}`);
                    const j = await r.json();
                    if (j.success) setLookupPanchang(j.panchang);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold"
                >
                  Check Gujarati Panchang
                </button>
              </div>
              {lookupPanchang && (
                <div className="text-xs text-slate-800 font-semibold">
                  {calLang !== "en" && <span className="text-orange-800 mr-2">{lookupPanchang.gujaratiDateLabelGu}</span>}
                  <span>({lookupPanchang.gujaratiDateLabelEn})</span> &bull; {lookupPanchang.nakshatraEn} &bull; Sunrise {lookupPanchang.sunrise}
                </div>
              )}
            </div>

            <div className="space-y-2">
              {filteredCalendarItems.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">No events found for the selected calendar view and filters.</p>
              ) : (
                filteredCalendarItems.map((ev: any) => (
                  <div
                    key={ev.uid}
                    onClick={() => setSelectedCalItem(ev)}
                    className="p-3.5 rounded-2xl border border-slate-200 hover:border-indigo-300 bg-slate-50/50 hover:bg-indigo-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer transition-all"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        {ev.title}
                        {calLang !== "en" && ev.title_gu && <span className="ml-2 text-orange-700">({ev.title_gu})</span>}
                      </div>
                      <div className="text-[11px] text-slate-600 mt-0.5">
                        English: <strong className="font-mono">{ev.english_date}</strong> &bull;{" "}
                        {calLang !== "gu" && <span>{ev.gujarati_date}</span>}
                        {calLang === "both" && " | "}
                        {calLang !== "en" && <span className="text-orange-700">{ev.gujarati_date_gu}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeColors[ev.category] || "bg-slate-100"}`}>
                        {String(ev.category).replace(/_/g, " ")}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-mono text-[10px] font-bold">
                        {ev.days_remaining === 0 ? "Today" : ev.days_remaining === 1 ? "Tomorrow" : `In ${ev.days_remaining}d`}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= 4. FESTIVALS & HOLIDAYS ================= */}
      {subTab === "festivals" && (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Gujarati Festivals, National Holidays &amp; Company Events</h3>
              <p className="text-xs text-slate-500">
                Manually corrected festival dates are protected from overwriting during calendar synchronization.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  const res = await postAction({ action: "sync_festivals_year" });
                  if (res) {
                    notify(`Synchronized ${res.synced || 0} verified festival records (manual overrides preserved).`);
                    fetchAll();
                  }
                }}
                className="px-3.5 py-2 rounded-xl border border-orange-200 bg-orange-50 hover:bg-orange-100 text-orange-800 text-xs font-bold"
              >
                Sync Verified Calendar
              </button>
              <button
                type="button"
                onClick={() => {
                  setFForm({
                    id: 0,
                    event_name: "",
                    event_name_gujarati: "",
                    event_category: "religious_festival",
                    is_public_holiday: false,
                    event_date: "",
                    recurrence_type: "tithi_annual",
                    description: "",
                    template_id: "",
                    status: "active",
                  });
                  setFestivalModalOpen(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Festival
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 pr-3">Festival / Holiday</th>
                  <th className="py-2.5 pr-3">Category</th>
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 pr-3">Source &amp; Verification</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.festivals || []).map((f: any) => (
                  <tr key={f.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3">
                      <div className="font-bold text-slate-900">{f.event_name}</div>
                      {f.event_name_gujarati && <div className="text-[11px] text-orange-700">{f.event_name_gujarati}</div>}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeColors[f.event_category] || "bg-slate-100"}`}>
                        {String(f.event_category).replace(/_/g, " ")}
                      </span>
                      {Boolean(f.is_public_holiday) && (
                        <span className="ml-1 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-bold">Public Holiday</span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 font-mono font-bold text-slate-800">{String(f.event_date).slice(0, 10)}</td>
                    <td className="py-2.5 pr-3 text-[11px] text-slate-600">
                      {f.source_provider} ({f.verification_status})
                    </td>
                    <td className="py-2.5 text-right space-x-1.5">
                      <button
                        type="button"
                        onClick={() => openCreateCampaignForFestival(f)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                      >
                        Create Campaign
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFForm({
                            id: f.id,
                            event_name: f.event_name,
                            event_name_gujarati: f.event_name_gujarati || "",
                            event_category: f.event_category,
                            is_public_holiday: Boolean(f.is_public_holiday),
                            event_date: String(f.event_date).slice(0, 10),
                            recurrence_type: f.recurrence_type,
                            description: f.description || "",
                            template_id: f.template_id || "",
                            status: f.status,
                          });
                          setFestivalModalOpen(true);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm(`Delete festival "${f.event_name}"?`)) return;
                          await postAction({ action: "delete_festival", id: f.id });
                          fetchAll();
                        }}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= 5. FESTIVAL CAMPAIGNS (MANDATORY APPROVAL) ================= */}
      {subTab === "campaigns" && (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <span>Festival Email Campaigns (Mandatory Human Approval)</span>
              </h3>
              <p className="text-xs text-slate-500">
                No festival or bulk occasion email can ever be sent without explicit Admin / Super Admin approval.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openCreateCampaignForFestival()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Prepare New Festival Campaign
            </button>
          </div>

          <div className="space-y-3">
            {(data?.campaigns || []).length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">No festival campaigns prepared yet.</p>
            ) : (
              data.campaigns.map((c: any) => (
                <div key={c.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-extrabold text-slate-900">{c.campaign_name}</div>
                      <div className="text-xs text-slate-600">Subject: {c.subject}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Eligible Recipients: <strong>{c.recipient_count}</strong> &bull; Excluded: <strong>{c.excluded_count}</strong> &bull; Created by: {c.created_by}
                        {c.approved_by && <span> &bull; Approved by: <strong>{c.approved_by}</strong></span>}
                        {c.scheduled_at && <span> &bull; Scheduled: <strong className="font-mono">{String(c.scheduled_at).replace("T", " ").slice(0, 16)}</strong></span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border ${
                        c.approval_status === "approved"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                          : c.approval_status === "pending_approval"
                          ? "bg-amber-100 text-amber-800 border-amber-200"
                          : "bg-rose-100 text-rose-800 border-rose-200"
                      }`}>
                        Approval: {String(c.approval_status).replace(/_/g, " ")}
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-slate-200 text-slate-800">
                        Send: {String(c.sending_status).replace(/_/g, " ")}
                      </span>
                    </div>
                  </div>

                  {c.approval_status === "pending_approval" && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          if (!confirm(`Approve and immediately send "${c.campaign_name}" to ${c.recipient_count} recipients?`)) return;
                          const r = await postAction({ action: "approve_and_send_campaign", campaignId: c.id });
                          if (r) {
                            notify(`Campaign approved & sent: ${r.sent} delivered, ${r.failed} failed.`);
                            fetchAll();
                          }
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                      >
                        Approve &amp; Send Now
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setScheduleCampaignId(c.id);
                          setScheduleDateTime("");
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                      >
                        Approve &amp; Schedule Later
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm("Reject this campaign?")) return;
                          await postAction({ action: "reject_campaign", campaignId: c.id });
                          fetchAll();
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm("Cancel this campaign?")) return;
                          await postAction({ action: "cancel_campaign", campaignId: c.id });
                          fetchAll();
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                      >
                        Cancel
                      </button>
                    </div>
                  )}

                  {scheduleCampaignId === c.id && (
                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      <input
                        type="datetime-local"
                        value={scheduleDateTime}
                        onChange={(e) => setScheduleDateTime(e.target.value)}
                        className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-white"
                      />
                      <button
                        type="button"
                        disabled={busy || !scheduleDateTime}
                        onClick={async () => {
                          const r = await postAction({ action: "approve_and_schedule_campaign", campaignId: c.id, scheduled_at: scheduleDateTime });
                          if (r) {
                            notify("Campaign approved & scheduled!");
                            setScheduleCampaignId(null);
                            fetchAll();
                          }
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                      >
                        Confirm Schedule
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ================= 6. EMAIL TEMPLATES ================= */}
      {subTab === "templates" && (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Occasion &amp; Festival Email Templates</h3>
              <p className="text-xs text-slate-500">
                Supported placeholders: {"{{person_name}}"}, {"{{event_name}}"}, {"{{event_date}}"}, {"{{company_name}}"}, {"{{current_year}}"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setTForm({
                  id: 0,
                  template_name: "",
                  category: "birthday",
                  festival_slug: "",
                  subject: "Happy Birthday, {{person_name}}!",
                  body_html: "<p>Dear {{person_name}},</p><p>Wishing you a very Happy Birthday from {{company_name}}!</p>",
                  is_default: false,
                  status: "active",
                });
                setTemplateModalOpen(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> New Template
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(data?.templates || []).map((t: any) => (
              <div key={t.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-extrabold text-sm text-slate-900">{t.template_name}</div>
                  <div className="flex items-center gap-1.5">
                    {Boolean(t.is_default) && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">Default</span>
                    )}
                    <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-bold capitalize">
                      {String(t.category).replace(/_/g, " ")}
                    </span>
                  </div>
                </div>
                <div className="text-xs font-semibold text-slate-700">Subject: {t.subject}</div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTForm({
                        id: t.id,
                        template_name: t.template_name,
                        category: t.category,
                        festival_slug: t.festival_slug || "",
                        subject: t.subject,
                        body_html: t.body_html,
                        is_default: Boolean(t.is_default),
                        status: t.status,
                      });
                      setTemplateModalOpen(true);
                    }}
                    className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    Edit / Preview / Test
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!confirm(`Delete template "${t.template_name}"?`)) return;
                      await postAction({ action: "delete_template", id: t.id });
                      fetchAll();
                    }}
                    className="px-3 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-bold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= 7. EMAIL HISTORY & LOGS ================= */}
      {subTab === "logs" && (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-extrabold text-slate-900">Occasion &amp; Festival Email Delivery Logs</h3>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                placeholder="Search recipient, event, subject..."
                className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-white w-56"
              />
              <select
                value={logStatusFilter}
                onChange={(e) => setLogStatusFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
              >
                <option value="all">All Statuses</option>
                <option value="sent">Sent</option>
                <option value="failed">Failed</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 pr-3">Recipient</th>
                  <th className="py-2.5 pr-3">Event / Subject</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 pr-3">Sent At / Retries</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLogs.map((l: any) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3">
                      <div className="font-bold text-slate-900">{l.recipient_name || "—"}</div>
                      <div className="font-mono text-[11px] text-slate-500">{l.recipient_email}</div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="font-semibold text-slate-800">{l.subject}</div>
                      <div className="text-[11px] text-slate-500">{l.event_name} ({l.event_type})</div>
                      {l.error_message && <div className="text-[11px] text-rose-600">{l.error_message}</div>}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        l.status === "sent" ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                      }`}>
                        {l.status}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[11px] text-slate-600">
                      {l.sent_at ? new Date(l.sent_at).toLocaleString("en-IN") : "—"} (Retries: {l.retry_count || 0})
                    </td>
                    <td className="py-2.5 text-right space-x-1.5">
                      <button
                        type="button"
                        onClick={() => setViewLogContent(l)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                      >
                        View
                      </button>
                      {l.status === "failed" && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            const r = await postAction({ action: "retry_failed_log", logId: l.id });
                            if (r) {
                              notify("Retry succeeded!");
                              fetchAll();
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-bold"
                        >
                          Retry
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= 8. SETTINGS ================= */}
      {subTab === "settings" && sForm && (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-6">
          <h3 className="text-base font-extrabold text-slate-900">Occasion Automation, Festival, Panchang &amp; Reminder Settings</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Personal Automation */}
            <div className="p-4 rounded-2xl border border-slate-200 space-y-3">
              <div className="text-sm font-extrabold text-slate-900">Personal Email Automation</div>
              {[
                { key: "personal_master_enabled", label: "Master Personal Automation" },
                { key: "personal_scheduler_enabled", label: "Midnight Server Scheduler" },
                { key: "birthday_enabled", label: "Birthday Wishes" },
                { key: "wedding_anniversary_enabled", label: "Wedding Anniversary Wishes" },
                { key: "work_anniversary_enabled", label: "Work Anniversary Wishes" },
                { key: "other_personal_event_enabled", label: "Other Personal Events" },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">{item.label}</span>
                  <button
                    type="button"
                    onClick={() => setSForm((p: any) => ({ ...p, [item.key]: !p[item.key] }))}
                    className={`px-3 py-1 rounded-lg font-extrabold border ${
                      sForm[item.key] ? "bg-emerald-600 text-white border-emerald-700" : "bg-slate-200 text-slate-800 border-slate-300"
                    }`}
                  >
                    {sForm[item.key] ? "ON" : "OFF"}
                  </button>
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Send Time (Default 00:00)</label>
                  <input
                    type="time"
                    value={sForm.send_time}
                    onChange={(e) => setSForm((p: any) => ({ ...p, send_time: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-mono bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Feb 29 Leap-Year Policy</label>
                  <select
                    value={sForm.feb29_policy}
                    onChange={(e) => setSForm((p: any) => ({ ...p, feb29_policy: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                  >
                    <option value="feb28">Celebrate on Feb 28</option>
                    <option value="mar1">Celebrate on Mar 1</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Timezone</label>
                <select
                  value={sForm.timezone}
                  onChange={(e) => setSForm((p: any) => ({ ...p, timezone: e.target.value }))}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                >
                  <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">America/New_York</option>
                  <option value="Europe/London">Europe/London</option>
                  <option value="Asia/Dubai">Asia/Dubai</option>
                </select>
              </div>
            </div>

            {/* Festival, Panchang & Reminders */}
            <div className="p-4 rounded-2xl border border-slate-200 space-y-3">
              <div className="text-sm font-extrabold text-slate-900">Festival Campaigns, Panchang &amp; Reminders</div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">Festival Campaign Feature</span>
                <button
                  type="button"
                  onClick={() => setSForm((p: any) => ({ ...p, festival_campaign_enabled: !p.festival_campaign_enabled }))}
                  className={`px-3 py-1 rounded-lg font-extrabold border ${
                    sForm.festival_campaign_enabled ? "bg-emerald-600 text-white border-emerald-700" : "bg-slate-200 text-slate-800 border-slate-300"
                  }`}
                >
                  {sForm.festival_campaign_enabled ? "ON" : "OFF"}
                </button>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">Mandatory Human Approval (Locked)</span>
                <span className="px-3 py-1 rounded-lg font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  ALWAYS ON
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">Approval Reminder Alerts</span>
                <button
                  type="button"
                  onClick={() => setSForm((p: any) => ({ ...p, approval_reminder_enabled: !p.approval_reminder_enabled }))}
                  className={`px-3 py-1 rounded-lg font-extrabold border ${
                    sForm.approval_reminder_enabled ? "bg-emerald-600 text-white border-emerald-700" : "bg-slate-200 text-slate-800 border-slate-300"
                  }`}
                >
                  {sForm.approval_reminder_enabled ? "ON" : "OFF"}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Calendar Language</label>
                  <select
                    value={sForm.calendar_language}
                    onChange={(e) => setSForm((p: any) => ({ ...p, calendar_language: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                  >
                    <option value="both">English + ગુજરાતી</option>
                    <option value="en">English Only</option>
                    <option value="gu">ગુજરાતી Only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Panchang Location</label>
                  <input
                    type="text"
                    value={sForm.panchang_location}
                    onChange={(e) => setSForm((p: any) => ({ ...p, panchang_location: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Latitude</label>
                  <input
                    type="text"
                    value={sForm.panchang_lat}
                    onChange={(e) => setSForm((p: any) => ({ ...p, panchang_lat: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-mono bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Longitude</label>
                  <input
                    type="text"
                    value={sForm.panchang_lon}
                    onChange={(e) => setSForm((p: any) => ({ ...p, panchang_lon: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-mono bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Reminder Timings (Days Before)</label>
                <div className="flex flex-wrap gap-2">
                  {[0, 1, 3, 7, 15, 30].map((d) => {
                    const active = (sForm.reminder_timings || []).includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() =>
                          setSForm((p: any) => ({
                            ...p,
                            reminder_timings: active
                              ? p.reminder_timings.filter((x: number) => x !== d)
                              : [...p.reminder_timings, d],
                          }))
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                          active ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-slate-700 border-slate-300"
                        }`}
                      >
                        {d === 0 ? "Same Day" : `${d}d before`}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                const r = await postAction({ action: "save_settings", settings: sForm });
                if (r) {
                  notify("Occasion & Panchang settings saved!");
                  fetchAll();
                }
              }}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md flex items-center gap-2"
            >
              <Check className="w-4 h-4" /> Save Occasion Settings
            </button>
          </div>
        </div>
      )}

      {/* ================= MODALS ================= */}
      {/* 1. CONTACT + MULTIPLE EVENTS MODAL */}
      {contactModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-slate-900">
                {cForm.id ? "Edit Contact & Events" : "Add Contact & Multiple Occasion Events"}
              </h3>
              <button type="button" onClick={() => setContactModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Full Name *</label>
                <input type="text" value={cForm.full_name} onChange={(e) => setCForm({ ...cForm, full_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Email Address *</label>
                <input type="email" value={cForm.email} onChange={(e) => setCForm({ ...cForm, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Mobile (Optional)</label>
                <input type="text" value={cForm.mobile} onChange={(e) => setCForm({ ...cForm, mobile: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Category</label>
                <select value={cForm.category} onChange={(e) => setCForm({ ...cForm, category: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300">
                  <option value="customer">Customer</option>
                  <option value="lead">Lead</option>
                  <option value="business">Business Contact</option>
                  <option value="employee">Employee</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            {/* Multiple Events Section */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900">Occasion Events for this Contact</span>
                <button
                  type="button"
                  onClick={() =>
                    setCForm({
                      ...cForm,
                      events: [
                        ...cForm.events,
                        { event_type: "wedding_anniversary", event_name: "Wedding Anniversary", event_date: "", recurrence_type: "annual", template_id: "", email_enabled: true, status: "active" },
                      ],
                    })
                  }
                  className="px-3 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add More Event
                </button>
              </div>
              {cForm.events.map((ev: any, idx: number) => (
                <div key={idx} className="p-3 rounded-2xl border border-slate-200 bg-slate-50/70 grid grid-cols-1 sm:grid-cols-12 gap-2 items-end text-xs">
                  <div className="sm:col-span-3">
                    <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Type</label>
                    <select
                      value={ev.event_type}
                      onChange={(e) => {
                        const arr = [...cForm.events];
                        arr[idx].event_type = e.target.value;
                        if (!arr[idx].event_name || ["Birthday", "Wedding Anniversary", "Work Anniversary"].includes(arr[idx].event_name)) {
                          arr[idx].event_name = e.target.value === "birthday" ? "Birthday" : e.target.value === "wedding_anniversary" ? "Wedding Anniversary" : e.target.value === "work_anniversary" ? "Work Anniversary" : "Special Event";
                        }
                        setCForm({ ...cForm, events: arr });
                      }}
                      className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="birthday">Birthday</option>
                      <option value="wedding_anniversary">Wedding Anniversary</option>
                      <option value="work_anniversary">Work Anniversary</option>
                      <option value="other">Other / Custom</option>
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Event Name</label>
                    <input
                      type="text"
                      value={ev.event_name}
                      onChange={(e) => {
                        const arr = [...cForm.events];
                        arr[idx].event_name = e.target.value;
                        setCForm({ ...cForm, events: arr });
                      }}
                      className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Date</label>
                    <input
                      type="date"
                      value={ev.event_date}
                      onChange={(e) => {
                        const arr = [...cForm.events];
                        arr[idx].event_date = e.target.value;
                        setCForm({ ...cForm, events: arr });
                      }}
                      className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white font-mono"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Recurrence</label>
                    <select
                      value={ev.recurrence_type}
                      onChange={(e) => {
                        const arr = [...cForm.events];
                        arr[idx].recurrence_type = e.target.value;
                        setCForm({ ...cForm, events: arr });
                      }}
                      className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="annual">Annual</option>
                      <option value="one_time">One-time</option>
                    </select>
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        const arr = cForm.events.filter((_: any, i: number) => i !== idx);
                        setCForm({ ...cForm, events: arr });
                      }}
                      className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setContactModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold">Cancel</button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  const r = await postAction({ action: "save_contact", ...cForm });
                  if (r) {
                    notify("Contact & events saved!");
                    setContactModalOpen(false);
                    fetchAll();
                  }
                }}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                Save Contact
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. FESTIVAL MODAL */}
      {festivalModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-slate-900">{fForm.id ? "Edit Festival / Holiday" : "Add Festival / Holiday"}</h3>
              <button type="button" onClick={() => setFestivalModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">English Name *</label>
                <input type="text" value={fForm.event_name} onChange={(e) => setFForm({ ...fForm, event_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
              </div>
              <div>
                <label className="font-bold block mb-1">Gujarati Name (ગુજરાતી)</label>
                <input type="text" value={fForm.event_name_gujarati} onChange={(e) => setFForm({ ...fForm, event_name_gujarati: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">Date *</label>
                  <input type="date" value={fForm.event_date} onChange={(e) => setFForm({ ...fForm, event_date: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono" />
                </div>
                <div>
                  <label className="font-bold block mb-1">Category</label>
                  <select value={fForm.event_category} onChange={(e) => setFForm({ ...fForm, event_category: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300">
                    <option value="religious_festival">Religious Festival</option>
                    <option value="regional_festival">Gujarati / Regional Festival</option>
                    <option value="national_holiday">National Holiday</option>
                    <option value="international_event">International Event</option>
                    <option value="company_event">Company Event</option>
                    <option value="custom_occasion">Custom Occasion</option>
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 font-bold text-slate-700">
                <input type="checkbox" checked={fForm.is_public_holiday} onChange={(e) => setFForm({ ...fForm, is_public_holiday: e.target.checked })} />
                <span>Mark as Official Public Holiday</span>
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setFestivalModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold">Cancel</button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  const r = await postAction({ action: "save_festival", ...fForm });
                  if (r) {
                    notify("Festival saved (protected as manual verification).");
                    setFestivalModalOpen(false);
                    fetchAll();
                  }
                }}
                className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
              >
                Save Festival
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. TEMPLATE MODAL */}
      {templateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-slate-900">{tForm.id ? "Edit Email Template" : "Create Email Template"}</h3>
              <button type="button" onClick={() => setTemplateModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">Template Name *</label>
                  <input type="text" value={tForm.template_name} onChange={(e) => setTForm({ ...tForm, template_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="font-bold block mb-1">Category</label>
                  <select value={tForm.category} onChange={(e) => setTForm({ ...tForm, category: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300">
                    <option value="birthday">Birthday Wishes</option>
                    <option value="wedding_anniversary">Wedding Anniversary Wishes</option>
                    <option value="work_anniversary">Work Anniversary Wishes</option>
                    <option value="other">Other Personal Event</option>
                    <option value="festival">Festival / Holiday</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-bold block mb-1">Subject *</label>
                <input type="text" value={tForm.subject} onChange={(e) => setTForm({ ...tForm, subject: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
              </div>
              <div>
                <label className="font-bold block mb-1">HTML Email Content *</label>
                <textarea rows={6} value={tForm.body_html} onChange={(e) => setTForm({ ...tForm, body_html: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono" />
              </div>
              <label className="flex items-center gap-2 font-bold text-slate-700">
                <input type="checkbox" checked={tForm.is_default} onChange={(e) => setTForm({ ...tForm, is_default: e.target.checked })} />
                <span>Set as Default Template for this Category</span>
              </label>
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <input
                  type="email"
                  value={testEmailAddress}
                  onChange={(e) => setTestEmailAddress(e.target.value)}
                  placeholder="Test recipient email..."
                  className="flex-1 px-3 py-1.5 rounded-xl border border-slate-300 font-mono"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    const r = await postAction({ action: "send_test_email", toEmail: testEmailAddress, subject: tForm.subject, body_html: tForm.body_html });
                    if (r) notify("Test email sent!");
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 text-white font-bold"
                >
                  Send Test Email
                </button>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setTemplateModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold">Cancel</button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  const r = await postAction({ action: "save_template", ...tForm });
                  if (r) {
                    notify("Template saved!");
                    setTemplateModalOpen(false);
                    fetchAll();
                  }
                }}
                className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
              >
                Save Template
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. CREATE CAMPAIGN MODAL (SUBMITS FOR MANDATORY APPROVAL) */}
      {campaignModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-slate-900">Prepare Festival Campaign (Approval Required)</h3>
              <button type="button" onClick={() => setCampaignModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Campaign Name *</label>
                <input type="text" value={campForm.campaign_name} onChange={(e) => setCampForm({ ...campForm, campaign_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">Audience</label>
                  <select value={campForm.audience_type} onChange={(e) => setCampForm({ ...campForm, audience_type: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300">
                    <option value="all_active">All Active Contacts</option>
                    <option value="customers">All Customers</option>
                    <option value="leads">All Leads</option>
                    <option value="business">All Business Contacts</option>
                    <option value="employees">All Employees</option>
                    <option value="custom_list">Custom Email List</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      const customEmails = campForm.customEmailsText
                        .split(/[\n,;]+/)
                        .map((s: string) => s.trim())
                        .filter(Boolean);
                      const r = await postAction({ action: "preview_audience", audience_type: campForm.audience_type, customEmails });
                      if (r) setAudiencePreview(r);
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold border border-indigo-200"
                  >
                    Preview Eligible &amp; Excluded Recipients
                  </button>
                </div>
              </div>
              {campForm.audience_type === "custom_list" && (
                <div>
                  <label className="font-bold block mb-1">Custom Recipient Emails (comma or newline separated)</label>
                  <textarea rows={2} value={campForm.customEmailsText} onChange={(e) => setCampForm({ ...campForm, customEmailsText: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono" />
                </div>
              )}
              {audiencePreview && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                  <strong>Eligible Recipients:</strong> {audiencePreview.eligibleCount} &bull; <strong>Excluded:</strong> {audiencePreview.excludedCount}
                </div>
              )}
              <div>
                <label className="font-bold block mb-1">Subject *</label>
                <input type="text" value={campForm.subject} onChange={(e) => setCampForm({ ...campForm, subject: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
              </div>
              <div>
                <label className="font-bold block mb-1">Email HTML Body *</label>
                <textarea rows={5} value={campForm.email_content} onChange={(e) => setCampForm({ ...campForm, email_content: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setCampaignModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold">Cancel</button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  const customEmails = campForm.customEmailsText.split(/[\n,;]+/).map((s: string) => s.trim()).filter(Boolean);
                  const r = await postAction({ action: "create_campaign", ...campForm, customEmails });
                  if (r) {
                    notify(`Campaign submitted for Admin Approval (${r.eligibleCount} recipients).`);
                    setCampaignModalOpen(false);
                    setSubTab("campaigns");
                    fetchAll();
                  }
                }}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
              >
                Submit for Approval
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. VIEW CALENDAR ITEM OR EMAIL LOG CONTENT MODAL */}
      {(selectedCalItem || viewLogContent) && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-extrabold text-slate-900">
                {selectedCalItem ? selectedCalItem.title : viewLogContent.subject}
              </h3>
              <button type="button" onClick={() => { setSelectedCalItem(null); setViewLogContent(null); }} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            {selectedCalItem ? (
              <div className="text-xs space-y-1.5 text-slate-700">
                <div><strong>Category:</strong> {String(selectedCalItem.category).replace(/_/g, " ")}</div>
                <div><strong>English Date:</strong> <span className="font-mono">{selectedCalItem.english_date}</span></div>
                <div><strong>Gujarati Date:</strong> {selectedCalItem.gujarati_date}</div>
                <div className="text-orange-700">{selectedCalItem.gujarati_date_gu}</div>
                <div><strong>Countdown:</strong> {selectedCalItem.days_remaining === 0 ? "Today" : selectedCalItem.days_remaining === 1 ? "Tomorrow" : `In ${selectedCalItem.days_remaining} Days`}</div>
              </div>
            ) : (
              <div className="text-xs space-y-2">
                <div className="text-slate-600">To: <strong className="font-mono">{viewLogContent.recipient_email}</strong></div>
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 max-h-64 overflow-y-auto" dangerouslySetInnerHTML={{ __html: viewLogContent.email_content || "" }} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
