import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    absolute: "NVMe Cloud Web Hosting & Free SSL | Xpert Web Solution",
  },
  description:
    "High-speed NVMe SSD cloud web hosting by Xpert Web Solution with 99.9% uptime SLA, free SSL, DDoS protection, automated backups & 24/7 support.",
  alternates: {
    canonical: "https://www.xpertwebsolution.com/hosting",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.xpertwebsolution.com/hosting",
    siteName: "XPERT WEB SOLUTION",
    title: "NVMe Cloud Web Hosting & Free SSL | Xpert Web Solution",
    description:
      "High-speed NVMe SSD cloud web hosting by Xpert Web Solution with 99.9% uptime SLA, free SSL, DDoS protection, automated backups & 24/7 support.",
    images: [
      {
        url: "/img/hosting/datacenter-hero.jpg",
        width: 1200,
        height: 630,
        alt: "XPERT WEB SOLUTION High Performance Cloud Hosting Infrastructure",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "High-Performance Cloud Web Hosting & NVMe Infrastructure | XPERT WEB SOLUTION",
    description:
      "Blazing fast NVMe SSD cloud web hosting engineered by XPERT WEB SOLUTION with 99.9% uptime SLA.",
    images: ["/img/hosting/datacenter-hero.jpg"],
  },
};

export default function HostingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
