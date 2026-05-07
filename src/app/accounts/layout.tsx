import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Accounts — Manage Linked Bank Accounts",
  description: "Securely connect and manage your bank accounts, credit cards, and investments. View balances, track net worth, and monitor all your financial accounts in one place.",
  openGraph: {
    title: "Accounts | Core Finance",
    description: "Securely connect and manage your bank accounts, credit cards, and investments in one dashboard.",
  },
};

export default function AccountsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
