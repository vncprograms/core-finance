import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bills & Payments — Never Miss a Due Date",
  description: "Track recurring bills, set payment reminders, and manage due dates with a visual calendar. Stay on top of your financial obligations effortlessly.",
  openGraph: {
    title: "Bills & Payments | Core Finance",
    description: "Track recurring bills, set reminders, and never miss a payment again.",
  },
};

export default function BillsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
