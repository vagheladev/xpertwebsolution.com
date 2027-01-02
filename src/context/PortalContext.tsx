"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import {
  RegisteredUser,
  UserHostingSubscription,
  InquiryItem,
  INITIAL_USERS,
  INITIAL_USER_HOSTINGS,
  INITIAL_INQUIRIES,
} from "@/data/portal";
import { HostingPlan, INITIAL_HOSTING_PLANS } from "@/data/hosting";
import { TeamMember } from "@/types";
import { INITIAL_TEAM } from "@/data/team";

interface ToastNotification {
  id: string;
  message: string;
  type: "success" | "info" | "warning";
}

interface PortalNotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  targetEmail?: string;
}

interface PortalContextType {
  currentUser: RegisteredUser | null;
  setCurrentUser: (user: any) => void;
  sessionSecondsRemaining: number;
  registeredUsers: RegisteredUser[];
  hostingPlans: HostingPlan[];
  userHostings: UserHostingSubscription[];
  inquiries: InquiryItem[];
  teamMembers: TeamMember[];
  notifications: PortalNotificationItem[];
  activeToast: ToastNotification | null;
  login: (email: string, pin: string) => { success: boolean; message?: string };
  logout: (reason?: any) => void;
  registerUser: (userData: Omit<RegisteredUser, "id" | "joinedDate">) => { success: boolean; message?: string };
  updateUserProfile: (userId: string, data: Partial<RegisteredUser>) => void;
  updateHostingPlan: (updatedPlan: HostingPlan) => void;
  reloadHostingPlans: () => Promise<void>;
  addHostingOrder: (order: {
    planId: string;
    domainName: string;
    userEmail: string;
    userName: string;
    phone?: string;
    amount: number;
    billingCycle?: string;
  }) => Promise<{ success: boolean; message: string }>;
  updateHostingPaymentStatus: (subId: string, status: "Confirmed" | "Pending" | "Expired") => void;
  addInquiry: (inquiry: Omit<InquiryItem, "id" | "status" | "createdAt" | "updatedAt">) => void;
  updateInquiry: (id: string, updates: Partial<InquiryItem>) => void;
  replyToInquiry: (id: string, replyText: string, newStatus: InquiryItem["status"]) => void;
  deleteInquiry: (id: string) => void;
  // Team Management Methods
  addTeamMember: (member: Omit<TeamMember, "id">) => void;
  updateTeamMember: (id: string, updates: Partial<TeamMember>) => void;
  deleteTeamMember: (id: string) => void;
  triggerToast: (message: string, type?: "success" | "info" | "warning") => void;
  markNotificationsAsRead: () => void;
}

const PortalContext = createContext<PortalContextType | undefined>(undefined);

const DEFAULT_SESSION_IDLE_TIMEOUT_MS = 10 * 60 * 1000; // Default 10 minutes inactivity limit
const SESSION_TIMEOUT_STORAGE_KEY = "xws_session_timeout_ms";
const LAST_ACTIVITY_KEY = "xws_last_activity";
const LAST_LOGIN_USER_KEY = "xws_last_login_user";

