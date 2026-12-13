import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Founder Daily Routine & AI Growth Planner | XPERT WEB SOLUTION",
  description: "Private authenticated daily routine, cashflow, and AI growth command center.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DailyPlannerLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
