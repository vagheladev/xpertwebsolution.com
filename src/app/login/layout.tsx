import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Client & Employee Portal Login | XPERT WEB SOLUTION",
  description:
    "Secure authentication portal for authorized clients and staff members of XPERT WEB SOLUTION.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
