import React from "react";
import type { Metadata } from "next";
import { generateSeoMetadata } from "@/lib/seo-metadata";
import { Hero } from "@/components/home/Hero";
import { CompanyIntro } from "@/components/home/CompanyIntro";
import { ServicesSection } from "@/components/home/ServicesSection";
import { AiSolutionsSection } from "@/components/home/AiSolutionsSection";
import { FeaturedProjects } from "@/components/home/FeaturedProjects";
import { IndustriesSection } from "@/components/home/IndustriesSection";
import { TechStack } from "@/components/home/TechStack";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { TechInsightsSection } from "@/components/home/TechInsightsSection";
import { YouTubeShowcaseSection } from "@/components/home/YouTubeShowcaseSection";
import { CtaBanner } from "@/components/home/CtaBanner";

export async function generateMetadata(): Promise<Metadata> {
  return generateSeoMetadata({
    pageKey: "home",
    locale: "en",
    path: "/",
    fallbackTitle: "XPERT WEB SOLUTION — AI Development | Agentic AI | Custom Software",
    fallbackDescription:
      "We help businesses transform their ideas into intelligent digital products through AI development, Agentic AI, custom software engineering and business automation.",
    keywords: ["AI Development", "Agentic AI", "Enterprise Automation", "Custom Software"],
  });
}

export default function HomePage() {
  return (
    <div className="relative w-full overflow-x-hidden bg-transparent text-slate-100 selection:bg-blue-600 selection:text-white">
      {/* Section 1: Hero */}
      <Hero />

      {/* Section 2: Company Introduction */}
      <CompanyIntro />

      {/* Section 3: Our Services */}
      <ServicesSection />

      {/* Section 4: AI & Agentic AI Solutions */}
      <AiSolutionsSection />

      {/* Section 5: Products & Portfolio */}
      <FeaturedProjects />

      {/* Section 6: Industries We Serve */}
      <IndustriesSection />

      {/* Section 7: Technology Stack */}
      <TechStack />

      {/* Section 8: Why Choose Xpert */}
      <WhyChooseUs />

      {/* Section 9: Technology Insights */}
      <TechInsightsSection />

      {/* Section 9B: Business Growth & AI YouTube Videos */}
      <YouTubeShowcaseSection />

      {/* Section 10: Final Call to Action */}
      <CtaBanner />
    </div>
  );
}
