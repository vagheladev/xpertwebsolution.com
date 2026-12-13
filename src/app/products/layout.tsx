import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Turnkey Enterprise Software Products & SaaS Platforms | XPERT WEB SOLUTION",
  description:
    "Explore ready-to-deploy enterprise software products engineered by XPERT WEB SOLUTION: School ERP, Pharmacy & Clinic Management, HRMS Payroll, Gym & Club Management, and Retail Billing POS systems.",
  alternates: {
    canonical: "https://www.xpertwebsolution.com/products",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.xpertwebsolution.com/products",
    siteName: "XPERT WEB SOLUTION",
    title: "Turnkey Enterprise Software Products & SaaS Platforms | XPERT WEB SOLUTION",
    description:
      "Explore ready-to-deploy enterprise software products engineered by XPERT WEB SOLUTION: School ERP, Pharmacy & Clinic Management, HRMS Payroll, Gym & Club Management, and Retail Billing POS systems.",
    images: [
      {
        url: "/images/product-suite.png",
        width: 1200,
        height: 630,
        alt: "XPERT WEB SOLUTION Enterprise Software Products & SaaS Suites",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Turnkey Enterprise Software Products & SaaS Platforms | XPERT WEB SOLUTION",
    description:
      "Explore ready-to-deploy enterprise software products engineered by XPERT WEB SOLUTION.",
    images: ["/images/product-suite.png"],
  },
};

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
