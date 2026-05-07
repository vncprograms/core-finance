import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing — Free & Premium Plans",
  description: "Choose the right Core Finance plan for your needs. Start free with basic tracking or unlock AI-powered budgeting, unlimited accounts, and advanced insights with Premium.",
  openGraph: {
    title: "Pricing | Core Finance",
    description: "Simple, transparent pricing. Start free, upgrade to Premium for AI-powered features.",
  },
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
