import React from "react";
import {
  BrainCircuit,
  Bot,
  Terminal,
  Globe,
  Building2,
  HeartPulse,
  Database,
  Sparkles,
  Cpu,
  ShieldCheck,
  Code2,
  FileCheck,
  TrendingUp,
  GraduationCap,
  ShoppingBag,
  Truck,
  ArrowRight,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  Layers,
  Zap,
  Server,
  Workflow,
  Lock,
  ChevronRight,
  Menu,
  X,
  Send,
  LucideProps,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  BrainCircuit,
  Bot,
  Terminal,
  Globe,
  Building2,
  HeartPulse,
  Database,
  Sparkles,
  Cpu,
  ShieldCheck,
  Code2,
  FileCheck,
  TrendingUp,
  GraduationCap,
  ShoppingBag,
  Truck,
  ArrowRight,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  Layers,
  Zap,
  Server,
  Workflow,
  Lock,
  ChevronRight,
  Menu,
  X,
  Send,
};

interface DynamicIconProps extends LucideProps {
  name: string;
}

export function DynamicIcon({ name, ...props }: DynamicIconProps) {
  const IconComponent = ICON_MAP[name] || Sparkles;
  return <IconComponent {...props} />;
}
