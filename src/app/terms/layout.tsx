import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Read the Core Finance terms of service. Understand your rights and responsibilities when using our financial management platform.",
  openGraph: {
    title: "Terms of Service | Core Finance",
    description: "Core Finance terms of service and usage agreement.",
  },
};

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
