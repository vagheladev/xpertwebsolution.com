export interface RegisteredUser {
  id: string;
  name?: string;
  firstName: string;
  lastName: string;
  email: string;
  pin: string; // 4-digit numeric password
  phone: string;
  mobile?: string;
  status?: string;
  birthday: string;
  address: string;
  role: "admin" | "user";
  joinedDate: string;
  avatar?: string;
  isGmailConfirmed?: boolean;
}

export interface UserHostingSubscription {
  id: string;
  userEmail: string;
  userName: string;
  planId: string;
  planName: string;
  domainName: string;
  serverIp: string;
  startDate: string;
  endDate: string;
  amount: number;
  paymentStatus: "Confirmed" | "Pending" | "Expired";
  paymentRef: string;
}

export interface InquiryItem {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  organization?: string;
  projectType: string;
  message: string;
  status: "New" | "In Review" | "In Progress" | "Resolved" | "Closed";
  adminReply?: string;
  adminReplyDate?: string;
  createdAt: string;
  updatedAt: string;
}

export const INITIAL_USERS: RegisteredUser[] = [
  {
    id: "USR-001",
    firstName: "Amit",
    lastName: "Kumar",
    email: "amit.kumar@example.com",
    pin: "1234",
    phone: "+91 98765 43210",
    birthday: "1992-06-15",
    address: "42 Tech Park, Outer Ring Road, Bangalore, India",
    role: "user",
    joinedDate: "2026-01-10",
    isGmailConfirmed: true,
  },
  {
    id: "USR-002",
    firstName: "Priya",
    lastName: "Sharma",
    email: "priya.sharma@example.com",
    pin: "4321",
    phone: "+91 87654 32109",
    birthday: "1995-11-23",
    address: "Suite 12, Cyber City, Gurugram, India",
    role: "user",
    joinedDate: "2026-02-18",
    isGmailConfirmed: true,
  },
  {
    id: "USR-ADMIN",
    firstName: "System",
    lastName: "Administrator",
    email: "admin@xpertwebsolution.com",
    pin: "9988",
    phone: "+91 84888 99089",
    birthday: "1990-01-01",
    address: "Headquarters, XPERT WEB SOLUTION",
    role: "admin",
    joinedDate: "2025-01-01",
    isGmailConfirmed: true,
  },
];

export const INITIAL_USER_HOSTINGS: UserHostingSubscription[] = [
  {
    id: "SUB-801",
    userEmail: "amit.kumar@example.com",
    userName: "Amit Kumar",
    planId: "standard",
    planName: "Standard Plan (Cloud Hosting)",
    domainName: "amitenterprise.in",
    serverIp: "172.67.182.204",
    startDate: "2026-02-01",
    endDate: "2027-02-01",
    amount: 14999,
    paymentStatus: "Confirmed",
    paymentRef: "PAY-9912038",
  },
  {
    id: "SUB-802",
    userEmail: "priya.sharma@example.com",
    userName: "Priya Sharma",
    planId: "premium",
    planName: "Premium Plan (Enterprise Cloud + DB)",
    domainName: "priyatechventures.com",
    serverIp: "104.21.49.112",
    startDate: "2026-03-15",
    endDate: "2027-03-15",
    amount: 19999,
    paymentStatus: "Confirmed",
    paymentRef: "PAY-8830192",
  },
  {
    id: "SUB-803",
    userEmail: "amit.kumar@example.com",
    userName: "Amit Kumar",
    planId: "basic",
    planName: "Basic Plan (Starter Hosting)",
    domainName: "amitportfolio.dev",
    serverIp: "162.241.115.19",
    startDate: "2026-04-01",
    endDate: "2027-04-01",
    amount: 12999,
    paymentStatus: "Pending",
    paymentRef: "PAY-PENDING-041",
  },
];

export const INITIAL_INQUIRIES: InquiryItem[] = [
  {
    id: "INQ-1001",
    fullName: "Amit Kumar",
    email: "amit.kumar@example.com",
    phone: "+91 98765 43210",
    organization: "Kumar Logistics Solutions",
    projectType: "Logistics Autonomous Fleet",
    message: "We need a real-time GPS telemetry portal connecting 250 freight trucks with predictive maintenance alerts.",
    status: "In Progress",
    adminReply: "Hello Amit, our technical architect reviewed your specifications. We are ready with an architecture diagram and prototype scope.",
    adminReplyDate: "2026-04-12 14:30",
    createdAt: "2026-04-10 10:15",
    updatedAt: "2026-04-12 14:30",
  },
  {
    id: "INQ-1002",
    fullName: "Priya Sharma",
    email: "priya.sharma@example.com",
    phone: "+91 87654 32109",
    organization: "Apex Health Diagnostics",
    projectType: "Healthcare Management System",
    message: "Seeking HIPAA-compliant patient EHR record synchronization and tele-consultation video module.",
    status: "Resolved",
    adminReply: "Hi Priya, the proposal document and HL7 FHIR compliance report have been sent to your email. We are scheduling the kickoff sprint.",
    adminReplyDate: "2026-03-20 16:45",
    createdAt: "2026-03-18 09:20",
    updatedAt: "2026-03-20 16:45",
  },
  {
    id: "INQ-1003",
    fullName: "Rahul Verma",
    email: "rahul.verma@techcorp.in",
    phone: "+91 91234 56789",
    organization: "TechCorp Global",
    projectType: "AI Development and Integration",
    message: "Looking to deploy a private on-premise RAG system across 40,000 PDF technical contracts.",
    status: "New",
    createdAt: "2026-04-19 11:05",
    updatedAt: "2026-04-19 11:05",
  },
];
