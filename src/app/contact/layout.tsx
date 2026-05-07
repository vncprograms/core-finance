import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with the Core Finance team. We're here to help with questions, feedback, or support for your financial management needs.",
  openGraph: {
    title: "Contact | Core Finance",
    description: "Reach out to Core Finance for support, feedback, or questions.",
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
