import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Learn how Core Finance protects your data with bank-level encryption, read-only access, and strict privacy practices. Your financial data is always secure.",
  openGraph: {
    title: "Privacy Policy | Core Finance",
    description: "How Core Finance protects your financial data and privacy.",
  },
};

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
