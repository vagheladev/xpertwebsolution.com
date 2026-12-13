import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Client Success Stories & Enterprise Partnerships | XPERT WEB SOLUTION",
  description:
    "Discover how XPERT WEB SOLUTION partners with leading brands, global enterprises, and healthcare networks to engineer transformative custom software and AI technology platforms.",
  alternates: {
    canonical: "https://www.xpertwebsolution.com/our-clients",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.xpertwebsolution.com/our-clients",
    siteName: "XPERT WEB SOLUTION",
    title: "Client Success Stories & Enterprise Partnerships | XPERT WEB SOLUTION",
    description:
      "Discover how XPERT WEB SOLUTION partners with leading brands, global enterprises, and healthcare networks to engineer transformative custom software and AI technology platforms.",
    images: [
      {
        url: "/images/client-logos.png",
        width: 1200,
        height: 630,
        alt: "XPERT WEB SOLUTION Global Clients & Enterprise Partners",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Client Success Stories & Enterprise Partnerships | XPERT WEB SOLUTION",
    description:
      "Discover how XPERT WEB SOLUTION partners with leading enterprises and brands worldwide.",
    images: ["/images/client-logos.png"],
  },
};

export default function OurClientsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
