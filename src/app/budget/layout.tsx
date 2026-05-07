import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Smart Budget — AI-Powered Budget Management",
  description: "Create and manage AI-powered budgets with automatic spending tracking, projections, rollover logic, and personalized recommendations based on your location and income.",
  openGraph: {
    title: "Smart Budget | Core Finance",
    description: "AI-powered budget creation, monitoring, and personalized recommendations.",
  },
};

export default function BudgetLayout({ children }: { children: React.ReactNode }) {
  return children;
}
