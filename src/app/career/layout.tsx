import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Careers & Open Engineering Positions | XPERT WEB SOLUTION",
  description:
    "Join the engineering team at XPERT WEB SOLUTION. Explore high-impact career opportunities for Senior Full-Stack Developers, AI/ML Engineers, Cloud Architects, and UI/UX Designers in Vadodara and remote.",
  alternates: {
    canonical: "https://www.xpertwebsolution.com/career",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.xpertwebsolution.com/career",
    siteName: "XPERT WEB SOLUTION",
    title: "Careers & Open Engineering Positions | XPERT WEB SOLUTION",
    description:
      "Join the engineering team at XPERT WEB SOLUTION. Explore high-impact career opportunities for Senior Full-Stack Developers, AI/ML Engineers, Cloud Architects, and UI/UX Designers in Vadodara and remote.",
    images: [
      {
        url: "/images/technology-graphic.png",
        width: 1200,
        height: 630,
        alt: "Join XPERT WEB SOLUTION Engineering Team - Careers",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Careers & Open Engineering Positions | XPERT WEB SOLUTION",
    description:
      "Explore engineering and architecture career opportunities at XPERT WEB SOLUTION.",
    images: ["/images/technology-graphic.png"],
  },
};

export default function CareerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
