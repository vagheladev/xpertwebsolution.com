import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";
import { COMPANY_INFO } from "@/data/company";
import { PortalProvider } from "@/context/PortalContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { AiBackground } from "@/components/ui/AiBackground";
import { GoogleAnalytics } from "@/components/seo/GoogleAnalytics";
import { generateOrganizationSchema, generateLocalBusinessSchema, generateWebSiteSchema, JsonLd } from "@/lib/seo-schema";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.xpertwebsolution.com"),
  title: {
    default: "XPERT WEB SOLUTION | AI & Agentic Software Engineering",
    template: "%s | XPERT WEB SOLUTION",
  },
  description:
    "XPERT WEB SOLUTION engineers intelligent digital products, Agentic AI swarms, custom software platforms, and cloud infrastructure for global enterprises.",
  keywords: [
    "AI Development",
    "Agentic AI",
    "Autonomous AI Agents",
    "Multi-Agent Systems",
    "Enterprise RAG",
    "Custom Software Development",
    "Enterprise Solutions",
    "Next.js Development",
    "Enterprise Automation",
    "Cloud DevOps",
    "ERP Software India",
    "XPERT WEB SOLUTION",
  ],
  authors: [{ name: "XPERT WEB SOLUTION" }],
  creator: "XPERT WEB SOLUTION",
  publisher: "XPERT WEB SOLUTION",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/logo-icon.png",
    shortcut: "/logo-icon.png",
    apple: "/logo-icon.png",
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "https://www.xpertwebsolution.com",
    languages: {
      "x-default": "https://www.xpertwebsolution.com",
      en: "https://www.xpertwebsolution.com/en",
      hi: "https://www.xpertwebsolution.com/hi",
      gu: "https://www.xpertwebsolution.com/gu",
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.xpertwebsolution.com",
    siteName: "XPERT WEB SOLUTION",
    title: "XPERT WEB SOLUTION | AI & Agentic Software Engineering",
    description:
      "Building intelligent digital solutions for tomorrow through AI development, Agentic AI, custom software engineering, and enterprise automation.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "XPERT WEB SOLUTION — Enterprise AI & Software Engineering",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "XPERT WEB SOLUTION | AI & Agentic Software Engineering",
    description:
      "Building intelligent digital solutions for tomorrow through AI development, Agentic AI, and enterprise software engineering.",
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#050814",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLdOrg = generateOrganizationSchema();
  const jsonLdLocalBiz = generateLocalBusinessSchema();
  const jsonLdWebSite = generateWebSiteSchema();

  return (
    <html lang="en" className="dark">
      <head>
        <link rel="alternate" hrefLang="x-default" href="https://www.xpertwebsolution.com" />
        <link rel="alternate" hrefLang="en" href="https://www.xpertwebsolution.com/en" />
        <link rel="alternate" hrefLang="hi" href="https://www.xpertwebsolution.com/hi" />
        <link rel="alternate" hrefLang="gu" href="https://www.xpertwebsolution.com/gu" />
        <JsonLd data={jsonLdOrg} />
        <JsonLd data={jsonLdLocalBiz} />
        <JsonLd data={jsonLdWebSite} />
      </head>
      <body className="bg-[#050814] text-slate-100 min-h-screen flex flex-col antialiased selection:bg-blue-600/30 selection:text-white relative overflow-x-hidden">
        <LanguageProvider>
          <PortalProvider>
            {/* Universal High-DPI AI Neural Constellation & Cybernetic Background */}
            <AiBackground />
            <GoogleAnalytics />
            <AppShell>{children}</AppShell>
          </PortalProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
