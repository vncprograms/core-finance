import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Transactions — Track & Categorize Spending",
  description: "View, search, filter, and categorize all your financial transactions. Export data, track income vs expenses, and gain insights into your spending patterns.",
  openGraph: {
    title: "Transactions | Core Finance",
    description: "Track, categorize, and analyze all your financial transactions in one place.",
  },
};

export default function TransactionsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
