export interface HostingPlan {
  id: string;
  name: string;
  tagline: string;
  priceAnnual: number;
  originalPriceAnnual?: number;
  badge?: string;
  popular?: boolean;
  storage: string;
  bandwidth: string;
  emailAccounts: string;
  databases: string;
  ssl: string;
  backup: string;
  support: string;
  uptime: string;
  features: string[];
  image: string;
}

export const INITIAL_HOSTING_PLANS: HostingPlan[] = [
  {
    id: "basic",
    name: "Basic Plan (Starter Hosting)",
    tagline: "Ideal for personal websites, landing pages, and emerging local businesses.",
    priceAnnual: 12999,
    originalPriceAnnual: 15999,
    badge: "STARTER",
    popular: false,
    storage: "1 GB NVMe SSD Storage",
    bandwidth: "Unmetered Fair-Usage Bandwidth",
    emailAccounts: "1 Custom Business Email",
    databases: "1 MySQL Database",
    ssl: "Free Let's Encrypt SSL Certificate",
    backup: "Weekly Automated Backups",
    support: "Standard Business Hours Support",
    uptime: "99.9% Uptime Guarantee",
    features: [
      "1 Hosted Website / Domain",
      "1 GB High-Speed NVMe Storage",
      "1 Custom Corporate Webmail Account",
      "Free SSL & HTTPS Enforcement",
      "cPanel / DirectAdmin Control Access",
      "Anti-DDoS Attack Shielding",
      "Daily Malware & Security Scans",
      "Business Hours Email & Ticket Support",
    ],
    image: "/img/hosting/basic-hosting.jpg",
  },
  {
    id: "standard",
    name: "Standard Plan (Cloud Hosting)",
    tagline: "Best value for established companies, corporate portals, and growing platforms.",
    priceAnnual: 14999,
    originalPriceAnnual: 18999,
    badge: "MOST POPULAR",
    popular: true,
    storage: "5 GB High-Speed NVMe SSD",
    bandwidth: "High-Bandwidth 1 Gbps Port",
    emailAccounts: "3 Custom Business Emails",
    databases: "5 MySQL Databases",
    ssl: "Free Wildcard SSL Certificate",
    backup: "Weekly Automated Cloud Backups",
    support: "Priority 24-Hour Resolution Support",
    uptime: "99.95% High-Availability Uptime",
    features: [
      "Host Up to 3 Domains / Websites",
      "5 GB Ultra-Fast NVMe SSD Storage",
      "3 Custom Corporate Webmail Accounts",
      "Free Cloudflare Global CDN Setup",
      "Free Automated SSL Renewal",
      "24-Hour Priority Ticket & WhatsApp Support",
      "Weekly Backups with 1-Click Restore",
      "WordPress & Node.js 1-Click Staging",
    ],
    image: "/img/hosting/standard-hosting.jpg",
  },
  {
    id: "premium",
    name: "Premium Plan (Enterprise Cloud + DB)",
    tagline: "Engineered for high-traffic applications, AI systems, and e-commerce portals.",
    priceAnnual: 19999,
    originalPriceAnnual: 24999,
    badge: "ENTERPRISE",
    popular: false,
    storage: "10 GB - 50 GB NVMe Enterprise Storage",
    bandwidth: "Unlimited Unmetered 10 Gbps Pipeline",
    emailAccounts: "Unlimited Corporate Emails",
    databases: "Unlimited Databases & Redis Cache",
    ssl: "Enterprise EV / Wildcard SSL",
    backup: "Daily Automated Snapshot Backups",
    support: "24/7 Dedicated Server Engineer Access",
    uptime: "99.99% Enterprise SLA",
    features: [
      "Unlimited Domains & Subdomains",
      "10 GB+ High-IOPS Dedicated NVMe Storage",
      "Unlimited Professional Email Accounts",
      "Unlimited MySQL / PostgreSQL Databases",
      "24/7 Dedicated SRE & Infrastructure Support",
      "Daily Backups with Zero-Downtime Rollback",
      "Free Enterprise SSL & Web Application Firewall",
      "Free White-Glove Migration from Any Host",
    ],
    image: "/img/hosting/premium-hosting.jpg",
  },
];
