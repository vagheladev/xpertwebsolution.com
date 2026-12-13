export interface Service {
  id: string;
  title: string;
  category: "ai" | "software" | "web" | "cloud" | "enterprise";
  shortDescription: string;
  fullDescription: string;
  iconName: string;
  image: string; // Related high-quality service image
  capabilities: string[];
  businessBenefits: string[];
  techStack: string[];
  featured?: boolean;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  clientIndustry: string;
  category: string;
  shortDescription: string;
  fullOverview: string;
  challenge: string;
  solution: string;
  keyFeatures: string[];
  techStack: string[];
  metrics: { label: string; value: string }[];
  featured?: boolean;
  image: string;
  projectUrl?: string;
  liveStatus?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  category: "team-leader" | "senior-programmer" | "lead-designer" | "junior-programmer";
  experience: string; // "10 Years Experience" or "1 Year Experience"
  experienceYears: number; // 10 or 1
  bio: string;
  skills: string[];
  image: string;
  linkedinUrl: string;
}

export interface ClientReview {
  id: string;
  clientName: string;
  designation: string;
  company: string;
  location: string;
  rating: number; // 5
  avatar: string;
  projectDelivered: string;
  comment: string;
  date: string;
}

export interface CompanyInfo {
  name: string;
  tagline: string;
  website: string;
  contactNumber: string;
  contactNumberDisplay: string;
  secondaryPhone?: string;
  usPhone?: string;
  hrPhone?: string;
  email: string;
  hrEmail?: string;
  salesEmail?: string;
  skype?: string;
  whatsappUrl?: string;
  whatsappNumber?: string;
  location: string;
  address?: string;
  workingHours: string;
  socials: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    facebook?: string;
    instagram?: string;
    youtube?: string;
    skype?: string;
  };
}

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
  deliverables: string[];
  durationEstimate?: string;
}

export interface TechItem {
  name: string;
  category: "AI & Machine Learning" | "Frontend Architecture" | "Backend & Microservices" | "Databases & Storage" | "Cloud & DevOps";
  level: string;
  description: string;
}
