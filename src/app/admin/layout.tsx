import type { Metadata } from "next";
import "./admin-light.css";

export const metadata: Metadata = {
  title: "Enterprise Administration Portal | XPERT WEB SOLUTION",
  description: "Protected administrative management console.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="admin-light-theme min-h-screen bg-[#f8fafc] text-slate-900">
      {children}
    </div>
  );
}
