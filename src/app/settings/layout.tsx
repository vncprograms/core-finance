import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Settings — Account & Preferences",
  description: "Manage your Core Finance account settings, security preferences, notification options, and subscription plan.",
  openGraph: {
    title: "Settings | Core Finance",
    description: "Manage your account, security, and notification preferences.",
  },
};

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
