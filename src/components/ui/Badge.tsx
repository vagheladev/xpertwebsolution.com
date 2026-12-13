import React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "blue" | "violet" | "emerald" | "outline";
  className?: string;
  dot?: boolean;
}

export function Badge({
  children,
  variant = "default",
  className,
  dot = false,
}: BadgeProps) {
  const variantStyles = {
    default: "bg-slate-800/80 text-slate-300 border-slate-700/60",
    blue: "bg-blue-950/60 text-blue-400 border-blue-800/50",
    violet: "bg-purple-950/60 text-purple-300 border-purple-800/50",
    emerald: "bg-emerald-950/60 text-emerald-400 border-emerald-800/50",
    outline: "bg-transparent text-slate-400 border-slate-800",
  };

  const dotColors = {
    default: "bg-slate-400",
    blue: "bg-blue-400 shadow-[0_0_8px_#60a5fa]",
    violet: "bg-purple-400 shadow-[0_0_8px_#c084fc]",
    emerald: "bg-emerald-400 shadow-[0_0_8px_#34d399]",
    outline: "bg-slate-500",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border backdrop-blur-sm tracking-wide",
        variantStyles[variant],
        className
      )}
    >
      {dot && <span className={cn("w-1.5 h-1.5 rounded-full animate-pulse", dotColors[variant])} />}
      {children}
    </span>
  );
}
