import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Insights — Personalized Financial Recommendations",
  description: "Get AI-powered actionable insights, spending trend analysis, and personalized recommendations to optimize your financial health. Chat with your AI financial advisor.",
  openGraph: {
    title: "AI Insights | Core Finance",
    description: "AI-powered financial insights, spending analysis, and personalized recommendations.",
  },
};

export default function InsightsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