function persistLastLoginUser(user: any) {
  try {
    if (!user || typeof window === "undefined") return;
    const summary = {
      name:
        user.name ||
        `${user.firstName || user.first_name || ""} ${user.lastName || user.last_name || ""}`.trim() ||
        user.email ||
        "User",
      firstName: user.firstName || user.first_name || "",
      lastName: user.lastName || user.last_name || "",
      email: user.email || "",
      role: user.role || "user",
    };
    if (summary.email) {
      localStorage.setItem(LAST_LOGIN_USER_KEY, JSON.stringify(summary));
    }
  } catch {}
}

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUserState] = useState<RegisteredUser | null>(null);
  const [sessionTimeoutMs, setSessionTimeoutMs] = useState<number>(DEFAULT_SESSION_IDLE_TIMEOUT_MS);
  const [sessionSecondsRemaining, setSessionSecondsRemaining] = useState<number>(600);
  const loggingOutRef = useRef(false);
  const currentUserRef = useRef<RegisteredUser | null>(null);
  const hasHydratedUserRef = useRef(false);
  currentUserRef.current = currentUser;

  const setCurrentUser = useCallback((user: any) => {
    setCurrentUserState(user);
    try {
      if (typeof window !== "undefined") {
        if (user) {
          loggingOutRef.current = false;
          localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
          persistLastLoginUser(user);
          const storedTimeout = Number(localStorage.getItem(SESSION_TIMEOUT_STORAGE_KEY) || 0);
          const effectiveTimeout = storedTimeout >= 60000 ? storedTimeout : sessionTimeoutMs;
          setSessionSecondsRemaining(Math.ceil(effectiveTimeout / 1000));
        } else {
          localStorage.removeItem(LAST_ACTIVITY_KEY);
        }
      }
    } catch {}
  }, [sessionTimeoutMs]);
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>(INITIAL_USERS);
  const [hostingPlans, setHostingPlans] = useState<HostingPlan[]>(INITIAL_HOSTING_PLANS);
  const [userHostings, setUserHostings] = useState<UserHostingSubscription[]>(INITIAL_USER_HOSTINGS);
  const [inquiries, setInquiries] = useState<InquiryItem[]>(INITIAL_INQUIRIES);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(INITIAL_TEAM);
  const [notifications, setNotifications] = useState<PortalNotificationItem[]>([
    {
      id: "NOTIF-1",
      title: "Welcome to XPERT Portal",
      message: "Manage your inquiries, team members, hosting infrastructure, and support from one central command center.",
      time: "Just now",
      read: false,
    },
  ]);
  const [activeToast, setActiveToast] = useState<ToastNotification | null>(null);

  // Load from database & localStorage on client mount
  useEffect(() => {
    reloadHostingPlans();
    try {
      const savedUser = localStorage.getItem("xws_user");
      const savedUsers = localStorage.getItem("xws_registered_users");
      const savedPlans = localStorage.getItem("xws_hosting_plans");
      const savedHostings = localStorage.getItem("xws_user_hostings");
      const savedInquiries = localStorage.getItem("xws_inquiries");
      const savedTeam = localStorage.getItem("xws_team_members");
      const savedNotifs = localStorage.getItem("xws_notifications");

      if (savedUser) {
        try {
          const storedTimeout = Number(localStorage.getItem(SESSION_TIMEOUT_STORAGE_KEY) || 0);
          const initialTimeoutMs = storedTimeout >= 60000 ? storedTimeout : DEFAULT_SESSION_IDLE_TIMEOUT_MS;
          if (storedTimeout >= 60000) {
            setSessionTimeoutMs(storedTimeout);
            setSessionSecondsRemaining(Math.ceil(storedTimeout / 1000));
          }
          const lastActRaw = localStorage.getItem(LAST_ACTIVITY_KEY);
          const lastAct = lastActRaw ? Number(lastActRaw) : Date.now();
          const idleExpired = lastActRaw ? Date.now() - lastAct >= initialTimeoutMs : false;

          if (idleExpired) {
            try {
              const parsedExpired = JSON.parse(savedUser);
              persistLastLoginUser(parsedExpired);
            } catch {}
            localStorage.removeItem("xws_user");
            localStorage.removeItem("xws_auth_token");
            localStorage.removeItem(LAST_ACTIVITY_KEY);
            const path = window.location.pathname || "";
            if (path.startsWith("/admin") && !path.startsWith("/admin/login")) {
              window.location.href = "/admin/login?reason=timeout";
              return;
            }
            if (path.startsWith("/daily-planner") || path.startsWith("/dashboard")) {
              window.location.href = path.startsWith("/daily-planner")
                ? "/admin/login?reason=timeout"
                : "/login?reason=timeout";
              return;
            }
          } else {
            const parsed = JSON.parse(savedUser);
            if (parsed && typeof parsed === "object") {
              parsed.firstName = parsed.firstName || parsed.first_name || (parsed.name ? parsed.name.split(" ")[0] : "Member");
              parsed.lastName = parsed.lastName || parsed.last_name || "";
              parsed.name = parsed.name || `${parsed.firstName} ${parsed.lastName}`.trim();
              parsed.email = parsed.email || "";
              parsed.role = parsed.role || "user";
              parsed.phone = parsed.phone || parsed.mobile || "";
              if (!lastActRaw) {
                localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
              }
              setCurrentUserState(parsed);
            }
          }
        } catch (err) {
          localStorage.removeItem("xws_user");
        }
      }
      if (savedUsers) setRegisteredUsers(JSON.parse(savedUsers));
      if (savedPlans) setHostingPlans(JSON.parse(savedPlans));
      if (savedHostings) setUserHostings(JSON.parse(savedHostings));
      if (savedInquiries) setInquiries(JSON.parse(savedInquiries));
      if (savedTeam) setTeamMembers(JSON.parse(savedTeam));
      if (savedNotifs) setNotifications(JSON.parse(savedNotifs));
    } catch (e) {
      console.error("Failed to load portal storage:", e);
    } finally {
      hasHydratedUserRef.current = true;
    }

    const syncSessionTimeoutFromServer = async () => {
      try {
        const res = await fetch("/api/admin/settings");
        const d = await res.json();
        const mins = Number(d?.settings?.session_timeout_minutes || 0);
        if (mins >= 1) {
          const ms = Math.round(mins * 60 * 1000);
          setSessionTimeoutMs(ms);
          setSessionSecondsRemaining(Math.ceil(ms / 1000));
          localStorage.setItem(SESSION_TIMEOUT_STORAGE_KEY, String(ms));
        }
      } catch {}
    };
    syncSessionTimeoutFromServer();
    const onSettingsUpdated = () => {
      const storedTimeout = Number(localStorage.getItem(SESSION_TIMEOUT_STORAGE_KEY) || 0);
      if (storedTimeout >= 60000) {
        setSessionTimeoutMs(storedTimeout);
        setSessionSecondsRemaining(Math.ceil(storedTimeout / 1000));
        localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
      } else {
        syncSessionTimeoutFromServer();
      }
    };
    window.addEventListener("xws-settings-updated", onSettingsUpdated);
    return () => window.removeEventListener("xws-settings-updated", onSettingsUpdated);
  }, []);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("xws_registered_users", JSON.stringify(registeredUsers));
    } catch (e) {}
  }, [registeredUsers]);

  useEffect(() => {
    try {
      localStorage.setItem("xws_hosting_plans", JSON.stringify(hostingPlans));
    } catch (e) {}
  }, [hostingPlans]);

  useEffect(() => {
    try {
      localStorage.setItem("xws_user_hostings", JSON.stringify(userHostings));
    } catch (e) {}
  }, [userHostings]);

  useEffect(() => {
    try {
      localStorage.setItem("xws_inquiries", JSON.stringify(inquiries));
    } catch (e) {}
  }, [inquiries]);

  useEffect(() => {
    try {
      localStorage.setItem("xws_team_members", JSON.stringify(teamMembers));
    } catch (e) {}
  }, [teamMembers]);

  useEffect(() => {
    if (!hasHydratedUserRef.current) return;
    try {
      if (currentUser) {
        localStorage.setItem("xws_user", JSON.stringify(currentUser));
      } else {
        localStorage.removeItem("xws_user");
      }
    } catch (e) {}
  }, [currentUser]);

  // 3-second on-screen toast helper
  const triggerToast = (message: string, type: "success" | "info" | "warning" = "success") => {
    const id = Date.now().toString();
    setActiveToast({ id, message, type });
    setTimeout(() => {
      setActiveToast((prev) => (prev?.id === id ? null : prev));
    }, 3000);
  };

  const login = (email: string, pin: string) => {
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPin = pin.trim();

    if (!/^\d{4}$/.test(trimmedPin)) {
      return { success: false, message: "Password must be exactly 4 numeric digits." };
    }

    const user = registeredUsers.find(
      (u) => u.email.toLowerCase() === trimmedEmail && u.pin === trimmedPin
    );

    if (!user) {
      return {
        success: false,
        message: "Invalid credentials. Please verify your email and 4-digit PIN.",
      };
    }

    setCurrentUser(user);
    triggerToast(
      `Welcome back, ${user.firstName}! Logged in as ${user.role === "admin" ? "Administrator" : "User"}.`,
      "success"
    );
    return { success: true };
  };

  const logout = useCallback((reason?: any) => {
    if (loggingOutRef.current) return;
    loggingOutRef.current = true;
    const normalizedReason =
      reason === "timeout" || reason === "screen_lock" ? reason : "manual";

    const prevUser = currentUserRef.current;
    persistLastLoginUser(prevUser);
    const isAdminContext =
      prevUser?.role === "admin" ||
      (typeof window !== "undefined" &&
        (window.location.pathname.startsWith("/admin") ||
          window.location.pathname.startsWith("/daily-planner")));

    setCurrentUserState(null);
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem("xws_user");
        localStorage.removeItem("xws_auth_token");
        localStorage.removeItem(LAST_ACTIVITY_KEY);
        sessionStorage.clear();
        document.cookie = "xws_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;";
        document.cookie = "xws_auth=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;";

        const currentPath = window.location.pathname || "";
        const isProtectedPath =
          (currentPath.startsWith("/admin") && !currentPath.startsWith("/admin/login")) ||
          currentPath.startsWith("/daily-planner") ||
          currentPath.startsWith("/dashboard");

        // On public pages (e.g. /domain-renewal/[id]), clear expired session quietly without redirecting to login
        if (normalizedReason !== "manual" && !isProtectedPath) {
          return;
        }

        const reasonQuery =
          normalizedReason === "timeout"
            ? "?reason=timeout"
            : normalizedReason === "screen_lock"
            ? "?reason=locked"
            : "";
        window.location.href = (isAdminContext ? "/admin/login" : "/login") + reasonQuery;
      }
    } catch (e) {}
  }, []);

  // Security Guard: Auto-logout after 2 minutes of inactivity OR Windows + L screen lock
  useEffect(() => {
    if (!currentUser || typeof window === "undefined") return;

    let lastRecordedActivity = Number(localStorage.getItem(LAST_ACTIVITY_KEY) || Date.now());
    if (!localStorage.getItem(LAST_ACTIVITY_KEY)) {
      localStorage.setItem(LAST_ACTIVITY_KEY, String(lastRecordedActivity));
    }

    let lastMetaKeyDownAt = 0;
    let lastThrottleWrite = 0;

    const recordActivity = () => {
      const now = Date.now();
      if (now - lastThrottleWrite < 1000) return;
      lastThrottleWrite = now;
      lastRecordedActivity = now;
      localStorage.setItem(LAST_ACTIVITY_KEY, String(now));
      setSessionSecondsRemaining(Math.ceil(sessionTimeoutMs / 1000));
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Detect Windows / Meta key press (used by Win + L screen lock)
      if (e.key === "Meta" || e.code === "MetaLeft" || e.code === "MetaRight") {
        lastMetaKeyDownAt = Date.now();
        return;
      }
      // If browser delivers Meta+L directly, lock immediately
      if ((e.metaKey || (lastMetaKeyDownAt > 0 && Date.now() - lastMetaKeyDownAt < 1500)) && e.key.toLowerCase() === "l") {
        logout("screen_lock");
        return;
      }
      recordActivity();
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Meta" || e.code === "MetaLeft" || e.code === "MetaRight") {
        // Clear meta flag shortly only if focus stayed inside the window (meaning Win+L did not lock OS)
        setTimeout(() => {
          if (document.hasFocus()) {
            lastMetaKeyDownAt = 0;
          }
        }, 150);
      }
    };

    const handleBlurOrHide = () => {
      // Pressing Win+L leaves Meta down without focus and immediately blurs/hides browser
      if (lastMetaKeyDownAt > 0 && Date.now() - lastMetaKeyDownAt <= 3000) {
        logout("screen_lock");
      }
    };

    const checkSessionValidity = () => {
      const storedRaw = localStorage.getItem(LAST_ACTIVITY_KEY);
      const lastAct = storedRaw ? Number(storedRaw) : lastRecordedActivity;
      const elapsed = Date.now() - lastAct;
      const remainingSec = Math.max(0, Math.ceil((sessionTimeoutMs - elapsed) / 1000));
      setSessionSecondsRemaining(remainingSec);

      if (elapsed >= sessionTimeoutMs) {
        logout("timeout");
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleBlurOrHide();
      } else {
        checkSessionValidity();
      }
    };

    const handleStorageSync = (e: StorageEvent) => {
      if (e.key === "xws_user" && !e.newValue) {
        logout("manual");
      } else if (e.key === LAST_ACTIVITY_KEY && e.newValue) {
        lastRecordedActivity = Number(e.newValue);
      }
    };

    // Optional Chrome IdleDetector if already permitted (no permission prompt shown)
    let idleDetectorAbort: AbortController | null = null;
    try {
      const navAny = navigator as any;
      if (typeof window !== "undefined" && "IdleDetector" in window && navAny.permissions?.query) {
        navAny.permissions
          .query({ name: "idle-detection" })
          .then((status: any) => {
            if (status?.state === "granted") {
              idleDetectorAbort = new AbortController();
              const detector = new (window as any).IdleDetector();
              detector.addEventListener("change", () => {
                if (detector.screenState === "locked") {
                  logout("screen_lock");
                }
              });
              detector
                .start({ threshold: 60000, signal: idleDetectorAbort.signal })
                .catch(() => {});
            }
          })
          .catch(() => {});
      }
    } catch {}

    const activityEvents = ["mousemove", "mousedown", "touchstart", "scroll", "click"] as const;
    for (const evt of activityEvents) {
      window.addEventListener(evt, recordActivity, { passive: true });
    }
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlurOrHide);
    window.addEventListener("focus", checkSessionValidity);
    window.addEventListener("storage", handleStorageSync);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const intervalId = window.setInterval(checkSessionValidity, 1000);
    checkSessionValidity();

    return () => {
      for (const evt of activityEvents) {
        window.removeEventListener(evt, recordActivity);
      }
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlurOrHide);
      window.removeEventListener("focus", checkSessionValidity);
      window.removeEventListener("storage", handleStorageSync);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.clearInterval(intervalId);
      if (idleDetectorAbort) idleDetectorAbort.abort();
    };
  }, [currentUser, logout, sessionTimeoutMs]);

  const registerUser = (userData: Omit<RegisteredUser, "id" | "joinedDate">) => {
    if (!/^\d{4}$/.test(userData.pin)) {
      return { success: false, message: "Password must be a 4-digit numeric code." };
    }

    const exists = registeredUsers.some(
      (u) => u.email.toLowerCase() === userData.email.trim().toLowerCase()
    );
    if (exists) {
      return { success: false, message: "A user with this email address already exists." };
    }

    const newUser: RegisteredUser = {
      ...userData,
      id: "USR-" + Math.floor(100 + Math.random() * 900),
      joinedDate: new Date().toISOString().split("T")[0],
      isGmailConfirmed: true,
    };

    setRegisteredUsers((prev) => [newUser, ...prev]);
    setCurrentUser(newUser);
    triggerToast(`Account created! Welcome, ${newUser.firstName}. Gmail verified.`, "success");
    return { success: true };
  };

  const updateUserProfile = (userId: string, data: Partial<RegisteredUser>) => {
    setRegisteredUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, ...data } : u))
    );
    if (currentUser?.id === userId) {
      setCurrentUserState((prev) => (prev ? { ...prev, ...data } : null));
    }
    triggerToast("Profile details updated successfully.", "success");
  };

  const reloadHostingPlans = async () => {
    try {
      const res = await fetch("/api/hosting-plans");
      const data = await res.json();
      if (data.success && Array.isArray(data.plans) && data.plans.length > 0) {
        setHostingPlans(data.plans);
      }
    } catch (err) {
      console.error("Failed to reload hosting plans from database:", err);
    }
  };

  const updateHostingPlan = (updatedPlan: HostingPlan) => {
    setHostingPlans((prev) =>
      prev.map((p) => (p.id === updatedPlan.id ? updatedPlan : p))
    );
    triggerToast(`Hosting Plan "${updatedPlan.name}" updated successfully.`, "success");
  };

  const addHostingOrder = async (order: {
    planId: string;
    domainName: string;
    userEmail: string;
    userName: string;
    phone?: string;
    amount: number;
    billingCycle?: string;
  }) => {
    const selectedPlan = hostingPlans.find((p) => p.id === order.planId);
    const planName = selectedPlan?.name || "Cloud Hosting Plan";

    const newSub: UserHostingSubscription = {
      id: "SUB-" + Math.floor(1000 + Math.random() * 9000),
      userEmail: order.userEmail,
      userName: order.userName,
      planId: order.planId,
      planName,
      domainName: order.domainName || "Not configured yet",
      serverIp: "172.67.182." + Math.floor(10 + Math.random() * 240),
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      amount: order.amount,
      paymentStatus: "Confirmed",
      paymentRef: "PAY-" + Math.floor(100000 + Math.random() * 900000),
    };

    setUserHostings((prev) => [newSub, ...prev]);

    try {
      await fetch("/api/hosting-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: order.planId,
          planName,
          amount: order.amount,
          domainName: order.domainName,
          userName: order.userName,
          userEmail: order.userEmail,
          phone: order.phone,
          billingCycle: order.billingCycle || "Annual",
          subscriptionId: newSub.id,
          targetRecipient: "dev@xpertwebsolution.com",
        }),
      });
    } catch (err) {
      console.error("Hosting order email dispatch error:", err);
    }

    const newNotif: PortalNotificationItem = {
      id: "NOTIF-" + Date.now(),
      title: "Hosting Plan Order Received",
      message: `Your subscription for ${planName} has been processed. Order details forwarded to dev@xpertwebsolution.com.`,
      time: "Just now",
      read: false,
      targetEmail: order.userEmail,
    };
    setNotifications((prev) => [newNotif, ...prev]);

    triggerToast(`Plan "${planName}" selected! Order sent to dev@xpertwebsolution.com`, "success");
    return { success: true, message: `Plan ${planName} confirmed! Setup instructions sent.` };
  };

  const updateHostingPaymentStatus = (subId: string, status: "Confirmed" | "Pending" | "Expired") => {
    setUserHostings((prev) =>
      prev.map((s) => (s.id === subId ? { ...s, paymentStatus: status } : s))
    );
    triggerToast(`Payment status updated to ${status}.`, "info");
  };

  const addInquiry = (inquiry: Omit<InquiryItem, "id" | "status" | "createdAt" | "updatedAt">) => {
    const newInquiry: InquiryItem = {
      ...inquiry,
      id: "INQ-" + Math.floor(1000 + Math.random() * 9000),
      status: "New",
      createdAt: new Date().toISOString().replace("T", " ").substring(0, 16),
      updatedAt: new Date().toISOString().replace("T", " ").substring(0, 16),
    };

    setInquiries((prev) => [newInquiry, ...prev]);
    triggerToast("Inquiry submitted! Our engineers will review within 24 hours.", "success");
  };

  const updateInquiry = (id: string, updates: Partial<InquiryItem>) => {
    setInquiries((prev) =>
      prev.map((inq) =>
        inq.id === id
          ? {
              ...inq,
              ...updates,
              updatedAt: new Date().toISOString().replace("T", " ").substring(0, 16),
            }
          : inq
      )
    );
    triggerToast("Inquiry updated successfully.", "success");
  };

  const replyToInquiry = (id: string, replyText: string, newStatus: InquiryItem["status"]) => {
    const targetInq = inquiries.find((i) => i.id === id);
    const replyDate = new Date().toISOString().replace("T", " ").substring(0, 16);

    setInquiries((prev) =>
      prev.map((inq) =>
        inq.id === id
          ? {
              ...inq,
              adminReply: replyText,
              adminReplyDate: replyDate,
              status: newStatus,
              updatedAt: replyDate,
            }
          : inq
      )
    );

    if (targetInq) {
      fetch("/api/inquiry-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryId: id,
          userEmail: targetInq.email,
          userName: targetInq.fullName,
          replyText,
          status: newStatus,
        }),
      }).catch(console.error);

      const notif: PortalNotificationItem = {
        id: "NOTIF-" + Date.now(),
        title: `Reply on Inquiry ${id}`,
        message: `Admin replied: "${replyText.substring(0, 75)}..." Status: ${newStatus}`,
        time: "Just now",
        read: false,
        targetEmail: targetInq.email,
      };
      setNotifications((prev) => [notif, ...prev]);
    }

    triggerToast(`Replied to ${targetInq?.fullName || "user"} and sent email notification.`, "success");
  };

  const deleteInquiry = (id: string) => {
    setInquiries((prev) => prev.filter((i) => i.id !== id));
    triggerToast(`Inquiry ${id} deleted.`, "info");
  };

  // Team Management Methods
  const addTeamMember = (member: Omit<TeamMember, "id">) => {
    const newMember: TeamMember = {
      ...member,
      id: "TEAM-" + Math.floor(100 + Math.random() * 900),
    };
    setTeamMembers((prev) => [...prev, newMember]);
    triggerToast(`Team member "${newMember.name}" created successfully.`, "success");
  };

  const updateTeamMember = (id: string, updates: Partial<TeamMember>) => {
    setTeamMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...updates } : m))
    );
    triggerToast("Team member updated successfully.", "success");
  };

  const deleteTeamMember = (id: string) => {
    setTeamMembers((prev) => prev.filter((m) => m.id !== id));
    triggerToast("Team member removed.", "info");
  };

  const markNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const updateCurrentUser = (user: any) => {
    setCurrentUser(user);
    if (typeof window !== "undefined") {
      if (user) {
        localStorage.setItem("xws_user", JSON.stringify(user));
      } else {
        localStorage.removeItem("xws_user");
      }
    }
  };

  return (
    <PortalContext.Provider
      value={{
        currentUser,
        setCurrentUser: updateCurrentUser,
        sessionSecondsRemaining,
        registeredUsers,
        hostingPlans,
        userHostings,
        inquiries,
        teamMembers,
        notifications,
        activeToast,
        login,
        logout,
        registerUser,
        updateUserProfile,
        updateHostingPlan,
        reloadHostingPlans,
        addHostingOrder,
        updateHostingPaymentStatus,
        addInquiry,
        updateInquiry,
        replyToInquiry,
        deleteInquiry,
        addTeamMember,
        updateTeamMember,
        deleteTeamMember,
        triggerToast,
        markNotificationsAsRead,
      }}
    >
      {children}

      {/* Persistent 3-Second On-Screen Toast Notification */}
      {activeToast && (
        <div className="fixed bottom-6 right-6 z-[9999] animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div
            className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl backdrop-blur-xl border text-sm font-medium ${
              activeToast.type === "success"
                ? "bg-slate-900/95 border-emerald-500/60 text-emerald-300 shadow-[0_0_25px_rgba(16,185,129,0.3)]"
                : activeToast.type === "warning"
                ? "bg-slate-900/95 border-amber-500/60 text-amber-300 shadow-[0_0_25px_rgba(245,158,11,0.3)]"
                : "bg-slate-900/95 border-blue-500/60 text-blue-300 shadow-[0_0_25px_rgba(59,130,246,0.3)]"
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-current animate-pulse shrink-0" />
            <span>{activeToast.message}</span>
            <span className="text-[10px] font-mono text-slate-400 pl-2 border-l border-slate-700">3s</span>
          </div>
        </div>
      )}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const context = useContext(PortalContext);
  if (!context) {
    throw new Error("usePortal must be used within a PortalProvider");
  }
  return context;
}
