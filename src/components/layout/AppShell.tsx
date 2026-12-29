"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { TopHeader } from "@/components/layout/TopHeader";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { VoiceAssistantWidget } from "@/components/voice/VoiceAssistantWidget";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    // Isolated backend workspace — clean white background layout
    return (
      <div className="min-h-screen flex flex-col bg-white text-slate-900">
        {children}
      </div>
    );
  }

  // Public frontend website layout
  return (
    <>
      <TopHeader />
      <Navbar />
      <main className="flex-1 w-full relative z-10">{children}</main>
      <Footer />
      <VoiceAssistantWidget />
    </>
  );
}
