"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import OccasionManagementHub from "@/components/admin/OccasionManagementHub";
import {
  LayoutDashboard,
  Briefcase,
  Users,
  Users2,
  FolderKanban,
  FolderArchive,
  CheckSquare,
  Gift,
  Mail,
  Receipt,
  StickyNote,
  Globe,
  Share2,
  ShieldCheck,
  History,
  Plus,
  Trash2,
  Edit,
  Send,
  Download,
  Upload,
  Printer,
  Search,
  Filter,
  Copy,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  DollarSign,
  UserCheck,
  Calendar,
  Sparkles,
  RefreshCw,
  LogOut,
  Building,
  Menu,
  X,
  FileText,
  Server,
  Loader2,
  CreditCard,
  Repeat,
  Layers,
  ExternalLink,
  Bell,
  Settings,
  Key,
  Palette,
  Lock,
  ChevronDown,
  User,
  Check,
  MapPin,
  Phone,
  PhoneCall,
  MessageCircle,
  Linkedin,
  Twitter,
  Instagram,
  Facebook,
  Youtube,
  Github,
  Globe2,
  BookOpen,
  Database,
} from "lucide-react";
import { usePortal } from "@/context/PortalContext";
import { COMPANY_INFO } from "@/data/company";
import { SeoGrowthCommandCenter } from "@/components/admin/seo/SeoGrowthCommandCenter";
import { SeoIntelCommandCenter } from "@/components/admin/seo-intel/SeoIntelCommandCenter";
import { MarketingCommandCenter } from "@/components/admin/marketing/MarketingCommandCenter";
import { InsightsCommandCenter } from "@/components/admin/insights/InsightsCommandCenter";
import { CrmCommandCenter } from "@/components/admin/crm/CrmCommandCenter";
import { RevenueCommandCenter } from "@/components/admin/revenue/RevenueCommandCenter";
import { ProjectFileManagerView } from "@/components/admin/project-files/ProjectFileManagerView";
import { ExecutiveOverviewDashboard } from "@/components/admin/ExecutiveOverviewDashboard";
import { ExpensesLedgerView } from "@/components/admin/ExpensesLedgerView";
import { MenuManagerView } from "@/components/admin/MenuManagerView";
import { FrontEffectSettingsView } from "@/components/admin/FrontEffectSettingsView";
import { SalarySlipsView } from "@/components/admin/SalarySlipsView";
import { ProjectInvoiceModal, ProjectInvoiceData } from "@/components/admin/ProjectInvoiceModal";
import { downloadInvoicePdf } from "@/lib/downloadPdf";
import {
  AdminThemeSettingsView,
  AdminThemeConfig,
  DEFAULT_ADMIN_THEME,
  isDarkHexColor,
} from "@/components/admin/AdminThemeSettingsView";
import { BackupRestoreView } from "@/components/admin/BackupRestoreView";

type TabType =
  | "overview"
  | "hero"
  | "team"
  | "hosting_plans"
  | "vacancies"
  | "salary_slips"
  | "projects"
  | "tasks"
  | "daily_updates"
  | "wishes"
  | "promotions"
  | "expenses"
  | "notes"
  | "domains"
  | "seo"
  | "seo_growth"
  | "seo_intel"
  | "ai_marketing"
  | "technology_insights"
  | "youtube_videos"
  | "site_monitor"
  | "crm_leads"
  | "revenue_billing"
  | "project_files"
  | "users"
  | "audit"
  | "menu_manager"
  | "front_effect"
  | "backup_restore"
  | "settings";

export interface MobileContactItem {
  id: string;
  personName: string;
  role: string;
  mobile: string;
}

// Helper: Format Date to mm-dd-yyyy
function formatDateMMDDYYYY(d: any): string {
  if (!d) return "—";
  if (typeof d === "string") {
    const match = d.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) return `${match[2]}-${match[3]}-${match[1]}`;
    const matchMDY = d.match(/^(\d{2})-(\d{2})-(\d{4})/);
    if (matchMDY) return d;
  }
  const date = new Date(d);
  if (isNaN(date.getTime())) return String(d);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${mm}-${dd}-${yyyy}`;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { currentUser, logout, reloadHostingPlans, sessionSecondsRemaining } = usePortal();

  const handleAdminLogout = () => {
    logout();
    router.push("/admin/login");
  };

  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [openMenuGroup, setOpenMenuGroup] = useState<string>("dashboard_brand");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
    const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [adminTheme, setAdminTheme] = useState<AdminThemeConfig>(DEFAULT_ADMIN_THEME);
  const [savingAdminTheme, setSavingAdminTheme] = useState(false);

  // Data states from DB
  const [stats, setStats] = useState<any>(null);
  const [vacancies, setVacancies] = useState<any[]>([]);
  const [applicants, setApplicants] = useState<any[]>([]);
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [dailyUpdates, setDailyUpdates] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [wishesList, setWishesList] = useState<any[]>([]);
  const [promotions, setPromotions] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [domains, setDomains] = useState<any[]>([]);
  const [seoSettings, setSeoSettings] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  // Modals & Form states
  const [newVacancyModal, setNewVacancyModal] = useState(false);
  const [editingVacancyId, setEditingVacancyId] = useState<number | null>(null);
  const [vacTitle, setVacTitle] = useState("");
  const [vacDept, setVacDept] = useState("Engineering");
  const [vacCategory, setVacCategory] = useState("AI & Machine Learning");
  const [vacRequiredCount, setVacRequiredCount] = useState("2");
  const [vacExp, setVacExp] = useState("2-4 Years");
  const [vacLocation, setVacLocation] = useState("Remote / India");
  const [vacSalary, setVacSalary] = useState("₹6,00,000 - ₹12,00,000 P.A.");
  const [vacSummary, setVacSummary] = useState("");
  const [vacRequirements, setVacRequirements] = useState("");

  // Stage-wise HR Recruitment State
  const [applicantStageFilter, setApplicantStageFilter] = useState<string>("all");
  const [hrBusyId, setHrBusyId] = useState<number | null>(null);
  const [interviewModalApp, setInterviewModalApp] = useState<any | null>(null);
  const [interviewDate, setInterviewDate] = useState(new Date().toISOString().slice(0, 10));
  const [interviewTime, setInterviewTime] = useState("11:30 AM IST");
  const [interviewMode, setInterviewMode] = useState("Google Meet / Online Video");
  const [interviewLink, setInterviewLink] = useState("https://meet.google.com/");
  const [interviewNotes, setInterviewNotes] = useState("");

  const [confirmModalApp, setConfirmModalApp] = useState<any | null>(null);
  const [confirmDesignation, setConfirmDesignation] = useState("");
  const [confirmDepartment, setConfirmDepartment] = useState("Engineering");
  const [confirmMonthlySalary, setConfirmMonthlySalary] = useState("35000");
  const [confirmJoiningDate, setConfirmJoiningDate] = useState(new Date().toISOString().slice(0, 10));
  const [confirmWorkMode, setConfirmWorkMode] = useState("Remote / Vadodara HQ Hybrid");
  const [confirmNotes, setConfirmNotes] = useState("");
  const [hrUserInsights, setHrUserInsights] = useState<Record<string, { user: any; tasks: any[]; events: any[] }>>({});
  const [selectedHrUserModal, setSelectedHrUserModal] = useState<{ app: any; insight: any } | null>(null);
  const [editApplicantModal, setEditApplicantModal] = useState<any | null>(null);

  // Select Candidate Modal
  const [selectCandidateModal, setSelectCandidateModal] = useState<any | null>(null);
  const [candidateDesignation, setCandidateDesignation] = useState("");

  // New Project State (Budget: monthly, 2 milestone, 3 milestone, 4 milestone, full payment)
  const [newProjectModal, setNewProjectModal] = useState(false);
  const [projTitle, setProjTitle] = useState("");
  const [projCategory, setProjCategory] = useState("AI & Automation");
  const [projClient, setProjClient] = useState("");
  const [projClientCompany, setProjClientCompany] = useState("");
  const [projClientEmail, setProjClientEmail] = useState("");
  const [projClientPhone, setProjClientPhone] = useState("");
  const [projBudgetType, setProjBudgetType] = useState<
    "monthly" | "2_milestone" | "3_milestone" | "4_milestone" | "full_payment"
  >("monthly");
  const [projBudget, setProjBudget] = useState("");
  const [projMonthlyBillingDay, setProjMonthlyBillingDay] = useState("30");
  const [projMonthlyAmount, setProjMonthlyAmount] = useState("10000");
  const [projInvoiceDescription, setProjInvoiceDescription] = useState("");
  const [projMilestones, setProjMilestones] = useState<any[]>([
    { title: "Milestone 1: Architecture & Core Development", amount: "50000", percentage: "50", dueDate: "" },
    { title: "Milestone 2: Final QA, Deployment & Client Sign-off", amount: "50000", percentage: "50", dueDate: "" },
  ]);
  const [projDesc, setProjDesc] = useState("");

  // Project Invoices Management & Redesigned PDF State
  const [projectInvoicesList, setProjectInvoicesList] = useState<any[]>([]);
  const [selectedInvoiceModal, setSelectedInvoiceModal] = useState<ProjectInvoiceData | null>(null);
  const [generateInvoiceModalOpen, setGenerateInvoiceModalOpen] = useState(false);
  const [targetProjectForInvoice, setTargetProjectForInvoice] = useState<any | null>(null);
  const [invoiceBillingMonth, setInvoiceBillingMonth] = useState("");
  const [invoiceCustomAmount, setInvoiceCustomAmount] = useState("");
  const [invoiceLineItems, setInvoiceLineItems] = useState<Array<{ description: string; amount: string }>>([]);
  const [invoiceCustomComments, setInvoiceCustomComments] = useState("Monthly IT Software Support & Maintenance Retainer SLA");
  const [generatingInvoice, setGeneratingInvoice] = useState(false);
  const [runningCron, setRunningCron] = useState(false);
  const [invoiceFilterYear, setInvoiceFilterYear] = useState<string>("ALL");
  const [invoiceFilterMonth, setInvoiceFilterMonth] = useState<string>("ALL");
  const [invoiceFilterClient, setInvoiceFilterClient] = useState<string>("ALL");

  // Top Menu, User Profile & Notifications State
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [notificationDropdownOpen, setNotificationDropdownOpen] = useState(false);
  const [notificationsList, setNotificationsList] = useState<any[]>([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(4);
  const userMenuRef = React.useRef<HTMLDivElement>(null);
  const notifMenuRef = React.useRef<HTMLDivElement>(null);

  // Settings State
  const [settingsMap, setSettingsMap] = useState<Record<string, string>>({});
  const [savingSettings, setSavingSettings] = useState(false);
  const [emailNotificationsEnabled, setEmailNotificationsEnabled] = useState(true);
  const [emailNotifyModules, setEmailNotifyModules] = useState<Record<string, boolean>>({
    inquiry: true,
    job_application: true,
    domain_quotation: true,
    hosting_order: true,
    invoice: true,
    reminder: true,
    system: true,
    seo_report: true,
    site_monitor: true,
  });
  const [systemTimezone, setSystemTimezone] = useState("Asia/Kolkata");
  const [serverTimeInfo, setServerTimeInfo] = useState<{
    epochMs: number;
    serverTimezone: string;
    fetchedAtMs: number;
  } | null>(null);
  const [liveClockTick, setLiveClockTick] = useState(() => Date.now());
  const [cronTaskReminderEnabled, setCronTaskReminderEnabled] = useState(true);
  const [cronTaskReminderTime, setCronTaskReminderTime] = useState("09:00");
  const [cronSiteMonitorEnabled, setCronSiteMonitorEnabled] = useState(true);
  const [cronSiteMonitorTime, setCronSiteMonitorTime] = useState("23:00");
  const [cronKeywordMarketEnabled, setCronKeywordMarketEnabled] = useState(true);
  const [cronKeywordMarketMinute, setCronKeywordMarketMinute] = useState("05");
  const [cronMonthlyInvoiceEnabled, setCronMonthlyInvoiceEnabled] = useState(true);
  const [cronMonthlyInvoiceTime, setCronMonthlyInvoiceTime] = useState("09:30");
  const [savingCronSettings, setSavingCronSettings] = useState(false);
  const [runningCronJobKey, setRunningCronJobKey] = useState<string | null>(null);
  const [dynamicCronJobs, setDynamicCronJobs] = useState<any[]>([]);

  // Profile Edit Form State
  const [editAdminEmail, setEditAdminEmail] = useState("admin@xpertwebsolution.com");
  const [editAdminFirstName, setEditAdminFirstName] = useState("Admin");
  const [editAdminLastName, setEditAdminLastName] = useState("User");
  const [editAdminMobile, setEditAdminMobile] = useState("+91 84888 99089");
  const [editCurrentPassword, setEditCurrentPassword] = useState("");
  const [editNewPassword, setEditNewPassword] = useState("");
  const [editConfirmPassword, setEditConfirmPassword] = useState("");
  const [editSecurityKey, setEditSecurityKey] = useState("XWS-SECURE-2026");
  const [admin2faEnabled, setAdmin2faEnabled] = useState(true);
  const [sessionTimeoutMinutes, setSessionTimeoutMinutes] = useState("10");
  const [savingSecurityControls, setSavingSecurityControls] = useState(false);

  // Invoicing Settings Form State
  const [setBankAccNo, setSetBankAccNo] = useState("9192000100012502");
  const [setBankAccName, setSetBankAccName] = useState("VAGHELA DIPALI DHARMENDRASINH");
  const [setBankIfsc, setSetBankIfsc] = useState("PUNB0919200");
  const [setBankBranch, setSetBankBranch] = useState("TARSALI");
  const [setTaxNote, setSetTaxNote] = useState(
    "Receiver (XPERT WEB SOLUTION) will be responsible for all Government Taxes & Levies incurred in INDIA."
  );

  // SMTP Dual-Engine Settings Form State (Server vs Gmail with Vice-Versa Failover)
  const [smtpProvider, setSmtpProvider] = useState<"server" | "gmail">("server");
  const [serverSmtpHost, setServerSmtpHost] = useState("mail.xpertwebsolution.com");
  const [serverSmtpPort, setServerSmtpPort] = useState("465");
  const [serverSmtpUser, setServerSmtpUser] = useState("noreply@xpertwebsolution.com");
  const [serverSmtpPass, setServerSmtpPass] = useState("XpertWebSolution1@");
  const [serverSmtpFromEmail, setServerSmtpFromEmail] = useState("noreply@xpertwebsolution.com");

  const [gmailSmtpHost, setGmailSmtpHost] = useState("smtp.gmail.com");
  const [gmailSmtpPort, setGmailSmtpPort] = useState("465");
  const [gmailSmtpUser, setGmailSmtpUser] = useState("supioffical1109@gmail.com");
  const [gmailSmtpPass, setGmailSmtpPass] = useState("XpertWebSolution1@");
  const [gmailSmtpFromEmail, setGmailSmtpFromEmail] = useState("supioffical1109@gmail.com");

  const [bccEmail, setBccEmail] = useState("");
  const [inquiryRecipientEmail, setInquiryRecipientEmail] = useState("");
  const [testingSmtpProvider, setTestingSmtpProvider] = useState<"server" | "gmail" | null>(null);
  const [testingNotification, setTestingNotification] = useState(false);
  const [smtpTestResult, setSmtpTestResult] = useState<any>(null);

  // Backward compatibility state aliases
  const setSmtpHost = serverSmtpHost;
  const setSetSmtpHost = setServerSmtpHost;
  const setSmtpPort = serverSmtpPort;
  const setSetSmtpPort = setServerSmtpPort;
  const setSmtpUser = serverSmtpUser;
  const setSetSmtpUser = setServerSmtpUser;
  const setSmtpPass = serverSmtpPass;
  const setSetSmtpPass = setServerSmtpPass;

  // Company Contact, Email & Address Settings
  const [companyEmail, setCompanyEmail] = useState("dev@xpertwebsolution.com");
  const [companySalesEmail, setCompanySalesEmail] = useState("sales@xpertwebsolution.com");
  const [companyHrEmail, setCompanyHrEmail] = useState("hr@xpertwebsolution.com");
  const [companyAddress, setCompanyAddress] = useState(
    "505 - VALAM HUB, THE BUSINESS HARBOUR, NEAR KAPURAI CHOWKDI, NH-8, VADODARA - 390024 GUJARAT STATE, INDIA"
  );
  const [companyLocation, setCompanyLocation] = useState(
    "Vadodara, Gujarat, India / Global Remote Delivery Centers"
  );

  // Mobile Numbers with Person Names
  const [phone1Person, setPhone1Person] = useState("Dharmendrasinh Vaghela (Founder & CEO)");
  const [phone1Number, setPhone1Number] = useState("+91 94294 65636");
  const [phone2Person, setPhone2Person] = useState("Technical Support Desk & Operations");
  const [phone2Number, setPhone2Number] = useState("+91 84888 99089");
  const [phoneHrPerson, setPhoneHrPerson] = useState("HR & Talent Acquisition Lead");
  const [phoneHrNumber, setPhoneHrNumber] = useState("+91 70693 03261");
  const [phoneWaPerson, setPhoneWaPerson] = useState("Instant WhatsApp Engineering Support");
  const [phoneWaNumber, setPhoneWaNumber] = useState("+91 94294 65636");

  // Dynamic Extra Mobile Contacts List
  const [extraMobileContacts, setExtraMobileContacts] = useState<MobileContactItem[]>([
    {
      id: "1",
      personName: "Dev Support Lead",
      role: "24/7 Cloud & DevOps Support",
      mobile: "+91 92768 24095",
    },
    {
      id: "2",
      personName: "US / Canada Client Representative",
      role: "North America Account Lead",
      mobile: "+1 (306) 713-1506",
    },
  ]);

  // Social URL Links
  const [socialFacebook, setSocialFacebook] = useState("https://www.facebook.com/xpertws/");
  const [socialInstagram, setSocialInstagram] = useState("https://www.instagram.com/xpertwebsolution/");
  const [socialLinkedin, setSocialLinkedin] = useState("https://www.linkedin.com/in/xpert-web-solution-inc-52373184/");
  const [socialTwitter, setSocialTwitter] = useState("https://twitter.com/xpert_web");
  const [socialYoutube, setSocialYoutube] = useState("https://www.youtube.com/channel/UCp2gtyV2a5kO1-Q03a-G-3w");
  const [socialWhatsapp, setSocialWhatsapp] = useState("https://wa.me/919429465636?text=Hello%20Xpert%20Web%20Solution%20Support");
  const [socialGithub, setSocialGithub] = useState("https://github.com/xpertwebsolution");
  const [socialSkype, setSocialSkype] = useState("skype:vagheladev?chat");

  // Assign Project
  const [assignProjectModal, setAssignProjectModal] = useState(false);
  const [assignProjectId, setAssignProjectId] = useState<number | string>("");
  const [assignUserId, setAssignUserId] = useState<number | string>("");
  const [assignRole, setAssignRole] = useState("Senior Full Stack Developer");

  // New Task
  const [newTaskModal, setNewTaskModal] = useState(false);
  const [taskProjectId, setTaskProjectId] = useState<number | string>("");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskAssignedTo, setTaskAssignedTo] = useState<number | string>("");
  const [taskPriority, setTaskPriority] = useState("medium");
  const [taskDueDate, setTaskDueDate] = useState("");

  // Edit Task State
  const [editTaskModal, setEditTaskModal] = useState<any | null>(null);
  const [editTaskTitle, setEditTaskTitle] = useState("");
  const [editTaskProjectId, setEditTaskProjectId] = useState<number | string>("");
  const [editTaskAssignedTo, setEditTaskAssignedTo] = useState<number | string>("");
  const [editTaskPriority, setEditTaskPriority] = useState("medium");
  const [editTaskStatus, setEditTaskStatus] = useState("todo");
  const [editTaskDueDate, setEditTaskDueDate] = useState("");
  const [editTaskDesc, setEditTaskDesc] = useState("");

  // Task Accept / Complete with ZIP / 9AM Daily Reminder
  const [taskStatusFilter, setTaskStatusFilter] = useState<"all" | "pending" | "accepted" | "done">("all");
  const [acceptTaskModal, setAcceptTaskModal] = useState<any | null>(null);
  const [acceptCompletionDate, setAcceptCompletionDate] = useState("");
  const [completeTaskModal, setCompleteTaskModal] = useState<any | null>(null);
  const [completeDate, setCompleteDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [completeDesc, setCompleteDesc] = useState("");
  const [completeZipFile, setCompleteZipFile] = useState<File | null>(null);
  const [completingTask, setCompletingTask] = useState(false);
  const [completeUploadProgress, setCompleteUploadProgress] = useState<number>(0);
  const [completeWaitSeconds, setCompleteWaitSeconds] = useState<number>(0);
  const [sendingTaskReminder, setSendingTaskReminder] = useState(false);
  const [commentsTaskModal, setCommentsTaskModal] = useState<any | null>(null);
  const [newTaskCommentText, setNewTaskCommentText] = useState("");
  const [commentMenuOpenId, setCommentMenuOpenId] = useState<number | null>(null);
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editingCommentText, setEditingCommentText] = useState("");
  const [savingComment, setSavingComment] = useState(false);

  // YouTube Growth & Business Videos State
  const [youtubeVideos, setYoutubeVideos] = useState<any[]>([]);
  const [youtubeSuggestions, setYoutubeSuggestions] = useState<any[]>([]);
  const [ytUrlInput, setYtUrlInput] = useState("");
  const [ytTitleInput, setYtTitleInput] = useState("");
  const [ytDescInput, setYtDescInput] = useState("");
  const [ytCategoryInput, setYtCategoryInput] = useState("AI & Automation");
  const [ytShowOnFrontend, setYtShowOnFrontend] = useState(true);
  const [ytAiLoading, setYtAiLoading] = useState(false);
  const [ytAdding, setYtAdding] = useState(false);

  // Website & Client Health / 11 PM Audit Monitor State
  const [monitoredSites, setMonitoredSites] = useState<any[]>([]);
  const [siteAuditReports, setSiteAuditReports] = useState<any[]>([]);
  const [newSiteName, setNewSiteName] = useState("");
  const [newSiteUrl, setNewSiteUrl] = useState("");
  const [newClientName, setNewClientName] = useState("");
  const [newClientEmail, setNewClientEmail] = useState("");
  const [runningSiteAudit, setRunningSiteAudit] = useState(false);

  // Daily Update Form
  const [updateProjectId, setUpdateProjectId] = useState<number | string>("");
  const [updateWorkDone, setUpdateWorkDone] = useState("");
  const [updateHours, setUpdateHours] = useState("8");
  const [updateBlockers, setUpdateBlockers] = useState("");
  const [updateNextPlan, setUpdateNextPlan] = useState("");

  // Wishes Schedule Modal
  const [wishModal, setWishModal] = useState(false);
  const [wishName, setWishName] = useState("");
  const [wishEmail, setWishEmail] = useState("");
  const [wishType, setWishType] = useState<"birthday" | "anniversary" | "festival">("birthday");
  const [wishDate, setWishDate] = useState("");
  const [wishTiming, setWishTiming] = useState<"same_day_7am" | "one_day_before_7am">("same_day_7am");
  const [wishMessage, setWishMessage] = useState("");

  // Scheduled Wishes List & Edit Wish State
  const [scheduledWishes, setScheduledWishes] = useState<any[]>([]);
  const [editWishModal, setEditWishModal] = useState<any | null>(null);
  const [editWishRecipientName, setEditWishRecipientName] = useState("");
  const [editWishRecipientEmail, setEditWishRecipientEmail] = useState("");
  const [editWishEventType, setEditWishEventType] = useState<"birthday" | "anniversary" | "festival">("birthday");
  const [editWishEventDate, setEditWishEventDate] = useState("");
  const [editWishSendTiming, setEditWishSendTiming] = useState<"same_day_7am" | "one_day_before_7am">("same_day_7am");
  const [editWishCustomMessage, setEditWishCustomMessage] = useState("");

  // Promotion Campaign Modal
  // User Management CRUD State
  const [newUserModal, setNewUserModal] = useState(false);
  const [newFirstName, setNewFirstName] = useState("");
  const [newLastName, setNewLastName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newMobile, setNewMobile] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState("employee");
  const [newStatus, setNewStatus] = useState("active");
  const [newBirthdate, setNewBirthdate] = useState("");
  const [newAnniversary, setNewAnniversary] = useState("");

  const [editUserModal, setEditUserModal] = useState<any | null>(null);
  const [editUserFirstName, setEditUserFirstName] = useState("");
  const [editUserLastName, setEditUserLastName] = useState("");
  const [editUserEmail, setEditUserEmail] = useState("");
  const [editUserMobile, setEditUserMobile] = useState("");
  const [editUserPassword, setEditUserPassword] = useState("");
  const [editUserRole, setEditUserRole] = useState("employee");
  const [editUserStatus, setEditUserStatus] = useState("active");
  const [editUserBirthdate, setEditUserBirthdate] = useState("");
  const [editUserAnniversary, setEditUserAnniversary] = useState("");

  const [promoModal, setPromoModal] = useState(false);
  const [promoSubject, setPromoSubject] = useState("");
  const [promoAudience, setPromoAudience] = useState<"all" | "employees_only" | "users_only">("all");
  const [promoDate, setPromoDate] = useState("");
  const [promoContent, setPromoContent] = useState("");

  // Expenses Ledger Drawer/Modal Triggers
  const [ledgerAddSignal, setLedgerAddSignal] = useState(0);
  const [ledgerPdfSignal, setLedgerPdfSignal] = useState(0);

  // Follow-up Note Modal
  const [noteModal, setNoteModal] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteDueDate, setNoteDueDate] = useState("");
  const [noteFrequency, setNoteFrequency] = useState("daily");
  const [noteEmail, setNoteEmail] = useState(COMPANY_INFO.email);

  // Domain & Quotation Modal with Hosting Plan
  const [domainModal, setDomainModal] = useState(false);
  const [domName, setDomName] = useState("");
  const [domClientName, setDomClientName] = useState("");
  const [domClientEmail, setDomClientEmail] = useState("");
  const [domClientPhone, setDomClientPhone] = useState("");
  const [domRegisterDate, setDomRegisterDate] = useState(new Date().toISOString().slice(0, 10));
  const [domDuration, setDomDuration] = useState("1");
  const [domQuoteAmount, setDomQuoteAmount] = useState("18499");
  const [domHostingPlanId, setDomHostingPlanId] = useState("standard");
  const [domHostingPlanName, setDomHostingPlanName] = useState("Standard Plan (Cloud Hosting)");
  const [domHostingPlanPrice, setDomHostingPlanPrice] = useState("14999");

  // Engineering Team Management State (xwsai_db.team_members)
  const [teamMembersList, setTeamMembersList] = useState<any[]>([]);
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState<number | null>(null);
  const [memberFirstName, setMemberFirstName] = useState("");
  const [memberSurname, setMemberSurname] = useState("");
  const [memberRole, setMemberRole] = useState("Senior Full-Stack Engineer");
  const [memberCategory, setMemberCategory] = useState("senior-programmer");
  const [memberExperience, setMemberExperience] = useState("10 Years Experience");
  const [memberExperienceYears, setMemberExperienceYears] = useState("10");
  const [memberBio, setMemberBio] = useState("");
  const [memberSkills, setMemberSkills] = useState("Next.js 15, TypeScript, Node.js, PostgreSQL");
  const [memberPhotoUrl, setMemberPhotoUrl] = useState("/img/team/leader-1.jpg");
  const [memberResumeUrl, setMemberResumeUrl] = useState("");
  const [memberRegisterDate, setMemberRegisterDate] = useState(new Date().toISOString().slice(0, 10));
  const [memberLastJoiningDate, setMemberLastJoiningDate] = useState(new Date().toISOString().slice(0, 10));
  const [memberLinkedinUrl, setMemberLinkedinUrl] = useState("https://www.linkedin.com/in/xpert-web-solution-inc-52373184/");
  const [memberEmail, setMemberEmail] = useState("");
  const [memberPhone, setMemberPhone] = useState("");
  const [memberGithubUrl, setMemberGithubUrl] = useState("");
  const [memberTwitterUrl, setMemberTwitterUrl] = useState("");
  const [memberPortfolioUrl, setMemberPortfolioUrl] = useState("");
  const [memberAiKeywords, setMemberAiKeywords] = useState("");
  const [memberTopReview, setMemberTopReview] = useState("");
  const [memberRating, setMemberRating] = useState("4.9");
  const [memberSalaryMonthly, setMemberSalaryMonthly] = useState("35000");
  const [memberDisplayOrder, setMemberDisplayOrder] = useState("1");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  // Hosting & Domain Plans Backend State (xwsai_db.hosting_plans)
  const [hostingPlansList, setHostingPlansList] = useState<any[]>([]);
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<number | null>(null);
  const [planSlug, setPlanSlug] = useState("standard");
  const [planName, setPlanName] = useState("Standard Plan (Cloud Hosting)");
  const [planTagline, setPlanTagline] = useState("Best value for established companies and platforms.");
  const [planPriceAnnual, setPlanPriceAnnual] = useState("14999");
  const [planOriginalPrice, setPlanOriginalPrice] = useState("18999");
  const [planBadge, setPlanBadge] = useState("MOST POPULAR");
  const [planPopular, setPlanPopular] = useState(true);
  const [planDomainInclusion, setPlanDomainInclusion] = useState("Free 1st Year Domain Included");
  const [planSslCdnFeature, setPlanSslCdnFeature] = useState("Cloudflare CDN & Free SSL Certificate");
  const [planStorage, setPlanStorage] = useState("5 GB High-Speed NVMe SSD");
  const [planBandwidth, setPlanBandwidth] = useState("High-Bandwidth 1 Gbps Port");
  const [planEmailAccounts, setPlanEmailAccounts] = useState("3 Custom Business Emails");
  const [planDatabases, setPlanDatabases] = useState("5 MySQL Databases");
  const [planSsl, setPlanSsl] = useState("Free Wildcard SSL Certificate");
  const [planBackup, setPlanBackup] = useState("Weekly Automated Cloud Backups");
  const [planSupport, setPlanSupport] = useState("Priority 24-Hour Resolution Support");
  const [planUptime, setPlanUptime] = useState("99.95% High-Availability Uptime");
  const [planFeaturesText, setPlanFeaturesText] = useState(
    "Free 1st Year Domain Included\nCloudflare CDN & Free SSL Certificate\nStandard Plan (Cloud Hosting)\n5 GB Ultra-Fast NVMe SSD Storage\n3 Custom Corporate Webmail Accounts\nFree Automated SSL Renewal\nWeekly Backups with 1-Click Restore\nWordPress & Node.js 1-Click Staging"
  );
  const [planImage, setPlanImage] = useState("/img/hosting/standard-hosting.jpg");
  const [planDisplayOrder, setPlanDisplayOrder] = useState("2");

  // Quotation Viewer Modal
  const [viewQuotation, setViewQuotation] = useState<any | null>(null);

  // User Permissions Edit Modal
  const [permModalUser, setPermModalUser] = useState<any | null>(null);
  const [permRole, setPermRole] = useState("employee");
  const [permCanView, setPermCanView] = useState(true);
  const [permCanCreate, setPermCanCreate] = useState(true);
  const [permCanUpdate, setPermCanUpdate] = useState(true);
  const [permCanDelete, setPermCanDelete] = useState(false);
  const [permModules, setPermModules] = useState<string[]>(["projects", "tasks", "daily_updates"]);

  // SEO form
  const [seoMetaTitle, setSeoMetaTitle] = useState("");
  const [seoMetaDesc, setSeoMetaDesc] = useState("");
  const [seoMetaKeywords, setSeoMetaKeywords] = useState("");
  const [seoAnalyticsId, setSeoAnalyticsId] = useState("G-WG6H1ZLGF7");

  // Hero Dynamic Headlines (5s Rotation & Add More)
  const [heroHeadlines, setHeroHeadlines] = useState<any[]>([]);
  const [heroModalOpen, setHeroModalOpen] = useState(false);
  const [editingHeroId, setEditingHeroId] = useState<number | null>(null);
  const [heroBadge, setHeroBadge] = useState("Next-Gen AI & Enterprise Software Engineering • High-Speed Web Hosting");
  const [heroTitlePrefix, setHeroTitlePrefix] = useState("Engineering Intelligent ");
  const [heroTitleHighlight, setHeroTitleHighlight] = useState("Digital Solutions.");
  const [heroSubtitle, setHeroSubtitle] = useState("");
  const [heroCtaPrimaryText, setHeroCtaPrimaryText] = useState("Start Your Project");
  const [heroCtaPrimaryLink, setHeroCtaPrimaryLink] = useState("/contact");
  const [heroCtaSecondaryText, setHeroCtaSecondaryText] = useState("Explore Web Hosting");
  const [heroCtaSecondaryLink, setHeroCtaSecondaryLink] = useState("/hosting");
  const [heroDisplayOrder, setHeroDisplayOrder] = useState("1");

  // Fetch data
  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Stats
      const statsRes = await fetch("/api/admin?module=dashboard-stats");
      const statsData = await statsRes.json();
      if (statsData.success) {
        setStats(statsData.stats);
      }

      // 2. Vacancies & Applicants
      const vacRes = await fetch("/api/admin?module=vacancies");
      const vacData = await vacRes.json();
      if (vacData.vacancies) setVacancies(vacData.vacancies);

      const appRes = await fetch("/api/admin?module=applicants");
      const appData = await appRes.json();
      if (appData.applicants) setApplicants(appData.applicants);

      const teamRes = await fetch("/api/admin?module=team_members");
      const teamData = await teamRes.json();
      if (teamData.team) setTeamMembers(teamData.team);

      // 3. Projects & Tasks & Updates & Monthly Invoices
      const projRes = await fetch("/api/admin?module=projects");
      const projData = await projRes.json();
      if (projData.projects) setProjects(projData.projects);
      if (projData.invoices) setProjectInvoicesList(projData.invoices);

      // Invoices
      try {
        const invRes = await fetch("/api/projects/invoices");
        const invData = await invRes.json();
        if (invData.invoices) setProjectInvoicesList(invData.invoices);
      } catch (e) {
        console.warn("Could not load invoices:", e);
      }

      const taskRes = await fetch("/api/admin?module=tasks");
      const taskData = await taskRes.json();
      if (taskData.tasks) setTasks(taskData.tasks);

      try {
        const ytRes = await fetch("/api/youtube-videos");
        const ytData = await ytRes.json();
        if (ytData.success) {
          if (Array.isArray(ytData.videos)) setYoutubeVideos(ytData.videos);
          if (Array.isArray(ytData.suggestions)) setYoutubeSuggestions(ytData.suggestions);
        }
      } catch {}

      try {
        const smRes = await fetch("/api/site-monitor");
        const smData = await smRes.json();
        if (smData.success) {
          if (Array.isArray(smData.sites)) setMonitoredSites(smData.sites);
          if (Array.isArray(smData.reports)) setSiteAuditReports(smData.reports);
        }
      } catch {}

      const updateRes = await fetch("/api/admin?module=daily_updates");
      const updateData = await updateRes.json();
      if (updateData.updates) setDailyUpdates(updateData.updates);

      // 4. Wishes, Users & Promotions
      try {
        const hrInsRes = await fetch("/api/hr/recruitment?action=user_insights");
        const hrInsData = await hrInsRes.json();
        if (hrInsData.success && hrInsData.byEmail) setHrUserInsights(hrInsData.byEmail);
      } catch {}

      const wishRes = await fetch("/api/admin?module=wishes");
      const wishData = await wishRes.json();
      if (wishData.users) setWishesList(wishData.users);
      if (wishData.scheduledEvents) setScheduledWishes(wishData.scheduledEvents);

      const userRes = await fetch("/api/admin?module=users");
      const userData = await userRes.json();
      if (userData.users) setUsersList(userData.users);

      const promoRes = await fetch("/api/admin?module=promotions");
      const promoData = await promoRes.json();
      if (promoData.promotions) setPromotions(promoData.promotions);

      // 5. Expenses, Notes, Domains
      const expRes = await fetch("/api/admin?module=expenses_income");
      const expData = await expRes.json();
      if (expData.ledger) setExpenses(expData.ledger);

      const noteRes = await fetch("/api/admin?module=notes");
      const noteData = await noteRes.json();
      if (noteData.notes) setNotes(noteData.notes);

      const domRes = await fetch("/api/admin?module=domains");
      const domData = await domRes.json();
      if (domData.domains) setDomains(domData.domains);

      // 6. SEO & Audit
      const seoRes = await fetch("/api/admin?module=seo_smo");
      const seoData = await seoRes.json();
      if (seoData.settings && seoData.settings.length > 0) {
        setSeoSettings(seoData.settings);
        setSeoMetaTitle(seoData.settings[0].meta_title || "");
        setSeoMetaDesc(seoData.settings[0].meta_description || "");
        setSeoMetaKeywords(seoData.settings[0].meta_keywords || "");
        setSeoAnalyticsId(seoData.settings[0].google_analytics_id || "G-WG6H1ZLGF7");
      }

      const auditRes = await fetch("/api/admin?module=audit_logs");
      const auditData = await auditRes.json();
      if (auditData.logs) setAuditLogs(auditData.logs);

      // 7. Hero Dynamic Headlines
      const heroRes = await fetch("/api/hero-headlines?all=1");
      const heroData = await heroRes.json();
      if (heroData.headlines) setHeroHeadlines(heroData.headlines);

      // 8. Engineering Team Members (Database)
      const teamListRes = await fetch("/api/team?all=true");
      const teamListData = await teamListRes.json();
      if (teamListData.members) setTeamMembersList(teamListData.members);

      // 9. Cloud Hosting Plans (Database)
      const plansRes = await fetch("/api/hosting-plans?all=true");
      const plansData = await plansRes.json();
      if (plansData.plans) setHostingPlansList(plansData.plans);
    } catch (err) {
      console.error("Failed to load admin dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

    useEffect(() => {
    setIsMounted(true);
    try {
      const params = new URLSearchParams(window.location.search);
      const urlTab = params.get("tab") as TabType | null;
      const urlSub = params.get("sub");
      if (urlTab) {
        handleSelectAdminTab(urlTab);
      } else if (urlSub === "gsc" || urlSub === "ga4" || urlSub === "audit") {
        handleSelectAdminTab("seo_growth");
      }
    } catch {
      // Ignore invalid URL query parsing
    }
  }, []);

  const fetchSettingsAndNotifs = async () => {
    try {
      const res = await fetch("/api/admin/settings");
      const d = await res.json();
      if (d.success) {
        if (d.serverTime?.epochMs) {
          setServerTimeInfo({
            epochMs: d.serverTime.epochMs,
            serverTimezone: d.serverTime.serverTimezone || "UTC",
            fetchedAtMs: Date.now(),
          });
        }
        if (Array.isArray(d.cronJobs)) {
          setDynamicCronJobs(d.cronJobs);
        }
        if (d.settings) {
          setSettingsMap(d.settings);
          if (d.settings.admin_email) setEditAdminEmail(d.settings.admin_email);
          if (d.settings.admin_security_key) setEditSecurityKey(d.settings.admin_security_key);
          if (d.settings.admin_2fa_enabled !== undefined && d.settings.admin_2fa_enabled !== "") {
            setAdmin2faEnabled(d.settings.admin_2fa_enabled !== "false" && d.settings.admin_2fa_enabled !== "0");
          }
          if (d.settings.session_timeout_minutes) {
            setSessionTimeoutMinutes(String(d.settings.session_timeout_minutes));
            try {
              const ms = Math.max(1, Number(d.settings.session_timeout_minutes) || 10) * 60 * 1000;
              localStorage.setItem("xws_session_timeout_ms", String(ms));
            } catch {}
          }
          if (d.settings.invoice_bank_account_no) setSetBankAccNo(d.settings.invoice_bank_account_no);
          if (d.settings.invoice_bank_account_name) setSetBankAccName(d.settings.invoice_bank_account_name);
          if (d.settings.invoice_bank_ifsc) setSetBankIfsc(d.settings.invoice_bank_ifsc);
          if (d.settings.invoice_bank_branch) setSetBankBranch(d.settings.invoice_bank_branch);
          if (d.settings.invoice_tax_note) setSetTaxNote(d.settings.invoice_tax_note);
          if (d.settings.smtp_provider) setSmtpProvider(d.settings.smtp_provider === "gmail" ? "gmail" : "server");
          if (d.settings.server_smtp_host) setServerSmtpHost(d.settings.server_smtp_host);
          else if (d.settings.smtp_host) setServerSmtpHost(d.settings.smtp_host);
          if (d.settings.server_smtp_port) setServerSmtpPort(d.settings.server_smtp_port);
          else if (d.settings.smtp_port) setServerSmtpPort(d.settings.smtp_port);
          if (d.settings.server_smtp_user) setServerSmtpUser(d.settings.server_smtp_user);
          else if (d.settings.smtp_user) setServerSmtpUser(d.settings.smtp_user);
          if (d.settings.server_smtp_pass) setServerSmtpPass(d.settings.server_smtp_pass);
          if (d.settings.server_smtp_from_email) setServerSmtpFromEmail(d.settings.server_smtp_from_email);

          if (d.settings.gmail_smtp_host) setGmailSmtpHost(d.settings.gmail_smtp_host);
          if (d.settings.gmail_smtp_port) setGmailSmtpPort(d.settings.gmail_smtp_port);
          if (d.settings.gmail_smtp_user) setGmailSmtpUser(d.settings.gmail_smtp_user);
          if (d.settings.gmail_smtp_pass) setGmailSmtpPass(d.settings.gmail_smtp_pass);
          if (d.settings.gmail_smtp_from_email) setGmailSmtpFromEmail(d.settings.gmail_smtp_from_email);

          if (d.settings.bcc_email !== undefined) setBccEmail(d.settings.bcc_email);
          else setBccEmail("xpertwebsolution@gmail.com");

          if (d.settings.inquiry_recipient_email !== undefined) setInquiryRecipientEmail(d.settings.inquiry_recipient_email);
          else setInquiryRecipientEmail("vagheladevr@gmail.com");

          if (d.settings.email_notifications_enabled !== undefined && d.settings.email_notifications_enabled !== "") {
            setEmailNotificationsEnabled(
              d.settings.email_notifications_enabled !== "false" && d.settings.email_notifications_enabled !== "0"
            );
          }

          const modKeys = [
            "inquiry",
            "job_application",
            "domain_quotation",
            "hosting_order",
            "invoice",
            "reminder",
            "system",
            "seo_report",
            "site_monitor",
          ];
          setEmailNotifyModules((prev) => {
            const next = { ...prev };
            for (const mk of modKeys) {
              const raw = d.settings[`email_notify_${mk}`];
              if (raw !== undefined && raw !== "") {
                next[mk] = raw !== "false" && raw !== "0" && raw !== "off";
              }
            }
            return next;
          });

          if (d.settings.system_timezone) setSystemTimezone(d.settings.system_timezone);
          if (d.settings.cron_task_reminder_enabled !== undefined && d.settings.cron_task_reminder_enabled !== "") {
            setCronTaskReminderEnabled(d.settings.cron_task_reminder_enabled !== "false" && d.settings.cron_task_reminder_enabled !== "0");
          }
          if (d.settings.cron_task_reminder_time) setCronTaskReminderTime(d.settings.cron_task_reminder_time);
          if (d.settings.cron_site_monitor_enabled !== undefined && d.settings.cron_site_monitor_enabled !== "") {
            setCronSiteMonitorEnabled(d.settings.cron_site_monitor_enabled !== "false" && d.settings.cron_site_monitor_enabled !== "0");
          }
          if (d.settings.cron_site_monitor_time) setCronSiteMonitorTime(d.settings.cron_site_monitor_time);
          if (d.settings.cron_keyword_market_enabled !== undefined && d.settings.cron_keyword_market_enabled !== "") {
            setCronKeywordMarketEnabled(d.settings.cron_keyword_market_enabled !== "false" && d.settings.cron_keyword_market_enabled !== "0");
          }
          if (d.settings.cron_keyword_market_minute) setCronKeywordMarketMinute(d.settings.cron_keyword_market_minute);
          if (d.settings.cron_monthly_invoice_enabled !== undefined && d.settings.cron_monthly_invoice_enabled !== "") {
            setCronMonthlyInvoiceEnabled(d.settings.cron_monthly_invoice_enabled !== "false" && d.settings.cron_monthly_invoice_enabled !== "0");
          }
          if (d.settings.cron_monthly_invoice_time) setCronMonthlyInvoiceTime(d.settings.cron_monthly_invoice_time);

          // Company Contact, Email & Address
          if (d.settings.company_email) setCompanyEmail(d.settings.company_email);
          if (d.settings.company_sales_email) setCompanySalesEmail(d.settings.company_sales_email);
          if (d.settings.company_hr_email) setCompanyHrEmail(d.settings.company_hr_email);
          if (d.settings.company_address) setCompanyAddress(d.settings.company_address);
          if (d.settings.company_location) setCompanyLocation(d.settings.company_location);

          // Mobile Numbers & Person Names
          if (d.settings.company_phone) setPhone1Number(d.settings.company_phone);
          if (d.settings.company_phone_person) setPhone1Person(d.settings.company_phone_person);
          if (d.settings.company_secondary_phone) setPhone2Number(d.settings.company_secondary_phone);
          if (d.settings.company_secondary_person) setPhone2Person(d.settings.company_secondary_person);
          if (d.settings.company_hr_phone) setPhoneHrNumber(d.settings.company_hr_phone);
          if (d.settings.company_hr_person) setPhoneHrPerson(d.settings.company_hr_person);
          if (d.settings.company_whatsapp) setPhoneWaNumber(d.settings.company_whatsapp);
          if (d.settings.company_whatsapp_person) setPhoneWaPerson(d.settings.company_whatsapp_person);
          if (d.settings.extra_mobile_contacts) {
            try {
              const parsed = JSON.parse(d.settings.extra_mobile_contacts);
              if (Array.isArray(parsed)) setExtraMobileContacts(parsed);
            } catch (err) {}
          }

          // Social URLs
          if (d.settings.social_facebook) setSocialFacebook(d.settings.social_facebook);
          if (d.settings.social_instagram) setSocialInstagram(d.settings.social_instagram);
          if (d.settings.social_linkedin) setSocialLinkedin(d.settings.social_linkedin);
          if (d.settings.social_twitter) setSocialTwitter(d.settings.social_twitter);
          if (d.settings.social_youtube) setSocialYoutube(d.settings.social_youtube);
          if (d.settings.social_whatsapp) setSocialWhatsapp(d.settings.social_whatsapp);
          if (d.settings.social_github) setSocialGithub(d.settings.social_github);
          if (d.settings.social_skype) setSocialSkype(d.settings.social_skype);
          if (d.settings.admin_theme_config) {
            try {
              const parsedTheme = JSON.parse(d.settings.admin_theme_config);
              if (parsedTheme && typeof parsedTheme === "object") {
                const merged = { ...DEFAULT_ADMIN_THEME, ...parsedTheme };
                setAdminTheme(merged);
                try {
                  localStorage.setItem("xws_admin_theme_v2", JSON.stringify(merged));
                } catch {}
              }
            } catch {}
          }
        }
        if (d.notifications) setNotificationsList(d.notifications);
        if (typeof d.unreadCount === "number") setUnreadNotificationsCount(d.unreadCount);
      }
    } catch (e) {
      console.warn("Could not load settings & notifications:", e);
    }
  };

  useEffect(() => {
    fetchData();
    fetchSettingsAndNotifs();
    try {
      const cached = localStorage.getItem("xws_admin_theme_v2");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === "object") {
          setAdminTheme({ ...DEFAULT_ADMIN_THEME, ...parsed });
        }
      }
    } catch {}

    function handleClickOutside(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
      if (notifMenuRef.current && !notifMenuRef.current.contains(e.target as Node)) {
        setNotificationDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    const clockTimer = setInterval(() => setLiveClockTick(Date.now()), 1000);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      clearInterval(clockTimer);
    };
  }, []);

  const handleSaveAdminTheme = async (themeToSave: AdminThemeConfig) => {
    setSavingAdminTheme(true);
    try {
      const payload = JSON.stringify(themeToSave);
      try {
        localStorage.setItem("xws_admin_theme_v2", payload);
      } catch {}
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_settings",
          actorId: currentUser?.id,
          actorName: currentUser?.name,
          settings: { admin_theme_config: payload },
        }),
      });
      const data = await res.json();
      if (data.success) {
        setActionMessage("Admin theme & color settings saved!");
        setTimeout(() => setActionMessage(null), 4000);
      } else {
        setActionMessage(data.error || "Failed to save theme settings.");
        setTimeout(() => setActionMessage(null), 4000);
      }
    } catch {
      setActionMessage("Error saving theme settings.");
      setTimeout(() => setActionMessage(null), 4000);
    } finally {
      setSavingAdminTheme(false);
    }
  };

  const handleResetAdminTheme = async () => {
    setAdminTheme(DEFAULT_ADMIN_THEME);
    await handleSaveAdminTheme(DEFAULT_ADMIN_THEME);
  };

  // Save Email & Profile Handler
  const handleSaveEmailAndProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      // 1. Email Change
      const resEmail = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "change_email",
          newEmail: editAdminEmail,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const dEmail = await resEmail.json();

      // 2. Profile Details
      const resProfile = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "change_profile",
          firstName: editAdminFirstName,
          lastName: editAdminLastName,
          mobile: editAdminMobile,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const dProfile = await resProfile.json();

      // 3. Update Security Key
      await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_settings",
          settings: { admin_security_key: editSecurityKey },
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });

      if (dEmail.success && dProfile.success) {
        notify("Admin email, security key, and profile updated successfully!");
        setProfileModalOpen(false);
        fetchSettingsAndNotifs();
      } else {
        notify(dEmail.error || dProfile.error || "Failed to update admin profile");
      }
    } catch (err: any) {
      notify(err.message || "Error saving profile");
    } finally {
      setSavingSettings(false);
    }
  };

  // Change Password Handler
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editNewPassword !== editConfirmPassword) {
      notify("New passwords do not match!");
      return;
    }
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "change_password",
          currentPassword: editCurrentPassword,
          newPassword: editNewPassword,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify(data.message);
        setPasswordModalOpen(false);
        setEditCurrentPassword("");
        setEditNewPassword("");
        setEditConfirmPassword("");
      } else {
        notify(data.error || "Failed to change password");
      }
    } catch (err: any) {
      notify(err.message || "Password error");
    } finally {
      setSavingSettings(false);
    }
  };

  // Save Invoicing Settings Handler
  const handleSaveInvoicingSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_settings",
          settings: {
            invoice_bank_account_no: setBankAccNo,
            invoice_bank_account_name: setBankAccName,
            invoice_bank_ifsc: setBankIfsc,
            invoice_bank_branch: setBankBranch,
            invoice_tax_note: setTaxNote,
          },
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify("Invoicing & Bank details saved successfully!");
        fetchSettingsAndNotifs();
      } else {
        notify(data.error || "Failed to save invoicing settings");
      }
    } catch (err: any) {
      notify(err.message || "Invoicing settings error");
    } finally {
      setSavingSettings(false);
    }
  };

// Save SMTP Dual-Engine Settings Handler
  const handleSaveSmtpSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSavingSettings(true);
    try {
      const activeHost = smtpProvider === "gmail" ? gmailSmtpHost : serverSmtpHost;
      const activePort = smtpProvider === "gmail" ? gmailSmtpPort : serverSmtpPort;
      const activeUser = smtpProvider === "gmail" ? gmailSmtpUser : serverSmtpUser;
      const activePass = smtpProvider === "gmail" ? gmailSmtpPass : serverSmtpPass;
      const activeFrom = smtpProvider === "gmail" ? gmailSmtpFromEmail : serverSmtpFromEmail;

      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_settings",
          settings: {
            smtp_provider: smtpProvider,
            server_smtp_host: serverSmtpHost,
            server_smtp_port: serverSmtpPort,
            server_smtp_user: serverSmtpUser,
            server_smtp_pass: serverSmtpPass,
            server_smtp_from_email: serverSmtpFromEmail,
            gmail_smtp_host: gmailSmtpHost,
            gmail_smtp_port: gmailSmtpPort,
            gmail_smtp_user: gmailSmtpUser,
            gmail_smtp_pass: gmailSmtpPass,
            gmail_smtp_from_email: gmailSmtpFromEmail,
            smtp_host: activeHost,
            smtp_port: activePort,
            smtp_user: activeUser,
            smtp_pass: activePass,
            smtp_from_email: activeFrom,
            bcc_email: bccEmail,
            inquiry_recipient_email: inquiryRecipientEmail,
          },
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify("Dual-Engine SMTP & Failover settings saved successfully!");
        fetchSettingsAndNotifs();
      } else {
        notify(data.error || "Failed to save SMTP settings");
      }
    } catch (err: any) {
      notify(err.message || "SMTP settings error");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleRunSmtpTest = async (provider: "server" | "gmail") => {
    setTestingSmtpProvider(provider);
    setSmtpTestResult(null);
    try {
      const res = await fetch("/api/admin/test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          to: inquiryRecipientEmail || "vagheladevr@gmail.com",
        }),
      });
      const data = await res.json();
      setSmtpTestResult(data);
      if (data.success) {
        notify(`${provider.toUpperCase()} SMTP verification passed! Sent to ${inquiryRecipientEmail || "vagheladevr@gmail.com"}`);
      } else {
        notify(`ï¸ ${provider.toUpperCase()} test failed: ${data.message || data.error}`);
      }
    } catch (err: any) {
      const errObj = { success: false, message: err.message };
      setSmtpTestResult(errObj);
      notify(`Test error: ${err.message}`);
    } finally {
      setTestingSmtpProvider(null);
    }
  };

  const handleTestNotification = async () => {
    setTestingNotification(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test_notification" }),
      });
      const data = await res.json();
      if (data.success) {
        notify("Notification test dispatched to " + (data.recipient || "vagheladevr@gmail.com"));
        fetchSettingsAndNotifs();
      } else {
        notify("ï¸ Notification dispatch failed: " + (data.error || "Unknown"));
      }
    } catch (err: any) {
      notify("Notification test error: " + err.message);
    } finally {
      setTestingNotification(false);
    }
  };

  // Save Company Email, Address & Location Handler
  const handleSaveCompanyAndAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_settings",
          settings: {
            company_email: companyEmail,
            company_sales_email: companySalesEmail,
            company_hr_email: companyHrEmail,
            company_address: companyAddress,
            company_location: companyLocation,
          },
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify("Company Email, Address and Location updated successfully!");
        fetchSettingsAndNotifs();
      } else {
        notify(data.error || "Failed to save company contact details");
      }
    } catch (err: any) {
      notify(err.message || "Error saving company info");
    } finally {
      setSavingSettings(false);
    }
  };

  // Save Mobile Numbers & Person Names Handler
  const handleSaveMobilePersons = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_settings",
          settings: {
            company_phone: phone1Number,
            company_phone_person: phone1Person,
            company_secondary_phone: phone2Number,
            company_secondary_person: phone2Person,
            company_hr_phone: phoneHrNumber,
            company_hr_person: phoneHrPerson,
            company_whatsapp: phoneWaNumber,
            company_whatsapp_person: phoneWaPerson,
            extra_mobile_contacts: JSON.stringify(extraMobileContacts),
          },
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify("Mobile numbers & Contact Person names saved successfully!");
        fetchSettingsAndNotifs();
      } else {
        notify(data.error || "Failed to save mobile contact persons");
      }
    } catch (err: any) {
      notify(err.message || "Error saving mobile contacts");
    } finally {
      setSavingSettings(false);
    }
  };

  // Helpers for dynamic contact person list
  const handleAddMobileContact = () => {
    const newItem: MobileContactItem = {
      id: Date.now().toString(),
      personName: "",
      role: "Operations Executive",
      mobile: "+91 ",
    };
    setExtraMobileContacts([...extraMobileContacts, newItem]);
  };

  const handleRemoveMobileContact = (id: string) => {
    setExtraMobileContacts(extraMobileContacts.filter((item) => item.id !== id));
  };

  const handleUpdateMobileContact = (id: string, field: keyof MobileContactItem, value: string) => {
    setExtraMobileContacts(
      extraMobileContacts.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  // Save Social Media Links Handler
  const handleSaveSocialLinks = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_settings",
          settings: {
            social_facebook: socialFacebook,
            social_instagram: socialInstagram,
            social_linkedin: socialLinkedin,
            social_twitter: socialTwitter,
            social_youtube: socialYoutube,
            social_whatsapp: socialWhatsapp,
            social_github: socialGithub,
            social_skype: socialSkype,
          },
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify("All Social Media URL links updated successfully!");
        fetchSettingsAndNotifs();
      } else {
        notify(data.error || "Failed to save social media links");
      }
    } catch (err: any) {
      notify(err.message || "Error saving social links");
    } finally {
      setSavingSettings(false);
    }
  };

  // Mark all notifications read
  const handleMarkAllNotificationsRead = async () => {
    try {
      await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mark_notifications_read" }),
      });
      setUnreadNotificationsCount(0);
      setNotificationsList((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
      notify("All notifications marked as read.");
    } catch {
      setUnreadNotificationsCount(0);
    }
  };

  const notify = (msg: string) => {
    setActionMessage(msg);
    setTimeout(() => setActionMessage(null), 4000);
  };

  // Handlers
  const openNewVacancyModal = () => {
    setEditingVacancyId(null);
    setVacTitle("");
    setVacDept("Engineering");
    setVacCategory("AI & Machine Learning");
    setVacRequiredCount("1");
    setVacExp("2-4 Years");
    setVacLocation("Remote / India");
    setVacSalary("₹6,00,000 - ₹12,00,000 P.A.");
    setVacSummary("");
    setVacRequirements("");
    setNewVacancyModal(true);
  };

  const openEditVacancyModal = (v: any) => {
    setEditingVacancyId(v.id);
    setVacTitle(v.title || "");
    setVacDept(v.department || "Engineering");
    setVacCategory(v.category || v.department || "Engineering");
    setVacRequiredCount(String(v.required_count || 1));
    setVacExp(v.experience || "2-4 Years");
    setVacLocation(v.location || "Remote / India");
    setVacSalary(v.salary_range || "");
    setVacSummary(v.summary || "");
    setVacRequirements(v.requirements || "");
    setNewVacancyModal(true);
  };

  const handleCreateVacancy = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: editingVacancyId ? "update_vacancy" : "add_vacancy",
        id: editingVacancyId || undefined,
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        title: vacTitle,
        department: vacDept,
        category: vacCategory,
        required_count: Number(vacRequiredCount) || 1,
        experience: vacExp,
        location: vacLocation,
        salary_range: vacSalary,
        summary: vacSummary,
        requirements: vacRequirements,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      setNewVacancyModal(false);
      setEditingVacancyId(null);
      setVacTitle("");
      setVacSummary("");
      setVacRequirements("");
      fetchData();
    }
  };

  const handleHrStageAction = async (
    applicantId: number,
    action: "mark_resume_viewed" | "shortlist_candidate" | "reject_candidate",
    extra: Record<string, any> = {}
  ) => {
    setHrBusyId(applicantId);
    try {
      const res = await fetch("/api/hr/recruitment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          applicantId,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
          ...extra,
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify(data.message);
        fetchData();
      } else {
        notify(data.error || "HR action failed.");
      }
    } finally {
      setHrBusyId(null);
    }
  };

  const handleSendInterviewEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interviewModalApp) return;
    setHrBusyId(interviewModalApp.id);
    try {
      const res = await fetch("/api/hr/recruitment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send_interview_email",
          applicantId: interviewModalApp.id,
          interviewDate,
          interviewTime,
          interviewMode,
          interviewLink,
          interviewNotes,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify(data.message);
        setInterviewModalApp(null);
        fetchData();
      } else {
        notify(data.error || "Failed to send interview email.");
      }
    } finally {
      setHrBusyId(null);
    }
  };

  const handleSendConfirmationPdf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmModalApp) return;
    setHrBusyId(confirmModalApp.id);
    try {
      const res = await fetch("/api/hr/recruitment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send_confirmation_with_pdf",
          applicantId: confirmModalApp.id,
          designation: confirmDesignation,
          department: confirmDepartment,
          monthlySalary: Number(confirmMonthlySalary) || 35000,
          joiningDate: confirmJoiningDate,
          workMode: confirmWorkMode,
          notes: confirmNotes,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify(data.message);
        setConfirmModalApp(null);
        fetchData();
      } else {
        notify(data.error || "Failed to send confirmation letter.");
      }
    } finally {
      setHrBusyId(null);
    }
  };

  const handleSelectCandidate = async () => {
    if (!selectCandidateModal) return;
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "select_candidate_and_add_to_team",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        applicantId: selectCandidateModal.id,
        designation: candidateDesignation || selectCandidateModal.vacancy_title,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      setSelectCandidateModal(null);
      fetchData();
    }
  };

  const fetchInvoices = async () => {
    try {
      const res = await fetch("/api/projects/invoices");
      const d = await res.json();
      if (d.invoices) setProjectInvoicesList(d.invoices);
    } catch (err) {
      console.error("Failed to fetch invoices:", err);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalBudget =
      projBudgetType === "monthly"
        ? Number(projMonthlyAmount || 0) * 12
        : Number(projBudget || 0);

    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_project",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        title: projTitle,
        category: projCategory,
        client_name: projClient,
        client_company: projClientCompany || projClient,
        client_email: projClientEmail,
        client_phone: projClientPhone,
        budget_type: projBudgetType,
        monthly_billing_day: Number(projMonthlyBillingDay) || 30,
        monthly_amount: Number(projMonthlyAmount) || 0,
        invoice_description: projInvoiceDescription.trim() || null,
        milestones_data: projBudgetType.includes("milestone") ? projMilestones : null,
        budget: finalBudget,
        description: projDesc,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      setNewProjectModal(false);
      setProjTitle("");
      setProjClient("");
      setProjClientCompany("");
      setProjClientEmail("");
      setProjClientPhone("");
      setProjBudget("");
      setProjMonthlyAmount("10000");
      setProjMonthlyBillingDay("30");
      setProjInvoiceDescription("");
      setProjBudgetType("monthly");
      setProjDesc("");
      fetchData();
      fetchInvoices();
    } else {
      notify(d.message || "Failed to create project");
    }
  };

  // Invoicing & PDF Handlers
  const getMonthlyBillingDaysLeft = (proj: any): number => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (proj?.next_invoice_date) {
      const nextD = new Date(proj.next_invoice_date);
      if (!isNaN(nextD.getTime())) {
        nextD.setHours(0, 0, 0, 0);
        const diff = Math.ceil((nextD.getTime() - today.getTime()) / 86400000);
        return Math.max(0, diff);
      }
    }

    const billingDay = Math.max(1, Math.min(31, Number(proj?.monthly_billing_day || 30)));
    const y = today.getFullYear();
    const m = today.getMonth();
    const lastDayThisMonth = new Date(y, m + 1, 0).getDate();
    const target = new Date(y, m, Math.min(billingDay, lastDayThisMonth));
    if (target.getTime() < today.getTime()) {
      const lastDayNextMonth = new Date(y, m + 2, 0).getDate();
      const nextTarget = new Date(y, m + 1, Math.min(billingDay, lastDayNextMonth));
      return Math.max(0, Math.ceil((nextTarget.getTime() - today.getTime()) / 86400000));
    }
    return Math.max(0, Math.ceil((target.getTime() - today.getTime()) / 86400000));
  };

  const handleOpenGenerateInvoiceModal = (proj: any) => {
    setTargetProjectForInvoice(proj);
    const now = new Date();
    const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const mName = prevMonth.toLocaleString("en-US", { month: "long" }).toUpperCase();
    const billingStr = `${mName} ${prevMonth.getFullYear()}`;
    const defaultAmt = String(proj.monthly_amount || 10000);
    setInvoiceBillingMonth(billingStr);
    setInvoiceCustomAmount(defaultAmt);
    setInvoiceLineItems([
      {
        description:
          proj.invoice_description ||
          `SOFTWARE SUPPORT FOR ${billingStr} ${String(proj.title || "").toUpperCase()}`,
        amount: defaultAmt,
      },
    ]);
    setInvoiceCustomComments("Monthly IT Software Support & Maintenance Retainer SLA");
    setGenerateInvoiceModalOpen(true);
  };

  const handleGenerateMonthlyInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetProjectForInvoice) return;
    setGeneratingInvoice(true);
    const cleanItems = invoiceLineItems
      .map((it) => ({ description: it.description.trim(), amount: Number(it.amount || 0) }))
      .filter((it) => it.description);
    const totalAmt =
      cleanItems.length > 0
        ? cleanItems.reduce((s, it) => s + it.amount, 0)
        : Number(invoiceCustomAmount || 10000);
    try {
      const res = await fetch("/api/projects/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate_monthly_invoice",
          projectId: targetProjectForInvoice.id,
          customMonth: invoiceBillingMonth,
          customAmount: totalAmt,
          customDescription: cleanItems[0]?.description,
          items: cleanItems,
          customComments: invoiceCustomComments,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify(data.message);
        setGenerateInvoiceModalOpen(false);
        fetchData();
        fetchInvoices();
        if (data.invoice) {
          setSelectedInvoiceModal(data.invoice);
        }
      } else {
        notify(data.error || "Failed to generate monthly invoice.");
      }
    } catch (err: any) {
      notify(err.message || "Invoice generation error.");
    } finally {
      setGeneratingInvoice(false);
    }
  };

  const handleRunMonthlyCron = async () => {
    setRunningCron(true);
    try {
      const res = await fetch("/api/projects/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "run_monthly_cron_all",
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify(data.message);
        fetchData();
        fetchInvoices();
      } else {
        notify(data.error || "Failed to run monthly invoice generator.");
      }
    } catch (err: any) {
      notify(err.message || "Cron execution error.");
    } finally {
      setRunningCron(false);
    }
  };

  const handleResendInvoiceEmail = async (
    id: number,
    customItems?: Array<{ description: string; amount: number }>
  ): Promise<boolean> => {
    const inv =
      projectInvoicesList.find((item) => item.id === id) ||
      (selectedInvoiceModal && selectedInvoiceModal.id === id ? selectedInvoiceModal : null);
    const sendCount = Number(inv?.email_send_count || (inv?.email_sent_at ? 1 : 0));
    if (sendCount > 0 && typeof window !== "undefined") {
      const sentDateStr = inv?.email_sent_at
        ? new Date(inv.email_sent_at).toLocaleString("en-IN")
        : "previously";
      const ok = window.confirm(
        `You already sent this invoice on ${sentDateStr} (${sendCount} ${sendCount === 1 ? "time" : "times"}).\n\nDo you want to send it again to ${inv?.client_email || "client"}?`
      );
      if (!ok) return false;
    }
    try {
      const res = await fetch("/api/projects/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "resend_email",
          id,
          items: customItems,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify(data.message);
        fetchInvoices();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const handleUpdateInvoiceStatus = async (id: number, status: string) => {
    try {
      const res = await fetch("/api/projects/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_status",
          id,
          status,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify(data.message);
        fetchInvoices();
      }
    } catch {
      notify("Failed to update status");
    }
  };

  const handleDeleteInvoice = async (id: number) => {
    if (!confirm("Are you sure you want to delete this invoice?")) return;
    try {
      const res = await fetch("/api/projects/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete_invoice",
          id,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify(data.message);
        fetchInvoices();
      }
    } catch {
      notify("Failed to delete invoice");
    }
  };

  const handleAssignProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "assign_project_employee",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        project_id: assignProjectId,
        user_id: assignUserId,
        role_in_project: assignRole,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      setAssignProjectModal(false);
      fetchData();
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const assignedUser = usersList.find((u) => u.id === Number(taskAssignedTo));
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_task",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        project_id: taskProjectId,
        title: taskTitle,
        assigned_to: taskAssignedTo,
        assigned_name: assignedUser ? `${assignedUser.first_name} ${assignedUser.last_name}` : "Team Member",
        priority: taskPriority,
        due_date: taskDueDate,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      setNewTaskModal(false);
      setTaskTitle("");
      fetchData();
    }
  };

  const handleOpenEditTask = (t: any) => {
    setEditTaskModal(t);
    setEditTaskTitle(t.title || "");
    setEditTaskProjectId(t.project_id || "");
    setEditTaskAssignedTo(t.assigned_to || "");
    setEditTaskPriority(t.priority || "medium");
    setEditTaskStatus(t.status || "todo");
    setEditTaskDueDate(t.due_date ? t.due_date.slice(0, 10) : "");
    setEditTaskDesc(t.description || "");
  };

  const handleAcceptTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptTaskModal || !acceptCompletionDate) return;
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "accept_task",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Team Member",
        id: acceptTaskModal.id,
        acceptedCompletionDate: acceptCompletionDate,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      setAcceptTaskModal(null);
      setAcceptCompletionDate("");
      fetchData();
    } else {
      alert(d.message || "Failed to accept task");
    }
  };

  const handleCompleteTaskWithZip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!completeTaskModal || !completeDate || !completeDesc || !completeZipFile) {
      alert("Please enter completion date, description, and attach a .zip file.");
      return;
    }
    setCompletingTask(true);
    setCompleteUploadProgress(0);
    setCompleteWaitSeconds(0);
    const waitTimer = setInterval(() => {
      setCompleteWaitSeconds((s) => s + 1);
    }, 1000);

    try {
      const fd = new FormData();
      fd.append("taskId", String(completeTaskModal.id));
      fd.append("completionDate", completeDate);
      fd.append("completionDescription", completeDesc);
      fd.append("zipFile", completeZipFile);
      if (currentUser?.id) fd.append("userId", String(currentUser.id));
      fd.append("userName", currentUser?.name || "Team Member");

      const d: any = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/tasks/complete", true);
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) {
            const pct = Math.min(100, Math.round((ev.loaded / ev.total) * 100));
            setCompleteUploadProgress(pct);
          }
        };
        xhr.onload = () => {
          try {
            resolve(JSON.parse(xhr.responseText || "{}"));
          } catch {
            reject(new Error(`Server error (${xhr.status})`));
          }
        };
        xhr.onerror = () => reject(new Error("Network error during upload"));
        xhr.send(fd);
      });

      if (d.success) {
        notify(d.message);
        setCompleteTaskModal(null);
        setCompleteDesc("");
        setCompleteZipFile(null);
        fetchData();
      } else {
        alert(d.message || "Failed to complete task");
      }
    } catch (err: any) {
      alert(err?.message || "Failed to complete task");
    } finally {
      clearInterval(waitTimer);
      setCompletingTask(false);
    }
  };

  const handleSendDailyTaskReminder = async () => {
    setSendingTaskReminder(true);
    try {
      const res = await fetch("/api/tasks/daily-reminder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ force: true }),
      });
      const d = await res.json();
      if (d.success) {
        notify(`9:00 AM Pending Task Digest sent to ${d.usersNotified} user(s) (${d.tasksCount} tasks).`);
      } else {
        alert(d.message || "Failed to send daily task reminder.");
      }
    } finally {
      setSendingTaskReminder(false);
    }
  };

  const handleAiSuggestYoutube = async () => {
    setYtAiLoading(true);
    try {
      const res = await fetch("/api/youtube-videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ai_suggest",
          youtubeUrl: ytUrlInput,
          topic: ytTitleInput || ytUrlInput,
        }),
      });
      const d = await res.json();
      if (d.success && d.suggestion) {
        setYtTitleInput(d.suggestion.title || "");
        setYtDescInput(d.suggestion.description || "");
        if (d.suggestion.category) setYtCategoryInput(d.suggestion.category);
        notify("AI generated business-focused YouTube title and description!");
      }
    } finally {
      setYtAiLoading(false);
    }
  };

  const handleAddYoutubeVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ytUrlInput || !ytTitleInput) {
      alert("Please enter a YouTube URL and Title.");
      return;
    }
    setYtAdding(true);
    try {
      const res = await fetch("/api/youtube-videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add",
          youtubeUrl: ytUrlInput,
          title: ytTitleInput,
          description: ytDescInput,
          category: ytCategoryInput,
          isFeatured: ytShowOnFrontend,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const d = await res.json();
      if (d.success) {
        notify(d.message);
        setYtUrlInput("");
        setYtTitleInput("");
        setYtDescInput("");
        fetchData();
      } else {
        alert(d.message || "Failed to add YouTube video");
      }
    } finally {
      setYtAdding(false);
    }
  };

  const handleToggleYoutubeFeatured = async (id: number, currentVal: boolean) => {
    const res = await fetch("/api/youtube-videos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "toggle_featured",
        id,
        isFeatured: !currentVal,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      fetchData();
    }
  };

  const handleDeleteYoutubeVideo = async (id: number) => {
    if (!confirm("Remove this YouTube video from your website?")) return;
    const res = await fetch("/api/youtube-videos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", id }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      fetchData();
    }
  };

  const handleAddMonitoredSite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSiteName || !newSiteUrl) return;
    const res = await fetch("/api/site-monitor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_site",
        siteName: newSiteName,
        baseUrl: newSiteUrl,
        clientName: newClientName,
        clientEmail: newClientEmail,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      setNewSiteName("");
      setNewSiteUrl("");
      setNewClientName("");
      setNewClientEmail("");
      fetchData();
    } else {
      alert(d.message || "Failed to add website");
    }
  };

  const handleRunSiteAudit = async (siteId?: number) => {
    setRunningSiteAudit(true);
    try {
      const res = await fetch("/api/site-monitor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "run_audit",
          siteId,
          recipientEmail: "vagheladevr@gmail.com",
        }),
      });
      const d = await res.json();
      if (d.success) {
        notify(d.message);
        fetchData();
      } else {
        alert(d.message || "Audit failed");
      }
    } finally {
      setRunningSiteAudit(false);
    }
  };

  const handleDeleteMonitoredSite = async (id: number) => {
    if (!confirm("Remove this client website from monitoring?")) return;
    const res = await fetch("/api/site-monitor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_site", id }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      fetchData();
    }
  };

  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTaskModal) return;
    const assignedUser = usersList.find((u) => u.id === Number(editTaskAssignedTo));
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_task",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        id: editTaskModal.id,
        project_id: editTaskProjectId,
        title: editTaskTitle,
        assigned_to: editTaskAssignedTo,
        assigned_name: assignedUser
          ? `${assignedUser.first_name} ${assignedUser.last_name}`
          : editTaskModal.assigned_name || "Team Member",
        priority: editTaskPriority,
        status: editTaskStatus,
        due_date: editTaskDueDate,
        description: editTaskDesc,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      setEditTaskModal(null);
      fetchData();
    } else {
      alert(d.message || "Failed to update task");
    }
  };

  const handleDeleteTask = async (id: number) => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "delete_task",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        id,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message || "Task deleted successfully");
      fetchData();
    } else {
      alert(d.message || "Failed to delete task");
    }
  };

  const handleDailyUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentProj = projects.find((p) => p.id === Number(updateProjectId));
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_daily_update",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Employee",
        project_id: updateProjectId,
        project_title: currentProj ? currentProj.title : "Project Deliverable",
        employee_id: currentUser?.id || 1,
        employee_name: currentUser?.name || "Developer",
        work_done: updateWorkDone,
        hours_spent: updateHours,
        blockers: updateBlockers,
        next_plan: updateNextPlan,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      setUpdateWorkDone("");
      setUpdateBlockers("");
      setUpdateNextPlan("");
      fetchData();
    }
  };

  const handleScheduleWish = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "schedule_wish",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        recipient_name: wishName,
        recipient_email: wishEmail,
        event_type: wishType,
        event_date: wishDate,
        send_timing: wishTiming,
        custom_message: wishMessage,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      setWishModal(false);
      fetchData();
    }
  };

  const handleOpenEditWish = (w: any) => {
    setEditWishModal(w);
    setEditWishRecipientName(w.recipient_name || "");
    setEditWishRecipientEmail(w.recipient_email || "");
    setEditWishEventType(w.event_type || "birthday");
    setEditWishEventDate(
      w.event_date
        ? typeof w.event_date === "string"
          ? w.event_date.slice(0, 10)
          : new Date(w.event_date).toISOString().slice(0, 10)
        : ""
    );
    setEditWishSendTiming(w.send_timing || "same_day_7am");
    setEditWishCustomMessage(w.custom_message || "");
  };

  const handleUpdateWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editWishModal) return;
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_wish",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        id: editWishModal.id,
        recipient_name: editWishRecipientName,
        recipient_email: editWishRecipientEmail,
        event_type: editWishEventType,
        event_date: editWishEventDate,
        send_timing: editWishSendTiming,
        custom_message: editWishCustomMessage,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message || "Celebration wish updated successfully");
      setEditWishModal(null);
      fetchData();
    } else {
      alert(d.message || "Failed to update wish");
    }
  };

  const handleDeleteWish = async (id: number) => {
    if (!confirm("Are you sure you want to delete this scheduled wish?")) return;
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "delete_wish",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        id,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message || "Wish deleted successfully");
      fetchData();
    } else {
      alert(d.message || "Failed to delete wish");
    }
  };

  const handleInstantWish = async (u: any, type: string) => {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "send_wish_now",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        recipient_name: `${u.first_name} ${u.last_name}`,
        recipient_email: u.email,
        event_type: type,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      fetchData();
    }
  };

  const handleCreatePromotion = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_promotion",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        subject: promoSubject,
        target_audience: promoAudience,
        event_date: promoDate,
        content_html: promoContent,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      setPromoModal(false);
      setPromoSubject("");
      setPromoContent("");
      fetchData();
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_note",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        title: noteTitle,
        note_content: noteContent,
        due_date: noteDueDate,
        reminder_frequency: noteFrequency,
        notify_email: noteEmail,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      setNoteModal(false);
      setNoteTitle("");
      setNoteContent("");
      fetchData();
    }
  };

  const handleAddDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_domain_quotation",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        domain_name: domName,
        client_name: domClientName,
        client_email: domClientEmail,
        client_phone: domClientPhone,
        register_date: domRegisterDate,
        duration_years: domDuration,
        quotation_amount: domQuoteAmount,
        hosting_plan_id: domHostingPlanId,
        hosting_plan_name: domHostingPlanName,
        hosting_plan_price: domHostingPlanPrice,
        hosting_plan_details: {
          plan: domHostingPlanName,
          price: domHostingPlanPrice,
          duration: `${domDuration} Year(s)`,
        },
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      setDomainModal(false);
      setDomName("");
      setDomClientName("");
      setDomClientEmail("");
      fetchData();
    }
  };

  // Team Member Handlers
  const handleOpenAddTeamModal = () => {
    setEditingMemberId(null);
    setMemberFirstName("");
    setMemberSurname("");
    setMemberRole("Senior Full-Stack Engineer");
    setMemberCategory("senior-programmer");
    setMemberExperience("10 Years Experience");
    setMemberExperienceYears("10");
    setMemberEmail("");
    setMemberPhone("");
    setMemberBio("");
    setMemberSkills("Next.js 15, TypeScript, Node.js, MySQL");
    setMemberPhotoUrl("/img/team/leader-1.jpg");
    setMemberResumeUrl("");
    setMemberRegisterDate(new Date().toISOString().slice(0, 10));
    setMemberLastJoiningDate(new Date().toISOString().slice(0, 10));
    setMemberLinkedinUrl("https://www.linkedin.com/in/xpert-web-solution-inc-52373184/");
    setMemberGithubUrl("https://github.com/vagheladev");
    setMemberTwitterUrl("https://x.com/xpertwebsol");
    setMemberPortfolioUrl("https://www.xpertwebsolution.com/projects");
    setMemberAiKeywords("");
    setMemberTopReview("");
    setMemberRating("4.9");
    setMemberSalaryMonthly("35000");
    setMemberDisplayOrder(String(teamMembersList.length + 1));
    setTeamModalOpen(true);
  };

  const handleOpenEditTeamModal = (m: any) => {
    setEditingMemberId(m.id);
    setMemberFirstName(m.first_name || m.name?.split(" ")[0] || "");
    setMemberSurname(m.surname || m.name?.split(" ").slice(1).join(" ") || "");
    setMemberRole(m.role || m.designation || "Senior Engineer");
    setMemberCategory(m.category || "senior-programmer");
    setMemberExperience(m.experience || "10 Years Experience");
    setMemberExperienceYears(String(m.experience_years || 10));
    setMemberEmail(m.email || "");
    setMemberPhone(m.phone || "");
    setMemberBio(m.bio || "");
    setMemberSkills(Array.isArray(m.skills) ? m.skills.join(", ") : m.skills || "");
    setMemberPhotoUrl(m.photo_url || "/img/team/leader-1.jpg");
    setMemberResumeUrl(m.resume_url || "");
    setMemberRegisterDate(
      m.register_date ? new Date(m.register_date).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10)
    );
    setMemberLastJoiningDate(
      m.last_joining_date ? new Date(m.last_joining_date).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10)
    );
    setMemberLinkedinUrl(m.linkedin_url || "https://www.linkedin.com/in/xpert-web-solution-inc-52373184/");
    setMemberGithubUrl(m.github_url || "");
    setMemberTwitterUrl(m.twitter_url || "");
    setMemberPortfolioUrl(m.portfolio_url || "");
    setMemberAiKeywords(m.ai_keywords || "");
    setMemberTopReview(m.top_review || "");
    setMemberRating(String(m.rating || 4.9));
    setMemberSalaryMonthly(String(m.salary_monthly || 35000));
    setMemberDisplayOrder(String(m.display_order || 1));
    setTeamModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: "photo" | "resume") => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (type === "photo") setUploadingPhoto(true);
    else setUploadingResume(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", type);

      const res = await fetch("/api/team/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success && data.url) {
        if (type === "photo") {
          setMemberPhotoUrl(data.url);
          notify(`Photo uploaded: ${data.fileName}`);
        } else {
          setMemberResumeUrl(data.url);
          notify(`Resume/CV uploaded: ${data.fileName}`);
        }
      } else {
        notify(data.error || "Upload failed");
      }
    } catch (err: any) {
      notify("Failed to upload: " + err.message);
    } finally {
      if (type === "photo") setUploadingPhoto(false);
      else setUploadingResume(false);
    }
  };

  const handleSaveTeamMember = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: editingMemberId ? "update" : "create",
          id: editingMemberId,
          first_name: memberFirstName,
          surname: memberSurname,
          role: memberRole,
          category: memberCategory,
          experience: memberExperience,
          experience_years: Number(memberExperienceYears) || 10,
          email: memberEmail || undefined,
          phone: memberPhone || undefined,
          bio: memberBio,
          skills: memberSkills,
          photo_url: memberPhotoUrl,
          resume_url: memberResumeUrl || null,
          register_date: memberRegisterDate,
          last_joining_date: memberLastJoiningDate,
          linkedin_url: memberLinkedinUrl,
          github_url: memberGithubUrl || null,
          twitter_url: memberTwitterUrl || null,
          portfolio_url: memberPortfolioUrl || null,
          ai_keywords: memberAiKeywords || undefined,
          top_review: memberTopReview || undefined,
          rating: Number(memberRating) || 4.9,
          salary_monthly: Number(memberSalaryMonthly) || 35000,
          display_order: Number(memberDisplayOrder) || 1,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify(data.message);
        setTeamModalOpen(false);
        fetchData();
      } else {
        notify(data.error || "Save failed");
      }
    } catch (err: any) {
      notify("Error saving team member: " + err.message);
    }
  };

  const handleToggleTeamMember = async (id: number) => {
    try {
      const res = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle",
          id,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify(data.message);
        fetchData();
      }
    } catch (err: any) {
      notify("Error toggling status: " + err.message);
    }
  };

  const handleDeleteTeamMember = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to remove ${name} from the engineering team roster?`)) return;
    try {
      const res = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete",
          id,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify(data.message);
        fetchData();
      }
    } catch (err: any) {
      notify("Error deleting member: " + err.message);
    }
  };

  const handleUpdateSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_seo_smo",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        page_key: "home",
        meta_title: seoMetaTitle,
        meta_description: seoMetaDesc,
        meta_keywords: seoMetaKeywords,
        google_analytics_id: seoAnalyticsId,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      fetchData();
    }
  };

  const handleUpdateUserPermissions = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!permModalUser) return;
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_user_permissions",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        targetUserId: permModalUser.id,
        role: permRole,
        permissions: {
          can_view: permCanView,
          can_create: permCanCreate,
          can_update: permCanUpdate,
          can_delete: permCanDelete,
          modules: permRole === "admin" ? ["*"] : permModules,
        },
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      setPermModalUser(null);
      fetchData();
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFirstName || !newEmail || !newPassword) {
      alert("First Name, Email, and Password are required.");
      return;
    }
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_user",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        firstName: newFirstName,
        lastName: newLastName,
        email: newEmail,
        mobile: newMobile,
        password: newPassword,
        role: newRole,
        status: newStatus,
        birthdate: newBirthdate,
        anniversary_date: newAnniversary,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message || "User created successfully");
      setNewUserModal(false);
      setNewFirstName("");
      setNewLastName("");
      setNewEmail("");
      setNewMobile("");
      setNewPassword("");
      fetchData();
    } else {
      alert(d.message || "Failed to create user");
    }
  };

  const handleOpenEditUser = (u: any) => {
    setEditUserModal(u);
    setEditUserFirstName(u.first_name || "");
    setEditUserLastName(u.last_name || "");
    setEditUserEmail(u.email || "");
    setEditUserMobile(u.mobile || "");
    setEditUserPassword("");
    setEditUserRole(u.role || "employee");
    setEditUserStatus(u.status || "active");
    setEditUserBirthdate(
      u.birthdate
        ? typeof u.birthdate === "string"
          ? u.birthdate.slice(0, 10)
          : new Date(u.birthdate).toISOString().slice(0, 10)
        : ""
    );
    setEditUserAnniversary(
      u.anniversary_date
        ? typeof u.anniversary_date === "string"
          ? u.anniversary_date.slice(0, 10)
          : new Date(u.anniversary_date).toISOString().slice(0, 10)
        : ""
    );
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUserModal) return;
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_user",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        id: editUserModal.id,
        firstName: editUserFirstName,
        lastName: editUserLastName,
        email: editUserEmail,
        mobile: editUserMobile,
        password: editUserPassword,
        role: editUserRole,
        status: editUserStatus,
        birthdate: editUserBirthdate,
        anniversary_date: editUserAnniversary,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message || "User updated successfully");
      setEditUserModal(null);
      fetchData();
    } else {
      alert(d.message || "Failed to update user");
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (id === 1) {
      alert("Primary administrator account cannot be deleted.");
      return;
    }
    if (!confirm("Are you sure you want to permanently delete this user account?")) return;
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "delete_user",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        id,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message || "User account deleted successfully");
      fetchData();
    } else {
      alert(d.message || "Failed to delete user");
    }
  };

  const handleToggleUserStatus = async (id: number, currentStatus?: string) => {
    const nextStatus = currentStatus === "inactive" ? "active" : "inactive";
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "toggle_user_status",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        id,
        status: nextStatus,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message || "User status updated");
      fetchData();
    } else {
      alert(d.message || "Failed to update status");
    }
  };

  const handleDeleteRecord = async (table: string, recordId: number) => {
    if (!confirm(`Are you sure you want to delete this record #${recordId}? This action is permanent and logged in the audit trail.`)) {
      return;
    }
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "delete_record",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        table,
        recordId,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      fetchData();
    }
  };

  // Hero Dynamic Headlines Handlers
  const handleOpenAddHeroModal = () => {
    setEditingHeroId(null);
    setHeroBadge("Next-Gen AI & Enterprise Software Engineering • High-Speed Web Hosting");
    setHeroTitlePrefix("Engineering Intelligent ");
    setHeroTitleHighlight("Digital Solutions.");
    setHeroSubtitle("");
    setHeroCtaPrimaryText("Start Your Project");
    setHeroCtaPrimaryLink("/contact");
    setHeroCtaSecondaryText("Explore Web Hosting");
    setHeroCtaSecondaryLink("/hosting");
    setHeroDisplayOrder(String(heroHeadlines.length + 1));
    setHeroModalOpen(true);
  };

  const handleOpenEditHeroModal = (item: any) => {
    setEditingHeroId(item.id);
    setHeroBadge(item.badge_text || "");
    setHeroTitlePrefix(item.title_prefix || "");
    setHeroTitleHighlight(item.title_highlight || "");
    setHeroSubtitle(item.subtitle || "");
    setHeroCtaPrimaryText(item.cta_primary_text || "Start Your Project");
    setHeroCtaPrimaryLink(item.cta_primary_link || "/contact");
    setHeroCtaSecondaryText(item.cta_secondary_text || "Explore Web Hosting");
    setHeroCtaSecondaryLink(item.cta_secondary_link || "/hosting");
    setHeroDisplayOrder(String(item.display_order || 1));
    setHeroModalOpen(true);
  };

  const handleSaveHeroHeadline = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/hero-headlines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: editingHeroId ? "update" : "create",
          id: editingHeroId,
          badge_text: heroBadge,
          title_prefix: heroTitlePrefix,
          title_highlight: heroTitleHighlight,
          subtitle: heroSubtitle,
          cta_primary_text: heroCtaPrimaryText,
          cta_primary_link: heroCtaPrimaryLink,
          cta_secondary_text: heroCtaSecondaryText,
          cta_secondary_link: heroCtaSecondaryLink,
          display_order: Number(heroDisplayOrder) || 1,
          actorName: currentUser?.firstName || "Admin",
          actorId: currentUser?.id || 1,
        }),
      });
      const d = await res.json();
      if (d.success) {
        notify(d.message);
        setHeroModalOpen(false);
        fetchData();
      } else {
        alert(d.message || "Failed to save headline");
      }
    } catch (err: any) {
      alert(err.message || "Network error");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleHeroActive = async (id: number) => {
    try {
      const res = await fetch("/api/hero-headlines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle",
          id,
          actorName: currentUser?.firstName || "Admin",
          actorId: currentUser?.id || 1,
        }),
      });
      const d = await res.json();
      if (d.success) {
        notify("Headline status toggled.");
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteHeroHeadline = async (id: number) => {
    if (!confirm("Are you sure you want to delete this hero headline variation?")) return;
    try {
      const res = await fetch("/api/hero-headlines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete",
          id,
          actorName: currentUser?.firstName || "Admin",
          actorId: currentUser?.id || 1,
        }),
      });
      const d = await res.json();
      if (d.success) {
        notify("Hero headline deleted.");
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Hosting Plan Backend Handlers (xwsai_db.hosting_plans)
  const handleOpenAddPlanModal = () => {
    setEditingPlanId(null);
    setPlanSlug("");
    setPlanName("");
    setPlanTagline("Best value for established companies, corporate portals, and growing platforms.");
    setPlanPriceAnnual("14999");
    setPlanOriginalPrice("18999");
    setPlanBadge("MOST POPULAR");
    setPlanPopular(false);
    setPlanDomainInclusion("Free 1st Year Domain Included (or custom domain)");
    setPlanSslCdnFeature("Cloudflare CDN & Free SSL Certificate");
    setPlanStorage("5 GB High-Speed NVMe SSD");
    setPlanBandwidth("High-Bandwidth 1 Gbps Port");
    setPlanEmailAccounts("3 Custom Business Emails");
    setPlanDatabases("5 MySQL Databases");
    setPlanSsl("Free Wildcard SSL Certificate");
    setPlanBackup("Weekly Automated Cloud Backups");
    setPlanSupport("Priority 24-Hour Resolution Support");
    setPlanUptime("99.95% High-Availability Uptime");
    setPlanFeaturesText(
      "Free 1st Year Domain Included\nCloudflare CDN & Free SSL Certificate\nStandard Plan (Cloud Hosting) Architecture\nHost Up to 3 Domains / Websites\n5 GB Ultra-Fast NVMe SSD Storage\n3 Custom Corporate Webmail Accounts\nFree Automated SSL Renewal\nWeekly Backups with 1-Click Restore\nWordPress & Node.js 1-Click Staging"
    );
    setPlanImage("/img/hosting/standard-hosting.jpg");
    setPlanDisplayOrder(String(hostingPlansList.length + 1));
    setPlanModalOpen(true);
  };

  const handleOpenEditPlanModal = (p: any) => {
    setEditingPlanId(p.dbId || p.id);
    setPlanSlug(p.plan_id || p.id);
    setPlanName(p.name);
    setPlanTagline(p.tagline || "");
    setPlanPriceAnnual(String(p.priceAnnual || 14999));
    setPlanOriginalPrice(p.originalPriceAnnual ? String(p.originalPriceAnnual) : "");
    setPlanBadge(p.badge || "");
    setPlanPopular(Boolean(p.popular));
    setPlanDomainInclusion(p.domainInclusion || "Domain Registration Available");
    setPlanSslCdnFeature(p.sslCdnFeature || "Cloudflare CDN & Free SSL Certificate");
    setPlanStorage(p.storage || "5 GB High-Speed NVMe SSD");
    setPlanBandwidth(p.bandwidth || "High-Bandwidth 1 Gbps Port");
    setPlanEmailAccounts(p.emailAccounts || "3 Custom Business Emails");
    setPlanDatabases(p.databases || "5 MySQL Databases");
    setPlanSsl(p.ssl || "Free Wildcard SSL Certificate");
    setPlanBackup(p.backup || "Weekly Automated Cloud Backups");
    setPlanSupport(p.support || "Priority 24-Hour Resolution Support");
    setPlanUptime(p.uptime || "99.95% High-Availability Uptime");
    setPlanFeaturesText(Array.isArray(p.features) ? p.features.join("\n") : String(p.features || ""));
    setPlanImage(p.image || "/img/hosting/standard-hosting.jpg");
    setPlanDisplayOrder(String(p.display_order || 1));
    setPlanModalOpen(true);
  };

  const handleSaveHostingPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/hosting-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: editingPlanId ? "update" : "create",
          id: editingPlanId,
          plan_id: planSlug,
          name: planName,
          tagline: planTagline,
          price_annual: Number(planPriceAnnual) || 14999,
          original_price_annual: planOriginalPrice ? Number(planOriginalPrice) : null,
          badge: planBadge,
          popular: planPopular,
          domain_inclusion: planDomainInclusion,
          ssl_cdn_feature: planSslCdnFeature,
          storage: planStorage,
          bandwidth: planBandwidth,
          email_accounts: planEmailAccounts,
          databases_count: planDatabases,
          ssl_certificate: planSsl,
          backup_frequency: planBackup,
          support_level: planSupport,
          uptime_sla: planUptime,
          features: planFeaturesText.split("\n").map((f) => f.trim()).filter(Boolean),
          image: planImage,
          display_order: Number(planDisplayOrder) || 1,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const d = await res.json();
      if (d.success) {
        notify(d.message);
        setPlanModalOpen(false);
        fetchData();
        reloadHostingPlans();
      } else {
        alert(d.error || "Failed to save hosting plan");
        notify(d.error || "Failed to save hosting plan");
      }
    } catch (err: any) {
      notify("Error saving plan: " + err.message);
    }
  };

  const handleToggleHostingPlan = async (id: number) => {
    try {
      const res = await fetch("/api/hosting-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle",
          id,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const d = await res.json();
      if (d.success) {
        notify(d.message);
        fetchData();
        reloadHostingPlans();
      } else {
        notify(d.error || "Failed to toggle plan");
      }
    } catch (err: any) {
      notify("Error toggling plan: " + err.message);
    }
  };

  const handleDeleteHostingPlan = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete hosting plan "${name}" from the database?`)) return;
    try {
      const res = await fetch("/api/hosting-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete",
          id,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const d = await res.json();
      if (d.success) {
        notify(d.message);
        fetchData();
        reloadHostingPlans();
      } else {
        alert(d.error || "Failed to delete hosting plan");
        notify(d.error || "Failed to delete hosting plan");
      }
    } catch (err: any) {
      notify("Error deleting plan: " + err.message);
    }
  };

  // Labeled Sidebar Menu Groups (click label to open that group's menu bar, then select tab)
  const sidebarGroups: Array<{
    id: string;
    label: string;
    icon: any;
    badge?: string | number | null;
    items: Array<{ id: TabType; label: string; icon: any; badge?: string | number | null }>;
  }> = [
    {
      id: "dashboard_brand",
      label: "Dashboard & Brand",
      icon: LayoutDashboard,
      items: [
        { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard, badge: null },
        { id: "hero", label: "Hero Dynamic Headlines", icon: Sparkles, badge: heroHeadlines.length > 0 ? heroHeadlines.length : "5" },
        { id: "team", label: "Engineering Team Roster", icon: Users2, badge: teamMembersList.length },
      ],
    },
    {
      id: "crm_revenue",
      label: "CRM & Revenue",
      icon: UserCheck,
      items: [
        { id: "crm_leads", label: "Customer Enquiries & CRM", icon: UserCheck, badge: "CRM" },
        { id: "revenue_billing", label: "Revenue & Client Subscriptions", icon: CreditCard, badge: "Billing" },
        { id: "hosting_plans", label: "Hosting & Domain Plans", icon: Server, badge: hostingPlansList.length },
        { id: "domains", label: "Domains & Quotation Builder", icon: Globe, badge: domains.length },
      ],
    },
    {
      id: "projects_ops",
      label: "Projects & Operations",
      icon: FolderKanban,
      items: [
        { id: "projects", label: "Our Projects & Assignments", icon: FolderKanban, badge: projects.length },
        { id: "tasks", label: "Task Allocations", icon: CheckSquare, badge: tasks.length },
        { id: "daily_updates", label: "Daily Project Updates", icon: Clock, badge: dailyUpdates.length },
        { id: "project_files", label: "Project Documents & Photos", icon: FolderArchive, badge: "Media" },
        { id: "notes", label: "Follow-up Notes & Reminders", icon: StickyNote, badge: notes.length },
      ],
    },
    {
      id: "hr_finance",
      label: "HR & Finance",
      icon: Briefcase,
      items: [
        { id: "vacancies", label: "HR, Vacancies & Hiring", icon: Briefcase, badge: applicants.length > 0 ? applicants.length : null },
        { id: "salary_slips", label: "Monthly Salary Slips", icon: FileText, badge: "PDF" },
        { id: "expenses", label: "Daily Expenses & Bank Ledger", icon: Receipt, badge: "₹" },
        { id: "wishes", label: "Birthday & Anniversary Wishes", icon: Gift, badge: wishesList.length },
        { id: "promotions", label: "Promotional Event Emails", icon: Mail, badge: null },
      ],
    },
    {
      id: "seo_ai_growth",
      label: "SEO, AI & Marketing",
      icon: TrendingUp,
      items: [
        { id: "seo_growth", label: "SEO & Organic Growth", icon: Globe2, badge: "Phase 3" },
        { id: "seo_intel", label: "AI SEO, SMO & Competitor Intel", icon: TrendingUp, badge: "Phase 4" },
        { id: "ai_marketing", label: "AI Marketing Automation", icon: Sparkles, badge: "Phase 3" },
        { id: "technology_insights", label: "Technology Insights & Blog", icon: BookOpen, badge: "Phase 3" },
        { id: "youtube_videos", label: "YouTube Growth & Videos", icon: Youtube, badge: youtubeVideos.filter((v) => v.is_featured).length || "AI" },
        { id: "site_monitor", label: "Site Health & 11 PM Audit", icon: ShieldCheck, badge: monitoredSites.length || "11PM" },
        { id: "seo", label: "SEO, SMO & Marketing Tools", icon: Share2, badge: null },
      ],
    },
    {
      id: "settings_group",
      label: "Settings",
      icon: Settings,
      items: [
        { id: "settings", label: "System Settings & Config", icon: Settings, badge: "⚙" },
        { id: "backup_restore", label: "Backup & Restore", icon: Database, badge: "12AM" },
        { id: "menu_manager", label: "Menu & Submenu Manager", icon: Menu, badge: "AI SEO" },
        { id: "front_effect", label: "Front Effect", icon: Sparkles, badge: "ON/OFF" },
        { id: "users", label: "User Roles & Permissions", icon: ShieldCheck, badge: usersList.length },
        { id: "audit", label: "System Audit & Change Logs", icon: History, badge: null },
      ],
    },
  ];

  const rawUserPerms = (currentUser as any)?.permissions || {};
  const parsedUserModules: string[] = Array.isArray(rawUserPerms?.modules)
    ? rawUserPerms.modules
    : [];
  const isFullAdmin =
    currentUser?.role === "admin" || parsedUserModules.includes("*");
  const hasAnyWorkspaceAccess =
    isFullAdmin ||
    (currentUser as any)?.role === "employee" ||
    parsedUserModules.length > 0;

  const canAccessModule = (moduleId: string): boolean => {
    if (moduleId === "backup_restore") return isFullAdmin;
    if (isFullAdmin) return true;
    if (parsedUserModules.length > 0) return parsedUserModules.includes(moduleId);
    return ["tasks", "daily_updates", "projects"].includes(moduleId);
  };

  const visibleSidebarGroups = sidebarGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => canAccessModule(item.id)),
    }))
    .filter((group) => group.items.length > 0);

  const findGroupForTab = (tab: TabType): string => {
    const found = visibleSidebarGroups.find((g) => g.items.some((i) => i.id === tab));
    return found ? found.id : (visibleSidebarGroups[0]?.id || "dashboard_brand");
  };

  const handleSelectAdminTab = (tab: TabType) => {
    if (!canAccessModule(tab)) return;
    setActiveTab(tab);
    setOpenMenuGroup(findGroupForTab(tab));
  };

  const activeGroupObj =
    visibleSidebarGroups.find((g) => g.id === openMenuGroup) ||
    visibleSidebarGroups.find((g) => g.items.some((i) => i.id === activeTab)) ||
    visibleSidebarGroups[0] ||
    sidebarGroups[0];

  useEffect(() => {
    if (!currentUser || !hasAnyWorkspaceAccess) return;
    if (!canAccessModule(activeTab)) {
      const firstItem = visibleSidebarGroups[0]?.items?.[0]?.id;
      if (firstItem) {
        setActiveTab(firstItem);
        setOpenMenuGroup(visibleSidebarGroups[0].id);
      }
    }
  }, [currentUser, activeTab]);

  if (!isMounted) {
    return (
      <div className="min-h-screen bg-[#030611] text-slate-100 flex items-center justify-center p-4">
        <div className="flex items-center gap-3 text-slate-400 font-mono text-xs">
          <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
          <span>Loading Administrative Command Center...</span>
        </div>
      </div>
    );
  }

  // If not authenticated or has no workspace access, show secure gateway prompt
  if (!currentUser || !hasAnyWorkspaceAccess) {
    return (
      <div className="min-h-screen bg-[#030611] text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full p-8 rounded-3xl bg-[#070b18] border border-blue-900/60 shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center mx-auto text-blue-400">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-blue-400 font-bold bg-blue-950/80 px-3 py-1 rounded-full border border-blue-800">
              Admin Access Guard
            </span>
            <h2 className="text-2xl font-bold text-black mt-2">Administrative Console Locked</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              This backend command center is strictly restricted. No one can log in with standard credentials without the Administrative Master Security Key.
            </p>
          </div>
          <div className="pt-2 flex flex-col gap-3">
            <Link
              href="/admin/login"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2"
            >
              <span>Unlock at Secure Admin Gateway</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/"
              className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
            >
              &larr; Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isCustomThemeActive =
    adminTheme.presetId !== "executive-light" ||
    adminTheme.headerBg.toLowerCase() !== DEFAULT_ADMIN_THEME.headerBg ||
    adminTheme.headerText.toLowerCase() !== DEFAULT_ADMIN_THEME.headerText ||
    adminTheme.sidebarBg.toLowerCase() !== DEFAULT_ADMIN_THEME.sidebarBg ||
    adminTheme.sidebarText.toLowerCase() !== DEFAULT_ADMIN_THEME.sidebarText ||
    adminTheme.mainBg.toLowerCase() !== DEFAULT_ADMIN_THEME.mainBg ||
    adminTheme.accentColor.toLowerCase() !== DEFAULT_ADMIN_THEME.accentColor ||
    adminTheme.customFontEnabled;

  return (
    <div
      className="admin-light-theme min-h-screen bg-slate-50 text-slate-900 flex flex-col"
      data-theme-custom={isCustomThemeActive ? "true" : "false"}
      data-header-dark={isCustomThemeActive && isDarkHexColor(adminTheme.headerBg) ? "true" : "false"}
      data-sidebar-dark={isCustomThemeActive && isDarkHexColor(adminTheme.sidebarBg) ? "true" : "false"}
      data-custom-font={adminTheme.customFontEnabled ? "true" : "false"}
      style={
        {
          "--admin-header-bg": adminTheme.headerBg,
          "--admin-header-text": adminTheme.headerText,
          "--admin-sidebar-bg": adminTheme.sidebarBg,
          "--admin-sidebar-text": adminTheme.sidebarText,
          "--admin-font-color": adminTheme.fontColor,
          "--admin-accent-color": adminTheme.accentColor,
          "--admin-main-bg": adminTheme.mainBg,
        } as React.CSSProperties
      }
    >
      {/* Toast Notification Banner */}
      {actionMessage && (
        <div className="fixed top-20 right-4 z-50 p-4 rounded-2xl bg-emerald-950/95 border border-emerald-700 text-white shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold">{actionMessage}</span>
        </div>
      )}

      {/* TOP MENU BAR - STANDARD EXECUTIVE SAAS HEADER */}
      <header className="w-full h-16 bg-white/95 backdrop-blur-md text-slate-900 flex items-center justify-between px-4 sm:px-6 shadow-xs z-40 border-b border-slate-200/80 sticky top-0 shrink-0">
        {/* Top Menu Left Side: Mobile Menu Button & Company Branding Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            title="Open Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link href="/" className="header-brand-link flex items-center gap-2.5 group" title="Xpert Web Solution">
            <div className="h-9 px-2.5 py-1 rounded-xl bg-white border border-slate-200/90 shadow-xs flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <img
                src="/logo-xpertwebsolution.png"
                alt="Xpert Web Solution"
                className="h-6 w-auto object-contain"
              />
            </div>
            <div className="hidden sm:flex flex-col leading-none">
              <span className="header-brand-title text-sm font-extrabold text-slate-900 tracking-tight">
                Xpert Web Solution
              </span>
              <span className="header-brand-sub text-[10px] font-semibold text-indigo-600 mt-0.5">
                Smart Web &amp; AI Innovation
              </span>
            </div>
          </Link>
        </div>

        {/* Top Menu Right Side */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Auto-Lock Idle Countdown & Manual Lock */}
          <button
            type="button"
            onClick={() => logout("screen_lock")}
            title="Auto-locks after inactivity or Win+L. Click to lock now."
            className={`hidden sm:flex px-2.5 py-1.5 rounded-xl border text-[11px] font-mono font-bold items-center gap-1.5 transition-all ${
              sessionSecondsRemaining <= 20
                ? "bg-amber-50 border-amber-300 text-amber-800 animate-pulse"
                : "bg-slate-100 hover:bg-slate-200/80 border-slate-200 text-slate-700"
            }`}
          >
            <Lock className="w-3.5 h-3.5 text-slate-500" />
            <span>
              {String(Math.floor(sessionSecondsRemaining / 60)).padStart(2, "0")}:
              {String(sessionSecondsRemaining % 60).padStart(2, "0")}
            </span>
          </button>

          {/* Direct Live Site */}
          <Link
            href="/"
            target="_blank"
            className="hidden md:flex px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-slate-700 text-xs font-bold items-center gap-1.5 transition-all"
          >
            <Globe className="w-4 h-4 text-indigo-600" />
            <span>Website</span>
          </Link>

          {/* Quick Tab Button: Settings */}
          <button
            onClick={() => handleSelectAdminTab("settings")}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === "settings" || activeTab === "menu_manager" || activeTab === "front_effect"
                ? "header-active-btn bg-indigo-600 text-white border-indigo-600 shadow-xs"
                : "bg-slate-100 hover:bg-slate-200/80 border-slate-200 text-slate-700"
            }`}
          >
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline">Settings</span>
          </button>

          {/* Notification Button (COUNT ONLY) */}
          <div className="relative" ref={notifMenuRef}>
            <button
              onClick={() => setNotificationDropdownOpen(!notificationDropdownOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-slate-700 transition-all text-xs font-bold focus:outline-none"
              title="System Notifications"
            >
              <Bell className="w-4 h-4 text-slate-600" />
              <span className="font-mono text-xs bg-rose-600 text-white px-1.5 py-0.5 rounded-full leading-none">
                ({unreadNotificationsCount})
              </span>
            </button>

            {/* Notification Dropdown on click */}
            {notificationDropdownOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white text-slate-800 shadow-2xl border border-slate-200 py-3 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-4 pb-2 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900">Notifications</span>
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-mono font-bold">
                      ({unreadNotificationsCount})
                    </span>
                  </div>
                  {unreadNotificationsCount > 0 && (
                    <button
                      onClick={handleMarkAllNotificationsRead}
                      className="text-[11px] text-blue-600 hover:text-blue-800 font-semibold"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 px-2 py-1">
                  {notificationsList.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400">
                      No notifications available.
                    </div>
                  ) : (
                    notificationsList.map((n) => (
                      <div
                        key={n.id}
                        className={`p-2.5 rounded-xl transition-colors ${
                          !n.is_read ? "bg-blue-50/70" : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {n.title}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono shrink-0">
                            {new Date(n.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-snug">
                          {n.message}
                        </p>
                        {n.module && (
                          <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[9px] font-mono capitalize">
                            {n.module}
                          </span>
                        )}
                      </div>
                    ))
                  )}
                </div>

                <div className="px-4 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Synced with DB</span>
                  <button
                    onClick={() => {
                      setNotificationDropdownOpen(false);
                      fetchSettingsAndNotifs();
                    }}
                    className="text-blue-600 hover:underline flex items-center gap-1 font-semibold"
                  >
                    <RefreshCw className="w-3 h-3" /> Refresh
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* User Logo & Name Dropdown (Right Side) */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              className="flex items-center gap-2.5 sm:gap-3 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-200 transition-all text-left group focus:outline-none"
            >
              {/* User Logo / Avatar */}
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-extrabold flex items-center justify-center text-xs shadow-xs shrink-0 group-hover:scale-105 transition-transform">
                {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : "A"}
              </div>

              {/* User Name & Online Indicator */}
              <div className="text-left hidden sm:block">
                <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5 leading-tight">
                  <span>{currentUser?.name || editAdminFirstName || "Admin"}</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 border border-white" title="Online"></span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono capitalize leading-tight">
                  {currentUser?.role || "Administrator"}
                </div>
              </div>

              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${
                  userDropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown with: profile change, change password, Logout */}
            {userDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white text-slate-800 shadow-2xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-4 py-2.5 border-b border-slate-100">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {currentUser?.name || `${editAdminFirstName} ${editAdminLastName}`}
                  </p>
                  <p className="text-[11px] text-slate-500 font-mono truncate">
                    {currentUser?.email || editAdminEmail}
                  </p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold text-[10px] border border-blue-100 capitalize">
                    Role: {currentUser?.role || "admin"}
                  </span>
                </div>

                <div className="p-1 space-y-0.5">
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      setProfileModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors text-left"
                  >
                    <User className="w-4 h-4 text-blue-600" />
                    <span>Profile Change</span>
                  </button>

                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      setPasswordModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors text-left"
                  >
                    <Lock className="w-4 h-4 text-amber-600" />
                    <span>Change Password</span>
                  </button>

                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      handleSelectAdminTab("settings");
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors text-left"
                  >
                    <Settings className="w-4 h-4 text-indigo-600" />
                    <span>System Settings &amp; Profile</span>
                  </button>
                </div>

                <div className="border-t border-slate-100 p-1">
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      handleAdminLogout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4 text-rose-500" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Layout: Left Sidebar + Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar (Desktop) - STANDARD EXECUTIVE SAAS SIDEBAR */}
        <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-slate-200/80 shrink-0 select-none">

          {/* Labeled Accordion Navigation */}
          <nav className="flex-1 px-3 py-3 space-y-2 overflow-y-auto">
            {visibleSidebarGroups.map((group) => {
              const GroupIcon = group.icon;
              const isGroupOpen = openMenuGroup === group.id;
              const hasActiveChild = group.items.some((i) => i.id === activeTab);

              return (
                <div
                  key={group.id}
                  className={`rounded-2xl border transition-all ${
                    isGroupOpen || hasActiveChild
                      ? "bg-indigo-50/70 border-indigo-200/80 shadow-2xs"
                      : "bg-slate-50/80 border-slate-200/80 hover:bg-slate-100/70"
                  }`}
                >
                  {/* Clickable Category Label */}
                  <button
                    type="button"
                    onClick={() => {
                      if (isGroupOpen) {
                        setOpenMenuGroup("");
                      } else {
                        setOpenMenuGroup(group.id);
                        if (!group.items.some((i) => i.id === activeTab) && group.items[0]) {
                          setActiveTab(group.items[0].id);
                        }
                      }
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${
                      hasActiveChild ? "text-indigo-700" : "text-slate-800 hover:text-indigo-700"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                          hasActiveChild
                            ? "bg-indigo-600 text-white"
                            : "bg-indigo-50 text-indigo-600"
                        }`}
                      >
                        <GroupIcon className="w-3.5 h-3.5" />
                      </div>
                      <span className="truncate">{group.label}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-slate-200/80 text-slate-700">
                        {group.items.length}
                      </span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                          isGroupOpen ? "rotate-180 text-indigo-600" : ""
                        }`}
                      />
                    </div>
                  </button>

                  {/* Opened Submenu Tabs for this Label */}
                  {isGroupOpen && (
                    <div className="px-2 pb-2 pt-0.5 space-y-1">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleSelectAdminTab(item.id)}
                            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                              isActive
                                ? "bg-indigo-600 text-white font-semibold shadow-xs"
                                : "text-slate-600 hover:text-indigo-700 hover:bg-indigo-50/70 font-medium"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Icon
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  isActive ? "text-white" : "text-indigo-600"
                                }`}
                              />
                              <span className="truncate">{item.label}</span>
                            </div>
                            {item.badge !== null && item.badge !== undefined && (
                              <span
                                className={`text-[9px] font-mono px-1.5 py-0.5 rounded-full shrink-0 ${
                                  isActive
                                    ? "bg-white/20 text-white"
                                    : "bg-slate-200/80 text-slate-700"
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Footer info in Light Blue Left Sidebar */}
          <div className="sidebar-footer p-4 border-t border-blue-200/80 bg-blue-50/50 text-[11px] text-slate-600 flex items-center justify-between">
            <span className="font-medium text-slate-700">Xpert Web Solution</span>
            <button
              onClick={fetchData}
              className="text-blue-600 hover:text-blue-700 flex items-center gap-1 font-mono font-semibold"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Sync</span>
            </button>
          </div>
        </aside>

        {/* Mobile Header Bar */}
        <div className="lg:hidden fixed top-16 left-0 right-0 z-30 bg-blue-50 border-b border-blue-200 px-4 py-2.5 flex items-center justify-between">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="flex items-center gap-2 text-xs font-bold text-blue-700 bg-white px-3 py-1.5 rounded-xl border border-blue-200 shadow-sm"
          >
            <Menu className="w-4 h-4 text-blue-600" />
            <span>Open Menu</span>
          </button>
          <span className="text-xs font-bold text-blue-800 capitalize">{activeTab.replace("_", " ")}</span>
        </div>

        {/* Mobile Sidebar Drawer */}
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileSidebarOpen(false)}></div>
            <div className="admin-mobile-sidebar fixed inset-y-0 left-0 w-72 bg-[#f0f7ff] p-5 overflow-y-auto flex flex-col justify-between shadow-2xl border-r border-blue-200">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-blue-200 mb-4">
                  <Link href="/" className="flex items-center gap-2.5">
                    <div className="h-8 px-2 py-1 rounded-lg bg-white border border-blue-200 flex items-center justify-center">
                      <img src="/logo.png" alt="Xpert Web Solution" className="h-5 w-auto object-contain" />
                    </div>
                    <span className="font-bold text-slate-900 text-sm">Xpert Web Solution</span>
                  </Link>
                  <button onClick={() => setMobileSidebarOpen(false)} className="p-1 rounded-lg bg-white border border-blue-200 text-slate-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-2">
                  {visibleSidebarGroups.map((group) => {
                    const GroupIcon = group.icon;
                    const isGroupOpen = openMenuGroup === group.id;
                    const hasActiveChild = group.items.some((i) => i.id === activeTab);
                    return (
                      <div key={group.id} className="sidebar-group-card rounded-xl border border-blue-200/80 bg-white/80">
                        <button
                          type="button"
                          onClick={() => {
                            if (isGroupOpen) {
                              setOpenMenuGroup("");
                            } else {
                              setOpenMenuGroup(group.id);
                              if (!group.items.some((i) => i.id === activeTab) && group.items[0]) {
                                setActiveTab(group.items[0].id);
                              }
                            }
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 text-xs font-extrabold ${
                            hasActiveChild ? "text-blue-700" : "text-slate-700"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <GroupIcon className="w-4 h-4 text-blue-600" />
                            <span>{group.label}</span>
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform ${
                              isGroupOpen ? "rotate-180 text-blue-600" : ""
                            }`}
                          />
                        </button>
                        {isGroupOpen && (
                          <div className="px-2 pb-2 space-y-1">
                            {group.items.map((item) => {
                              const Icon = item.icon;
                              const isActive = activeTab === item.id;
                              return (
                                <button
                                  key={item.id}
                                  onClick={() => {
                                    handleSelectAdminTab(item.id);
                                    setMobileSidebarOpen(false);
                                  }}
                                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold ${
                                    isActive
                                      ? "bg-blue-600 text-black font-bold"
                                      : "text-slate-700 hover:text-blue-700 hover:bg-blue-100/70"
                                  }`}
                                >
                                  <Icon className="w-3.5 h-3.5" />
                                  <span>{item.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Workspace - WHITE BACKGROUND "#FFF" */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-white text-slate-900 mt-12 lg:mt-0">
          {/* Top Bar inside content */}
          <div className="flex flex-col gap-4 pb-5 mb-6 border-b border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-blue-600 font-bold mb-1">
                  {activeGroupObj?.label || "Workspace"} &bull; Database: xwsai_db
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 capitalize">
                  {activeGroupObj?.items.find((i) => i.id === activeTab)?.label || activeTab.replace(/_/g, " ")}
                </h1>
              </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={fetchData}
                disabled={loading}
                className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 transition-all shadow-sm"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-blue-600" : "text-slate-500"}`} />
                <span>Refresh Data</span>
              </button>

              {activeTab === "hero" && (
                <button
                  onClick={handleOpenAddHeroModal}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-black text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-600/30 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add More Headline</span>
                </button>
              )}

              {activeTab === "team" && (
                <button
                  onClick={handleOpenAddTeamModal}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 text-black text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-600/30 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Team Member</span>
                </button>
              )}

              {activeTab === "hosting_plans" && (
                <button
                  onClick={handleOpenAddPlanModal}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 text-black text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-600/30 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Hosting Plan</span>
                </button>
              )}

              {activeTab === "vacancies" && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleSelectAdminTab("salary_slips")}
                    className="px-4 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/40 text-emerald-300 hover:text-black text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Monthly Salary Slips</span>
                  </button>
                  <button
                    onClick={openNewVacancyModal}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-600/30"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Publish Vacancy</span>
                  </button>
                </div>
              )}

              {activeTab === "projects" && (
                <button
                  onClick={() => setNewProjectModal(true)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-600/30"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Project</span>
                </button>
              )}

              {activeTab === "expenses" && (
                <>
                  <button
                    onClick={() => setLedgerPdfSignal((s) => s + 1)}
                    className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </button>
                  <button
                    onClick={() => setLedgerAddSignal((s) => s + 1)}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-black text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add / Update Ledger</span>
                  </button>
                </>
              )}

              {activeTab === "notes" && (
                <button
                  onClick={() => setNoteModal(true)}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-black text-xs font-bold flex items-center gap-1.5 shadow-md shadow-amber-600/30"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Follow-Up Note</span>
                </button>
              )}

              {activeTab === "domains" && (
                <button
                  onClick={() => setDomainModal(true)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-black text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-600/30"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Domain & Quote</span>
                </button>
              )}

              {activeTab === "promotions" && (
                <button
                  onClick={() => setPromoModal(true)}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-black text-xs font-bold flex items-center gap-1.5 shadow-md shadow-rose-600/30"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Campaign</span>
                </button>
              )}

              {activeTab === "wishes" && (
                <button
                  onClick={() => setWishModal(true)}
                  className="px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-black text-xs font-bold flex items-center gap-1.5 shadow-md shadow-pink-600/30"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Schedule Event Wish</span>
                </button>
              )}
            </div>
            </div>

            {/* Active Label Group Sub-Menu Pill Bar */}
            {activeGroupObj && (
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mr-1">
                  {activeGroupObj.label}:
                </span>
                {activeGroupObj.items.map((tabItem) => {
                  const TabIcon = tabItem.icon;
                  const isTabActive = activeTab === tabItem.id;
                  return (
                    <button
                      key={tabItem.id}
                      type="button"
                      onClick={() => handleSelectAdminTab(tabItem.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                        isTabActive
                          ? "bg-blue-600 text-black border-blue-600 shadow-sm"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200"
                      }`}
                    >
                      <TabIcon className={`w-3.5 h-3.5 ${isTabActive ? "text-black" : "text-blue-600"}`} />
                      <span>{tabItem.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* ================= TAB 1: OVERVIEW ================= */}
          {activeTab === "overview" && (
            <ExecutiveOverviewDashboard
              onSelectTab={(tab) => handleSelectAdminTab(tab)}
              applicants={applicants}
              vacancies={vacancies}
              wishesList={wishesList}
              onSelectCandidate={(app) => {
                setSelectCandidateModal(app);
                setCandidateDesignation(app.vacancy_title || "Full Stack Developer");
              }}
              onInstantWish={handleInstantWish}
            />
          )}

          {/* ================= TAB: HERO DYNAMIC HEADLINES (5s ROTATION & ADD MORE) ================= */}
          {activeTab === "hero" && (
            <div className="space-y-8">
              {/* Header Card */}
              <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-900/90 via-[#070d1e] to-slate-900/90 border border-slate-800 shadow-2xl relative overflow-hidden">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                  <div className="space-y-2 max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-mono font-semibold">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>HOME HERO 10-SECOND DYNAMIC ROTATION</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-black tracking-tight">
                      Hero Headline Variations ({heroHeadlines.length})
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      The homepage headline and description dynamically rotate through these active variations every 10 seconds. Use the <strong className="text-black">+ Add More Headline</strong> button to publish new marketing copy directly to the live website.
                    </p>
                  </div>

                  <button
                    onClick={handleOpenAddHeroModal}
                    className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-indigo-500 text-black text-xs font-bold uppercase tracking-wider shadow-xl shadow-blue-600/30 transition-all flex items-center justify-center gap-2 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add More Headline</span>
                  </button>
                </div>

                {/* Metrics row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-800/80">
                  <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
                    <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">Total Variations</span>
                    <div className="text-2xl font-black text-black mt-1 font-mono">{heroHeadlines.length}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
                    <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">Active on Live Site</span>
                    <div className="text-2xl font-black text-emerald-400 mt-1 font-mono">
                      {heroHeadlines.filter((h) => h.is_active).length}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
                    <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">Rotation Cadence</span>
                    <div className="text-2xl font-black text-blue-400 mt-1 font-mono">5.0s</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
                    <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">Database Source</span>
                    <div className="text-xs font-bold text-slate-200 mt-2 font-mono truncate">hero_headlines</div>
                  </div>
                </div>
              </div>

              {/* Headline Variations List */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-black flex items-center gap-2">
                    <span>Configured Variations in Rotation Order</span>
                    <span className="text-xs font-normal text-slate-400">({heroHeadlines.length} total)</span>
                  </h3>
                  <button
                    onClick={handleOpenAddHeroModal}
                    className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New Variation</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {heroHeadlines.map((item, idx) => (
                    <div
                      key={item.id}
                      className={`p-6 rounded-3xl border transition-all duration-300 relative overflow-hidden ${
                        item.is_active
                          ? "bg-slate-900/80 border-slate-700 hover:border-blue-500/50 shadow-xl"
                          : "bg-slate-950/50 border-slate-800/60 opacity-60"
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                        <div className="space-y-3 flex-1">
                          {/* Order, Status & Badge */}
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="px-2.5 py-0.5 rounded-md bg-blue-950 text-blue-400 text-xs font-mono font-bold border border-blue-800">
                              #{item.display_order || idx + 1}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                                item.is_active
                                  ? "bg-emerald-950/60 text-emerald-400 border-emerald-800/60"
                                  : "bg-slate-800 text-slate-400 border-slate-700"
                              }`}
                            >
                              {item.is_active ? "â— Live on Website" : "â—‹ Paused / Hidden"}
                            </span>
                            <span className="text-xs font-mono text-slate-400 bg-slate-950 px-3 py-0.5 rounded-full border border-slate-800 truncate max-w-md">
                              {item.badge_text}
                            </span>
                          </div>

                          {/* Headline Preview */}
                          <h4 className="text-xl sm:text-2xl font-black text-black tracking-tight">
                            <span>{item.title_prefix}</span>
                            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400">
                              {item.title_highlight}
                            </span>
                          </h4>

                          {/* Subtitle Description */}
                          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-4xl">
                            {item.subtitle}
                          </p>

                          {/* CTAs Preview */}
                          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400 pt-1">
                            <span>
                              Primary CTA: <strong className="text-black">{item.cta_primary_text || "Start Your Project"}</strong> ({item.cta_primary_link || "/contact"})
                            </span>
                            <span>•</span>
                            <span>
                              Secondary CTA: <strong className="text-black">{item.cta_secondary_text || "Explore Web Hosting"}</strong> ({item.cta_secondary_link || "/hosting"})
                            </span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex lg:flex-col items-center gap-2 shrink-0 self-start">
                          <button
                            onClick={() => handleToggleHeroActive(item.id)}
                            className={`w-full px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                              item.is_active
                                ? "bg-amber-950/60 border-amber-800/60 text-amber-300 hover:bg-amber-900/60"
                                : "bg-emerald-950/60 border-emerald-800/60 text-emerald-300 hover:bg-emerald-900/60"
                            }`}
                          >
                            {item.is_active ? "Pause" : "Activate"}
                          </button>
                          <button
                            onClick={() => handleOpenEditHeroModal(item)}
                            className="w-full px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                          >
                            <Edit className="w-3 h-3 text-blue-400" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => handleDeleteHeroHeadline(item.id)}
                            className="w-full px-3 py-1.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/40 text-rose-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB: ENGINEERING TEAM ROSTER (DATABASE POWERED) ================= */}
          {activeTab === "team" && (
            <div className="space-y-6">
              {/* Header Banner */}
              <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-900/90 via-[#070d1e] to-slate-900/90 border border-slate-800 shadow-2xl relative overflow-hidden">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                  <div className="space-y-2 max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Live MySQL Database Roster • xwsai_db.team_members</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-black tracking-tight">
                      Engineering Team Management
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Manage senior architects, lead programmers, and full-stack developers. Upload their professional photo, resume/CV (PDF/DOC), first name, surname, register date, and last joining date.
                    </p>
                  </div>
                  <button
                    onClick={handleOpenAddTeamModal}
                    className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 text-black text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-600/30 shrink-0 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Add Team Member</span>
                  </button>
                </div>
              </div>

              {/* Team Members Data Table */}
              <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-mono">
                        <th className="pb-3">Engineer Details</th>
                        <th className="pb-3">Role & Category</th>
                        <th className="pb-3">Register Date</th>
                        <th className="pb-3">Last Joining Date</th>
                        <th className="pb-3">Experience</th>
                        <th className="pb-3">Resume / CV</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {teamMembersList.map((m) => (
                        <tr key={m.id} className="hover:bg-slate-800/30 transition-colors">
                          {/* Engineer with Photo + First Name + Surname */}
                          <td className="py-3.5 font-bold text-black flex items-center gap-3">
                            <div className="relative w-11 h-11 rounded-xl overflow-hidden border border-slate-700 bg-slate-800 shrink-0">
                              <Image
                                src={m.photo_url || "/img/team/leader-1.jpg"}
                                alt={m.first_name || m.name}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <span className="block text-sm font-bold text-black">
                                {m.first_name || m.name?.split(" ")[0]} {m.surname || m.name?.split(" ").slice(1).join(" ")}
                              </span>
                              <span className="text-[11px] text-slate-500 font-mono">
                                Order #{m.display_order || 1}
                              </span>
                            </div>
                          </td>

                          {/* Role & Category */}
                          <td className="py-3.5 text-slate-300">
                            <span className="font-semibold text-slate-200 block">{m.role || m.designation}</span>
                            <span className="inline-block mt-0.5 text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-blue-950/60 border border-blue-800/60 text-blue-400">
                              {m.category || "senior-programmer"}
                            </span>
                          </td>

                          {/* Register Date */}
                          <td className="py-3.5 font-mono text-slate-400">
                            {m.register_date ? new Date(m.register_date).toLocaleDateString() : "-"}
                          </td>

                          {/* Last Joining Date */}
                          <td className="py-3.5 font-mono text-emerald-400 font-medium">
                            {m.last_joining_date ? new Date(m.last_joining_date).toLocaleDateString() : "-"}
                          </td>

                          {/* Experience */}
                          <td className="py-3.5 font-mono text-amber-400">
                            {m.experience || `${m.experience_years || 10} Years`}
                          </td>

                          {/* Resume File */}
                          <td className="py-3.5">
                            {m.resume_url ? (
                              <a
                                href={m.resume_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-950 border border-indigo-700/60 text-indigo-300 hover:text-black hover:bg-indigo-900 text-[11px] font-medium transition-colors"
                              >
                                <FileText className="w-3.5 h-3.5 text-indigo-400" />
                                <span>View Resume</span>
                              </a>
                            ) : (
                              <span className="text-slate-500 text-[11px] font-mono">No CV Uploaded</span>
                            )}
                          </td>

                          {/* Status */}
                          <td className="py-3.5">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                m.is_active
                                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                  : "bg-slate-800 border-slate-700 text-slate-500"
                              }`}
                            >
                              {m.is_active ? "Active" : "Paused"}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 text-right space-x-2">
                            <button
                              onClick={() => handleToggleTeamMember(m.id)}
                              title={m.is_active ? "Pause member" : "Activate member"}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                            >
                              {m.is_active ? "Pause" : "Activate"}
                            </button>
                            <button
                              onClick={() => handleOpenEditTeamModal(m)}
                              className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-black text-xs font-semibold"
                            >
                              <Edit className="w-3.5 h-3.5 inline mr-1" />
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteTeamMember(m.id, `${m.first_name || ""} ${m.surname || ""}`)}
                              className="p-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Task Two-Way Comments Modal */}
              {commentsTaskModal && (() => {
                const liveTask = tasks.find((tk) => tk.id === commentsTaskModal.id) || commentsTaskModal;
                const taskComments: any[] = Array.isArray(liveTask.comments) ? liveTask.comments : [];
                return (
                  <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-3xl border border-slate-200 max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
                        <div>
                          <h3 className="text-base font-extrabold text-slate-900">
                            Task Discussion &amp; Comments ({taskComments.length})
                          </h3>
                          <p className="text-xs text-slate-500">
                            Task: <strong className="text-slate-800">{liveTask.title}</strong> &bull; Email alerts auto-send between Employee &amp; Admin.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCommentsTaskModal(null)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                        {taskComments.length === 0 ? (
                          <p className="text-xs text-slate-500 py-6 text-center">No comments yet. Start the discussion below.</p>
                        ) : (
                          taskComments.map((cm: any) => {
                            const isDeleted = Boolean(cm.is_deleted);
                            const isEditingThis = editingCommentId === cm.id;
                            return (
                              <div key={cm.id} className="p-3 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-1.5 relative">
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2 text-xs">
                                    <strong className="text-slate-900">{cm.author_name}</strong>
                                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                                      cm.author_role === "admin" || cm.author_role === "super_admin"
                                        ? "bg-indigo-100 text-indigo-800"
                                        : "bg-emerald-100 text-emerald-800"
                                    }`}>
                                      {cm.author_role}
                                    </span>
                                    <span className="text-[10px] font-mono text-slate-400">
                                      {cm.created_at ? new Date(cm.created_at).toLocaleString("en-IN") : ""}
                                      {Boolean(cm.is_edited) && !isDeleted ? " (edited)" : ""}
                                    </span>
                                  </div>

                                  {!isDeleted && (
                                    <div className="relative">
                                      <button
                                        type="button"
                                        onClick={() => setCommentMenuOpenId(commentMenuOpenId === cm.id ? null : cm.id)}
                                        className="px-2 py-0.5 rounded-lg hover:bg-slate-200 text-slate-600 font-extrabold text-xs"
                                        title="Edit or Delete comment"
                                      >
                                        ...
                                      </button>
                                      {commentMenuOpenId === cm.id && (
                                        <div className="absolute right-0 mt-1 w-28 rounded-xl bg-white border border-slate-200 shadow-lg py-1 z-20 text-xs">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setEditingCommentId(cm.id);
                                              setEditingCommentText(cm.comment_text);
                                              setCommentMenuOpenId(null);
                                            }}
                                            className="w-full text-left px-3 py-1.5 hover:bg-indigo-50 text-slate-800 font-semibold"
                                          >
                                            Edit
                                          </button>
                                          <button
                                            type="button"
                                            onClick={async () => {
                                              setCommentMenuOpenId(null);
                                              const r = await fetch(
                                                `/api/tasks/comments?commentId=${cm.id}&deletedBy=${encodeURIComponent(currentUser?.name || "Admin")}`,
                                                { method: "DELETE" }
                                              );
                                              const d = await r.json();
                                              if (d.success) {
                                                notify("Comment deleted.");
                                                fetchData();
                                              }
                                            }}
                                            className="w-full text-left px-3 py-1.5 hover:bg-rose-50 text-rose-700 font-semibold"
                                          >
                                            Delete
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>

                                {isDeleted ? (
                                  <p className="text-xs italic text-slate-500">
                                    This comment was deleted by {cm.deleted_by_name || "someone"}.
                                  </p>
                                ) : isEditingThis ? (
                                  <div className="space-y-2 pt-1">
                                    <textarea
                                      rows={2}
                                      value={editingCommentText}
                                      onChange={(e) => setEditingCommentText(e.target.value)}
                                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                                    />
                                    <div className="flex justify-end gap-2">
                                      <button
                                        type="button"
                                        onClick={() => setEditingCommentId(null)}
                                        className="px-3 py-1 rounded-lg border border-slate-300 text-xs font-bold"
                                      >
                                        Cancel
                                      </button>
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          const r = await fetch("/api/tasks/comments", {
                                            method: "PUT",
                                            headers: { "Content-Type": "application/json" },
                                            body: JSON.stringify({ commentId: cm.id, commentText: editingCommentText }),
                                          });
                                          const d = await r.json();
                                          if (d.success) {
                                            setEditingCommentId(null);
                                            notify("Comment updated.");
                                            fetchData();
                                          }
                                        }}
                                        className="px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold"
                                      >
                                        Save
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <p className="text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">{cm.comment_text}</p>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>

                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (!newTaskCommentText.trim()) return;
                          setSavingComment(true);
                          try {
                            const r = await fetch("/api/tasks/comments", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                taskId: liveTask.id,
                                authorUserId: currentUser?.id,
                                authorName: currentUser?.name || "Admin",
                                authorEmail: currentUser?.email || "",
                                authorRole: currentUser?.role || "admin",
                                commentText: newTaskCommentText,
                              }),
                            });
                            const d = await r.json();
                            if (d.success) {
                              setNewTaskCommentText("");
                              notify("Comment posted & email notification sent!");
                              fetchData();
                            } else {
                              alert(d.message || "Failed to post comment");
                            }
                          } finally {
                            setSavingComment(false);
                          }
                        }}
                        className="pt-3 border-t border-slate-100 space-y-2 shrink-0"
                      >
                        <textarea
                          rows={2}
                          required
                          value={newTaskCommentText}
                          onChange={(e) => setNewTaskCommentText(e.target.value)}
                          placeholder="Write a comment or update (auto-emails Employee / Admin)..."
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white"
                        />
                        <div className="flex justify-end">
                          <button
                            type="submit"
                            disabled={savingComment}
                            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold disabled:opacity-50"
                          >
                            {savingComment ? "Posting & Emailing..." : "Post Comment"}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ================= TAB 2: VACANCIES & CANDIDATES ================= */}
          {activeTab === "vacancies" && (() => {
            const totalRequiredPersons = vacancies.reduce(
              (acc, v) => acc + Math.max(1, Number(v.required_count || 1)),
              0
            );
            const stageCounts: Record<string, number> = {
              all: applicants.length,
              applied: applicants.filter((a) => !a.status || a.status === "applied").length,
              resume_viewed: applicants.filter((a) => a.status === "resume_viewed").length,
              shortlisted: applicants.filter((a) => a.status === "shortlisted").length,
              interview_scheduled: applicants.filter((a) => a.status === "interview_scheduled").length,
              selected: applicants.filter((a) => a.status === "selected").length,
              rejected: applicants.filter((a) => a.status === "rejected").length,
            };
            const filteredApplicants =
              applicantStageFilter === "all"
                ? applicants
                : applicants.filter((a) => (a.status || "applied") === applicantStageFilter);

            const stagePillStyle = (st: string) => {
              switch (st) {
                case "selected":
                  return "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30";
                case "interview_scheduled":
                  return "bg-purple-500/20 text-purple-300 border border-purple-500/30";
                case "shortlisted":
                  return "bg-amber-500/20 text-amber-300 border border-amber-500/30";
                case "resume_viewed":
                  return "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30";
                case "rejected":
                  return "bg-rose-500/20 text-rose-300 border border-rose-500/30";
                default:
                  return "bg-blue-500/20 text-blue-300 border border-blue-500/30";
              }
            };

            return (
            <div className="space-y-8">
              {/* Header with Applicant & Requirement Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
                  <span className="text-xs text-slate-400">Active Job Openings</span>
                  <div className="text-2xl font-bold text-black mt-1">{vacancies.length}</div>
                </div>
                <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
                  <span className="text-xs text-slate-400">Total Required Persons</span>
                  <div className="text-2xl font-bold text-sky-400 mt-1">{totalRequiredPersons}</div>
                </div>
                <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
                  <span className="text-xs text-slate-400">Total Applicants</span>
                  <div className="text-2xl font-bold text-indigo-400 mt-1">{applicants.length}</div>
                </div>
                <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
                  <span className="text-xs text-slate-400">Confirmed & Team Members</span>
                  <div className="text-2xl font-bold text-emerald-400 mt-1">
                    {stageCounts.selected}
                  </div>
                </div>
              </div>

              {/* Candidate Stage-Wise Pipeline Table */}
              <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 shadow-xl space-y-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-black">
                      Stage-Wise Hiring Pipeline & Candidate Emails
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Open resumes (auto-marks Viewed), shortlist candidates, send Interview Schedule emails, or send Confirmation Email with Branded Logo PDF + auto-add to Team.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: "all", label: "All" },
                      { id: "applied", label: "Applied" },
                      { id: "resume_viewed", label: "Resume Viewed" },
                      { id: "shortlisted", label: "Shortlisted" },
                      { id: "interview_scheduled", label: "Interview" },
                      { id: "selected", label: "Confirmed / Selected" },
                      { id: "rejected", label: "Rejected" },
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setApplicantStageFilter(st.id)}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-colors ${
                          applicantStageFilter === st.id
                            ? "bg-blue-600 border-blue-500 text-black"
                            : "bg-slate-950 border-slate-800 text-slate-400 hover:text-black"
                        }`}
                      >
                        {st.label} ({stageCounts[st.id] ?? 0})
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-mono">
                        <th className="pb-3">Candidate & Parsed Profile</th>
                        <th className="pb-3">Vacancy & Exp</th>
                        <th className="pb-3">Events & Tasks</th>
                        <th className="pb-3">Resume / CV</th>
                        <th className="pb-3">Stage & Active</th>
                        <th className="pb-3 text-right">Actions & Emails</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredApplicants.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-10 text-center text-slate-500">
                            No candidates in this stage.
                          </td>
                        </tr>
                      ) : (
                        filteredApplicants.map((app) => {
                          let skillsChips: string[] = [];
                          if (app.parsed_skills) {
                            try {
                              skillsChips =
                                typeof app.parsed_skills === "string"
                                  ? JSON.parse(app.parsed_skills)
                                  : app.parsed_skills;
                            } catch {
                              skillsChips = [];
                            }
                          }
                          const isBusy = hrBusyId === app.id;
                          const emailKey = String(app.email || "").trim().toLowerCase();
                          const insight = hrUserInsights[emailKey] || { user: null, tasks: [], events: [] };
                          const isRowActive = app.is_active !== 0 && app.is_active !== false;

                          return (
                            <tr key={app.id} className="hover:bg-slate-800/30 transition-colors align-top">
                              <td className="py-3.5 pr-3">
                                <button
                                  type="button"
                                  onClick={() => setSelectedHrUserModal({ app, insight })}
                                  className="font-bold text-black hover:text-blue-600 underline decoration-dotted text-left"
                                  title="Click to view full user, events & task details"
                                >
                                  {app.full_name}
                                </button>
                                <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                                  {app.email} {app.phone ? `• ${app.phone}` : ""}
                                </div>
                                {app.parsed_summary && (
                                  <div className="text-[11px] text-slate-400 mt-0.5 max-w-[230px] line-clamp-2">
                                    {app.parsed_summary}
                                  </div>
                                )}
                                {Array.isArray(skillsChips) && skillsChips.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1.5">
                                    {skillsChips.slice(0, 4).map((sk: string, idx: number) => (
                                      <span
                                        key={idx}
                                        className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-sky-300"
                                      >
                                        {sk}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </td>
                              <td className="py-3.5 pr-3">
                                <div className="text-blue-400 font-semibold">{app.vacancy_title}</div>
                                <div className="text-slate-300 mt-0.5">{app.experience_years || "Fresh"}</div>
                                {app.interview_date && (
                                  <div className="text-[10px] text-purple-300 mt-1 font-mono">
                                    Interview: {app.interview_date} @ {app.interview_time}
                                  </div>
                                )}
                              </td>
                              <td className="py-3.5 pr-3 space-y-1.5">
                                <button
                                  type="button"
                                  onClick={() => setSelectedHrUserModal({ app, insight })}
                                  className="block text-left space-y-1 hover:opacity-80"
                                >
                                  <span className="inline-block px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 text-[10px] font-bold border border-orange-200">
                                    {insight.events.length} Event{insight.events.length === 1 ? "" : "s"} Added
                                  </span>
                                  <div>
                                    <span className="inline-block px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-bold border border-indigo-200">
                                      {insight.tasks.length} Task{insight.tasks.length === 1 ? "" : "s"} Assigned
                                    </span>
                                  </div>
                                  {insight.tasks.length > 0 && (
                                    <div className="text-[10px] text-slate-600 max-w-[180px] truncate">
                                      Types:{" "}
                                      {Array.from(
                                        new Set(
                                          insight.tasks.map((t: any) => `${t.priority || "medium"} (${t.status || "todo"})`)
                                        )
                                      ).join(", ")}
                                    </div>
                                  )}
                                </button>
                              </td>
                              <td className="py-3.5 pr-3">
                                {app.resume_path ? (
                                  <div className="space-y-1.5">
                                    <a
                                      href={app.resume_path}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={() => {
                                        if (!app.resume_viewed_at) {
                                          handleHrStageAction(app.id, "mark_resume_viewed", { sendEmail: false });
                                        }
                                      }}
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-950/80 hover:bg-blue-900 border border-blue-800 text-blue-300 font-mono text-[11px] transition-colors"
                                      title="View Candidate Resume (Marks as Viewed)"
                                    >
                                      <FileText className="w-3.5 h-3.5 text-blue-400" />
                                      <span>
                                        {app.resume_original_name
                                          ? app.resume_original_name.slice(0, 20)
                                          : "View Resume"}
                                      </span>
                                    </a>
                                    {(!app.status || app.status === "applied") && (
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() =>
                                          handleHrStageAction(app.id, "mark_resume_viewed", { sendEmail: true })
                                        }
                                        className="block text-[10px] text-cyan-400 hover:text-cyan-300 font-semibold"
                                      >
                                        + Send &quot;Resume Viewed&quot; Mail
                                      </button>
                                    )}
                                  </div>
                                ) : app.portfolio_link ? (
                                  <a
                                    href={app.portfolio_link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-blue-400 hover:underline max-w-[140px] truncate block"
                                  >
                                    {app.portfolio_link}
                                  </a>
                                ) : (
                                  <span className="text-slate-600 text-[11px] italic">No resume file</span>
                                )}
                              </td>
                              <td className="py-3.5 pr-3 space-y-1.5">
                                <span
                                  className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase ${stagePillStyle(
                                    app.status || "applied"
                                  )}`}
                                >
                                  {(app.status || "applied").replace(/_/g, " ")}
                                </span>
                                <div>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={async () => {
                                      setHrBusyId(app.id);
                                      try {
                                        const r = await fetch("/api/hr/recruitment", {
                                          method: "POST",
                                          headers: { "Content-Type": "application/json" },
                                          body: JSON.stringify({
                                            action: "toggle_applicant_active",
                                            applicantId: app.id,
                                            isActive: !isRowActive,
                                            actorId: currentUser?.id,
                                            actorName: currentUser?.name,
                                          }),
                                        });
                                        const d = await r.json();
                                        if (d.success) {
                                          notify(`${app.full_name} set to ${!isRowActive ? "Active" : "Inactive"}.`);
                                          fetchData();
                                        }
                                      } finally {
                                        setHrBusyId(null);
                                      }
                                    }}
                                    className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold border ${
                                      isRowActive
                                        ? "bg-emerald-600 text-white border-emerald-700"
                                        : "bg-slate-200 text-slate-800 border-slate-300"
                                    }`}
                                  >
                                    {isRowActive ? "Active" : "Inactive"}
                                  </button>
                                </div>
                              </td>
                              <td className="py-3.5 text-right">
                                <div className="flex flex-wrap items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedHrUserModal({ app, insight })}
                                    className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold"
                                    title="View All User Details, Events & Tasks"
                                  >
                                    Details
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setEditApplicantModal({
                                        applicantId: app.id,
                                        full_name: app.full_name || "",
                                        email: app.email || "",
                                        phone: app.phone || "",
                                        vacancy_title: app.vacancy_title || "",
                                        experience_years: app.experience_years || "",
                                        offered_designation: app.offered_designation || "",
                                        offered_salary_monthly: app.offered_salary_monthly || "",
                                        joining_date: app.joining_date ? String(app.joining_date).slice(0, 10) : "",
                                        status: app.status || "applied",
                                        is_active: isRowActive,
                                      })
                                    }
                                    className="px-2 py-1 rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-800 text-[11px] font-bold"
                                    title="Edit Applicant"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={async () => {
                                      if (!confirm(`Delete ${app.full_name}?`)) return;
                                      setHrBusyId(app.id);
                                      try {
                                        const r = await fetch("/api/hr/recruitment", {
                                          method: "POST",
                                          headers: { "Content-Type": "application/json" },
                                          body: JSON.stringify({
                                            action: "delete_applicant",
                                            applicantId: app.id,
                                            actorId: currentUser?.id,
                                            actorName: currentUser?.name,
                                          }),
                                        });
                                        const d = await r.json();
                                        if (d.success) {
                                          notify(`Deleted ${app.full_name}`);
                                          fetchData();
                                        }
                                      } finally {
                                        setHrBusyId(null);
                                      }
                                    }}
                                    className="px-2 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 text-[11px] font-bold"
                                    title="Delete Applicant"
                                  >
                                    Delete
                                  </button>
                                  {app.status !== "selected" && app.status !== "rejected" && (
                                    <>
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => handleHrStageAction(app.id, "shortlist_candidate")}
                                        className="px-2.5 py-1 rounded-lg bg-amber-600/20 hover:bg-amber-600 border border-amber-500/40 text-amber-300 hover:text-black text-[11px] font-bold transition-colors disabled:opacity-50"
                                        title="Shortlist & Notify Candidate"
                                      >
                                        Shortlist Mail
                                      </button>
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => {
                                          setInterviewModalApp(app);
                                          setInterviewDate(
                                            app.interview_date || new Date().toISOString().slice(0, 10)
                                          );
                                          setInterviewTime(app.interview_time || "11:30 AM IST");
                                          setInterviewMode(
                                            app.interview_mode || "Google Meet / Online Video"
                                          );
                                          setInterviewLink(app.interview_link || "https://meet.google.com/");
                                          setInterviewNotes(app.interview_notes || "");
                                        }}
                                        className="px-2.5 py-1 rounded-lg bg-purple-600/20 hover:bg-purple-600 border border-purple-500/40 text-purple-300 hover:text-black text-[11px] font-bold transition-colors disabled:opacity-50"
                                        title="Schedule Interview & Send Invitation Email"
                                      >
                                        Interview Mail
                                      </button>
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => {
                                          setConfirmModalApp(app);
                                          setConfirmDesignation(
                                            app.offered_designation || app.vacancy_title || "Software Engineer"
                                          );
                                          setConfirmMonthlySalary(
                                            String(app.offered_salary_monthly || 35000)
                                          );
                                          setConfirmJoiningDate(
                                            app.joining_date || new Date().toISOString().slice(0, 10)
                                          );
                                          setConfirmNotes("");
                                        }}
                                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black text-[11px] font-bold flex items-center gap-1 transition-colors disabled:opacity-50"
                                        title="Send Confirmation Letter Email (with Logo PDF) & Onboard to Team"
                                      >
                                        <UserCheck className="w-3 h-3" />
                                        Confirm + PDF
                                      </button>
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => handleHrStageAction(app.id, "reject_candidate")}
                                        className="px-2 py-1 rounded-lg bg-rose-950/60 hover:bg-rose-600 border border-rose-700/40 text-rose-300 hover:text-black text-[11px] font-bold transition-colors disabled:opacity-50"
                                      >
                                        Reject
                                      </button>
                                    </>
                                  )}

                                  {app.status === "selected" && (
                                    <div className="flex items-center gap-2">
                                      <a
                                        href={`/api/hr/recruitment?action=confirmation_pdf&applicantId=${app.id}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-600/20 hover:bg-sky-600 border border-sky-500/40 text-sky-300 hover:text-black text-[11px] font-bold"
                                      >
                                        <Download className="w-3 h-3" /> Confirmation PDF
                                      </a>
                                      <span className="text-emerald-400 font-semibold inline-flex items-center gap-1">
                                        <CheckCircle2 className="w-3.5 h-3.5" /> Onboarded
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Vacancies List (with Category, Required Count & Edit) */}
              <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-black">
                    Published Job Requirements ({vacancies.length} Openings • {totalRequiredPersons} Total Positions)
                  </h3>
                  <button
                    type="button"
                    onClick={openNewVacancyModal}
                    className="text-xs text-blue-400 hover:text-blue-300 font-semibold"
                  >
                    + Add New Requirement
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {vacancies.map((v) => (
                    <div
                      key={v.id}
                      className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex justify-between gap-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-blue-300 bg-blue-950 px-2 py-0.5 rounded border border-blue-800">
                            {v.category || v.department || "Engineering"}
                          </span>
                          <span className="text-[10px] font-bold text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-700/60">
                            Required: {Math.max(1, Number(v.required_count || 1))} Person
                            {Number(v.required_count || 1) > 1 ? "s" : ""}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-black">{v.title}</h4>
                        <p className="text-xs text-slate-400 line-clamp-2">{v.summary}</p>
                        <div className="text-[11px] text-slate-500">
                          {v.location} • {v.experience} • {v.salary_range}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={async () => {
                            const nextStatus = v.status === "inactive" ? "active" : "inactive";
                            const r = await fetch("/api/hr/recruitment", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                action: "toggle_vacancy_active",
                                vacancyId: v.id,
                                status: nextStatus,
                                actorId: currentUser?.id,
                                actorName: currentUser?.name,
                              }),
                            });
                            const d = await r.json();
                            if (d.success) {
                              notify(`Vacancy "${v.title}" marked ${nextStatus}.`);
                              fetchData();
                            }
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold border ${
                            v.status === "inactive"
                              ? "bg-slate-200 text-slate-800 border-slate-300"
                              : "bg-emerald-600 text-white border-emerald-700"
                          }`}
                        >
                          {v.status === "inactive" ? "Inactive" : "Active"}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditVacancyModal(v)}
                          className="text-sky-400 hover:text-sky-300 p-1.5 rounded-lg bg-slate-900 border border-slate-800"
                          title="Edit requirement"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRecord("vacancies", v.id)}
                          className="text-rose-400 hover:text-rose-300 p-1.5 rounded-lg bg-slate-900 border border-slate-800"
                          title="Delete vacancy"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* HR User Full Details Modal (Profile + Events Added + Assigned Tasks) */}
              {selectedHrUserModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
                  <div className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900">{selectedHrUserModal.app.full_name}</h3>
                        <p className="text-xs text-slate-500 font-mono">
                          {selectedHrUserModal.app.email} {selectedHrUserModal.app.phone ? `• ${selectedHrUserModal.app.phone}` : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedHrUserModal(null)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
                      <div><span className="text-slate-500 block">Vacancy / Role</span><strong className="text-slate-900">{selectedHrUserModal.app.offered_designation || selectedHrUserModal.app.vacancy_title || "—"}</strong></div>
                      <div><span className="text-slate-500 block">Stage</span><strong className="text-slate-900 uppercase">{String(selectedHrUserModal.app.status || "applied").replace(/_/g, " ")}</strong></div>
                      <div><span className="text-slate-500 block">Account Status</span><strong className="text-slate-900">{selectedHrUserModal.app.is_active === 0 ? "Inactive" : "Active"}</strong></div>
                      <div><span className="text-slate-500 block">Experience</span><strong className="text-slate-900">{selectedHrUserModal.app.experience_years || "Fresh"}</strong></div>
                      <div><span className="text-slate-500 block">Monthly Salary</span><strong className="text-slate-900">{selectedHrUserModal.app.offered_salary_monthly ? `₹${selectedHrUserModal.app.offered_salary_monthly}` : "—"}</strong></div>
                      <div><span className="text-slate-500 block">Joining Date</span><strong className="text-slate-900">{selectedHrUserModal.app.joining_date ? String(selectedHrUserModal.app.joining_date).slice(0, 10) : "—"}</strong></div>
                    </div>

                    {/* Events Added */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-extrabold text-slate-900 uppercase">
                        Events Added ({selectedHrUserModal.insight?.events?.length || 0})
                      </h4>
                      {(selectedHrUserModal.insight?.events || []).length === 0 ? (
                        <p className="text-xs text-slate-500">No personal events added for this user yet.</p>
                      ) : (
                        <div className="space-y-1.5">
                          {selectedHrUserModal.insight.events.map((ev: any) => (
                            <div key={ev.id} className="p-2.5 rounded-xl border border-orange-200 bg-orange-50/50 flex items-center justify-between text-xs">
                              <div>
                                <strong className="text-slate-900">{ev.event_name}</strong>{" "}
                                <span className="text-slate-500">({String(ev.event_type).replace(/_/g, " ")})</span>
                              </div>
                              <span className="font-mono text-slate-700">{String(ev.event_date).slice(0, 10)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Assigned Tasks & Types */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-extrabold text-slate-900 uppercase">
                        Assigned Tasks ({selectedHrUserModal.insight?.tasks?.length || 0})
                      </h4>
                      {(selectedHrUserModal.insight?.tasks || []).length === 0 ? (
                        <p className="text-xs text-slate-500">No tasks assigned to this user yet.</p>
                      ) : (
                        <div className="space-y-1.5">
                          {selectedHrUserModal.insight.tasks.map((t: any) => (
                            <div key={t.id} className="p-2.5 rounded-xl border border-indigo-200 bg-indigo-50/40 flex items-center justify-between gap-2 text-xs">
                              <div>
                                <div className="font-bold text-slate-900">{t.title}</div>
                                <div className="text-[11px] text-slate-600">
                                  Project: {t.project_title || "General"} &bull; Type/Priority: <strong className="uppercase">{t.priority || "medium"}</strong>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-bold uppercase">
                                  {t.status || "todo"}
                                </span>
                                {t.due_date && (
                                  <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                                    Due: {String(t.due_date).slice(0, 10)}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Edit Applicant Modal */}
              {editApplicantModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
                  <div className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h3 className="text-base font-extrabold text-slate-900">Edit Candidate / Employee</h3>
                      <button type="button" onClick={() => setEditApplicantModal(null)} className="p-1.5 rounded-lg hover:bg-slate-100">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="font-bold block mb-1">Full Name *</label>
                        <input type="text" value={editApplicantModal.full_name} onChange={(e) => setEditApplicantModal({ ...editApplicantModal, full_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                      </div>
                      <div>
                        <label className="font-bold block mb-1">Email *</label>
                        <input type="email" value={editApplicantModal.email} onChange={(e) => setEditApplicantModal({ ...editApplicantModal, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono" />
                      </div>
                      <div>
                        <label className="font-bold block mb-1">Phone</label>
                        <input type="text" value={editApplicantModal.phone} onChange={(e) => setEditApplicantModal({ ...editApplicantModal, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                      </div>
                      <div>
                        <label className="font-bold block mb-1">Vacancy / Designation</label>
                        <input type="text" value={editApplicantModal.vacancy_title} onChange={(e) => setEditApplicantModal({ ...editApplicantModal, vacancy_title: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                      </div>
                      <div>
                        <label className="font-bold block mb-1">Stage</label>
                        <select value={editApplicantModal.status} onChange={(e) => setEditApplicantModal({ ...editApplicantModal, status: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300">
                          <option value="applied">Applied</option>
                          <option value="resume_viewed">Resume Viewed</option>
                          <option value="shortlisted">Shortlisted</option>
                          <option value="interview_scheduled">Interview Scheduled</option>
                          <option value="selected">Selected / Onboarded</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>
                      <div>
                        <label className="font-bold block mb-1">Active Status</label>
                        <select value={editApplicantModal.is_active ? "1" : "0"} onChange={(e) => setEditApplicantModal({ ...editApplicantModal, is_active: e.target.value === "1" })} className="w-full px-3 py-2 rounded-xl border border-slate-300">
                          <option value="1">Active</option>
                          <option value="0">Inactive</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setEditApplicantModal(null)} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold">Cancel</button>
                      <button
                        type="button"
                        onClick={async () => {
                          const r = await fetch("/api/hr/recruitment", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              action: "edit_applicant",
                              ...editApplicantModal,
                              actorId: currentUser?.id,
                              actorName: currentUser?.name,
                            }),
                          });
                          const d = await r.json();
                          if (d.success) {
                            notify("Candidate updated!");
                            setEditApplicantModal(null);
                            fetchData();
                          } else {
                            notify(d.error || "Update failed");
                          }
                        }}
                        className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            );
          })()}

          {/* ================= TAB 3: OUR PROJECTS & ASSIGNMENTS ================= */}
          {activeTab === "projects" && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-black flex items-center gap-2">
                    <FolderKanban className="w-5 h-5 text-blue-500" />
                    <span>Our Projects & Monthly Invoicing Hub</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Track client deliverables, budget models (Monthly, 2/3/4 Milestones, Full Payment), and auto-generated monthly invoices.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRunMonthlyCron}
                    disabled={runningCron}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-black text-xs font-bold shadow-md shadow-emerald-500/20 transition-all flex items-center gap-1.5 disabled:opacity-50"
                    title="Auto-generates this month's invoices for all active monthly projects and emails clients (CC admin)"
                  >
                    {runningCron ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Running Auto-Billing...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Run Monthly Auto-Invoice Generator</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => setAssignProjectModal(true)}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-black text-xs font-semibold transition-all"
                  >
                    Assign Employee
                  </button>

                  <button
                    onClick={() => {
                      setProjBudgetType("monthly");
                      setProjMonthlyBillingDay("30");
                      setProjMonthlyAmount("10000");
                      setNewProjectModal(true);
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-blue-500/20"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Add Project</span>
                  </button>
                </div>
              </div>

              {/* Projects Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((proj) => {
                  const bType = proj.budget_type || "full_payment";
                  const isMonthly = bType === "monthly";
                  const matchingInvoices = projectInvoicesList.filter(
                    (inv) => Number(inv.project_id) === Number(proj.id)
                  );

                  return (
                    <div
                      key={proj.id}
                      className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between shadow-lg relative overflow-hidden"
                    >
                      {/* Top Badges */}
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400 bg-indigo-950/80 px-2 py-0.5 rounded border border-indigo-900">
                            {proj.category}
                          </span>

                          {/* Budget Model Badge */}
                          <span
                            className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold border ${
                              isMonthly
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                                : bType === "2_milestone"
                                ? "bg-blue-500/10 text-blue-400 border-blue-500/30"
                                : bType === "3_milestone"
                                ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/30"
                                : bType === "4_milestone"
                                ? "bg-purple-500/10 text-purple-400 border-purple-500/30"
                                : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                            }`}
                          >
                            {isMonthly
                              ? `Monthly (Day ${proj.monthly_billing_day || 30})`
                              : bType.replace("_", " ").toUpperCase()}
                          </span>
                        </div>

                        <h4 className="text-base font-bold text-black mb-1">{proj.title}</h4>
                        <p className="text-xs text-slate-400 mb-4 line-clamp-2">{proj.description}</p>

                        <div className="space-y-1.5 text-xs text-slate-300 mb-4 p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800">
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500">Client Entity:</span>
                            <span className="font-semibold text-black truncate max-w-[170px]">
                              {proj.client_company || proj.client_name || "Enterprise Client"}
                            </span>
                          </div>

                          {proj.client_name && proj.client_company && (
                            <div className="flex justify-between items-center">
                              <span className="text-slate-500">Contact Person:</span>
                              <span className="font-medium text-slate-200 truncate max-w-[170px]">
                                {proj.client_name}
                              </span>
                            </div>
                          )}

                          <div className="flex justify-between items-center">
                            <span className="text-slate-500">Client Email:</span>
                            <span className="font-mono text-slate-400 text-[11px] truncate max-w-[170px]">
                              {proj.client_email}
                            </span>
                          </div>

                          {proj.client_phone && (
                            <div className="flex justify-between items-center">
                              <span className="text-slate-500">Phone:</span>
                              <span className="font-mono text-slate-300 text-[11px]">{proj.client_phone}</span>
                            </div>
                          )}

                          {proj.handling_person && (
                            <div className="flex justify-between items-center">
                              <span className="text-slate-500">Handling Person:</span>
                              <span className="font-bold text-blue-400 truncate max-w-[170px]">
                                {proj.handling_person}
                              </span>
                            </div>
                          )}

                          {proj.project_features && (
                            <div className="pt-1 border-t border-slate-800/80">
                              <span className="text-[10px] font-bold uppercase text-slate-500">Key Features:</span>
                              <p className="text-[11px] text-slate-300 line-clamp-2">{proj.project_features}</p>
                            </div>
                          )}

                          {proj.client_address && (
                            <div className="text-[11px] text-slate-400 truncate">
                              <strong>Address:</strong> {proj.client_address}
                            </div>
                          )}

                          {isMonthly ? (
                            <div className="flex justify-between items-center pt-1 border-t border-slate-800/80">
                              <span className="text-emerald-400 font-semibold">Monthly Rate:</span>
                              <span className="font-mono font-bold text-emerald-400 text-sm">
                                ₹{Number(proj.monthly_amount || 10000).toLocaleString()}/mo
                              </span>
                            </div>
                          ) : (
                            <div className="flex justify-between items-center pt-1 border-t border-slate-800/80">
                              <span className="text-slate-500">Total Budget:</span>
                              <span className="font-mono font-bold text-emerald-400">
                                ₹{Number(proj.budget).toLocaleString()}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Monthly Billing Action Callout */}
                        {isMonthly && (
                          <div className="mb-4 p-3 rounded-2xl bg-white border border-slate-300 flex items-center justify-between gap-2">
                            <div>
                              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-600">
                                Auto-Billing Cycle
                              </div>
                              <div className="text-xs text-black font-medium">
                                Day {proj.monthly_billing_day || 30} of Every Month
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleOpenGenerateInvoiceModal(proj)}
                              className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shadow-sm transition-all flex items-center gap-1"
                            >
                              <FileText className="w-3 h-3" />
                              <span>Generate Invoice</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Bottom Card Actions */}
                      <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => {
                              setTaskProjectId(proj.id);
                              setNewTaskModal(true);
                            }}
                            className="text-blue-400 hover:text-blue-300 font-semibold"
                          >
                            + Assign Task
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (matchingInvoices.length > 0) {
                                setSelectedInvoiceModal(matchingInvoices[0]);
                              } else {
                                const now = new Date();
                                const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
                                const mName = prevMonth.toLocaleString("en-US", { month: "long" }).toUpperCase();
                                const billingMonthStr = `${mName} ${prevMonth.getFullYear()}`;
                                const clientCompany = proj.client_company || proj.client_name || "Enterprise Client";
                                setSelectedInvoiceModal({
                                  project_id: proj.id,
                                  invoice_number: `XWS/${mName}/PREVIEW`,
                                  invoice_date: now.toISOString().slice(0, 10),
                                  billing_month: billingMonthStr,
                                  title: `INVOICE FOR IT SOFTWARE SUPPORT FOR ${billingMonthStr}`,
                                  description:
                                    proj.invoice_description ||
                                    `SOFTWARE SUPPORT FOR ${billingMonthStr} ${String(proj.title || "").toUpperCase()} - ${String(clientCompany).toUpperCase()}`,
                                  client_name: proj.client_name || "",
                                  client_company: clientCompany,
                                  client_email: proj.client_email || "",
                                  amount: Number(proj.monthly_amount || proj.budget || 10000),
                                  status: "draft",
                                  project_title: proj.title,
                                  bank_account_no: setBankAccNo || "9192000100012502",
                                  bank_account_name: setBankAccName || "VAGHELA DIPALI DHARMENDRASINH",
                                  bank_ifsc: setBankIfsc || "PUNB0919200",
                                  bank_branch: setBankBranch || "TARSALI",
                                  notes: setTaxNote || "Receiver (XPERT WEB SOLUTION) will be responsible for all Government Taxes & Levies incurred in INDIA.",
                                });
                              }
                            }}
                            className="text-emerald-600 hover:text-emerald-700 font-semibold text-[11px] flex items-center gap-1"
                            title="View latest invoice PDF"
                          >
                            <Printer className="w-3 h-3" />
                            <span>Latest PDF</span>
                          </button>
                        </div>

                        <button
                          onClick={() => handleDeleteRecord("projects", proj.id)}
                          className="text-rose-400 hover:text-rose-300 p-1 rounded-lg hover:bg-rose-950/30 transition-colors"
                          title="Delete Project"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* ============================================================= */}
              {/* SECTION: MONTHLY IT SUPPORT INVOICES & REDESIGNED PDF ARCHIVE */}
              {/* ============================================================= */}
              <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm mt-8 text-black">
                {(() => {
                  const invYears = Array.from(
                    new Set(
                      projectInvoicesList
                        .map((i) => {
                          const m = String(i.billing_month || "").match(/\b(20\d{2})\b/);
                          if (m) return m[1];
                          const d = i.invoice_date ? new Date(i.invoice_date) : null;
                          return d && !isNaN(d.getTime()) ? String(d.getFullYear()) : "";
                        })
                        .filter(Boolean)
                    )
                  ).sort((a, b) => Number(b) - Number(a));

                  const invClients = Array.from(
                    new Set(
                      projectInvoicesList
                        .map((i) => String(i.client_company || i.client_name || "").trim())
                        .filter(Boolean)
                    )
                  ).sort();

                  const MONTHS = [
                    "JANUARY",
                    "FEBRUARY",
                    "MARCH",
                    "APRIL",
                    "MAY",
                    "JUNE",
                    "JULY",
                    "AUGUST",
                    "SEPTEMBER",
                    "OCTOBER",
                    "NOVEMBER",
                    "DECEMBER",
                  ];

                  const filteredInvoices = projectInvoicesList.filter((inv) => {
                    const bMonth = String(inv.billing_month || "").toUpperCase();
                    const d = inv.invoice_date ? new Date(inv.invoice_date) : null;
                    const invYear =
                      (bMonth.match(/\b(20\d{2})\b/)?.[1]) ||
                      (d && !isNaN(d.getTime()) ? String(d.getFullYear()) : "");
                    const invClient = String(inv.client_company || inv.client_name || "").trim();
                    if (invoiceFilterYear !== "ALL" && invYear !== invoiceFilterYear) return false;
                    if (invoiceFilterMonth !== "ALL" && !bMonth.includes(invoiceFilterMonth)) return false;
                    if (invoiceFilterClient !== "ALL" && invClient !== invoiceFilterClient) return false;
                    return true;
                  });

                  const filteredTotalAmount = filteredInvoices.reduce(
                    (sum, inv) => sum + Number(inv.amount || 0),
                    0
                  );

                  return (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-200">
                        <div>
                          <h3 className="text-base sm:text-lg font-bold text-black flex items-center gap-2">
                            <Receipt className="w-5 h-5 text-emerald-600" />
                            <span>Monthly &amp; Year-Wise Invoices</span>
                          </h3>
                          <p className="text-xs text-slate-600 mt-0.5">
                            Manage client invoices month-wise &amp; year-wise, preview clean PDF, and send directly to the client.
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={invoiceFilterYear}
                            onChange={(e) => setInvoiceFilterYear(e.target.value)}
                            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-black"
                          >
                            <option value="ALL">All Years</option>
                            {invYears.map((y) => (
                              <option key={y} value={y}>
                                {y}
                              </option>
                            ))}
                          </select>

                          <select
                            value={invoiceFilterMonth}
                            onChange={(e) => setInvoiceFilterMonth(e.target.value)}
                            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-black"
                          >
                            <option value="ALL">All Months</option>
                            {MONTHS.map((m) => (
                              <option key={m} value={m}>
                                {m}
                              </option>
                            ))}
                          </select>

                          <select
                            value={invoiceFilterClient}
                            onChange={(e) => setInvoiceFilterClient(e.target.value)}
                            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-black max-w-[200px]"
                          >
                            <option value="ALL">All Companies / Clients</option>
                            {invClients.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>

                          <span className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-black text-xs font-mono">
                            {filteredInvoices.length} Invoices &bull; ₹{filteredTotalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b-2 border-slate-900 text-black font-mono text-[11px]">
                              <th className="pb-3 px-3">Invoice No.</th>
                              <th className="pb-3 px-3">Client Company / Project</th>
                              <th className="pb-3 px-3">Billing Month</th>
                              <th className="pb-3 px-3">Invoice Date</th>
                              <th className="pb-3 px-3">Amount (INR)</th>
                              <th className="pb-3 px-3">Status</th>
                              <th className="pb-3 px-3">Client Email</th>
                              <th className="pb-3 px-3 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {filteredInvoices.length === 0 ? (
                              <tr>
                                <td colSpan={8} className="py-8 text-center text-slate-500 font-mono text-xs">
                                  No invoices match the selected Year / Month / Company filter. Click &quot;Generate Invoice&quot; on any monthly project or &quot;Auto-Generate Monthly Invoices&quot;.
                                </td>
                              </tr>
                            ) : (
                              filteredInvoices.map((inv) => (
                                <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                                  <td className="py-3.5 px-3 font-mono font-extrabold text-black">
                                    {inv.invoice_number}
                                  </td>
                                  <td className="py-3.5 px-3">
                                    <div className="font-bold text-black">
                                      {inv.client_company || inv.client_name}
                                    </div>
                                    <div className="text-[11px] text-slate-600 truncate max-w-xs">
                                      {inv.project_title || inv.title}
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-3">
                                    <span className="px-2 py-0.5 rounded bg-white text-black border border-slate-300 font-mono font-semibold text-[11px]">
                                      {inv.billing_month}
                                    </span>
                                  </td>
                                  <td className="py-3.5 px-3 text-slate-700 font-mono">
                                    {new Date(inv.invoice_date).toLocaleDateString("en-IN")}
                                  </td>
                                  <td className="py-3.5 px-3 font-mono font-extrabold text-black text-sm">
                                    ₹{Number(inv.amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                  </td>
                                  <td className="py-3.5 px-3">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleUpdateInvoiceStatus(
                                          inv.id,
                                          inv.status === "paid" ? "sent" : "paid"
                                        )
                                      }
                                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase transition-all border ${
                                        inv.status === "paid"
                                          ? "bg-emerald-50 text-emerald-900 border-emerald-300"
                                          : "bg-slate-50 text-black border-slate-300"
                                      }`}
                                      title="Click to toggle Paid / Sent"
                                    >
                                      {inv.status}
                                    </button>
                                  </td>
                                  <td className="py-3.5 px-3 text-slate-700 text-[11px]">
                                    <div className="text-xs font-medium text-black truncate max-w-[180px]">
                                      {inv.client_email}
                                    </div>
                                    <div className="mt-0.5 text-[10px] font-semibold">
                                      {Number(inv.email_send_count || (inv.email_sent_at ? 1 : 0)) > 0 ? (
                                        <span className="text-emerald-700">
                                          Sent {Number(inv.email_send_count || 1)}x
                                          {inv.email_sent_at ? ` • ${new Date(inv.email_sent_at).toLocaleDateString("en-IN")}` : ""}
                                        </span>
                                      ) : (
                                        <span className="text-amber-700">Not Sent</span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-3 text-right">
                                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => setSelectedInvoiceModal(inv)}
                                        className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-black font-bold text-xs flex items-center gap-1 transition-all"
                                        title="View and print invoice"
                                      >
                                        <FileText className="w-3.5 h-3.5" />
                                        <span>View PDF</span>
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSelectedInvoiceModal(inv);
                                          setTimeout(async () => {
                                            const safeNum = (inv.invoice_number || "INV").replace(/[^a-zA-Z0-9_-]/g, "-");
                                            await downloadInvoicePdf("invoice-printable-area", `Tax-Invoice-${safeNum}.pdf`);
                                          }, 250);
                                        }}
                                        className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-black font-bold text-xs flex items-center gap-1 transition-all"
                                        title="Download invoice PDF"
                                      >
                                        <Download className="w-3.5 h-3.5" />
                                        <span>PDF</span>
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => handleResendInvoiceEmail(inv.id)}
                                        className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 transition-colors"
                                        title="Send formatted invoice email to client"
                                      >
                                        <Send className="w-3.5 h-3.5" />
                                        <span>Send to Client</span>
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => handleDeleteInvoice(inv.id)}
                                        className="p-1.5 rounded-xl bg-white border border-slate-300 hover:bg-rose-50 text-rose-600 transition-colors"
                                        title="Delete invoice record"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          )}

          {/* ================= TAB 4: TASK ALLOCATIONS ================= */}
          {activeTab === "tasks" && (() => {
            const visibleTasks = tasks.filter((t) => {
              if (!isFullAdmin) {
                const matchesId = currentUser?.id && Number(t.assigned_to) === Number(currentUser.id);
                const matchesName =
                  currentUser?.name &&
                  t.assigned_name &&
                  String(t.assigned_name).toLowerCase().includes(String(currentUser.name).toLowerCase());
                if (!matchesId && !matchesName) return false;
              }
              const st = String(t.status || "todo").toLowerCase();
              if (taskStatusFilter === "pending") return st !== "done" && st !== "completed";
              if (taskStatusFilter === "accepted") return Boolean(t.accepted_at) && st !== "done" && st !== "completed";
              if (taskStatusFilter === "done") return st === "done" || st === "completed";
              return true;
            });

            return (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-black">
                      {isFullAdmin ? "Project Tasks & Allocations" : "My Assigned Tasks"}
                    </h3>
                    <p className="text-xs text-slate-600">
                      Accept tasks with your completion date, upload a .zip deliverable with notes when finished, and receive daily 9:00 AM pending task emails.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {isFullAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={handleSendDailyTaskReminder}
                          disabled={sendingTaskReminder}
                          className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-black text-xs font-bold disabled:opacity-60"
                        >
                          {sendingTaskReminder ? "Sending 9:00 AM Digest..." : "Send 9:00 AM Pending Email Now"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setNewTaskModal(true)}
                          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-bold"
                        >
                          + Add New Task
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Filter Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: "all", label: "All Tasks" },
                    { id: "pending", label: "Pending" },
                    { id: "accepted", label: "Accepted" },
                    { id: "done", label: "Completed" },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setTaskStatusFilter(f.id as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                        taskStatusFilter === f.id
                          ? "bg-blue-600 text-black border-blue-600"
                          : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-600 font-mono">
                          <th className="pb-3 pr-3">Task &amp; Project</th>
                          <th className="pb-3 pr-3">Assigned To</th>
                          <th className="pb-3 pr-3">Priority</th>
                          <th className="pb-3 pr-3">Due / Accepted / Completed</th>
                          <th className="pb-3 pr-3">Status</th>
                          <th className="pb-3 text-right">Actions &amp; Deliverable</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {visibleTasks.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-8 text-center text-slate-500">
                              No tasks found for this filter.
                            </td>
                          </tr>
                        ) : (
                          visibleTasks.map((t) => {
                            const isDone = t.status === "done" || t.status === "completed";
                            const isAccepted = Boolean(t.accepted_at || t.accepted_completion_date);
                            return (
                              <tr key={t.id} className="hover:bg-blue-50/40 align-top">
                                <td className="py-3.5 pr-3">
                                  <div className="font-bold text-black">{t.title}</div>
                                  {t.project_title && (
                                    <div className="text-[11px] font-semibold text-blue-700 mt-0.5">
                                      Project: {t.project_title}
                                    </div>
                                  )}
                                  {t.description && (
                                    <div className="text-[11px] text-slate-600 mt-1 max-w-xs line-clamp-2">
                                      {t.description}
                                    </div>
                                  )}
                                  {t.completion_notes && (
                                    <div className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2 py-1 mt-1.5 max-w-xs">
                                      <strong>Completion Note:</strong> {t.completion_notes}
                                    </div>
                                  )}
                                </td>
                                <td className="py-3.5 pr-3 text-blue-700 font-semibold">
                                  {t.assigned_name || "Unassigned"}
                                </td>
                                <td className="py-3.5 pr-3">
                                  <span
                                    className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold ${
                                      t.priority === "urgent" || t.priority === "high"
                                        ? "bg-rose-100 text-rose-700"
                                        : "bg-slate-100 text-slate-700"
                                    }`}
                                  >
                                    {t.priority}
                                  </span>
                                </td>
                                <td className="py-3.5 pr-3 text-slate-700 font-mono text-[11px] space-y-1">
                                  <div>
                                    Due: {t.due_date ? String(t.due_date).slice(0, 10) : "—"}
                                  </div>
                                  {t.accepted_completion_date && (
                                    <div className="text-sky-700 font-semibold">
                                      Accepted: {String(t.accepted_completion_date).slice(0, 10)}
                                    </div>
                                  )}
                                  {t.completion_date && (
                                    <div className="text-emerald-700 font-semibold">
                                      Completed: {String(t.completion_date).slice(0, 10)}
                                    </div>
                                  )}
                                </td>
                                <td className="py-3.5 pr-3">
                                  <span
                                    className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase ${
                                      isDone
                                        ? "bg-emerald-100 text-emerald-800"
                                        : isAccepted
                                        ? "bg-sky-100 text-sky-800"
                                        : "bg-amber-100 text-amber-800"
                                    }`}
                                  >
                                    {String(t.status || "todo").replace("_", " ")}
                                  </span>
                                </td>
                                <td className="py-3.5 text-right space-x-1.5 whitespace-nowrap">
                                  {!isDone && !isAccepted && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setAcceptTaskModal(t);
                                        setAcceptCompletionDate(
                                          t.due_date ? String(t.due_date).slice(0, 10) : new Date().toISOString().slice(0, 10)
                                        );
                                      }}
                                      className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-black text-[11px] font-bold"
                                    >
                                      Accept Task
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCompleteTaskModal(t);
                                      const now = new Date();
                                      const localIso = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
                                        .toISOString()
                                        .slice(0, 16);
                                      setCompleteDate(localIso);
                                      setCompleteDesc("");
                                      setCompleteZipFile(null);
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold"
                                  >
                                    {isDone ? "Upload Another ZIP" : "Finish & Upload ZIP"}
                                  </button>
                                  {Array.isArray(t.deliverables) && t.deliverables.length > 0 ? (
                                    <div className="mt-2 space-y-1 text-left">
                                      {t.deliverables.map((deliv: any) => (
                                        <div
                                          key={deliv.id}
                                          className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px]"
                                        >
                                          <div className="min-w-0">
                                            <a
                                              href={deliv.zip_path}
                                              download={deliv.zip_name || "deliverable.zip"}
                                              className="font-bold text-indigo-700 hover:underline truncate block max-w-[160px]"
                                              title={deliv.description || deliv.zip_name}
                                            >
                                              {deliv.zip_name}
                                            </a>
                                            <span className="text-[10px] font-mono text-slate-500">
                                              {deliv.upload_datetime
                                                ? new Date(deliv.upload_datetime).toLocaleString("en-IN", {
                                                    day: "2-digit",
                                                    month: "short",
                                                    year: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                    hour12: true,
                                                  })
                                                : ""}
                                            </span>
                                          </div>
                                          <button
                                            type="button"
                                            onClick={async () => {
                                              if (!confirm(`Permanently delete ${deliv.zip_name} from disk & database?`)) return;
                                              const r = await fetch(`/api/tasks/complete?deliverableId=${deliv.id}`, {
                                                method: "DELETE",
                                              });
                                              const d = await r.json();
                                              if (d.success) {
                                                notify(d.message || "ZIP deleted.");
                                                fetchData();
                                              } else {
                                                alert(d.message || "Delete failed");
                                              }
                                            }}
                                            className="px-2 py-0.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-800 text-[10px] font-bold shrink-0"
                                            title="Delete ZIP permanently"
                                          >
                                            Delete
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    t.completion_zip_path && (
                                      <div className="inline-flex items-center gap-1.5">
                                        <a
                                          href={t.completion_zip_path}
                                          download={t.completion_zip_name || "deliverable.zip"}
                                          className="inline-block px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-[11px] font-bold"
                                        >
                                          Download ZIP
                                        </a>
                                        <button
                                          type="button"
                                          onClick={async () => {
                                            if (!confirm("Permanently delete this ZIP from disk & database?")) return;
                                            const r = await fetch(`/api/tasks/complete?taskId=${t.id}`, {
                                              method: "DELETE",
                                            });
                                            const d = await r.json();
                                            if (d.success) {
                                              notify(d.message || "ZIP deleted.");
                                              fetchData();
                                            }
                                          }}
                                          className="px-2 py-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 text-[11px] font-bold"
                                        >
                                          Delete ZIP
                                        </button>
                                      </div>
                                    )
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCommentsTaskModal(t);
                                      setNewTaskCommentText("");
                                      setCommentMenuOpenId(null);
                                      setEditingCommentId(null);
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-[11px] font-bold"
                                  >
                                    Comments ({Array.isArray(t.comments) ? t.comments.length : 0})
                                  </button>
                                  {isFullAdmin && (
                                    <button
                                      type="button"
                                      onClick={() => handleOpenEditTask(t)}
                                      className="px-2 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-[11px] font-bold"
                                    >
                                      Edit
                                    </button>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ================= TAB 5: DAILY PROJECT UPDATES (EMPLOYEE-WISE) ================= */}
          {activeTab === "daily_updates" && (
            <div className="space-y-8">
              {/* Daily Update Submission Form */}
              <div className="p-6 rounded-3xl bg-slate-900/70 border border-slate-800 shadow-xl">
                <h3 className="text-base font-bold text-black mb-1">Submit Daily Standup & Project Update</h3>
                <p className="text-xs text-slate-400 mb-6">Record work accomplished, hours spent, blockers, and next milestones.</p>

                <form onSubmit={handleDailyUpdateSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Select Project *</label>
                      <select
                        required
                        value={updateProjectId}
                        onChange={(e) => setUpdateProjectId(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                      >
                        <option value="">-- Choose Project --</option>
                        {projects.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Hours Spent *</label>
                      <input
                        type="number"
                        step="0.5"
                        required
                        value={updateHours}
                        onChange={(e) => setUpdateHours(e.target.value)}
                        placeholder="8.0"
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Date</label>
                      <input
                        type="date"
                        defaultValue={new Date().toISOString().slice(0, 10)}
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Work Accomplished Today *</label>
                    <textarea
                      rows={3}
                      required
                      value={updateWorkDone}
                      onChange={(e) => setUpdateWorkDone(e.target.value)}
                      placeholder="Integrated 2FA numeric OTP verification with MySQL xwsai_db, tested responsive header and dropdowns..."
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Blockers / Challenges</label>
                      <input
                        type="text"
                        value={updateBlockers}
                        onChange={(e) => setUpdateBlockers(e.target.value)}
                        placeholder="None, or waiting for API keys..."
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Plan for Tomorrow</label>
                      <input
                        type="text"
                        value={updateNextPlan}
                        onChange={(e) => setUpdateNextPlan(e.target.value)}
                        placeholder="Implement PDF statement generator and quotation layout..."
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-black font-bold text-xs shadow-md"
                  >
                    Submit Daily Standup
                  </button>
                </form>
              </div>

              {/* Historical Updates List (Employee-wise) */}
              <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 shadow-xl">
                <h3 className="text-base font-bold text-black mb-4">Historical Daily Updates (Employee-Wise)</h3>
                <div className="space-y-3">
                  {dailyUpdates.map((up) => (
                    <div key={up.id} className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-black text-xs">{up.employee_name}</span>
                          <span className="text-[10px] font-mono text-blue-400 bg-blue-950 px-2 py-0.5 rounded border border-blue-900">
                            {up.project_title || `Project #${up.project_id}`}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-slate-400">
                          {new Date(up.update_date).toLocaleDateString()} • {up.hours_spent} hrs
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mb-2 leading-relaxed">{up.work_done}</p>
                      {up.next_plan && (
                        <div className="text-[11px] text-slate-400">
                          <strong className="text-slate-300">Next Plan:</strong> {up.next_plan}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 6: WISHES & CELEBRATIONS ================= */}
          {activeTab === "wishes" && (
            <div className="space-y-8">
              <OccasionManagementHub currentUser={currentUser} notify={notify} />

              <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-mono uppercase tracking-wider text-pink-400 font-bold">
                      Automated Wishes Engine
                    </span>
                    <h3 className="text-xl font-bold text-black mt-1">
                      7:00 AM Automated Greetings (Birthdays & Anniversaries)
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 max-w-2xl">
                      System automatically checks employee and registered user birthdays, anniversaries, and festive functions every day at 7:00 AM. Options available for Same Day dispatch or 1 Day Prior reminder.
                    </p>
                  </div>
                  <button
                    onClick={() => setWishModal(true)}
                    className="px-5 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-black text-xs font-bold shrink-0 shadow-lg shadow-pink-600/30"
                  >
                    + Schedule New Greeting
                  </button>
                </div>
              </div>

              {/* Users & Employees Birthday Registry */}
              <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 shadow-xl">
                <h3 className="text-base font-bold text-black mb-4">Stored User & Employee Profile Dates</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-mono">
                        <th className="pb-3">Name</th>
                        <th className="pb-3">Role</th>
                        <th className="pb-3">Email Address</th>
                        <th className="pb-3">Birthdate</th>
                        <th className="pb-3">Anniversary / Joining</th>
                        <th className="pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {wishesList.map((u) => (
                        <tr key={u.id} className="hover:bg-slate-800/30">
                          <td className="py-3 font-bold text-black">
                            {u.first_name} {u.last_name}
                          </td>
                          <td className="py-3">
                            <span className="capitalize text-slate-300">{u.role}</span>
                          </td>
                          <td className="py-3 font-mono text-slate-400">{u.email}</td>
                          <td className="py-3 font-mono text-pink-400">
                            {u.birthdate ? new Date(u.birthdate).toLocaleDateString() : "—"}
                          </td>
                          <td className="py-3 font-mono text-purple-400">
                            {u.anniversary_date ? new Date(u.anniversary_date).toLocaleDateString() : "—"}
                          </td>
                          <td className="py-3 text-right space-x-2">
                            <button
                              onClick={() => handleInstantWish(u, "birthday")}
                              className="px-2.5 py-1 rounded bg-pink-600/20 hover:bg-pink-600 text-pink-300 hover:text-black text-[11px] font-semibold"
                            >
                              Birthday Wish
                            </button>
                            <button
                              onClick={() => handleInstantWish(u, "anniversary")}
                              className="px-2.5 py-1 rounded bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-black text-[11px] font-semibold"
                            >
                              Anniversary Wish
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

          {/* ================= TAB 7: PROMOTIONAL EMAILS ================= */}
          {activeTab === "promotions" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-black">Promotional Event Emails & Campaigns</h3>
                  <p className="text-xs text-slate-400">Broadcast emails to all registered users or employees for company milestones.</p>
                </div>
                <button
                  onClick={() => setPromoModal(true)}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-black text-xs font-bold"
                >
                  + New Campaign
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {promotions.map((p) => (
                  <div key={p.id} className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-mono uppercase text-rose-400 bg-rose-950 px-2 py-0.5 rounded border border-rose-900">
                        {p.target_audience.replace("_", " ")}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">
                        {p.event_date ? new Date(p.event_date).toLocaleDateString() : "Immediate"}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-black mb-2">{p.subject}</h4>
                    <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed mb-4">{p.content_html}</p>
                    <button
                      onClick={() => notify(`Broadcast campaign "${p.subject}" dispatched to ${p.target_audience}!`)}
                      className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-black text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Broadcast Now</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB 8: DAILY EXPENSES & BANK LEDGER (LIGHT THEME) ================= */}
          {activeTab === "expenses" && (
            <ExpensesLedgerView
              expenses={expenses}
              projects={projects}
              stats={stats}
              currentUser={currentUser}
              notify={notify}
              onRefresh={fetchData}
              onDeleteExpense={(id) => handleDeleteRecord("expenses_income", id)}
              formatDateMMDDYYYY={formatDateMMDDYYYY}
              openAddSignal={ledgerAddSignal}
              openPdfSignal={ledgerPdfSignal}
            />
          )}

          {/* ================= TAB 9: FOLLOW-UP NOTES & REMINDERS ================= */}
          {activeTab === "notes" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-black">Important Notes & Automated Follow-Up Reminders</h3>
                  <p className="text-xs text-slate-400">
                    Sends automated email reminders daily, weekly, monthly, quarterly, or yearly on designated dates.
                  </p>
                </div>
                <button
                  onClick={() => setNoteModal(true)}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-black text-xs font-bold"
                >
                  + Add Follow-Up Note
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {notes.map((n) => (
                  <div key={n.id} className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 bg-amber-950 px-2 py-0.5 rounded border border-amber-900">
                          {n.reminder_frequency} reminder
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          Due: {new Date(n.due_date).toLocaleDateString()}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-black mb-2">{n.title}</h4>
                      <p className="text-xs text-slate-300 leading-relaxed mb-4">{n.note_content}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                      <span className="font-mono text-slate-500">{n.notify_email}</span>
                      <button
                        onClick={() => handleDeleteRecord("important_notes", n.id)}
                        className="text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB 10: DOMAINS & CLIENT QUOTATIONS ================= */}
          {activeTab === "domains" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-black">Domain Management & Quotation Generator</h3>
                  <p className="text-xs text-slate-400">
                    Track registration & expiry dates (1, 2, 3+ years), and generate client-ready quotations with company logo.
                  </p>
                </div>
                <button
                  onClick={() => setDomainModal(true)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-black text-xs font-bold"
                >
                  + Add Domain & Quote
                </button>
              </div>

              <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-mono">
                        <th className="pb-3">Domain Name</th>
                        <th className="pb-3">Client Details</th>
                        <th className="pb-3">Selected Hosting Plan</th>
                        <th className="pb-3">Registered</th>
                        <th className="pb-3">Duration</th>
                        <th className="pb-3">Expiry Date</th>
                        <th className="pb-3">Quote #</th>
                        <th className="pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {domains.map((dom) => (
                        <tr key={dom.id} className="hover:bg-slate-800/30">
                          <td className="py-3.5 font-bold text-black flex items-center gap-2">
                            <Globe className="w-3.5 h-3.5 text-blue-400" />
                            <span>{dom.domain_name}</span>
                          </td>
                          <td className="py-3.5 text-slate-300">
                            {dom.client_name} <br />
                            <span className="text-[10px] text-slate-500 font-mono">{dom.client_email}</span>
                          </td>
                          {/* Selected Hosting Plan Column */}
                          <td className="py-3.5 text-slate-200">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-950/80 border border-blue-800/80 text-blue-300 font-semibold text-[11px]">
                              <Server className="w-3 h-3 text-blue-400" />
                              <span>{dom.hosting_plan_name || "Standard Plan (Cloud Hosting)"}</span>
                            </span>
                            <div className="text-[10px] text-emerald-400 font-mono mt-1">
                              ₹{Number(dom.hosting_plan_price || 14999).toLocaleString()}/yr
                            </div>
                          </td>
                          <td className="py-3.5 font-mono text-slate-400">
                            {new Date(dom.register_date).toLocaleDateString()}
                          </td>
                          <td className="py-3.5 font-mono text-indigo-400 font-bold">
                            {dom.duration_years} Year(s)
                          </td>
                          <td className="py-3.5 font-mono text-amber-400 font-semibold">
                            {new Date(dom.expiry_date).toLocaleDateString()}
                          </td>
                          <td className="py-3.5 font-mono text-slate-300">
                            {dom.quotation_number || "Q-XWS-101"}
                          </td>
                          <td className="py-3.5 text-right space-x-2">
                            <button
                              onClick={() => setViewQuotation(dom)}
                              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-black text-xs font-semibold transition-all inline-flex items-center gap-1"
                            >
                              <FileText className="w-3 h-3" />
                              <span>View Quotation</span>
                            </button>
                            <button
                              onClick={() => handleDeleteRecord("domains_quotations", dom.id)}
                              className="text-rose-400 hover:text-rose-300 p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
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

          {/* ================= TAB: HOSTING & DOMAIN PLANS BACKEND MANAGER ================= */}
          {activeTab === "hosting_plans" && (
            <div className="space-y-6">
              {/* Header Banner */}
              <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-900/90 via-[#070d1e] to-slate-900/90 border border-slate-800 shadow-2xl relative overflow-hidden">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                  <div className="space-y-2 max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold font-mono">
                      <Server className="w-3.5 h-3.5" />
                      <span>Live MySQL Database Manager • xwsai_db.hosting_plans</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-black tracking-tight">
                      Hosting & Domain Plans Management
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Add and manage high-performance web hosting packages from backend with <strong>Domain</strong> rules, <strong>Cloudflare CDN & Free SSL Certificate</strong>, NVMe storage, and live pricing.
                    </p>
                  </div>
                  <button
                    onClick={handleOpenAddPlanModal}
                    className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 text-black text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-600/30 shrink-0 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Add Hosting Plan</span>
                  </button>
                </div>
              </div>

              {/* Plans Table */}
              <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-mono">
                        <th className="pb-3">Plan Name & Slug</th>
                        <th className="pb-3">Annual Price</th>
                        <th className="pb-3">Domain Inclusion</th>
                        <th className="pb-3">SSL & CDN Security</th>
                        <th className="pb-3">Storage / Bandwidth</th>
                        <th className="pb-3">Popular</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {hostingPlansList.map((hp) => (
                        <tr key={hp.id} className="hover:bg-slate-800/30 transition-colors">
                          {/* Plan Name & Badge */}
                          <td className="py-3.5 text-black font-bold">
                            <div className="flex items-center gap-2.5">
                              <span className="w-8 h-8 rounded-lg bg-blue-950/80 border border-blue-800/80 flex items-center justify-center text-blue-400 shrink-0">
                                <Server className="w-4 h-4" />
                              </span>
                              <div>
                                <span className="text-sm font-bold block text-black">{hp.name}</span>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <span className="text-[10px] font-mono text-slate-400">ID: {hp.plan_id || hp.id}</span>
                                  {hp.badge && (
                                    <span className="text-[9px] font-mono uppercase px-1.5 py-0.2 rounded bg-blue-950 text-blue-300 border border-blue-800">
                                      {hp.badge}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Annual Price */}
                          <td className="py-3.5 font-mono">
                            <div className="text-sm font-black text-emerald-400">
                              ₹{Number(hp.priceAnnual || 14999).toLocaleString()}/yr
                            </div>
                            {hp.originalPriceAnnual && (
                              <div className="text-[10px] text-slate-500 line-through">
                                ₹{Number(hp.originalPriceAnnual).toLocaleString()}/yr
                              </div>
                            )}
                          </td>

                          {/* Domain Inclusion */}
                          <td className="py-3.5 text-slate-200">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-950/60 border border-indigo-800/60 text-indigo-300 font-semibold text-[11px]">
                              <Globe className="w-3 h-3 text-indigo-400 shrink-0" />
                              <span>{hp.domainInclusion || "Domain Available"}</span>
                            </span>
                          </td>

                          {/* SSL & CDN Security */}
                          <td className="py-3.5 text-slate-200">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 font-medium text-[11px]">
                              <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
                              <span>{hp.sslCdnFeature || "Cloudflare CDN & Free SSL Certificate"}</span>
                            </span>
                          </td>

                          {/* Storage & Bandwidth */}
                          <td className="py-3.5 font-mono text-slate-300 text-[11px]">
                            <div>{hp.storage}</div>
                            <div className="text-slate-500 text-[10px]">{hp.bandwidth}</div>
                          </td>

                          {/* Popular */}
                          <td className="py-3.5">
                            {hp.popular ? (
                              <span className="px-2 py-0.5 rounded bg-blue-600 text-black font-mono text-[10px] font-bold uppercase">
                                â˜… Yes
                              </span>
                            ) : (
                              <span className="text-slate-500 text-[11px] font-mono">—</span>
                            )}
                          </td>

                          {/* Status */}
                          <td className="py-3.5">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                hp.is_active
                                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                  : "bg-slate-800 border-slate-700 text-slate-500"
                              }`}
                            >
                              {hp.is_active ? "Active" : "Paused"}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 text-right space-x-2">
                            <button
                              onClick={() => handleToggleHostingPlan(hp.dbId || hp.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                            >
                              {hp.is_active ? "Pause" : "Activate"}
                            </button>
                            <button
                              onClick={() => handleOpenEditPlanModal(hp)}
                              className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-black text-xs font-semibold"
                            >
                              <Edit className="w-3.5 h-3.5 inline mr-1" />
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteHostingPlan(hp.dbId || hp.id, hp.name)}
                              className="p-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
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

          {/* ================= TAB 10B: YOUTUBE GROWTH & VIDEOS ================= */}
          {activeTab === "youtube_videos" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-extrabold text-black flex items-center gap-2">
                    <Youtube className="w-5 h-5 text-rose-600" />
                    <span>YouTube Business Growth &amp; Frontend Video Showcase</span>
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Add YouTube URLs with AI-suggested business titles &amp; descriptions, select which videos appear on your website frontend, and track visitor views.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Add YouTube URL Form + AI Suggestion */}
                <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-black">Add YouTube URL to Website</h4>
                    <button
                      type="button"
                      onClick={handleAiSuggestYoutube}
                      disabled={ytAiLoading}
                      className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-black text-[11px] font-bold flex items-center gap-1.5 disabled:opacity-60"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{ytAiLoading ? "Generating..." : "AI Suggest Title & Content"}</span>
                    </button>
                  </div>

                  <form onSubmit={handleAddYoutubeVideo} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-black mb-1">YouTube URL *</label>
                      <input
                        type="url"
                        required
                        value={ytUrlInput}
                        onChange={(e) => setYtUrlInput(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-black"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-black mb-1">Video Title (Business SEO) *</label>
                      <input
                        type="text"
                        required
                        value={ytTitleInput}
                        onChange={(e) => setYtTitleInput(e.target.value)}
                        placeholder="e.g. AI Agents & Custom Software — Xpert Web Solution"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-black"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-black mb-1">Category</label>
                      <select
                        value={ytCategoryInput}
                        onChange={(e) => setYtCategoryInput(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-black"
                      >
                        <option value="AI & Automation">AI &amp; Automation</option>
                        <option value="Web Development">Web Development</option>
                        <option value="Enterprise AI">Enterprise AI</option>
                        <option value="SEO & Growth">SEO &amp; Growth</option>
                        <option value="Custom Software">Custom Software</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-black mb-1">Content / Description (AI Suggested)</label>
                      <textarea
                        rows={3}
                        value={ytDescInput}
                        onChange={(e) => setYtDescInput(e.target.value)}
                        placeholder="Describe how this video helps clients and drives website traffic..."
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-black"
                      />
                    </div>
                    <label className="flex items-center gap-2 text-xs text-black font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ytShowOnFrontend}
                        onChange={(e) => setYtShowOnFrontend(e.target.checked)}
                        className="rounded border-slate-300 text-blue-600"
                      />
                      <span>Select to Show on Frontend Website Immediately</span>
                    </label>
                    <button
                      type="submit"
                      disabled={ytAdding}
                      className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-bold shadow-sm disabled:opacity-60"
                    >
                      {ytAdding ? "Adding Video..." : "+ Add YouTube Video to Website"}
                    </button>
                  </form>

                  {/* Curated Business Suggestions */}
                  {youtubeSuggestions.length > 0 && (
                    <div className="pt-4 border-t border-slate-200 space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                        AI Business YouTube Ideas (1-Click Fill)
                      </div>
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {youtubeSuggestions.map((s, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-black truncate">{s.title}</div>
                              <div className="text-[10px] text-slate-600 truncate">{s.youtube_url}</div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setYtUrlInput(s.youtube_url);
                                setYtTitleInput(s.title);
                                setYtDescInput(s.description);
                                setYtCategoryInput(s.category || "AI & Automation");
                                notify("Loaded business video suggestion into form!");
                              }}
                              className="px-2.5 py-1 rounded-lg bg-blue-600 text-black text-[10px] font-bold shrink-0"
                            >
                              Use
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Website YouTube Library */}
                <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-black">
                      Website YouTube Videos ({youtubeVideos.length})
                    </h4>
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                      {youtubeVideos.filter((v) => v.is_featured).length} Selected for Frontend
                    </span>
                  </div>

                  <div className="space-y-3">
                    {youtubeVideos.length === 0 ? (
                      <div className="py-10 text-center text-xs text-slate-500">
                        No YouTube videos added yet. Use the form on the left to add one.
                      </div>
                    ) : (
                      youtubeVideos.map((v) => (
                        <div
                          key={v.id}
                          className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row gap-3.5 items-start"
                        >
                          <img
                            src={`https://img.youtube.com/vi/${v.video_id}/mqdefault.jpg`}
                            alt={v.title}
                            className="w-full sm:w-40 aspect-video object-cover rounded-xl border border-slate-200 shrink-0"
                          />
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="font-bold text-sm text-black leading-snug">{v.title}</div>
                              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold shrink-0">
                                {v.category || "AI"}
                              </span>
                            </div>
                            {v.description && (
                              <p className="text-xs text-slate-600 line-clamp-2">{v.description}</p>
                            )}
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <span className="text-[11px] font-mono text-slate-700 bg-white border border-slate-200 px-2 py-0.5 rounded-md">
                                Views: {v.views_count || 0}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleToggleYoutubeFeatured(v.id, Boolean(v.is_featured))}
                                className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                                  v.is_featured
                                    ? "bg-emerald-600 text-black"
                                    : "bg-slate-200 text-slate-800 hover:bg-slate-300"
                                }`}
                              >
                                {v.is_featured ? "✓ Shown on Frontend" : "Select for Frontend"}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteYoutubeVideo(v.id)}
                                className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-600 border border-rose-200 text-rose-700 hover:text-black text-[11px] font-bold transition-colors"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 10C: WEBSITE & CLIENT HEALTH / 11 PM MONITOR ================= */}
          {activeTab === "site_monitor" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-extrabold text-black flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-blue-600" />
                    <span>Website &amp; Client Health, Mobile Responsive, SEO &amp; Performance Monitor</span>
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Runs automatically every night at <strong>11:00 PM</strong>: checks all pages, CSS assets, mobile responsiveness, SEO keywords, and performance, auto-repairs if needed, and emails Health + Performance PDFs to <strong>vagheladevr@gmail.com</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRunSiteAudit()}
                  disabled={runningSiteAudit}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-sm disabled:opacity-60"
                >
                  {runningSiteAudit ? "Auditing & Emailing PDFs..." : "Run Full Audit & Email PDFs Now"}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Add Client Website Form */}
                <div className="lg:col-span-4 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
                  <h4 className="text-sm font-bold text-black">Add Client Website to Monitor</h4>
                  <form onSubmit={handleAddMonitoredSite} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-black mb-1">Website / Project Name *</label>
                      <input
                        type="text"
                        required
                        value={newSiteName}
                        onChange={(e) => setNewSiteName(e.target.value)}
                        placeholder="e.g. Acme Corp Portal"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-black"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-black mb-1">Website URL *</label>
                      <input
                        type="text"
                        required
                        value={newSiteUrl}
                        onChange={(e) => setNewSiteUrl(e.target.value)}
                        placeholder="https://clientdomain.com"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-black"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-black mb-1">Client Name</label>
                      <input
                        type="text"
                        value={newClientName}
                        onChange={(e) => setNewClientName(e.target.value)}
                        placeholder="Client company or contact"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-black"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-black mb-1">Client Email (Optional CC/Report)</label>
                      <input
                        type="email"
                        value={newClientEmail}
                        onChange={(e) => setNewClientEmail(e.target.value)}
                        placeholder="client@example.com"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-black"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                    >
                      + Add Client Website
                    </button>
                  </form>
                </div>

                {/* Monitored Websites List */}
                <div className="lg:col-span-8 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
                  <h4 className="text-sm font-bold text-black">Monitored Websites ({monitoredSites.length})</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200">
                          <th className="py-2.5 pr-3">Website</th>
                          <th className="py-2.5 pr-3">Status</th>
                          <th className="py-2.5 pr-3">Health</th>
                          <th className="py-2.5 pr-3">Last Checked</th>
                          <th className="py-2.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {monitoredSites.map((s) => (
                          <tr key={s.id}>
                            <td className="py-3 pr-3">
                              <div className="font-bold text-black">{s.site_name}</div>
                              <div className="text-[11px] text-blue-700 font-mono">{s.base_url}</div>
                            </td>
                            <td className="py-3 pr-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  s.last_status === "ALL_OK"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : s.last_status === "NEEDS_ATTENTION"
                                    ? "bg-rose-100 text-rose-800"
                                    : "bg-slate-100 text-slate-700"
                                }`}
                              >
                                {s.last_status || "Pending"}
                              </span>
                            </td>
                            <td className="py-3 pr-3 font-mono font-bold text-black">
                              {s.last_health_score ?? "—"}%
                            </td>
                            <td className="py-3 pr-3 text-[11px] text-slate-600">
                              {s.last_checked_at ? new Date(s.last_checked_at).toLocaleString() : "Not run yet"}
                            </td>
                            <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleRunSiteAudit(s.id)}
                                disabled={runningSiteAudit}
                                className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-bold"
                              >
                                Audit &amp; Email
                              </button>
                              {!s.is_own_site && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMonitoredSite(s.id)}
                                  className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold"
                                >
                                  Delete
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Recent Audit Reports & PDF Downloads */}
              <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
                <h4 className="text-sm font-bold text-black">Recent Daily Audit &amp; Performance Reports (PDF)</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="py-2.5 pr-3">Date &amp; Website</th>
                        <th className="py-2.5 pr-3">Pages OK</th>
                        <th className="py-2.5 pr-3">Mobile</th>
                        <th className="py-2.5 pr-3">SEO</th>
                        <th className="py-2.5 pr-3">Perf</th>
                        <th className="py-2.5 text-right">Download PDFs</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {siteAuditReports.map((r) => (
                        <tr key={r.id}>
                          <td className="py-3 pr-3">
                            <div className="font-bold text-black">{r.site_name}</div>
                            <div className="text-[11px] text-slate-500">
                              {new Date(r.created_at).toLocaleString()}
                            </div>
                          </td>
                          <td className="py-3 pr-3 font-mono font-bold text-black">
                            {r.passed_pages}/{r.total_pages}
                          </td>
                          <td className="py-3 pr-3 font-mono text-black">{r.mobile_score}%</td>
                          <td className="py-3 pr-3 font-mono text-black">{r.seo_score}%</td>
                          <td className="py-3 pr-3 font-mono text-black">{r.performance_score}/100</td>
                          <td className="py-3 text-right space-x-2 whitespace-nowrap">
                            <a
                              href={`/api/site-monitor?pdfReportId=${r.id}&type=health`}
                              className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-300 text-black text-[11px] font-bold hover:bg-slate-200"
                            >
                              Health &amp; SEO PDF
                            </a>
                            <a
                              href={`/api/site-monitor?pdfReportId=${r.id}&type=performance`}
                              className="inline-block px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-bold hover:bg-indigo-100"
                            >
                              Performance PDF
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 11: SEO, SMO & MARKETING ================= */}
          {activeTab === "seo" && (
            <div className="max-w-4xl space-y-6">
              <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 shadow-xl">
                <h3 className="text-base font-bold text-black mb-1">SEO, SMO & Marketing Configuration</h3>
                <p className="text-xs text-slate-400 mb-6">
                  Manage search engine meta tags, OpenGraph social cards, Google Analytics and marketing tracking pixels.
                </p>

                <form onSubmit={handleUpdateSeo} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Meta Page Title</label>
                    <input
                      type="text"
                      value={seoMetaTitle}
                      onChange={(e) => setSeoMetaTitle(e.target.value)}
                      placeholder="XPERT WEB SOLUTION — Engineering Intelligent Digital Solutions"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Meta Description</label>
                    <textarea
                      rows={3}
                      value={seoMetaDesc}
                      onChange={(e) => setSeoMetaDesc(e.target.value)}
                      placeholder="Offshore software development, AI integrations, ERP platforms..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Meta Keywords</label>
                    <input
                      type="text"
                      value={seoMetaKeywords}
                      onChange={(e) => setSeoMetaKeywords(e.target.value)}
                      placeholder="software development, web development, nextjs, react, ai agents, devops, india offshore"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Google Analytics Measurement ID</label>
                    <input
                      type="text"
                      value={seoAnalyticsId}
                      onChange={(e) => setSeoAnalyticsId(e.target.value)}
                      placeholder="G-WG6H1ZLGF7"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-black font-bold text-xs shadow-md"
                  >
                    Save SEO & SMO Settings
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ================= PHASE 3: SEO & ORGANIC GROWTH MODULE ================= */}
          {activeTab === "seo_growth" && (
            <SeoGrowthCommandCenter
              actorName={currentUser?.name}
              actorId={currentUser?.id ? Number(currentUser.id) : undefined}
            />
          )}

          {/* ================= PHASE 4: AI-POWERED SEO, SMO & COMPETITOR INTELLIGENCE ================= */}
          {activeTab === "seo_intel" && <SeoIntelCommandCenter />}

          {/* ================= PHASE 3: AI MARKETING AUTOMATION MODULE ================= */}
          {activeTab === "ai_marketing" && (
            <MarketingCommandCenter
              actorName={currentUser?.name}
              actorId={currentUser?.id ? Number(currentUser.id) : undefined}
            />
          )}

          {/* ================= PHASE 3: TECHNOLOGY INSIGHTS & BLOG MODULE ================= */}
          {activeTab === "technology_insights" && (
            <InsightsCommandCenter
              actorName={currentUser?.name}
              actorId={currentUser?.id ? Number(currentUser.id) : undefined}
            />
          )}

          {/* ================= PHASE 3 MODULE 4: LEAD GENERATION, ESTIMATOR & CRM PIPELINE ================= */}
          {activeTab === "crm_leads" && (
            <CrmCommandCenter
              actorName={currentUser?.name}
              actorId={currentUser?.id ? Number(currentUser.id) : undefined}
            />
          )}

          {/* ================= PHASE 3 MODULE 5: REVENUE, SUBSCRIPTIONS & INVOICING ================= */}
          {activeTab === "revenue_billing" && (
            <RevenueCommandCenter
              actorName={currentUser?.name}
            />
          )}

          {/* ================= PROJECT-WISE DOCUMENT & MEDIA MANAGEMENT ================= */}
          {activeTab === "project_files" && (
            <ProjectFileManagerView />
          )}

          {/* ================= TAB 12: USERS & PERMISSIONS ================= */}
          {activeTab === "users" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Users, Roles & Permission Control</h3>
                  <p className="text-xs text-slate-500">
                    Add, edit, activate/deactivate, delete user accounts, or configure role permissions.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setNewFirstName("");
                    setNewLastName("");
                    setNewEmail("");
                    setNewMobile("");
                    setNewPassword("");
                    setNewRole("employee");
                    setNewStatus("active");
                    setNewBirthdate("");
                    setNewAnniversary("");
                    setNewUserModal(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-black text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Add New User</span>
                </button>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 font-mono bg-slate-50">
                        <th className="py-3 px-3">Name & Mobile</th>
                        <th className="py-3 px-3">Email Address</th>
                        <th className="py-3 px-3">Role & Status</th>
                        <th className="py-3 px-3">Permissions Matrix</th>
                        <th className="py-3 px-3 text-right">Add / Edit / Rights / Delete</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {usersList.map((u) => {
                        let parsed = { can_view: true, can_create: false, can_update: false, can_delete: false };
                        if (u.permissions) {
                          try {
                            parsed = typeof u.permissions === "string" ? JSON.parse(u.permissions) : u.permissions;
                          } catch {}
                        }
                        const isInactive = u.status === "inactive";
                        return (
                          <tr key={u.id} className="hover:bg-blue-50/40 transition-colors">
                            <td className="py-3 px-3">
                              <div className="font-bold text-slate-900">
                                {u.first_name} {u.last_name}
                              </div>
                              <div className="text-[11px] text-slate-500 font-mono">{u.mobile || "No mobile"}</div>
                            </td>
                            <td className="py-3 px-3 text-slate-600 font-mono">{u.email}</td>
                            <td className="py-3 px-3">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`px-2 py-0.5 rounded font-mono text-[10px] uppercase font-bold ${
                                    u.role === "admin"
                                      ? "bg-purple-50 text-purple-700 border border-purple-200"
                                      : u.role === "employee"
                                      ? "bg-blue-50 text-blue-700 border border-blue-200"
                                      : "bg-slate-100 text-slate-700 border border-slate-200"
                                  }`}
                                >
                                  {u.role}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleToggleUserStatus(u.id, u.status)}
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                    isInactive
                                      ? "bg-rose-50 text-rose-700 border-rose-200"
                                      : "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  }`}
                                  title="Click to toggle active/inactive"
                                >
                                  {isInactive ? "Inactive" : "Active"}
                                </button>
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-1.5 text-[10px] font-mono">
                                <span className={parsed.can_view ? "text-emerald-700 font-bold" : "text-slate-400"}>VIEW</span>
                                <span>&bull;</span>
                                <span className={parsed.can_create ? "text-emerald-700 font-bold" : "text-slate-400"}>CREATE</span>
                                <span>&bull;</span>
                                <span className={parsed.can_update ? "text-emerald-700 font-bold" : "text-slate-400"}>UPDATE</span>
                                <span>&bull;</span>
                                <span className={parsed.can_delete ? "text-rose-600 font-bold" : "text-slate-400"}>DELETE</span>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditUser(u)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-600 border border-blue-200 text-blue-700 hover:text-black text-[11px] font-bold transition-colors"
                                >
                                  <Edit className="w-3 h-3" /> Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPermModalUser(u);
                                    setPermRole(u.role || "employee");
                                    setPermCanView(parsed.can_view ?? true);
                                    setPermCanCreate(parsed.can_create ?? true);
                                    setPermCanUpdate(parsed.can_update ?? true);
                                    setPermCanDelete(parsed.can_delete ?? false);
                                    setPermModules(
                                      Array.isArray((parsed as any).modules) && (parsed as any).modules.length > 0
                                        ? (parsed as any).modules
                                        : ["projects", "tasks", "daily_updates"]
                                    );
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 text-[11px] font-semibold"
                                >
                                  Rights
                                </button>
                                {Number(u.id) !== 1 && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteUser(u.id)}
                                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 border border-rose-200 text-rose-600 hover:text-black transition-colors"
                                    title="Delete User"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 13: SYSTEM AUDIT LOGS ================= */}
          {activeTab === "audit" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">System Data Logs & Audit Trail</h3>
                <p className="text-xs text-slate-500">
                  Cryptographic log of all create, update, delete, view, and login transactions across users.
                </p>
              </div>

              <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 font-mono">
                        <th className="pb-3">Timestamp</th>
                        <th className="pb-3">User</th>
                        <th className="pb-3">Action</th>
                        <th className="pb-3">Module</th>
                        <th className="pb-3">Transaction Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono">
                      {auditLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50">
                          <td className="py-3 text-slate-500 whitespace-nowrap">
                            {new Date(log.created_at).toLocaleString()}
                          </td>
                          <td className="py-3 text-slate-900 font-bold">{log.user_name || "System"}</td>
                          <td className="py-3">
                            <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-700 text-[10px] border border-blue-200 font-bold">
                              {log.action}
                            </span>
                          </td>
                          <td className="py-3 text-indigo-600 font-semibold">{log.module}</td>
                          <td className="py-3 text-slate-700 font-sans text-xs">{log.details}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB: SALARY SLIPS (UNDER HR & FINANCE) ================= */}
          {activeTab === "salary_slips" && (
            <SalarySlipsView
              teamMembers={teamMembersList.length > 0 ? teamMembersList : teamMembers}
              actorId={currentUser?.id}
              actorName={currentUser?.name || "Admin"}
            />
          )}

          {/* ================= TAB: BACKUP & RESTORE (UNDER SETTINGS, SUPER ADMIN ONLY) ================= */}
          {activeTab === "backup_restore" && (
            <BackupRestoreView
              actorId={currentUser?.id}
              isSuperAdmin={isFullAdmin}
              onNotify={(msg) => notify(msg)}
            />
          )}

          {/* ================= TAB: FRONT EFFECT (UNDER SETTINGS) ================= */}
          {activeTab === "front_effect" && (
            <FrontEffectSettingsView
              actorId={currentUser?.id}
              actorName={currentUser?.name || "Admin"}
              onNotify={notify}
            />
          )}

          {/* ================= TAB: MENU & SUBMENU MANAGER (UNDER SETTINGS) ================= */}
          {activeTab === "menu_manager" && (
            <MenuManagerView
              actorId={currentUser?.id}
              actorName={currentUser?.name || "Admin"}
              onNotify={notify}
            />
          )}

          {/* ================= TAB 14: SETTINGS (##setting) ================= */}
          {activeTab === "settings" && (
            <div className="space-y-8 max-w-6xl pb-16">
              {/* Header Banner */}
              <div className="p-6 rounded-3xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-blue-700 font-bold uppercase tracking-wider mb-1">
                    <Settings className="w-4 h-4" />
                    <span>System Settings & Configuration (##setting)</span>
                  </div>
                  <h2 className="text-2xl font-black text-slate-900">
                    Admin Workspace Settings
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Manage top bar theme color, navigation menus & AI SEO, admin login credentials, email address, company invoicing & bank details, and SMTP relay.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {isFullAdmin && (
                    <button
                      type="button"
                      onClick={() => handleSelectAdminTab("backup_restore")}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 cursor-pointer"
                    >
                      <Database className="w-3.5 h-3.5" />
                      <span>Backup &amp; Restore</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSelectAdminTab("front_effect")}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-black text-xs font-bold shadow-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Front Effect (ON/OFF)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectAdminTab("menu_manager")}
                    className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-black text-xs font-bold shadow-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <Menu className="w-3.5 h-3.5" />
                    <span>Open Menu & Submenu Manager</span>
                  </button>
                  <button
                    onClick={fetchSettingsAndNotifs}
                    className="px-4 py-2 rounded-xl bg-white border border-blue-200 text-xs font-bold text-blue-700 hover:bg-blue-50 shadow-sm flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Reload Settings</span>
                  </button>
                </div>
              </div>

              {/* SECTION 0: ADMIN THEME & COLOR STUDIO */}
              <AdminThemeSettingsView
                theme={adminTheme}
                onChange={(next) => setAdminTheme(next)}
                onSave={handleSaveAdminTheme}
                onReset={handleResetAdminTheme}
                saving={savingAdminTheme}
              />

              {/* SECTION 1: EMAIL CHANGE & ADMIN PROFILE */}
              <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="pb-4 border-b border-slate-100">
                  <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <Mail className="w-5 h-5 text-indigo-600" />
                    <span>Admin Email Change & Profile Settings</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Update the primary administrator email address, full name, phone number, and security key.
                  </p>
                </div>

                <form onSubmit={handleSaveEmailAndProfile} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Primary Email */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Admin Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={editAdminEmail}
                        onChange={(e) => setEditAdminEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500 bg-slate-50/50"
                        placeholder="admin@xpertwebsolution.com"
                      />
                      <p className="text-[11px] text-slate-500 mt-1">
                        All quotation receipts, monthly invoices CC, and portal system notifications send to this email.
                      </p>
                    </div>

                    {/* First Name */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">First Name *</label>
                      <input
                        type="text"
                        required
                        value={editAdminFirstName}
                        onChange={(e) => setEditAdminFirstName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                        placeholder="e.g. Dharmendra"
                      />
                    </div>

                    {/* Last Name */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Last Name / Surname *</label>
                      <input
                        type="text"
                        required
                        value={editAdminLastName}
                        onChange={(e) => setEditAdminLastName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                        placeholder="e.g. Vaghela"
                      />
                    </div>

                    {/* Mobile Number */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Admin Mobile Number</label>
                      <input
                        type="text"
                        value={editAdminMobile}
                        onChange={(e) => setEditAdminMobile(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500"
                        placeholder="+91 94294 65636"
                      />
                    </div>

                    {/* Security Key */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Security PIN / Admin Key
                      </label>
                      <input
                        type="text"
                        value={editSecurityKey}
                        onChange={(e) => setEditSecurityKey(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500"
                        placeholder="XWS-SECURE-2026"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-black text-xs font-bold shadow-md shadow-blue-600/20 flex items-center gap-2 transition-all disabled:opacity-50"
                    >
                      {savingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                      <span>Save Email & Profile Settings</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* SECTION 2B: ADMIN 2-STEP VERIFICATION & SESSION TIME CONTROLS */}
              <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="pb-4 border-b border-slate-100">
                  <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    <span>Admin 2-Step Verification &amp; Session Timeout</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Turn Admin Email OTP 2-Step Verification ON or OFF, and configure how long an idle session stays logged in.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Admin 2-Step Verification ON/OFF */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-white flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-bold text-black">Admin 2-Step Verification (Email OTP)</div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        {admin2faEnabled
                          ? "ON — Admin login sends a 6-digit OTP code to email."
                          : "OFF — Admin logs in directly with email and password."}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={savingSecurityControls}
                      onClick={async () => {
                        const nextVal = !admin2faEnabled;
                        setAdmin2faEnabled(nextVal);
                        setSavingSecurityControls(true);
                        try {
                          const res = await fetch("/api/admin/settings", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              action: "update_settings",
                              actorId: currentUser?.id,
                              actorName: currentUser?.name || "Admin",
                              settings: {
                                admin_2fa_enabled: nextVal ? "true" : "false",
                              },
                            }),
                          });
                          const data = await res.json();
                          if (data.success) {
                            notify(`Admin 2-Step Verification turned ${nextVal ? "ON" : "OFF"} and saved.`);
                          } else {
                            setAdmin2faEnabled(!nextVal);
                            notify(data.error || "Failed to save 2-Step setting");
                          }
                        } catch (err: any) {
                          setAdmin2faEnabled(!nextVal);
                          notify(err.message || "Error saving 2-Step setting");
                        } finally {
                          setSavingSecurityControls(false);
                        }
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold border transition-all shrink-0 disabled:opacity-50 ${
                        admin2faEnabled
                          ? "bg-emerald-600 text-white border-emerald-700"
                          : "bg-slate-200 text-black border-slate-300"
                      }`}
                    >
                      {admin2faEnabled ? "ON" : "OFF"}
                    </button>
                  </div>

                  {/* Session Timeout Setting */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-sm font-bold text-black">Session Timeout (Minutes)</label>
                      <span className="text-xs font-mono font-semibold text-slate-600">
                        Current: {Math.max(1, Number(sessionTimeoutMinutes) || 10)} min
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={1440}
                        value={sessionTimeoutMinutes}
                        onChange={(e) => setSessionTimeoutMinutes(e.target.value)}
                        className="w-28 px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono font-bold text-black bg-white"
                      />
                      {[10, 30, 60, 120, 480].map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => setSessionTimeoutMinutes(String(mins))}
                          className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                            Number(sessionTimeoutMinutes) === mins
                              ? "bg-slate-900 text-white border-slate-900"
                              : "bg-white text-black border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          {mins >= 60 ? `${mins / 60}h` : `${mins}m`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* All Email Send Notifications ON/OFF */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-white flex items-center justify-between gap-4 md:col-span-2">
                    <div>
                      <div className="text-sm font-bold text-black">All Email Send Notifications (ON / OFF)</div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        {emailNotificationsEnabled
                          ? "ON — Automated system, inquiry, audit, and alert notification emails are dispatched."
                          : "OFF — System notification emails are paused (in-app bell notifications still log in DB)."}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={savingSecurityControls}
                      onClick={async () => {
                        const nextVal = !emailNotificationsEnabled;
                        setEmailNotificationsEnabled(nextVal);
                        setSavingSecurityControls(true);
                        try {
                          const res = await fetch("/api/admin/settings", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              action: "update_settings",
                              actorId: currentUser?.id,
                              actorName: currentUser?.name || "Admin",
                              settings: {
                                email_notifications_enabled: nextVal ? "true" : "false",
                              },
                            }),
                          });
                          const data = await res.json();
                          if (data.success) {
                            notify(`All Email Send Notifications turned ${nextVal ? "ON" : "OFF"} and saved.`);
                          } else {
                            setEmailNotificationsEnabled(!nextVal);
                            notify(data.error || "Failed to save email notification setting");
                          }
                        } catch (err: any) {
                          setEmailNotificationsEnabled(!nextVal);
                          notify(err.message || "Error saving email notification setting");
                        } finally {
                          setSavingSecurityControls(false);
                        }
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold border transition-all shrink-0 disabled:opacity-50 ${
                        emailNotificationsEnabled
                          ? "bg-emerald-600 text-white border-emerald-700"
                          : "bg-slate-200 text-black border-slate-300"
                      }`}
                    >
                      {emailNotificationsEnabled ? "ON" : "OFF"}
                    </button>
                  </div>

                  {/* Per-Module Email Send Notifications ON/OFF */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 md:col-span-2 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-black">Module-Wise Email Send Notifications (ON / OFF)</div>
                        <div className="text-xs text-slate-600">
                          Turn email notifications ON or OFF separately for each module. Changes save immediately.
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500">
                        {Object.values(emailNotifyModules).filter(Boolean).length} / 9 Enabled
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {[
                        { key: "inquiry", label: "Contact Inquiries", desc: "Public contact & quote leads" },
                        { key: "job_application", label: "HR & Job Applications", desc: "Career applications & hiring" },
                        { key: "domain_quotation", label: "Domain Quotations", desc: "Domain & proforma requests" },
                        { key: "hosting_order", label: "Hosting Orders", desc: "New server & hosting orders" },
                        { key: "invoice", label: "Project Invoices", desc: "Invoice generation & alerts" },
                        { key: "reminder", label: "Task & CRM Reminders", desc: "Daily 9 AM tasks & follow-ups" },
                        { key: "system", label: "System & Audit Alerts", desc: "Login, OTP & audit log alerts" },
                        { key: "seo_report", label: "SEO & Keyword Reports", desc: "Keyword market rank reports" },
                        { key: "site_monitor", label: "Daily Site Monitor", desc: "Health, mobile & SEO PDFs" },
                      ].map((mod) => {
                        const enabled = emailNotifyModules[mod.key] !== false;
                        return (
                          <div
                            key={mod.key}
                            className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 truncate">{mod.label}</div>
                              <div className="text-[10px] text-slate-500 truncate">{mod.desc}</div>
                            </div>
                            <button
                              type="button"
                              disabled={savingSecurityControls}
                              onClick={async () => {
                                const nextVal = !enabled;
                                setEmailNotifyModules((prev) => ({ ...prev, [mod.key]: nextVal }));
                                try {
                                  const res = await fetch("/api/admin/settings", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({
                                      action: "update_settings",
                                      actorId: currentUser?.id,
                                      actorName: currentUser?.name || "Admin",
                                      settings: {
                                        [`email_notify_${mod.key}`]: nextVal ? "true" : "false",
                                      },
                                    }),
                                  });
                                  const data = await res.json();
                                  if (data.success) {
                                    notify(`${mod.label} email notifications turned ${nextVal ? "ON" : "OFF"}.`);
                                  } else {
                                    setEmailNotifyModules((prev) => ({ ...prev, [mod.key]: !nextVal }));
                                    notify(data.error || "Failed to update module notification");
                                  }
                                } catch (err: any) {
                                  setEmailNotifyModules((prev) => ({ ...prev, [mod.key]: !nextVal }));
                                  notify(err.message || "Error updating module notification");
                                }
                              }}
                              className={`px-3 py-1 rounded-lg text-[11px] font-extrabold border transition-all shrink-0 ${
                                enabled
                                  ? "bg-emerald-600 text-white border-emerald-700"
                                  : "bg-slate-200 text-slate-800 border-slate-300"
                              }`}
                            >
                              {enabled ? "ON" : "OFF"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={savingSecurityControls}
                    onClick={async () => {
                      setSavingSecurityControls(true);
                      try {
                        const mins = Math.max(1, Math.min(1440, Number(sessionTimeoutMinutes) || 10));
                        setSessionTimeoutMinutes(String(mins));
                        const moduleSettingsPayload: Record<string, string> = {};
                        Object.entries(emailNotifyModules).forEach(([k, v]) => {
                          moduleSettingsPayload[`email_notify_${k}`] = v ? "true" : "false";
                        });
                        const res = await fetch("/api/admin/settings", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            action: "update_settings",
                            settings: {
                              admin_2fa_enabled: admin2faEnabled ? "true" : "false",
                              session_timeout_minutes: String(mins),
                              email_notifications_enabled: emailNotificationsEnabled ? "true" : "false",
                              ...moduleSettingsPayload,
                            },
                            actorId: currentUser?.id,
                            actorName: currentUser?.name || "Admin",
                          }),
                        });
                        const data = await res.json();
                        if (data.success) {
                          try {
                            localStorage.setItem("xws_session_timeout_ms", String(mins * 60 * 1000));
                            window.dispatchEvent(new Event("xws-settings-updated"));
                          } catch {}
                          notify(`Security & Notification settings saved! 2-Step: ${admin2faEnabled ? "ON" : "OFF"}, Session: ${mins} min.`);
                        } else {
                          notify(data.error || "Failed to save security settings");
                        }
                      } catch (err: any) {
                        notify(err.message || "Error saving security settings");
                      } finally {
                        setSavingSecurityControls(false);
                      }
                    }}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md flex items-center gap-2 transition-all disabled:opacity-50"
                  >
                    {savingSecurityControls ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    <span>Save 2-Step &amp; Session Settings</span>
                  </button>
                </div>
              </div>

              {/* SECTION 2C: SERVER TIME VS CURRENT TIME & ALL CRON JOBS SCHEDULER */}
              <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="pb-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                      <Clock className="w-5 h-5 text-blue-600" />
                      <span>Server Time vs Current Time &amp; Cron Jobs Scheduler</span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      Compare Server OS Time with your Current Time, set the System Timezone, and manage every automated cron job schedule.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={fetchSettingsAndNotifs}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-1.5 shrink-0"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Sync Server Clock</span>
                  </button>
                </div>

                {/* Live Clock Comparison */}
                {(() => {
                  const estimatedServerNow = serverTimeInfo
                    ? new Date(serverTimeInfo.epochMs + (liveClockTick - serverTimeInfo.fetchedAtMs))
                    : new Date(liveClockTick);
                  const browserNow = new Date(liveClockTick);
                  const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Local";
                  const fmtOpts = (tz: string) => {
                    try {
                      return estimatedServerNow.toLocaleString("en-IN", {
                        timeZone: tz,
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                        hour12: true,
                      });
                    } catch {
                      return estimatedServerNow.toLocaleString();
                    }
                  };
                  const serverTz = serverTimeInfo?.serverTimezone || "UTC";
                  const diffSeconds = serverTimeInfo
                    ? Math.round((serverTimeInfo.epochMs - serverTimeInfo.fetchedAtMs) / 1000)
                    : 0;

                  return (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-1">
                        <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Server OS Time</div>
                        <div className="text-sm font-extrabold font-mono text-slate-900">{fmtOpts(serverTz)}</div>
                        <div className="text-[11px] text-slate-600 font-mono">Timezone: {serverTz}</div>
                      </div>
                      <div className="p-4 rounded-2xl border border-indigo-200 bg-indigo-50/50 space-y-1">
                        <div className="text-[11px] font-bold uppercase tracking-wide text-indigo-700">Configured System &amp; Cron Time</div>
                        <div className="text-sm font-extrabold font-mono text-indigo-950">{fmtOpts(systemTimezone)}</div>
                        <div className="text-[11px] text-indigo-700 font-mono">Active Zone: {systemTimezone}</div>
                      </div>
                      <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 space-y-1">
                        <div className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">Your Current Local Time</div>
                        <div className="text-sm font-extrabold font-mono text-emerald-950">
                          {browserNow.toLocaleString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                            hour12: true,
                          })}
                        </div>
                        <div className="text-[11px] text-emerald-700 font-mono">
                          Browser: {browserTz} &bull; Clock Drift: {diffSeconds}s
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Timezone Selector */}
                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-extrabold text-slate-900">System &amp; Notification Timezone</div>
                    <div className="text-[11px] text-slate-600">
                      All scheduled cron jobs, notifications, and email timestamps follow this timezone.
                    </div>
                  </div>
                  <select
                    value={systemTimezone}
                    onChange={(e) => setSystemTimezone(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Asia/Kolkata">Asia/Kolkata (IST +05:30)</option>
                    <option value="UTC">UTC (+00:00)</option>
                    <option value="Asia/Dubai">Asia/Dubai (GST +04:00)</option>
                    <option value="Asia/Singapore">Asia/Singapore (SGT +08:00)</option>
                    <option value="Europe/London">Europe/London (GMT/BST)</option>
                    <option value="America/New_York">America/New_York (EST/EDT)</option>
                    <option value="America/Los_Angeles">America/Los_Angeles (PST/PDT)</option>
                    <option value="Australia/Sydney">Australia/Sydney (AEST)</option>
                  </select>
                </div>

                {/* All Cron Jobs Table (Auto-Synced from Central Cron Registry) */}
                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                        <th className="py-3 px-4 font-extrabold">Cron Job ({dynamicCronJobs.length})</th>
                        <th className="py-3 px-4 font-extrabold">Frequency</th>
                        <th className="py-3 px-4 font-extrabold">Run Time ({systemTimezone})</th>
                        <th className="py-3 px-4 font-extrabold">Status</th>
                        <th className="py-3 px-4 font-extrabold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {dynamicCronJobs.map((job, idx) => (
                        <tr key={job.key}>
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-900">{job.name}</div>
                            <div className="text-[11px] text-slate-500">{job.description}</div>
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-700 capitalize">{job.frequency}</td>
                          <td className="py-3 px-4">
                            {job.frequency === "hourly" ? (
                              <div className="flex items-center gap-1.5">
                                <span className="text-[11px] text-slate-500 font-mono">Minute :</span>
                                <input
                                  type="number"
                                  min={0}
                                  max={59}
                                  value={job.minute || "05"}
                                  onChange={(e) => {
                                    const next = [...dynamicCronJobs];
                                    next[idx] = { ...job, minute: e.target.value };
                                    setDynamicCronJobs(next);
                                  }}
                                  className="w-16 px-2 py-1.5 rounded-lg border border-slate-300 font-mono text-xs text-slate-900 bg-white"
                                />
                              </div>
                            ) : (
                              <input
                                type="time"
                                value={job.time || "09:00"}
                                onChange={(e) => {
                                  const next = [...dynamicCronJobs];
                                  next[idx] = { ...job, time: e.target.value };
                                  setDynamicCronJobs(next);
                                }}
                                className="px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono text-xs text-slate-900 bg-white"
                              />
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <button
                              type="button"
                              onClick={() => {
                                const next = [...dynamicCronJobs];
                                next[idx] = { ...job, enabled: !job.enabled };
                                setDynamicCronJobs(next);
                              }}
                              className={`px-3 py-1 rounded-lg text-[11px] font-extrabold border ${
                                job.enabled
                                  ? "bg-emerald-600 text-white border-emerald-700"
                                  : "bg-slate-200 text-slate-800 border-slate-300"
                              }`}
                            >
                              {job.enabled ? "ON" : "OFF"}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                            {job.key === "db_backup_daily" && (
                              <a
                                href="/api/admin/db-backup?download=1"
                                className="inline-block px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-[11px] border border-emerald-200"
                              >
                                Download .zip
                              </a>
                            )}
                            <button
                              type="button"
                              disabled={runningCronJobKey === job.key}
                              onClick={async () => {
                                setRunningCronJobKey(job.key);
                                try {
                                  const r = await fetch(job.endpoint, {
                                    method: job.method || "GET",
                                    headers: job.payload ? { "Content-Type": "application/json" } : undefined,
                                    body: job.payload ? JSON.stringify(job.payload) : undefined,
                                  });
                                  const d = await r.json();
                                  notify(d.success ? `${job.name} executed successfully!` : d.error || "Failed");
                                } catch (e: any) {
                                  notify(e.message || "Cron execution error");
                                } finally {
                                  setRunningCronJobKey(null);
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px] border border-indigo-200 disabled:opacity-50"
                            >
                              {runningCronJobKey === job.key ? "Running..." : "Run Now"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={savingCronSettings}
                    onClick={async () => {
                      setSavingCronSettings(true);
                      try {
                        const dynamicSettings: Record<string, string> = {
                          system_timezone: systemTimezone,
                        };
                        for (const job of dynamicCronJobs) {
                          dynamicSettings[`cron_${job.key}_enabled`] = job.enabled ? "true" : "false";
                          if (job.frequency === "hourly") {
                            dynamicSettings[`cron_${job.key}_minute`] = String(
                              Math.max(0, Math.min(59, Number(job.minute) || 5))
                            ).padStart(2, "0");
                          } else {
                            dynamicSettings[`cron_${job.key}_time`] = job.time || "09:00";
                          }
                        }
                        const res = await fetch("/api/admin/settings", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            action: "update_settings",
                            settings: dynamicSettings,
                            actorId: currentUser?.id,
                            actorName: currentUser?.name || "Admin",
                          }),
                        });
                        const data = await res.json();
                        if (data.success) {
                          notify(`Timezone (${systemTimezone}) & Cron Job schedules saved!`);
                          fetchSettingsAndNotifs();
                        } else {
                          notify(data.error || "Failed to save cron settings");
                        }
                      } catch (err: any) {
                        notify(err.message || "Error saving cron settings");
                      } finally {
                        setSavingCronSettings(false);
                      }
                    }}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md flex items-center gap-2 transition-all disabled:opacity-50"
                  >
                    {savingCronSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    <span>Save Timezone &amp; Cron Schedule</span>
                  </button>
                </div>
              </div>

              {/* SECTION 3: CHANGE PASSWORD */}
              <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="pb-4 border-b border-slate-100">
                  <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <Lock className="w-5 h-5 text-amber-600" />
                    <span>Change Admin Password</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Ensure your account uses a strong, unique password to prevent unauthorized access.
                  </p>
                </div>

                <form onSubmit={handleChangePassword} className="space-y-4 max-w-xl">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Current Password *</label>
                    <input
                      type="password"
                      required
                      value={editCurrentPassword}
                      onChange={(e) => setEditCurrentPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                      placeholder="Enter current active password"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">New Password *</label>
                      <input
                        type="password"
                        required
                        value={editNewPassword}
                        onChange={(e) => setEditNewPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                        placeholder="At least 6 characters"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Confirm New Password *</label>
                      <input
                        type="password"
                        required
                        value={editConfirmPassword}
                        onChange={(e) => setEditConfirmPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                        placeholder="Re-enter new password"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-black text-xs font-bold shadow-md shadow-amber-600/20 flex items-center gap-2 transition-all disabled:opacity-50"
                    >
                      {savingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                      <span>Update Password</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* SECTION 4: INVOICING & BANKING DETAILS */}
              <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="pb-4 border-b border-slate-100">
                  <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <Receipt className="w-5 h-5 text-emerald-600" />
                    <span>Company Invoicing & Bank Details Configuration</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    These banking details are embedded into automatically generated monthly project invoices and client PDF statements.
                  </p>
                </div>

                <form onSubmit={handleSaveInvoicingSettings} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Bank Account Number *</label>
                      <input
                        type="text"
                        required
                        value={setBankAccNo}
                        onChange={(e) => setSetBankAccNo(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500"
                        placeholder="9192000100012502"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Beneficiary Account Name *</label>
                      <input
                        type="text"
                        required
                        value={setBankAccName}
                        onChange={(e) => setSetBankAccName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                        placeholder="VAGHELA DIPALI DHARMENDRASINH"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Bank IFSC Code *</label>
                      <input
                        type="text"
                        required
                        value={setBankIfsc}
                        onChange={(e) => setSetBankIfsc(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500"
                        placeholder="PUNB0919200"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Bank Branch</label>
                      <input
                        type="text"
                        value={setBankBranch}
                        onChange={(e) => setSetBankBranch(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                        placeholder="TARSALI"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1">Invoice Tax & Levies Disclaimer Note</label>
                      <textarea
                        rows={2}
                        value={setTaxNote}
                        onChange={(e) => setSetTaxNote(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                        placeholder="Receiver (XPERT WEB SOLUTION) will be responsible for all Government Taxes & Levies incurred in INDIA."
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-black text-xs font-bold shadow-md shadow-emerald-600/20 flex items-center gap-2 transition-all disabled:opacity-50"
                    >
                      {savingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                      <span>Save Bank & Invoicing Configuration</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* SECTION 5: DUAL-ENGINE SMTP & AUTO-FAILOVER SETTINGS */}
              <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="pb-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                      <Server className="w-5 h-5 text-sky-600" />
                      <span>SMTP Mail Relay & Dual-Engine Failover Settings</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Choose between Server SMTP and Gmail SMTP. Automatic Vice-Versa failover delivers emails via backup engine if primary fails.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-mono text-[11px] font-bold border border-emerald-200 flex items-center gap-1.5 shadow-sm">
                      <Repeat className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Vice-Versa Failover Active</span>
                    </span>
                  </div>
                </div>

                {/* Primary Outbound Engine Selector */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-50/70 via-indigo-50/50 to-emerald-50/60 border border-sky-100/80">
                  <div className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <Settings className="w-4 h-4 text-sky-600" />
                    <span>Select Active Primary SMTP Mail Engine:</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setSmtpProvider("server")}
                      className={`p-4 rounded-xl border text-left transition-all flex items-start gap-3 ${
                        smtpProvider === "server"
                          ? "bg-white border-sky-500 shadow-md ring-2 ring-sky-500/20"
                          : "bg-white/60 border-slate-200 hover:bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                        smtpProvider === "server" ? "border-sky-600 bg-sky-600 text-black" : "border-slate-300"
                      }`}>
                        {smtpProvider === "server" && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                          <span>Server SMTP Relay</span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-sky-100 text-sky-800 font-semibold">Recommended</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">mail.xpertwebsolution.com:465 (SSL)</div>
                        <div className="text-[11px] text-slate-600 mt-1">Sender: noreply@xpertwebsolution.com</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSmtpProvider("gmail")}
                      className={`p-4 rounded-xl border text-left transition-all flex items-start gap-3 ${
                        smtpProvider === "gmail"
                          ? "bg-white border-red-500 shadow-md ring-2 ring-red-500/20"
                          : "bg-white/60 border-slate-200 hover:bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                        smtpProvider === "gmail" ? "border-red-600 bg-red-600 text-black" : "border-slate-300"
                      }`}>
                        {smtpProvider === "gmail" && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                          <span>Gmail SMTP Relay</span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-red-100 text-red-800 font-semibold">Google Auth</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">smtp.gmail.com:465 (SSL)</div>
                        <div className="text-[11px] text-slate-600 mt-1">Sender: supioffical1109@gmail.com</div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Form Inputs for Both Engines */}
                <form onSubmit={handleSaveSmtpSettings} className="space-y-6">
                  {/* ENGINE 1: SERVER SMTP */}
                  <div className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-slate-50/50 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span>
                        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                          Server SMTP Relay (mail.xpertwebsolution.com)
                        </h4>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href="/api/admin/test-email?provider=server"
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-[11px] font-mono font-medium flex items-center gap-1 transition-all"
                          title="Open Server SMTP test endpoint"
                        >
                          <ExternalLink className="w-3 h-3 text-sky-600" />
                          <span>Test URL</span>
                        </a>
                        <button
                          type="button"
                          disabled={testingSmtpProvider === "server"}
                          onClick={() => handleRunSmtpTest("server")}
                          className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-black text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all disabled:opacity-50"
                        >
                          {testingSmtpProvider === "server" ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Send className="w-3.5 h-3.5" />
                          )}
                          <span>Test Server SMTP</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">Incoming / Outgoing Host</label>
                        <input
                          type="text"
                          value={serverSmtpHost}
                          onChange={(e) => setServerSmtpHost(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-sky-500 bg-white"
                          placeholder="mail.xpertwebsolution.com"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Port</label>
                        <input
                          type="text"
                          value={serverSmtpPort}
                          onChange={(e) => setServerSmtpPort(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-sky-500 bg-white"
                          placeholder="465"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Encryption Mode</label>
                        <input
                          type="text"
                          readOnly
                          value="SSL / TLS (Port 465)"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-500 bg-slate-100 font-mono"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">Server Username / Account</label>
                        <input
                          type="text"
                          value={serverSmtpUser}
                          onChange={(e) => setServerSmtpUser(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-sky-500 bg-white"
                          placeholder="noreply@xpertwebsolution.com"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">Server Password</label>
                        <input
                          type="password"
                          value={serverSmtpPass}
                          onChange={(e) => setServerSmtpPass(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-sky-500 bg-white"
                          placeholder="••••••••••••••••"
                        />
                      </div>
                    </div>
                  </div>

                  {/* ENGINE 2: GMAIL SMTP */}
                  <div className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-slate-50/50 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                          Gmail SMTP Relay (smtp.gmail.com)
                        </h4>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href="/api/admin/test-email?provider=gmail"
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-[11px] font-mono font-medium flex items-center gap-1 transition-all"
                          title="Open Gmail SMTP test endpoint"
                        >
                          <ExternalLink className="w-3 h-3 text-red-600" />
                          <span>Test URL</span>
                        </a>
                        <button
                          type="button"
                          disabled={testingSmtpProvider === "gmail"}
                          onClick={() => handleRunSmtpTest("gmail")}
                          className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-black text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all disabled:opacity-50"
                        >
                          {testingSmtpProvider === "gmail" ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Send className="w-3.5 h-3.5" />
                          )}
                          <span>Test Gmail SMTP</span>
                        </button>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200/80 text-xs text-amber-900 leading-relaxed space-y-1">
                      <div className="font-bold flex items-center gap-1.5 text-amber-800">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        <span>Google 2-Step Verification & App Password Requirement</span>
                      </div>
                      <p className="text-[11px] text-amber-700">
                        If 2FA is active on <span className="font-mono font-bold">supioffical1109@gmail.com</span>, Google will reject standard account passwords with error <span className="font-mono font-bold">534-5.7.9 Application-specific password required</span>. Generate a 16-character App Password at{" "}
                        <a
                          href="https://myaccount.google.com/apppasswords"
                          target="_blank"
                          rel="noreferrer"
                          className="underline font-bold text-amber-900 hover:text-amber-950 inline-flex items-center gap-0.5"
                        >
                          myaccount.google.com/apppasswords
                          <ExternalLink className="w-3 h-3" />
                        </a>{" "}
                        and paste it into the password field below.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">Gmail SMTP Host</label>
                        <input
                          type="text"
                          value={gmailSmtpHost}
                          onChange={(e) => setGmailSmtpHost(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-red-500 bg-white"
                          placeholder="smtp.gmail.com"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Port</label>
                        <input
                          type="text"
                          value={gmailSmtpPort}
                          onChange={(e) => setGmailSmtpPort(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-red-500 bg-white"
                          placeholder="465"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Encryption Mode</label>
                        <input
                          type="text"
                          readOnly
                          value="SSL (465) / TLS (587)"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-500 bg-slate-100 font-mono"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">Gmail Account Email</label>
                        <input
                          type="text"
                          value={gmailSmtpUser}
                          onChange={(e) => setGmailSmtpUser(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-red-500 bg-white"
                          placeholder="supioffical1109@gmail.com"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">Google App Password (16 characters)</label>
                        <input
                          type="password"
                          value={gmailSmtpPass}
                          onChange={(e) => setGmailSmtpPass(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-red-500 bg-white"
                          placeholder="••••••••••••••••"
                        />
                      </div>
                    </div>
                  </div>

                  {/* GLOBAL RECIPIENT & BCC SETTINGS */}
                  <div className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-slate-50/50 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4 text-emerald-600" />
                        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                          Notification Recipient & Global BCC Email Settings
                        </h4>
                      </div>
                      <button
                        type="button"
                        disabled={testingNotification}
                        onClick={handleTestNotification}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-black text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all disabled:opacity-50"
                      >
                        {testingNotification ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Bell className="w-3.5 h-3.5" />
                        )}
                        <span>Send Test System Notification</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Inbound Inquiries & Notifications Recipient Email
                        </label>
                        <input
                          type="email"
                          value={inquiryRecipientEmail}
                          onChange={(e) => setInquiryRecipientEmail(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-emerald-500 bg-white"
                          placeholder="Leave blank to disable notification emails"
                        />
                        <p className="text-[11px] text-slate-500 mt-1">
                          All contact forms, applications, orders, and system alerts are sent here. Leave empty and save to disable.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Global Outbound BCC Email (Receives copy of ALL outbound emails)
                        </label>
                        <input
                          type="email"
                          value={bccEmail}
                          onChange={(e) => setBccEmail(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-emerald-500 bg-white"
                          placeholder="Leave blank to disable global BCC"
                        />
                        <p className="text-[11px] text-slate-500 mt-1">
                          Invoices, welcome emails, domain quotations, and task notifications are BCCed here. Leave empty and save to disable BCC.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* LIVE SMTP TEST RESULTS BANNER */}
                  {smtpTestResult && (
                    <div
                      className={`p-4 rounded-2xl border text-xs leading-relaxed transition-all ${
                        smtpTestResult.success
                          ? "bg-emerald-50/90 border-emerald-300 text-emerald-900"
                          : "bg-rose-50/90 border-rose-300 text-rose-900"
                      }`}
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-current/10 font-bold">
                        <span className="flex items-center gap-1.5">
                          {smtpTestResult.success ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-rose-600" />
                          )}
                          <span>
                            {smtpTestResult.success
                              ? "SMTP Connection & Dispatch Succeeded"
                              : "SMTP Dispatch / Authentication Failed"}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setSmtpTestResult(null)}
                          className="text-xs opacity-60 hover:opacity-100"
                        >
                          Close
                        </button>
                      </div>
                      <p className="mt-2 text-xs font-medium">{smtpTestResult.message}</p>
                      {smtpTestResult.hint && (
                        <div className="mt-2 p-2.5 rounded-lg bg-amber-100/70 border border-amber-300 text-amber-900 text-[11px] font-semibold">
                          Diagnostic Tip: {smtpTestResult.hint}
                        </div>
                      )}
                      {smtpTestResult.details && (
                        <div className="mt-2 p-2 rounded-lg bg-white/70 border border-current/10 font-mono text-[11px] text-slate-700">
                          <div><strong>Engine:</strong> {smtpTestResult.details.provider}</div>
                          <div><strong>Host:</strong> {smtpTestResult.details.host}:{smtpTestResult.details.port}</div>
                          <div><strong>Sender:</strong> {smtpTestResult.details.user}</div>
                          <div><strong>Recipient:</strong> {smtpTestResult.details.targetEmail}</div>
                          {smtpTestResult.details.messageId && (
                            <div><strong>Message ID:</strong> {smtpTestResult.details.messageId}</div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* SAVE BUTTON */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                    <div className="text-xs text-slate-500">
                      Active: <strong className="font-mono text-slate-800">{smtpProvider === "gmail" ? "Gmail SMTP" : "Server SMTP"}</strong> &bull; Backup: <strong className="font-mono text-slate-800">{smtpProvider === "gmail" ? "Server SMTP" : "Gmail SMTP"}</strong>
                    </div>
                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-black text-xs font-bold shadow-md shadow-sky-600/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                    >
                      {savingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                      <span>Save All SMTP & Failover Settings</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* SECTION 6: COMPANY CONTACT, EMAIL & ADDRESS */}
              <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="pb-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                      <Building className="w-5 h-5 text-blue-600" />
                      <span>Company Email, Office Address & Delivery Centers</span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      Update official corporate email addresses, headquarters address, and delivery presence.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-mono text-[10px] font-bold border border-blue-200 self-start sm:self-auto">
                    Global Office Config
                  </span>
                </div>

                <form onSubmit={handleSaveCompanyAndAddress} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Corporate Primary Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={companyEmail}
                        onChange={(e) => setCompanyEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500"
                        placeholder="dev@xpertwebsolution.com"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Sales Inquiries Email
                      </label>
                      <input
                        type="email"
                        value={companySalesEmail}
                        onChange={(e) => setCompanySalesEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500"
                        placeholder="sales@xpertwebsolution.com"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        HR & Careers Email
                      </label>
                      <input
                        type="email"
                        value={companyHrEmail}
                        onChange={(e) => setCompanyHrEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500"
                        placeholder="hr@xpertwebsolution.com"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-rose-500" />
                        <span>Registered Physical Office Address *</span>
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={companyAddress}
                        onChange={(e) => setCompanyAddress(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                        placeholder="505 - VALAM HUB, THE BUSINESS HARBOUR, NEAR KAPURAI CHOWKDI, NH-8, VADODARA - 390024 GUJARAT STATE, INDIA"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Global Presence / Delivery Centers Label
                      </label>
                      <input
                        type="text"
                        value={companyLocation}
                        onChange={(e) => setCompanyLocation(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                        placeholder="Vadodara, Gujarat, India / Global Remote Delivery Centers"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-black text-xs font-bold shadow-md shadow-blue-600/20 flex items-center gap-2 transition-all disabled:opacity-50"
                    >
                      {savingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                      <span>Save Company Email & Address</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* SECTION 7: MOBILE NUMBERS & CONTACT PERSON NAMES */}
              <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="pb-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                      <Phone className="w-5 h-5 text-emerald-600" />
                      <span>Mobile Numbers & Contact Person Name Manager</span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      Assign a designated Contact Person Name, role, and direct mobile number to each communication line.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-mono text-[10px] font-bold border border-emerald-200 self-start sm:self-auto">
                    Person Name + Mobile
                  </span>
                </div>

                <form onSubmit={handleSaveMobilePersons} className="space-y-6">
                  {/* Primary & Secondary Mobile */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Primary Contact */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                          <span>Primary Hotline</span>
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">Main Office Line</span>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Contact Person Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={phone1Person}
                          onChange={(e) => setPhone1Person(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500 bg-white"
                          placeholder="e.g. Dharmendrasinh Vaghela (CEO)"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Mobile Number *
                        </label>
                        <input
                          type="text"
                          required
                          value={phone1Number}
                          onChange={(e) => setPhone1Number(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500 bg-white"
                          placeholder="+91 94294 65636"
                        />
                      </div>
                    </div>

                    {/* Secondary Contact */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                          <span>Technical / Secondary Hotline</span>
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">Tech Desk</span>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Contact Person Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={phone2Person}
                          onChange={(e) => setPhone2Person(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500 bg-white"
                          placeholder="e.g. Technical Support Operations"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Mobile Number *
                        </label>
                        <input
                          type="text"
                          required
                          value={phone2Number}
                          onChange={(e) => setPhone2Number(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500 bg-white"
                          placeholder="+91 84888 99089"
                        />
                      </div>
                    </div>

                    {/* HR Contact */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                          <span>HR & Careers Hotline</span>
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">Recruitment</span>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          HR Contact Person Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={phoneHrPerson}
                          onChange={(e) => setPhoneHrPerson(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500 bg-white"
                          placeholder="e.g. Dipali Vaghela (HR Lead)"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          HR Mobile Number *
                        </label>
                        <input
                          type="text"
                          required
                          value={phoneHrNumber}
                          onChange={(e) => setPhoneHrNumber(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500 bg-white"
                          placeholder="+91 70693 03261"
                        />
                      </div>
                    </div>

                    {/* WhatsApp Support Contact */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                          <span>WhatsApp Official Contact</span>
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">Instant Chat</span>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          WhatsApp Person / Desk Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={phoneWaPerson}
                          onChange={(e) => setPhoneWaPerson(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500 bg-white"
                          placeholder="e.g. Instant Client WhatsApp Desk"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          WhatsApp Mobile Number *
                        </label>
                        <input
                          type="text"
                          required
                          value={phoneWaNumber}
                          onChange={(e) => setPhoneWaNumber(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500 bg-white"
                          placeholder="+91 94294 65636"
                        />
                      </div>
                    </div>
                  </div>

                  {/* DYNAMIC EXTRA MOBILE CONTACT PERSONS LIST */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/50 border border-blue-200/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-blue-900">
                          Additional Contact Persons & Mobile Numbers
                        </h4>
                        <p className="text-[11px] text-blue-700">
                          Add customized team members or branch managers with Person Name, Role, and Mobile number.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddMobileContact}
                        className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-black text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ Add Contact Person</span>
                      </button>
                    </div>

                    <div className="space-y-2.5 pt-1">
                      {extraMobileContacts.map((contact, idx) => (
                        <div
                          key={contact.id || idx}
                          className="p-3 rounded-xl bg-white border border-blue-200 shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                        >
                          <div className="sm:col-span-4">
                            <label className="block text-[10px] font-mono text-slate-500 mb-0.5">
                              Person Name
                            </label>
                            <input
                              type="text"
                              value={contact.personName}
                              onChange={(e) =>
                                handleUpdateMobileContact(contact.id, "personName", e.target.value)
                              }
                              placeholder="e.g. Rahul Sharma"
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                            />
                          </div>

                          <div className="sm:col-span-4">
                            <label className="block text-[10px] font-mono text-slate-500 mb-0.5">
                              Role / Department
                            </label>
                            <input
                              type="text"
                              value={contact.role}
                              onChange={(e) =>
                                handleUpdateMobileContact(contact.id, "role", e.target.value)
                              }
                              placeholder="e.g. Project Delivery Lead"
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                            />
                          </div>

                          <div className="sm:col-span-3">
                            <label className="block text-[10px] font-mono text-slate-500 mb-0.5">
                              Mobile Number
                            </label>
                            <input
                              type="text"
                              value={contact.mobile}
                              onChange={(e) =>
                                handleUpdateMobileContact(contact.id, "mobile", e.target.value)
                              }
                              placeholder="+91 98765 43210"
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500"
                            />
                          </div>

                          <div className="sm:col-span-1 flex justify-end pt-3 sm:pt-0">
                            <button
                              type="button"
                              onClick={() => handleRemoveMobileContact(contact.id)}
                              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors"
                              title="Delete Person"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-black text-xs font-bold shadow-md shadow-emerald-600/20 flex items-center gap-2 transition-all disabled:opacity-50"
                    >
                      {savingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                      <span>Save Mobile Numbers & Person Names</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* SECTION 8: ALL SOCIAL MEDIA URL LINKS */}
              <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="pb-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                      <Share2 className="w-5 h-5 text-purple-600" />
                      <span>Social Media Platform URL Links</span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      Configure official social profile URLs. These links dynamically populate across the website header, footer, and contact portals.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-purple-50 text-purple-700 font-mono text-[10px] font-bold border border-purple-200 self-start sm:self-auto">
                    Live Public Links
                  </span>
                </div>

                <form onSubmit={handleSaveSocialLinks} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Facebook */}
                    <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                          <Facebook className="w-4 h-4 text-blue-600" />
                          <span>Facebook URL</span>
                        </label>
                        {socialFacebook && (
                          <a
                            href={socialFacebook}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] font-mono text-blue-600 hover:underline flex items-center gap-1 font-semibold"
                          >
                            <span>Test Link</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="url"
                        value={socialFacebook}
                        onChange={(e) => setSocialFacebook(e.target.value)}
                        placeholder="https://www.facebook.com/xpertws/"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500 bg-white"
                      />
                    </div>

                    {/* Instagram */}
                    <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                          <Instagram className="w-4 h-4 text-pink-600" />
                          <span>Instagram URL</span>
                        </label>
                        {socialInstagram && (
                          <a
                            href={socialInstagram}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] font-mono text-pink-600 hover:underline flex items-center gap-1 font-semibold"
                          >
                            <span>Test Link</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="url"
                        value={socialInstagram}
                        onChange={(e) => setSocialInstagram(e.target.value)}
                        placeholder="https://www.instagram.com/xpertwebsolution/"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500 bg-white"
                      />
                    </div>

                    {/* LinkedIn */}
                    <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                          <Linkedin className="w-4 h-4 text-sky-700" />
                          <span>LinkedIn Company URL</span>
                        </label>
                        {socialLinkedin && (
                          <a
                            href={socialLinkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] font-mono text-sky-700 hover:underline flex items-center gap-1 font-semibold"
                          >
                            <span>Test Link</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="url"
                        value={socialLinkedin}
                        onChange={(e) => setSocialLinkedin(e.target.value)}
                        placeholder="https://www.linkedin.com/company/xpertwebsolution/"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500 bg-white"
                      />
                    </div>

                    {/* Twitter / X */}
                    <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                          <Twitter className="w-4 h-4 text-sky-500" />
                          <span>Twitter / X URL</span>
                        </label>
                        {socialTwitter && (
                          <a
                            href={socialTwitter}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] font-mono text-sky-500 hover:underline flex items-center gap-1 font-semibold"
                          >
                            <span>Test Link</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="url"
                        value={socialTwitter}
                        onChange={(e) => setSocialTwitter(e.target.value)}
                        placeholder="https://twitter.com/xpert_web"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500 bg-white"
                      />
                    </div>

                    {/* YouTube */}
                    <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                          <Youtube className="w-4 h-4 text-rose-600" />
                          <span>YouTube Channel URL</span>
                        </label>
                        {socialYoutube && (
                          <a
                            href={socialYoutube}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] font-mono text-rose-600 hover:underline flex items-center gap-1 font-semibold"
                          >
                            <span>Test Link</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="url"
                        value={socialYoutube}
                        onChange={(e) => setSocialYoutube(e.target.value)}
                        placeholder="https://www.youtube.com/channel/..."
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500 bg-white"
                      />
                    </div>

                    {/* WhatsApp Direct Chat */}
                    <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                          <MessageCircle className="w-4 h-4 text-emerald-600" />
                          <span>WhatsApp Direct Chat URL</span>
                        </label>
                        {socialWhatsapp && (
                          <a
                            href={socialWhatsapp}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] font-mono text-emerald-600 hover:underline flex items-center gap-1 font-semibold"
                          >
                            <span>Test Link</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="text"
                        value={socialWhatsapp}
                        onChange={(e) => setSocialWhatsapp(e.target.value)}
                        placeholder="https://wa.me/919429465636?text=Hello"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500 bg-white"
                      />
                    </div>

                    {/* GitHub */}
                    <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                          <Github className="w-4 h-4 text-slate-900" />
                          <span>GitHub Organization URL</span>
                        </label>
                        {socialGithub && (
                          <a
                            href={socialGithub}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] font-mono text-slate-700 hover:underline flex items-center gap-1 font-semibold"
                          >
                            <span>Test Link</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="url"
                        value={socialGithub}
                        onChange={(e) => setSocialGithub(e.target.value)}
                        placeholder="https://github.com/xpertwebsolution"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500 bg-white"
                      />
                    </div>

                    {/* Skype */}
                    <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                          <PhoneCall className="w-4 h-4 text-sky-600" />
                          <span>Skype Chat / ID</span>
                        </label>
                        {socialSkype && (
                          <a
                            href={socialSkype}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] font-mono text-sky-600 hover:underline flex items-center gap-1 font-semibold"
                          >
                            <span>Test Link</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="text"
                        value={socialSkype}
                        onChange={(e) => setSocialSkype(e.target.value)}
                        placeholder="skype:vagheladev?chat"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500 bg-white"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-black text-xs font-bold shadow-md shadow-purple-600/20 flex items-center gap-2 transition-all disabled:opacity-50"
                    >
                      {savingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                      <span>Save All Social Media Links</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ================= MODALS ================= */}

      {/* Modal 1: Add / Edit Vacancy */}
      {newVacancyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-xl rounded-3xl bg-[#090E1D] border border-slate-700 p-6 sm:p-8 shadow-2xl relative my-8">
            <button
              onClick={() => setNewVacancyModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-black"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-black mb-4">
              {editingVacancyId ? "Update Job Requirement" : "Publish New Job Requirement"}
            </h3>

            <form onSubmit={handleCreateVacancy} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Job Title *</label>
                <input
                  type="text"
                  required
                  value={vacTitle}
                  onChange={(e) => setVacTitle(e.target.value)}
                  placeholder="e.g. Senior Next.js & Agentic AI Engineer"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Job Category *</label>
                  <select
                    value={vacCategory}
                    onChange={(e) => setVacCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  >
                    <option value="AI & Machine Learning">AI & Machine Learning</option>
                    <option value="Full-Stack Engineering">Full-Stack Engineering</option>
                    <option value="Frontend & UI/UX">Frontend & UI/UX</option>
                    <option value="Backend & Cloud DevOps">Backend & Cloud DevOps</option>
                    <option value="Mobile Development">Mobile Development</option>
                    <option value="Quality Assurance">Quality Assurance</option>
                    <option value="Digital Marketing & SEO">Digital Marketing & SEO</option>
                    <option value="Business Development">Business Development</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Total Required Person *</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    required
                    value={vacRequiredCount}
                    onChange={(e) => setVacRequiredCount(e.target.value)}
                    placeholder="2"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Department</label>
                  <select
                    value={vacDept}
                    onChange={(e) => setVacDept(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="AI Research">AI Research</option>
                    <option value="Design">Design</option>
                    <option value="Quality Assurance">Quality Assurance</option>
                    <option value="Product Delivery">Product Delivery</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Experience</label>
                  <input
                    type="text"
                    value={vacExp}
                    onChange={(e) => setVacExp(e.target.value)}
                    placeholder="2-4 Years"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Location</label>
                  <input
                    type="text"
                    value={vacLocation}
                    onChange={(e) => setVacLocation(e.target.value)}
                    placeholder="Remote / India"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Salary Range</label>
                  <input
                    type="text"
                    value={vacSalary}
                    onChange={(e) => setVacSalary(e.target.value)}
                    placeholder="₹8,00,000 - ₹14,00,000 P.A."
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Role Summary *</label>
                <textarea
                  rows={2}
                  required
                  value={vacSummary}
                  onChange={(e) => setVacSummary(e.target.value)}
                  placeholder="Build high-performance web applications and enterprise APIs..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Key Technical Requirements</label>
                <textarea
                  rows={2}
                  value={vacRequirements}
                  onChange={(e) => setVacRequirements(e.target.value)}
                  placeholder="Proficiency in React, Next.js, Node.js, MySQL, REST APIs..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewVacancyModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-bold"
                >
                  {editingVacancyId ? "Save Changes" : "Publish Requirement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Select Candidate & Add to Team */}
      {selectCandidateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-[#090E1D] border border-slate-700 p-6 shadow-2xl relative">
            <button
              onClick={() => setSelectCandidateModal(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-black"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
              <UserCheck className="w-6 h-6" />
            </div>

            <h3 className="text-xl font-bold text-black mb-2">Onboard Candidate as Team Member</h3>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Selecting <strong className="text-black">{selectCandidateModal.full_name}</strong> will mark their job application as <strong>Selected</strong> and immediately create their official record in the <strong>Team Members</strong> roster.
            </p>

            <div className="space-y-3 mb-6">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Official Team Designation</label>
                <input
                  type="text"
                  value={candidateDesignation}
                  onChange={(e) => setCandidateDesignation(e.target.value)}
                  placeholder="e.g. Lead Full Stack Engineer"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectCandidateModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSelectCandidate}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-black text-xs font-bold shadow-md"
              >
                Confirm Selection & Add to Team
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2B: Schedule Interview & Send Invitation Email */}
      {interviewModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-[#090E1D] border border-purple-700/60 p-6 shadow-2xl relative">
            <button
              onClick={() => setInterviewModalApp(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-black"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-black mb-1">Send Interview Invitation Email</h3>
            <p className="text-xs text-slate-400 mb-4">
              Candidate: <strong className="text-black">{interviewModalApp.full_name}</strong> ({interviewModalApp.email})
            </p>
            <form onSubmit={handleSendInterviewEmail} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Interview Date *</label>
                  <input
                    type="date"
                    required
                    value={interviewDate}
                    onChange={(e) => setInterviewDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Interview Time *</label>
                  <input
                    type="text"
                    required
                    value={interviewTime}
                    onChange={(e) => setInterviewTime(e.target.value)}
                    placeholder="11:30 AM IST"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Interview Mode</label>
                <select
                  value={interviewMode}
                  onChange={(e) => setInterviewMode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black"
                >
                  <option value="Google Meet / Online Video">Google Meet / Online Video</option>
                  <option value="In-Person (Vadodara HQ)">In-Person (Vadodara HQ)</option>
                  <option value="Technical Coding + Architecture Round">Technical Coding + Architecture Round</option>
                  <option value="HR & Cultural Fit Telephonic">HR & Cultural Fit Telephonic</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Meeting Link / Office Address</label>
                <input
                  type="text"
                  value={interviewLink}
                  onChange={(e) => setInterviewLink(e.target.value)}
                  placeholder="https://meet.google.com/..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Instructions / Topics</label>
                <textarea
                  rows={2}
                  value={interviewNotes}
                  onChange={(e) => setInterviewNotes(e.target.value)}
                  placeholder="Keep your portfolio/GitHub ready..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setInterviewModalApp(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={hrBusyId === interviewModalApp.id}
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-black font-bold disabled:opacity-50"
                >
                  {hrBusyId === interviewModalApp.id ? "Sending Email..." : "Schedule & Send Interview Mail"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2C: Send Confirmation Letter Email (with Branded Logo PDF) & Auto-Onboard */}
      {confirmModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-lg rounded-3xl bg-[#090E1D] border border-emerald-700/60 p-6 shadow-2xl relative my-8">
            <button
              onClick={() => setConfirmModalApp(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-black"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-bold mb-2">
              <FileText className="w-3.5 h-3.5" /> Official Offer & Confirmation Letter PDF
            </div>
            <h3 className="text-xl font-bold text-black mb-1">
              Confirm & Send Branded Confirmation PDF
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Attaches official Confirmation Letter PDF with company logo, emails <strong className="text-black">{confirmModalApp.email}</strong>, and auto-creates their <strong className="text-sky-300">Our Team</strong> profile & Employee portal login.
            </p>
            <form onSubmit={handleSendConfirmationPdf} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Official Designation *</label>
                  <input
                    required
                    value={confirmDesignation}
                    onChange={(e) => setConfirmDesignation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Department</label>
                  <input
                    value={confirmDepartment}
                    onChange={(e) => setConfirmDepartment(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Monthly Gross Salary (INR) *</label>
                  <input
                    type="number"
                    required
                    min={1000}
                    value={confirmMonthlySalary}
                    onChange={(e) => setConfirmMonthlySalary(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Joining Date *</label>
                  <input
                    type="date"
                    required
                    value={confirmJoiningDate}
                    onChange={(e) => setConfirmJoiningDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Work Location / Mode</label>
                <input
                  value={confirmWorkMode}
                  onChange={(e) => setConfirmWorkMode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Custom Note for Team Profile / Email</label>
                <textarea
                  rows={2}
                  value={confirmNotes}
                  onChange={(e) => setConfirmNotes(e.target.value)}
                  placeholder="Optional welcome message or special terms..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmModalApp(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={hrBusyId === confirmModalApp.id}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-black font-extrabold disabled:opacity-50"
                >
                  {hrBusyId === confirmModalApp.id
                    ? "Generating PDF & Mailing..."
                    : "Send Confirmation Mail + PDF & Add to Team"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: View / Print Quotation formatted with Logo */}
      {viewQuotation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-2xl rounded-3xl bg-white text-slate-900 p-8 shadow-2xl relative my-8 animate-in fade-in zoom-in-95">
            {/* Action Bar */}
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-200">
              <span className="text-xs font-mono font-bold uppercase text-blue-600">
                Official Commercial Quotation
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / PDF</span>
                </button>
                <button
                  onClick={() => {
                    notify(`Quotation ${viewQuotation.quotation_number} sent to ${viewQuotation.client_email}!`);
                    setViewQuotation(null);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-black text-xs font-semibold flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send to Client Email</span>
                </button>
                <button
                  onClick={() => setViewQuotation(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-800 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Quotation Header with Logo */}
            <div className="flex items-start justify-between mb-8">
              <div>
                <img src="/logo.png" alt="Xpert Web Solution" className="h-10 w-auto object-contain mb-2" />
                <div className="text-xs text-slate-600 space-y-0.5">
                  <p className="font-bold text-slate-900">{COMPANY_INFO.name}</p>
                  <p>{COMPANY_INFO.address}</p>
                  <p>Email: {COMPANY_INFO.email} • Ph: {COMPANY_INFO.contactNumberDisplay}</p>
                  <p>Web: {COMPANY_INFO.website}</p>
                </div>
              </div>

              <div className="text-right">
                <h3 className="text-xl font-extrabold text-blue-900">PROFORMA INVOICE / QUOTE</h3>
                <p className="font-mono text-xs font-bold text-slate-700 mt-1">
                  Quote No: {viewQuotation.quotation_number || "Q-XWS-101"}
                </p>
                <p className="text-xs text-slate-500">Date: {new Date().toLocaleDateString()}</p>
                <p className="text-xs text-slate-500">Valid Until: 30 Days from issue</p>
              </div>
            </div>

            {/* Client Info */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 mb-6">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold block mb-1">
                Quotation Prepared For:
              </span>
              <p className="font-bold text-sm text-slate-900">{viewQuotation.client_name}</p>
              <p className="text-xs text-slate-600 font-mono">Email: {viewQuotation.client_email}</p>
              {viewQuotation.client_phone && (
                <p className="text-xs text-slate-600 font-mono">Phone: {viewQuotation.client_phone}</p>
              )}
            </div>

            {/* Line Items Table */}
            <table className="w-full text-left text-xs mb-6">
              <thead>
                <tr className="border-b-2 border-slate-300 text-slate-600 font-semibold">
                  <th className="pb-2">Description</th>
                  <th className="pb-2 text-center">Period</th>
                  <th className="pb-2 text-center">Expiry Date</th>
                  <th className="pb-2 text-right">Amount (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="py-3 font-semibold text-slate-800">
                    Domain Registration & DNS Management: <br />
                    <span className="text-blue-600 font-mono">{viewQuotation.domain_name}</span>
                  </td>
                  <td className="py-3 text-center">{viewQuotation.duration_years} Year(s)</td>
                  <td className="py-3 text-center font-mono">
                    {new Date(viewQuotation.expiry_date).toLocaleDateString()}
                  </td>
                  <td className="py-3 text-right font-mono font-bold">
                    ₹{(3500 * Number(viewQuotation.duration_years || 1)).toLocaleString()}
                  </td>
                </tr>
                {viewQuotation.hosting_plan_name && viewQuotation.hosting_plan_id !== "domain_only" && (
                  <tr>
                    <td className="py-3 font-semibold text-slate-800">
                      Cloud Hosting Package: <br />
                      <span className="text-emerald-700 font-mono font-bold">{viewQuotation.hosting_plan_name}</span>
                      <span className="text-[11px] text-slate-500 block">High-speed NVMe SSD, automated daily backups, 99.99% SLA</span>
                    </td>
                    <td className="py-3 text-center">{viewQuotation.duration_years} Year(s)</td>
                    <td className="py-3 text-center font-mono">
                      {new Date(viewQuotation.expiry_date).toLocaleDateString()}
                    </td>
                    <td className="py-3 text-right font-mono font-bold">
                      ₹{(Number(viewQuotation.hosting_plan_price || 14999) * Number(viewQuotation.duration_years || 1)).toLocaleString()}
                    </td>
                  </tr>
                )}
                <tr>
                  <td className="py-3 text-slate-600">Enterprise Cloud DNS & SSL Certificate</td>
                  <td className="py-3 text-center">Included</td>
                  <td className="py-3 text-center font-mono">—</td>
                  <td className="py-3 text-right font-mono font-bold">₹0.00</td>
                </tr>
              </tbody>
            </table>

            {/* Total Block */}
            <div className="flex justify-end mb-8">
              <div className="w-64 space-y-1.5 text-xs text-slate-700">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-mono">₹{Number(viewQuotation.quotation_amount || 3500).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST (18%):</span>
                  <span className="font-mono">
                    ₹{(Number(viewQuotation.quotation_amount || 3500) * 0.18).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-sm text-slate-900 pt-2 border-t border-slate-300">
                  <span>Total Payable:</span>
                  <span className="font-mono text-blue-600">
                    ₹{(Number(viewQuotation.quotation_amount || 3500) * 1.18).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Terms */}
            <div className="pt-4 border-t border-slate-200 text-[10px] text-slate-500 space-y-1">
              <p><strong>Payment Terms:</strong> 100% advance on renewal. NEFT/RTGS/UPI to Xpert Web Solution.</p>
              <p>Thank you for partnering with Xpert Web Solution!</p>
            </div>
          </div>
        </div>
      )}

      {/* Modal 4: Add New Project with Budget Model (Monthly, 2/3/4 Milestone, Full Payment) */}
      {newProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-xl rounded-3xl bg-[#090E1D] border border-slate-700 p-6 sm:p-8 shadow-2xl relative my-8 text-black">
            <button
              onClick={() => setNewProjectModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-black"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 mb-1">
              <FolderKanban className="w-5 h-5 text-blue-500" />
              <h3 className="text-xl font-bold text-black">Create New Project</h3>
            </div>
            <p className="text-xs text-slate-400 mb-5">
              Configure project scope, client billing entity, and automated budget milestone model.
            </p>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Project Title *</label>
                <input
                  type="text"
                  required
                  value={projTitle}
                  onChange={(e) => setProjTitle(e.target.value)}
                  placeholder="e.g. Medichem Pharmacy Medibot Portal"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                  <select
                    value={projCategory}
                    onChange={(e) => setProjCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  >
                    <option value="AI & Automation">AI & Automation</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="FinTech">FinTech</option>
                    <option value="E-Commerce">E-Commerce</option>
                    <option value="Enterprise SaaS">Enterprise SaaS</option>
                    <option value="Web & Cloud Hosting">Web & Cloud Hosting</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Set Budget Model *
                  </label>
                  <select
                    value={projBudgetType}
                    onChange={(e) => {
                      const b = e.target.value as any;
                      setProjBudgetType(b);
                      if (b === "2_milestone") {
                        setProjMilestones([
                          { title: "Milestone 1: Architecture & Phase 1 (50%)", amount: "50000", percentage: "50", dueDate: "" },
                          { title: "Milestone 2: Final QA, Launch & Sign-off (50%)", amount: "50000", percentage: "50", dueDate: "" },
                        ]);
                      } else if (b === "3_milestone") {
                        setProjMilestones([
                          { title: "Milestone 1: Kickoff & Core Architecture (40%)", amount: "40000", percentage: "40", dueDate: "" },
                          { title: "Milestone 2: Features, Integrations & Beta (30%)", amount: "30000", percentage: "30", dueDate: "" },
                          { title: "Milestone 3: Final Security, QA & Launch (30%)", amount: "30000", percentage: "30", dueDate: "" },
                        ]);
                      } else if (b === "4_milestone") {
                        setProjMilestones([
                          { title: "Milestone 1: Design & Architecture (25%)", amount: "25000", percentage: "25", dueDate: "" },
                          { title: "Milestone 2: Backend & Database Engineering (25%)", amount: "25000", percentage: "25", dueDate: "" },
                          { title: "Milestone 3: Frontend & System Integration (25%)", amount: "25000", percentage: "25", dueDate: "" },
                          { title: "Milestone 4: Final QA, Cloud Deployment & Handover (25%)", amount: "25000", percentage: "25", dueDate: "" },
                        ]);
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-emerald-400 font-bold"
                  >
                    <option value="monthly">1) Monthly (Recurring Support / Retainer)</option>
                    <option value="2_milestone">2) 2 Milestone (50% / 50%)</option>
                    <option value="3_milestone">3) 3 Milestone (40% / 30% / 30%)</option>
                    <option value="4_milestone">4) 4 Milestone (25% Each)</option>
                    <option value="full_payment">5) Full Payment (100% Upfront)</option>
                  </select>
                </div>
              </div>

              {/* DYNAMIC BUDGET MODEL FIELDS */}
              {projBudgetType === "monthly" ? (
                /* 1. Monthly Budget Model */
                <div className="p-4 rounded-2xl bg-slate-950/90 border border-blue-900/60 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-blue-400 uppercase tracking-wider">
                    <Repeat className="w-3.5 h-3.5 text-blue-400" />
                    <span>Monthly Retainer & Invoicing Settings</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Monthly Amount (INR) *
                      </label>
                      <input
                        type="number"
                        required
                        value={projMonthlyAmount}
                        onChange={(e) => setProjMonthlyAmount(e.target.value)}
                        placeholder="10000"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-emerald-400 font-mono font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Set Date Every Month (Billing Day) *
                      </label>
                      <select
                        value={projMonthlyBillingDay}
                        onChange={(e) => setProjMonthlyBillingDay(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-black font-mono"
                      >
                        <option value="1">Day 1 of Month (1st)</option>
                        <option value="5">Day 5 of Month (5th)</option>
                        <option value="10">Day 10 of Month (10th)</option>
                        <option value="15">Day 15 of Month (15th)</option>
                        <option value="20">Day 20 of Month (20th)</option>
                        <option value="25">Day 25 of Month (25th)</option>
                        <option value="28">Day 28 of Month (28th)</option>
                        <option value="30">Day 30 of Month (30th)</option>
                        <option value="31">Day 31 / Month End</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Invoice Description (Default Line Item)
                    </label>
                    <input
                      type="text"
                      value={projInvoiceDescription}
                      onChange={(e) => setProjInvoiceDescription(e.target.value)}
                      placeholder="e.g. Monthly IT Software Support & Maintenance"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-black"
                    />
                  </div>

                  <div className="p-2.5 rounded-xl bg-blue-950/60 border border-blue-900/80 text-[11px] text-blue-200 leading-relaxed font-mono flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                    <span>
                      Every month on <strong>Day {projMonthlyBillingDay}</strong>, an invoice PDF will automatically generate and send to the client email with CC to <strong>admin@xpertwebsolution.com</strong>.
                    </span>
                  </div>
                </div>
              ) : projBudgetType === "full_payment" ? (
                /* 5. Full Payment Model */
                <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Total Full Payment Budget (INR) *
                  </label>
                  <input
                    type="number"
                    required
                    value={projBudget}
                    onChange={(e) => setProjBudget(e.target.value)}
                    placeholder="e.g. 500000"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-emerald-400 font-mono font-bold"
                  />
                </div>
              ) : (
                /* 2, 3, 4 Milestone Models */
                <div className="p-4 rounded-2xl bg-slate-950/90 border border-indigo-900/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />
                      <span>{projBudgetType.replace("_", " ").toUpperCase()} Breakdown</span>
                    </div>
                    <div className="text-xs text-slate-400 font-mono">
                      Total: ₹{projMilestones.reduce((acc, m) => acc + (Number(m.amount) || 0), 0).toLocaleString()}
                    </div>
                  </div>

                  <div className="space-y-2">
                    {projMilestones.map((m, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-12 gap-2 items-center text-xs">
                        <div className="col-span-6">
                          <input
                            type="text"
                            value={m.title}
                            onChange={(e) => {
                              const updated = [...projMilestones];
                              updated[idx].title = e.target.value;
                              setProjMilestones(updated);
                            }}
                            className="w-full px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-black"
                          />
                        </div>
                        <div className="col-span-3">
                          <input
                            type="number"
                            value={m.amount}
                            placeholder="Amount"
                            onChange={(e) => {
                              const updated = [...projMilestones];
                              updated[idx].amount = e.target.value;
                              setProjMilestones(updated);
                            }}
                            className="w-full px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[11px] font-mono text-emerald-400 font-bold"
                          />
                        </div>
                        <div className="col-span-3">
                          <input
                            type="date"
                            value={m.dueDate || ""}
                            onChange={(e) => {
                              const updated = [...projMilestones];
                              updated[idx].dueDate = e.target.value;
                              setProjMilestones(updated);
                            }}
                            className="w-full px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-300 font-mono"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Client Organization & Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Client Contact Person *
                  </label>
                  <input
                    type="text"
                    required
                    value={projClient}
                    onChange={(e) => setProjClient(e.target.value)}
                    placeholder="e.g. Dr. Dharmendra Vaghela"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Client Company / Entity Name (For Invoice) *
                  </label>
                  <input
                    type="text"
                    required
                    value={projClientCompany}
                    onChange={(e) => setProjClientCompany(e.target.value)}
                    placeholder="e.g. NORTHOLME LTD MEDIBOT PHARMACY"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Client Email (Invoice Delivery) *
                  </label>
                  <input
                    type="email"
                    required
                    value={projClientEmail}
                    onChange={(e) => setProjClientEmail(e.target.value)}
                    placeholder="billing@northolme-pharma.com"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Client Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    value={projClientPhone}
                    onChange={(e) => setProjClientPhone(e.target.value)}
                    placeholder="+91 98200 12345"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Scope & Software Support Description
                </label>
                <textarea
                  rows={2}
                  value={projDesc}
                  onChange={(e) => setProjDesc(e.target.value)}
                  placeholder="e.g. Software support for Medichem Medibot Pharmacy Portal and AI Cloud Server..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black placeholder-slate-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setNewProjectModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-bold transition-all shadow-md shadow-blue-500/20"
                >
                  Create Project & Set Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 4.1: Generate Monthly Invoice Dialog */}
      {generateInvoiceModalOpen && targetProjectForInvoice && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl bg-white border border-slate-300 p-5 sm:p-6 shadow-2xl relative text-black my-4">
            <button
              onClick={() => setGenerateInvoiceModalOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-600 hover:text-black hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl border border-slate-300 bg-white text-black flex items-center justify-center shrink-0">
                <Printer className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-black">
                  Generate Monthly Invoice
                </h3>
                <p className="text-xs text-slate-600">
                  Project: <strong className="text-black">{targetProjectForInvoice.title}</strong> &bull; Client:{" "}
                  <strong className="text-black">{targetProjectForInvoice.client_company || targetProjectForInvoice.client_name}</strong>
                </p>
              </div>
            </div>

            {(() => {
              const isMonthlyProj = targetProjectForInvoice.budget_type === "monthly";
              const daysLeft = isMonthlyProj ? getMonthlyBillingDaysLeft(targetProjectForInvoice) : 0;
              if (isMonthlyProj && daysLeft > 0) {
                return (
                  <div className="space-y-4">
                    <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-1">
                      <div className="text-2xl font-extrabold text-emerald-800">
                        {daysLeft} {daysLeft === 1 ? "Day" : "Days"} Left
                      </div>
                      <div className="text-xs font-semibold text-black">
                        Next monthly invoice generation is scheduled on Day {targetProjectForInvoice.monthly_billing_day || 30}
                        {targetProjectForInvoice.next_invoice_date
                          ? ` (${new Date(targetProjectForInvoice.next_invoice_date).toLocaleDateString("en-IN")})`
                          : ""}.
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setGenerateInvoiceModalOpen(false)}
                        className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-black hover:bg-slate-50"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                );
              }
              return (
                <form onSubmit={handleGenerateMonthlyInvoice} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-black mb-1">
                  Billing Month (e.g. APRIL 2026) *
                </label>
                <input
                  type="text"
                  required
                  value={invoiceBillingMonth}
                  onChange={(e) => setInvoiceBillingMonth(e.target.value)}
                  placeholder="e.g. APRIL 2026"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-black font-mono uppercase"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-black">
                    Description &amp; Amount (INR) *
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setInvoiceLineItems((prev) => [...prev, { description: "", amount: "0" }])
                    }
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add More</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {invoiceLineItems.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        required
                        value={item.description}
                        onChange={(e) =>
                          setInvoiceLineItems((prev) =>
                            prev.map((row, i) => (i === idx ? { ...row, description: e.target.value } : row))
                          )
                        }
                        placeholder={`Description #${idx + 1}`}
                        className="col-span-7 px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-black"
                      />
                      <input
                        type="number"
                        required
                        value={item.amount}
                        onChange={(e) =>
                          setInvoiceLineItems((prev) =>
                            prev.map((row, i) => (i === idx ? { ...row, amount: e.target.value } : row))
                          )
                        }
                        placeholder="10000"
                        className="col-span-4 px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-black font-bold"
                      />
                      {invoiceLineItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setInvoiceLineItems((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="col-span-1 p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 flex justify-center"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-2 text-right text-xs font-bold text-black">
                  Total Amount: ₹
                  {invoiceLineItems
                    .reduce((s, it) => s + Number(it.amount || 0), 0)
                    .toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-black mb-1">
                  Comments / Notes
                </label>
                <input
                  type="text"
                  value={invoiceCustomComments}
                  onChange={(e) => setInvoiceCustomComments(e.target.value)}
                  placeholder="Monthly IT Software Support"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-black"
                />
              </div>

              <div className="p-3 rounded-xl bg-white border border-slate-300 text-xs text-black leading-relaxed">
                <div className="font-bold text-black mb-1">Email Dispatch:</div>
                <div>&bull; Recipient: <strong>{targetProjectForInvoice.client_email}</strong></div>
                <div>&bull; CC Admin: <strong>admin@xpertwebsolution.com</strong></div>
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setGenerateInvoiceModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-black hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={generatingInvoice}
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  {generatingInvoice ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Generating & Dispatching...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Generate & Send Invoice</span>
                    </>
                  )}
                </button>
              </div>
            </form>
              );
            })()}
          </div>
        </div>
      )}

      {/* Modal 4.2: Redesigned Invoice Printable PDF Viewer */}
      {selectedInvoiceModal && (
        <ProjectInvoiceModal
          invoice={selectedInvoiceModal}
          onClose={() => setSelectedInvoiceModal(null)}
          onStatusChange={handleUpdateInvoiceStatus}
          onResendEmail={handleResendInvoiceEmail}
        />
      )}

      {/* Modal 5: Assign Project */}
      {assignProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-[#090E1D] border border-slate-700 p-6 shadow-2xl relative">
            <button onClick={() => setAssignProjectModal(false)} className="absolute top-5 right-5 text-slate-400">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-black mb-4">Assign Project to Team Member</h3>

            <form onSubmit={handleAssignProject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Select Project *</label>
                <select
                  required
                  value={assignProjectId}
                  onChange={(e) => setAssignProjectId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                >
                  <option value="">-- Choose Project --</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Select Employee / User *</label>
                <select
                  required
                  value={assignUserId}
                  onChange={(e) => setAssignUserId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                >
                  <option value="">-- Choose Employee --</option>
                  {usersList.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.first_name} {u.last_name} ({u.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Project Role</label>
                <input
                  type="text"
                  value={assignRole}
                  onChange={(e) => setAssignRole(e.target.value)}
                  placeholder="e.g. Lead Next.js Architect"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAssignProjectModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-black text-xs font-bold"
                >
                  Confirm Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 5A: Accept Task with Expected Date of Completion */}
      {acceptTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-6 shadow-2xl relative text-slate-900">
            <button onClick={() => setAcceptTaskModal(null)} className="absolute top-5 right-5 text-slate-400 hover:text-slate-700">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-black mb-1">Accept Task</h3>
            <p className="text-xs text-slate-600 mb-4">
              Task: <strong className="text-black">{acceptTaskModal.title}</strong>
            </p>
            <form onSubmit={handleAcceptTask} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-black mb-1">
                  Expected Date of Completion *
                </label>
                <input
                  type="date"
                  required
                  value={acceptCompletionDate}
                  onChange={(e) => setAcceptCompletionDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-black"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAcceptTaskModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-black text-xs font-bold"
                >
                  Accept &amp; Send Email
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 5B: Finish Task (Upload ZIP + Description + Date of Completion) */}
      {completeTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 p-6 shadow-2xl relative text-slate-900">
            <button onClick={() => setCompleteTaskModal(null)} className="absolute top-5 right-5 text-slate-400 hover:text-slate-700">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-black mb-1">Complete Task &amp; Upload Deliverable (.zip)</h3>
            <p className="text-xs text-slate-600 mb-4">
              Task: <strong className="text-black">{completeTaskModal.title}</strong> — Completion details and the ZIP file will be emailed automatically.
            </p>
            <form onSubmit={handleCompleteTaskWithZip} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-black mb-1">
                  Date &amp; Time of Upload / Completion *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={completeDate}
                  onChange={(e) => setCompleteDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-black font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-black mb-1">
                  Completion Description / Work Summary *
                </label>
                <textarea
                  required
                  rows={3}
                  value={completeDesc}
                  onChange={(e) => setCompleteDesc(e.target.value)}
                  placeholder="Describe what was completed, tested, and included in the ZIP deliverable..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-black"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-black mb-1">
                  Upload Work Archive (.zip only) *
                </label>
                <input
                  type="file"
                  accept=".zip,application/zip,application/x-zip-compressed"
                  required
                  disabled={completingTask}
                  onChange={(e) => setCompleteZipFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-black disabled:opacity-60"
                />
              </div>

              {completingTask && (
                <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-indigo-900">
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                      {completeUploadProgress < 100
                        ? `Uploading ZIP Deliverable... ${completeUploadProgress}%`
                        : "Saving & Sending Confirmation Email... Please wait"}
                    </span>
                    <span className="font-mono text-[11px] text-indigo-700">{completeWaitSeconds}s</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-indigo-200 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 transition-all duration-200"
                      style={{ width: `${Math.max(8, completeUploadProgress)}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={completingTask}
                  onClick={() => setCompleteTaskModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-700 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={completingTask}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-2 disabled:opacity-60"
                >
                  {completingTask && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {completingTask
                      ? `Uploading (${completeUploadProgress}%) • ${completeWaitSeconds}s...`
                      : "Complete Task & Send Email"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 6: New Task */}
      {newTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-[#090E1D] border border-slate-700 p-6 shadow-2xl relative">
            <button onClick={() => setNewTaskModal(false)} className="absolute top-5 right-5 text-slate-400">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-black mb-4">Assign Task on Project</h3>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Project *</label>
                <select
                  required
                  value={taskProjectId}
                  onChange={(e) => setTaskProjectId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                >
                  <option value="">-- Select Project --</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Task Title *</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Implement GST Invoicing & PDF Print"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Assign To</label>
                  <select
                    value={taskAssignedTo}
                    onChange={(e) => setTaskAssignedTo(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  >
                    <option value="">-- Choose Member --</option>
                    {usersList.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.first_name} {u.last_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Priority</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Due Date</label>
                <input
                  type="date"
                  value={taskDueDate}
                  onChange={(e) => setTaskDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewTaskModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-bold"
                >
                  Assign Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 7: Schedule Wish */}
      {wishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-[#090E1D] border border-slate-700 p-6 shadow-2xl relative">
            <button onClick={() => setWishModal(false)} className="absolute top-5 right-5 text-slate-400">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-black mb-4">Schedule Automated Greeting</h3>

            <form onSubmit={handleScheduleWish} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Recipient Name *</label>
                <input
                  type="text"
                  required
                  value={wishName}
                  onChange={(e) => setWishName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Recipient Email *</label>
                <input
                  type="email"
                  required
                  value={wishEmail}
                  onChange={(e) => setWishEmail(e.target.value)}
                  placeholder="rahul@example.com"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Event Type</label>
                  <select
                    value={wishType}
                    onChange={(e) => setWishType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  >
                    <option value="birthday">Birthday</option>
                    <option value="anniversary">Work / Marriage Anniversary</option>
                    <option value="festival">Festival Function</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Event Date *</label>
                  <input
                    type="date"
                    required
                    value={wishDate}
                    onChange={(e) => setWishDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Send Timing Option</label>
                <select
                  value={wishTiming}
                  onChange={(e) => setWishTiming(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                >
                  <option value="same_day_7am">Same Day at 7:00 AM</option>
                  <option value="one_day_before_7am">1 Day Ago at 7:00 AM</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Custom Message</label>
                <textarea
                  rows={2}
                  value={wishMessage}
                  onChange={(e) => setWishMessage(e.target.value)}
                  placeholder="Wishing you health, success, and prosperity on your special day!"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setWishModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-black text-xs font-bold"
                >
                  Schedule Wish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 9: Add Follow-up Note */}
      {noteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-[#090E1D] border border-slate-700 p-6 shadow-2xl relative">
            <button onClick={() => setNoteModal(false)} className="absolute top-5 right-5 text-slate-400">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-black mb-4">Add Follow-up Note & Reminder</h3>

            <form onSubmit={handleAddNote} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Note Title *</label>
                <input
                  type="text"
                  required
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="e.g. Follow up with Apex Capital for Phase 2 Sign-off"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Note Details</label>
                <textarea
                  rows={3}
                  required
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Send updated invoice and test links..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Due Date *</label>
                  <input
                    type="date"
                    required
                    value={noteDueDate}
                    onChange={(e) => setNoteDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Reminder Schedule</label>
                  <select
                    value={noteFrequency}
                    onChange={(e) => setNoteFrequency(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  >
                    <option value="daily">Daily Reminder</option>
                    <option value="weekly">Weekly Reminder</option>
                    <option value="monthly">Monthly Reminder</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Send Email Alert To</label>
                <input
                  type="email"
                  value={noteEmail}
                  onChange={(e) => setNoteEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNoteModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-black text-xs font-bold"
                >
                  Set Follow-up
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 10: Add Domain & Quotation */}
      {domainModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-[#090E1D] border border-slate-700 p-6 shadow-2xl relative">
            <button onClick={() => setDomainModal(false)} className="absolute top-5 right-5 text-slate-400">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-black mb-4">Add Domain & Quotation</h3>

            <form onSubmit={handleAddDomain} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Domain Name *</label>
                <input
                  type="text"
                  required
                  value={domName}
                  onChange={(e) => setDomName(e.target.value)}
                  placeholder="e.g. clientsite.com"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Client Name *</label>
                  <input
                    type="text"
                    required
                    value={domClientName}
                    onChange={(e) => setDomClientName(e.target.value)}
                    placeholder="Client Contact"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Client Email *</label>
                  <input
                    type="email"
                    required
                    value={domClientEmail}
                    onChange={(e) => setDomClientEmail(e.target.value)}
                    placeholder="client@company.com"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Client Phone (Optional)</label>
                <input
                  type="text"
                  value={domClientPhone}
                  onChange={(e) => setDomClientPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
                />
              </div>

              {/* Hosting Plan Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Selected Domain Hosting Plan *
                </label>
                <select
                  value={domHostingPlanId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setDomHostingPlanId(id);
                    if (id === "domain_only") {
                      setDomHostingPlanName("Domain Registration Only");
                      setDomHostingPlanPrice("0");
                      const dur = Number(domDuration) || 1;
                      setDomQuoteAmount(String(3500 * dur));
                      return;
                    }
                    const found = hostingPlansList.find((p) => p.plan_id === id);
                    if (found) {
                      setDomHostingPlanName(found.name);
                      setDomHostingPlanPrice(String(found.price_annual));
                      const dur = Number(domDuration) || 1;
                      const total = (3500 + Number(found.price_annual)) * dur;
                      setDomQuoteAmount(String(total));
                    } else {
                      let name = "Standard Plan (Cloud Hosting)";
                      let price = "14999";
                      if (id === "basic") {
                        name = "Starter NVMe Cloud Hosting";
                        price = "12999";
                      } else if (id === "premium") {
                        name = "Enterprise Cloud + DB Hosting";
                        price = "19999";
                      } else if (id === "reseller") {
                        name = "Reseller Multi-CPanel Cloud";
                        price = "24999";
                      }
                      setDomHostingPlanName(name);
                      setDomHostingPlanPrice(price);
                      const dur = Number(domDuration) || 1;
                      const total = (3500 + Number(price)) * dur;
                      setDomQuoteAmount(String(total));
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                >
                  {hostingPlansList && hostingPlansList.length > 0 ? (
                    hostingPlansList.map((plan) => (
                      <option key={plan.plan_id} value={plan.plan_id}>
                        {plan.name} — ₹{Number(plan.price_annual).toLocaleString()}/yr ({plan.storage || "Storage"}, {plan.databases_count || "DB"}, {plan.ssl_cdn_feature || "SSL"})
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="standard">Standard Plan (Cloud Hosting) — ₹14,999/yr (50GB NVMe, Unlimited DB, Free SSL)</option>
                      <option value="basic">Starter NVMe Cloud Hosting — ₹12,999/yr (10GB NVMe, 1 Site, Daily Backups)</option>
                      <option value="premium">Enterprise Cloud + DB Hosting — ₹19,999/yr (200GB NVMe, Dedicated IP, Auto-Scale)</option>
                      <option value="reseller">Reseller Multi-CPanel Cloud — ₹24,999/yr (50 cPanels, WHM Access, 500GB SSD)</option>
                    </>
                  )}
                  <option value="domain_only">Domain Registration Only — ₹0/yr (Domain Renewal Only)</option>
                </select>
                <div className="flex items-center justify-between mt-1 text-[11px] text-slate-400 font-mono">
                  <span>Plan: <strong className="text-emerald-400">{domHostingPlanName}</strong></span>
                  <span>Hosting: ₹{Number(domHostingPlanPrice).toLocaleString()}/yr</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Registration Date</label>
                  <input
                    type="date"
                    value={domRegisterDate}
                    onChange={(e) => setDomRegisterDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Duration (Years)</label>
                  <select
                    value={domDuration}
                    onChange={(e) => {
                      const dur = e.target.value;
                      setDomDuration(dur);
                      const total = (3500 + Number(domHostingPlanPrice)) * Number(dur);
                      setDomQuoteAmount(String(total));
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  >
                    <option value="1">1 Year</option>
                    <option value="2">2 Years</option>
                    <option value="3">3 Years</option>
                    <option value="5">5 Years</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Total Quotation Renewal Amount (INR) *
                </label>
                <input
                  type="number"
                  value={domQuoteAmount}
                  onChange={(e) => setDomQuoteAmount(e.target.value)}
                  placeholder="18499"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
                />
                <span className="text-[10px] text-slate-500 font-mono mt-1 block">
                  Includes Domain Reg (₹3,500/yr) + {domHostingPlanName} (₹{Number(domHostingPlanPrice).toLocaleString()}/yr) × {domDuration} Year(s)
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDomainModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-black text-xs font-bold"
                >
                  Save & Generate Quotation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 11: Create Promotional Campaign */}
      {promoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-[#090E1D] border border-slate-700 p-6 shadow-2xl relative">
            <button onClick={() => setPromoModal(false)} className="absolute top-5 right-5 text-slate-400">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-black mb-4">Create Promotional Event Broadcast</h3>

            <form onSubmit={handleCreatePromotion} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email Subject *</label>
                <input
                  type="text"
                  required
                  value={promoSubject}
                  onChange={(e) => setPromoSubject(e.target.value)}
                  placeholder="e.g. Exclusive Diwali Offers & New AI Solutions Launch"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Target Audience</label>
                  <select
                    value={promoAudience}
                    onChange={(e) => setPromoAudience(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  >
                    <option value="all">All Registered Users & Employees</option>
                    <option value="employees_only">Employees Only</option>
                    <option value="users_only">Registered Clients Only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Event Date</label>
                  <input
                    type="date"
                    value={promoDate}
                    onChange={(e) => setPromoDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">HTML / Message Content *</label>
                <textarea
                  rows={4}
                  required
                  value={promoContent}
                  onChange={(e) => setPromoContent(e.target.value)}
                  placeholder="Dear XWS client and team, we are thrilled to announce..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-sans"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPromoModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-black text-xs font-bold"
                >
                  Schedule Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 12: Configure User Permissions */}
      {permModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-[#090E1D] border border-slate-700 p-6 shadow-2xl relative">
            <button onClick={() => setPermModalUser(null)} className="absolute top-5 right-5 text-slate-400">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-black mb-1">Configure Rights: {permModalUser.first_name}</h3>
            <p className="text-xs text-slate-400 mb-4">{permModalUser.email}</p>

            <form onSubmit={handleUpdateUserPermissions} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Role</label>
                <select
                  value={permRole}
                  onChange={(e) => setPermRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                >
                  <option value="admin">Administrator (Full Access)</option>
                  <option value="employee">Employee / Developer</option>
                  <option value="user">Registered Client User</option>
                </select>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
                <span className="text-xs font-bold text-black block mb-1">Granular Action Permissions:</span>
                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={permCanView}
                    onChange={(e) => setPermCanView(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700 text-blue-600"
                  />
                  <span>Permission to <strong>View</strong> Records</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={permCanCreate}
                    onChange={(e) => setPermCanCreate(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700 text-blue-600"
                  />
                  <span>Permission to <strong>Create</strong> Records</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={permCanUpdate}
                    onChange={(e) => setPermCanUpdate(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700 text-blue-600"
                  />
                  <span>Permission to <strong>Update</strong> Records</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={permCanDelete}
                    onChange={(e) => setPermCanDelete(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700 text-rose-600"
                  />
                  <span className="text-rose-300">Permission to <strong>Delete</strong> Records</span>
                </label>
              </div>

              {permRole !== "admin" && (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-black">Selected Module Rights (Assign His Work):</span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setPermModules(sidebarGroups.flatMap((g) => g.items.map((i) => i.id)))
                        }
                        className="text-[10px] font-bold text-blue-400 hover:underline"
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={() => setPermModules([])}
                        className="text-[10px] font-bold text-slate-400 hover:underline"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 max-h-44 overflow-y-auto pr-1">
                    {sidebarGroups.flatMap((g) => g.items).map((mod) => {
                      const checked = permModules.includes(mod.id);
                      return (
                        <label
                          key={mod.id}
                          className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer py-0.5"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setPermModules((prev) =>
                                  prev.includes(mod.id) ? prev : [...prev, mod.id]
                                );
                              } else {
                                setPermModules((prev) => prev.filter((id) => id !== mod.id));
                              }
                            }}
                            className="rounded border-slate-700 text-blue-600"
                          />
                          <span className="truncate">{mod.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

            <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPermModalUser(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-xs text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-bold"
                >
                  Save Rights Matrix
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 12B: Add New User */}
      {newUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 p-6 shadow-2xl relative my-8 text-slate-900">
            <button
              type="button"
              onClick={() => setNewUserModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-900"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-slate-900 mb-1">Add New User Account</h3>
            <p className="text-xs text-slate-500 mb-4">Create Admin, Employee, or Client User login access.</p>

            <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">First Name *</label>
                  <input required value={newFirstName} onChange={(e) => setNewFirstName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Last Name</label>
                  <input value={newLastName} onChange={(e) => setNewLastName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email *</label>
                  <input required type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mobile Number</label>
                  <input value={newMobile} onChange={(e) => setNewMobile(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Password *</label>
                  <input required type="text" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Min 6 chars" className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Role</label>
                  <select value={newRole} onChange={(e) => setNewRole(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300">
                    <option value="employee">Employee</option>
                    <option value="admin">Administrator</option>
                    <option value="user">Client / User</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status</label>
                  <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Birthdate</label>
                  <input type="date" value={newBirthdate} onChange={(e) => setNewBirthdate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setNewUserModal(false)} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black font-bold">
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 12C: Edit User */}
      {editUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 p-6 shadow-2xl relative my-8 text-slate-900">
            <button
              type="button"
              onClick={() => setEditUserModal(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-900"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-slate-900 mb-1">
              Edit User: {editUserModal.first_name} {editUserModal.last_name}
            </h3>
            <p className="text-xs text-slate-500 mb-4">{editUserModal.email}</p>

            <form onSubmit={handleUpdateUser} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">First Name *</label>
                  <input required value={editUserFirstName} onChange={(e) => setEditUserFirstName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Last Name</label>
                  <input value={editUserLastName} onChange={(e) => setEditUserLastName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email *</label>
                  <input required type="email" value={editUserEmail} onChange={(e) => setEditUserEmail(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mobile Number</label>
                  <input value={editUserMobile} onChange={(e) => setEditUserMobile(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">New Password (Optional)</label>
                  <input type="text" value={editUserPassword} onChange={(e) => setEditUserPassword(e.target.value)} placeholder="Leave blank to keep unchanged" className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Role</label>
                  <select value={editUserRole} onChange={(e) => setEditUserRole(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300">
                    <option value="employee">Employee</option>
                    <option value="admin">Administrator</option>
                    <option value="user">Client / User</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status</label>
                  <select value={editUserStatus} onChange={(e) => setEditUserStatus(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Birthdate</label>
                  <input type="date" value={editUserBirthdate} onChange={(e) => setEditUserBirthdate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setEditUserModal(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black font-bold">
                  Save User Updates
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add or Edit Hero Headline Variation */}
      {heroModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-xl rounded-3xl bg-[#090E1D] border border-slate-700 p-6 sm:p-8 shadow-2xl relative my-8 animate-in fade-in zoom-in-95">
            <button
              onClick={() => setHeroModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-black p-1 rounded-lg bg-slate-800/80 hover:bg-slate-700"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <div className="inline-flex items-center gap-1.5 text-blue-400 text-xs font-mono font-semibold uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Home Hero Rotation Variation</span>
              </div>
              <h3 className="text-2xl font-extrabold text-black">
                {editingHeroId ? "Edit Hero Headline Variation" : "Add More Hero Headline"}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                This variation will be included in the live 5-second automatic rotation cycle on the website.
              </p>
            </div>

            <form onSubmit={handleSaveHeroHeadline} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Pill Badge Text *
                </label>
                <input
                  type="text"
                  required
                  value={heroBadge}
                  onChange={(e) => setHeroBadge(e.target.value)}
                  placeholder="e.g. Autonomous AI Pipelines • Zero-Hallucination Enterprise RAG"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Headline Prefix (Dark/White Text) *
                  </label>
                  <input
                    type="text"
                    required
                    value={heroTitlePrefix}
                    onChange={(e) => setHeroTitlePrefix(e.target.value)}
                    placeholder="e.g. Engineering Intelligent "
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Headline Highlight (Gradient Text) *
                  </label>
                  <input
                    type="text"
                    required
                    value={heroTitleHighlight}
                    onChange={(e) => setHeroTitleHighlight(e.target.value)}
                    placeholder="e.g. Digital Solutions."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Live Preview Box */}
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block mb-1">
                  Headline Gradient Preview:
                </span>
                <div className="text-base sm:text-lg font-black text-black">
                  <span>{heroTitlePrefix || "Your Prefix "}</span>
                  <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400">
                    {heroTitleHighlight || "Highlighted Text."}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Supporting Subtitle Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={heroSubtitle}
                  onChange={(e) => setHeroSubtitle(e.target.value)}
                  placeholder="We build AI-powered applications, intelligent automation systems, scalable digital products, and high-performance cloud hosting that help businesses and institutions solve real-world challenges."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-blue-500 leading-relaxed font-sans"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Primary CTA Button Text
                  </label>
                  <input
                    type="text"
                    value={heroCtaPrimaryText}
                    onChange={(e) => setHeroCtaPrimaryText(e.target.value)}
                    placeholder="Start Your Project"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Primary CTA Link
                  </label>
                  <input
                    type="text"
                    value={heroCtaPrimaryLink}
                    onChange={(e) => setHeroCtaPrimaryLink(e.target.value)}
                    placeholder="/contact"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Secondary CTA Button Text
                  </label>
                  <input
                    type="text"
                    value={heroCtaSecondaryText}
                    onChange={(e) => setHeroCtaSecondaryText(e.target.value)}
                    placeholder="Explore Web Hosting"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Display Order (1, 2, 3...)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={heroDisplayOrder}
                    onChange={(e) => setHeroDisplayOrder(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setHeroModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-indigo-500 text-black text-xs font-bold shadow-lg shadow-blue-600/30 transition-all flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{editingHeroId ? "Update Variation" : "Save & Add to Live Rotation"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add or Edit Team Member (Database Roster) */}
      {teamModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl rounded-3xl bg-[#090E1D] border border-slate-700 p-6 sm:p-8 shadow-2xl relative my-8 animate-in fade-in zoom-in-95">
            <button
              onClick={() => setTeamModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-black p-1 rounded-lg bg-slate-800/80 hover:bg-slate-700"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <div className="inline-flex items-center gap-1.5 text-blue-400 text-xs font-mono font-semibold uppercase tracking-wider mb-1">
                <Users2 className="w-3.5 h-3.5" />
                <span>Engineering Team Roster (MySQL)</span>
              </div>
              <h3 className="text-2xl font-extrabold text-black">
                {editingMemberId ? "Edit Team Member Details" : "Add New Team Member"}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Member records are saved directly into <code className="text-blue-300 font-mono">xwsai_db.team_members</code> and dynamically displayed on the front-facing "The team behind Xpert Web Solution" section.
              </p>
            </div>

            <form onSubmit={handleSaveTeamMember} className="space-y-4">
              {/* Row 1: First Name & Surname */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={memberFirstName}
                    onChange={(e) => setMemberFirstName(e.target.value)}
                    placeholder="e.g. Ketan"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Surname / Last Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={memberSurname}
                    onChange={(e) => setMemberSurname(e.target.value)}
                    placeholder="e.g. Patel"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Row 2: Role / Designation & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Role / Official Designation *
                  </label>
                  <input
                    type="text"
                    required
                    value={memberRole}
                    onChange={(e) => setMemberRole(e.target.value)}
                    placeholder="e.g. Lead Full-Stack Architect"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Department Category *
                  </label>
                  <select
                    value={memberCategory}
                    onChange={(e) => setMemberCategory(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black focus:outline-none focus:border-blue-500"
                  >
                    <option value="leadership">Leadership & Technical Direction</option>
                    <option value="senior-programmer">Senior Programmer / Architect</option>
                    <option value="ui-design">UI / UX Design & Frontend</option>
                    <option value="associate-engineer">Associate Engineer / DevOps</option>
                  </select>
                </div>
              </div>

              {/* Row 3: Register Date & Last Joining Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Company Register Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={memberRegisterDate}
                    onChange={(e) => setMemberRegisterDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Last Joining Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={memberLastJoiningDate}
                    onChange={(e) => setMemberLastJoiningDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              {/* Row 4: Experience & Experience Years */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Experience Badge Label *
                  </label>
                  <input
                    type="text"
                    required
                    value={memberExperience}
                    onChange={(e) => setMemberExperience(e.target.value)}
                    placeholder="e.g. 10+ Years Experience"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Numeric Years (For Sorting)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={memberExperienceYears}
                    onChange={(e) => setMemberExperienceYears(e.target.value)}
                    placeholder="10"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              {/* Row 5: Photo Upload & Preview */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-200">
                    Profile Photo Upload *
                  </label>
                  {uploadingPhoto && (
                    <span className="text-[11px] text-blue-400 font-mono flex items-center gap-1">
                      <RefreshCw className="w-3 h-3 animate-spin" /> Uploading image...
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-700 bg-slate-900 shrink-0">
                    <img
                      src={memberPhotoUrl || "/img/team/leader-1.jpg"}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, "photo")}
                      className="block w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-black hover:file:bg-blue-500 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={memberPhotoUrl}
                      onChange={(e) => setMemberPhotoUrl(e.target.value)}
                      placeholder="/img/team/leader-1.jpg"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-300 font-mono focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Row 6: Resume / CV Document Upload */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-200">
                    Resume / CV Document (PDF, DOC, DOCX)
                  </label>
                  {uploadingResume && (
                    <span className="text-[11px] text-indigo-400 font-mono flex items-center gap-1">
                      <RefreshCw className="w-3 h-3 animate-spin" /> Uploading document...
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-950/60 border border-indigo-800/80 flex items-center justify-center shrink-0">
                    <FileText className="w-6 h-6 text-indigo-400" />
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => handleFileUpload(e, "resume")}
                      className="block w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-black hover:file:bg-indigo-500 cursor-pointer"
                    />
                    {memberResumeUrl ? (
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-emerald-400 font-mono truncate max-w-xs">
                          {memberResumeUrl}
                        </span>
                        <a
                          href={memberResumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-blue-400 underline shrink-0 hover:text-blue-300"
                        >
                          View Uploaded CV
                        </a>
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-500 font-mono block">
                        No CV uploaded yet. Candidate's resume will be linked to their team card.
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Row 7: Email, Phone, Monthly Salary & Rating */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Official Email</label>
                  <input
                    type="email"
                    value={memberEmail}
                    onChange={(e) => setMemberEmail(e.target.value)}
                    placeholder="name@xpertwebsolution.com"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={memberPhone}
                    onChange={(e) => setMemberPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Monthly Salary (INR)</label>
                  <input
                    type="number"
                    min={0}
                    value={memberSalaryMonthly}
                    onChange={(e) => setMemberSalaryMonthly(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Client Rating (0-5)</label>
                  <input
                    type="number"
                    step="0.1"
                    min={1}
                    max={5}
                    value={memberRating}
                    onChange={(e) => setMemberRating(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
                  />
                </div>
              </div>

              {/* Row 7B: Skills & All Social Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Key Technical Skills (Comma-separated)
                  </label>
                  <input
                    type="text"
                    value={memberSkills}
                    onChange={(e) => setMemberSkills(e.target.value)}
                    placeholder="Next.js 15, TypeScript, Node.js, MySQL"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    LinkedIn Profile URL
                  </label>
                  <input
                    type="text"
                    value={memberLinkedinUrl}
                    onChange={(e) => setMemberLinkedinUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">GitHub URL</label>
                  <input
                    type="text"
                    value={memberGithubUrl}
                    onChange={(e) => setMemberGithubUrl(e.target.value)}
                    placeholder="https://github.com/username"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">X / Twitter URL</label>
                  <input
                    type="text"
                    value={memberTwitterUrl}
                    onChange={(e) => setMemberTwitterUrl(e.target.value)}
                    placeholder="https://x.com/username"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Portfolio / Website URL</label>
                  <input
                    type="text"
                    value={memberPortfolioUrl}
                    onChange={(e) => setMemberPortfolioUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">AI SEO Keywords</label>
                  <input
                    type="text"
                    value={memberAiKeywords}
                    onChange={(e) => setMemberAiKeywords(e.target.value)}
                    placeholder="AI Architect, Next.js Specialist..."
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  />
                </div>
              </div>

              {/* Row 8: Bio, Top Review & Display Order */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Short Engineer Bio / Summary
                  </label>
                  <input
                    type="text"
                    value={memberBio}
                    onChange={(e) => setMemberBio(e.target.value)}
                    placeholder="Architects resilient distributed systems..."
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Top Client Review Quote
                  </label>
                  <input
                    type="text"
                    value={memberTopReview}
                    onChange={(e) => setMemberTopReview(e.target.value)}
                    placeholder="Outstanding delivery & quality..."
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={memberDisplayOrder}
                    onChange={(e) => setMemberDisplayOrder(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setTeamModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadingPhoto || uploadingResume}
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 text-black text-xs font-bold shadow-lg shadow-blue-600/30 transition-all flex items-center gap-1.5"
                >
                  <Users2 className="w-3.5 h-3.5" />
                  <span>{editingMemberId ? "Update Team Member" : "Save to Database"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add or Edit Hosting Plan (Backend Database) */}
      {planModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl rounded-3xl bg-[#090E1D] border border-slate-700 p-6 sm:p-8 shadow-2xl relative my-8 animate-in fade-in zoom-in-95">
            <button
              onClick={() => setPlanModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-black p-1 rounded-lg bg-slate-800/80 hover:bg-slate-700"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <div className="inline-flex items-center gap-1.5 text-blue-400 text-xs font-mono font-semibold uppercase tracking-wider mb-1">
                <Server className="w-3.5 h-3.5" />
                <span>Cloud Infrastructure Architecture (xwsai_db.hosting_plans)</span>
              </div>
              <h3 className="text-2xl font-extrabold text-black">
                {editingPlanId ? "Edit Hosting Plan in Backend" : "Add New Hosting Plan From Backend"}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Save plans with <strong className="text-black">Domain</strong> rules, <strong className="text-black">Cloudflare CDN & Free SSL Certificate</strong>, and live pricing. Saved plans will immediately appear on the public website and in quotation builders.
              </p>
            </div>

            <form onSubmit={handleSaveHostingPlan} className="space-y-4">
              {/* Row 1: Plan Name & Slug */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Plan Name * (e.g. Standard Plan (Cloud Hosting))
                  </label>
                  <input
                    type="text"
                    required
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    placeholder="Standard Plan (Cloud Hosting)"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Plan Identifier / Slug * (e.g. standard)
                  </label>
                  <input
                    type="text"
                    required
                    value={planSlug}
                    onChange={(e) => setPlanSlug(e.target.value)}
                    placeholder="standard"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              {/* Row 2: Tagline */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Tagline Description
                </label>
                <input
                  type="text"
                  value={planTagline}
                  onChange={(e) => setPlanTagline(e.target.value)}
                  placeholder="Best value for established companies, corporate portals, and growing platforms."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Row 3: Pricing & Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Annual Price (INR) *
                  </label>
                  <input
                    type="number"
                    required
                    value={planPriceAnnual}
                    onChange={(e) => setPlanPriceAnnual(e.target.value)}
                    placeholder="14999"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Original Price (INR)
                  </label>
                  <input
                    type="number"
                    value={planOriginalPrice}
                    onChange={(e) => setPlanOriginalPrice(e.target.value)}
                    placeholder="18999"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Badge Label
                  </label>
                  <input
                    type="text"
                    value={planBadge}
                    onChange={(e) => setPlanBadge(e.target.value)}
                    placeholder="MOST POPULAR"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              {/* Row 4: Core Inclusions - Domain & SSL/CDN */}
              <div className="p-4 rounded-2xl bg-blue-950/30 border border-blue-900/60 space-y-3">
                <span className="text-[11px] font-mono uppercase tracking-wider text-blue-400 font-bold block">
                  Core Inclusions & Architecture Add-ons
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Domain Inclusion *
                    </label>
                    <input
                      type="text"
                      required
                      value={planDomainInclusion}
                      onChange={(e) => setPlanDomainInclusion(e.target.value)}
                      placeholder="Free 1st Year Domain Included (or custom domain)"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      SSL & CDN Security Feature *
                    </label>
                    <input
                      type="text"
                      required
                      value={planSslCdnFeature}
                      onChange={(e) => setPlanSslCdnFeature(e.target.value)}
                      placeholder="Cloudflare CDN & Free SSL Certificate"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 pt-1 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={planPopular}
                    onChange={(e) => setPlanPopular(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700 text-blue-600 focus:ring-0"
                  />
                  <span>Mark as <strong>Featured / Most Popular Plan</strong> (Highlight with border & glow)</span>
                </label>
              </div>

              {/* Row 5: Specs Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Storage</label>
                  <input
                    type="text"
                    value={planStorage}
                    onChange={(e) => setPlanStorage(e.target.value)}
                    placeholder="5 GB NVMe SSD"
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Bandwidth</label>
                  <input
                    type="text"
                    value={planBandwidth}
                    onChange={(e) => setPlanBandwidth(e.target.value)}
                    placeholder="1 Gbps Port"
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Emails</label>
                  <input
                    type="text"
                    value={planEmailAccounts}
                    onChange={(e) => setPlanEmailAccounts(e.target.value)}
                    placeholder="3 Business Emails"
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Databases</label>
                  <input
                    type="text"
                    value={planDatabases}
                    onChange={(e) => setPlanDatabases(e.target.value)}
                    placeholder="5 MySQL Databases"
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
                  />
                </div>
              </div>

              {/* Row 6: SSL & Backups */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">SSL Certificate</label>
                  <input
                    type="text"
                    value={planSsl}
                    onChange={(e) => setPlanSsl(e.target.value)}
                    placeholder="Free Wildcard SSL"
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Backups</label>
                  <input
                    type="text"
                    value={planBackup}
                    onChange={(e) => setPlanBackup(e.target.value)}
                    placeholder="Weekly Cloud Backups"
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Uptime SLA</label>
                  <input
                    type="text"
                    value={planUptime}
                    onChange={(e) => setPlanUptime(e.target.value)}
                    placeholder="99.95% High-Availability"
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
                  />
                </div>
              </div>

              {/* Row 7: Key Features (One per line) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-300">
                    Feature Bullet Points (One feature per line) *
                  </label>
                  <span className="text-[10px] text-slate-500 font-mono">Include Domain, Cloudflare CDN & Free SSL Certificate</span>
                </div>
                <textarea
                  rows={4}
                  required
                  value={planFeaturesText}
                  onChange={(e) => setPlanFeaturesText(e.target.value)}
                  placeholder="Free 1st Year Domain Included&#10;Cloudflare CDN & Free SSL Certificate&#10;Standard Plan (Cloud Hosting)&#10;5 GB Ultra-Fast NVMe SSD Storage"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono leading-relaxed"
                />
              </div>

              {/* Row 8: Image & Display Order */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Image Banner Path
                  </label>
                  <input
                    type="text"
                    value={planImage}
                    onChange={(e) => setPlanImage(e.target.value)}
                    placeholder="/img/hosting/standard-hosting.jpg"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={planDisplayOrder}
                    onChange={(e) => setPlanDisplayOrder(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setPlanModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 text-black text-xs font-bold shadow-lg shadow-blue-600/30 transition-all flex items-center gap-1.5"
                >
                  <Server className="w-3.5 h-3.5" />
                  <span>{editingPlanId ? "Update Plan in Backend" : "Save Plan to Backend Database"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Profile Change (Triggered from Top Menu Left Dropdown) */}
      {profileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => setProfileModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold shadow-inner">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Profile Change</h3>
                <p className="text-xs text-slate-500">Update your administrator profile & primary email</p>
              </div>
            </div>

            <form onSubmit={handleSaveEmailAndProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Admin Email Address *</label>
                <input
                  type="email"
                  required
                  value={editAdminEmail}
                  onChange={(e) => setEditAdminEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={editAdminFirstName}
                    onChange={(e) => setEditAdminFirstName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Surname *</label>
                  <input
                    type="text"
                    required
                    value={editAdminLastName}
                    onChange={(e) => setEditAdminLastName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number</label>
                  <input
                    type="text"
                    value={editAdminMobile}
                    onChange={(e) => setEditAdminMobile(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Security PIN / Key</label>
                  <input
                    type="text"
                    value={editSecurityKey}
                    onChange={(e) => setEditSecurityKey(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-black text-xs font-bold shadow-md shadow-blue-600/20 flex items-center gap-1.5 transition-all"
                >
                  {savingSettings ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Change Password (Triggered from Top Menu Left Dropdown) */}
      {passwordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => setPasswordModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold shadow-inner">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Change Password</h3>
                <p className="text-xs text-slate-500">Update your account authentication password</p>
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Current Password *</label>
                <input
                  type="password"
                  required
                  value={editCurrentPassword}
                  onChange={(e) => setEditCurrentPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  placeholder="Enter current password"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">New Password *</label>
                <input
                  type="password"
                  required
                  value={editNewPassword}
                  onChange={(e) => setEditNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  placeholder="Enter new password"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Confirm New Password *</label>
                <input
                  type="password"
                  required
                  value={editConfirmPassword}
                  onChange={(e) => setEditConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  placeholder="Re-enter new password"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-black text-xs font-bold shadow-md shadow-amber-600/20 flex items-center gap-1.5 transition-all"
                >
                  {savingSettings ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Lock className="w-3.5 h-3.5" />}
                  <span>Change Password</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
