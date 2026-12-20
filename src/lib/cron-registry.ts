export interface CronJobDefinition {
  key: string;
  name: string;
  description: string;
  frequency: "daily" | "hourly" | "monthly";
  defaultEnabled: boolean;
  defaultTime?: string; // HH:MM for daily/monthly
  defaultMinute?: string; // MM for hourly
  endpoint: string;
  method: "GET" | "POST";
  payload?: Record<string, any>;
  emailModuleKey?: string;
}

// Central Cron Registry — any new cron added here automatically appears in Admin -> Site Settings & runs in instrumentation.ts
export const CRON_REGISTRY: CronJobDefinition[] = [
  {
    key: "occasions_midnight",
    name: "Personal Birthday & Anniversary Wishes",
    description: "Checks active contacts & sends automated Birthday/Anniversary emails",
    frequency: "daily",
    defaultEnabled: true,
    defaultTime: "00:00",
    endpoint: "/api/occasions/cron",
    method: "GET",
  },
  {
    key: "full_project_db_backup",
    name: "Daily Full Project & Database Backup",
    description: "Creates encrypted full project + MySQL backup (.zip/.sql), verifies integrity & emails report",
    frequency: "daily",
    defaultEnabled: true,
    defaultTime: "00:00",
    endpoint: "/api/admin/backups/cron",
    method: "POST",
    emailModuleKey: "system",
  },
  {
    key: "db_backup_daily",
    name: "Daily Database Backup & Email",
    description: "Exports full MySQL SQL backup (.zip) without deleting existing data and emails it",
    frequency: "daily",
    defaultEnabled: true,
    defaultTime: "02:00",
    endpoint: "/api/admin/db-backup",
    method: "POST",
    emailModuleKey: "system",
  },
  {
    key: "domain_expiry_reminders",
    name: "Daily Domain Expiry Email Reminders",
    description: "Checks active domains (7d, 2d, 1d, on-expiry) and emails Renew Now notices",
    frequency: "daily",
    defaultEnabled: true,
    defaultTime: "08:30",
    endpoint: "/api/domains/reminders/cron",
    method: "POST",
    emailModuleKey: "reminder",
  },
  {
    key: "task_reminder",
    name: "Daily Pending Task Reminder",
    description: "Emails pending tasks & deadlines to assigned team members",
    frequency: "daily",
    defaultEnabled: true,
    defaultTime: "09:00",
    endpoint: "/api/tasks/daily-reminder",
    method: "GET",
    emailModuleKey: "reminder",
  },
  {
    key: "monthly_invoice",
    name: "Monthly Retainer Auto-Invoice Generator",
    description: "Generates previous-month support invoices for monthly projects",
    frequency: "monthly",
    defaultEnabled: true,
    defaultTime: "09:30",
    endpoint: "/api/projects/invoices",
    method: "POST",
    payload: { action: "run_monthly_cron_all" },
    emailModuleKey: "invoice",
  },
  {
    key: "site_monitor",
    name: "Daily Website, SEO & Performance Monitor",
    description: "Audits mobile responsiveness, SEO keywords & emails PDF reports",
    frequency: "daily",
    defaultEnabled: true,
    defaultTime: "23:00",
    endpoint: "/api/site-monitor/daily",
    method: "GET",
    emailModuleKey: "site_monitor",
  },
  {
    key: "keyword_market",
    name: "Keyword Market Rank Scheduler",
    description: "Checks daily/weekly/15-day/monthly client keyword rank reports",
    frequency: "hourly",
    defaultEnabled: true,
    defaultMinute: "05",
    endpoint: "/api/keyword-market/scheduler",
    method: "POST",
    emailModuleKey: "seo_report",
  },
];
