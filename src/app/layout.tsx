import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { RouteTransition } from "../components/RouteTransition";
import { AuthProvider } from "../contexts/AuthContext";
import { PreferencesProvider } from "../contexts/PreferencesContext";
import { PersonalizedBudgetingProvider } from "../contexts/PersonalizedBudgetingContext";
import { NotificationProvider } from "../contexts/NotificationContext";
import { SubscriptionProvider } from "../contexts/SubscriptionContext";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { ConditionalLayout } from "../components/ConditionalLayout";
import { FinancialDataProvider } from "../contexts/FinancialDataContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Core Finance - AI-Powered Personal Finance & Budgeting App",
    template: "%s | Core Finance"
  },
  description: "Transform your financial life with AI-powered budgeting, automatic expense tracking, and personalized wealth-building insights. Connect 10,000+ banks securely. Start your free financial journey today.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png", sizes: "32x32" },
      { url: "/icon-192x192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: [
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Core Finance",
  },
  openGraph: {
    title: "Core Finance - AI-Powered Personal Finance & Budgeting App",
    description: "Transform your financial life with AI-powered budgeting, automatic expense tracking, and personalized wealth-building insights. Connect 10,000+ banks securely. Start your free financial journey today.",
    type: "website",
    locale: "en_US",
    siteName: "Core Finance",
    url: "https://www.usecorefinance.com",
    images: [
      {
        url: "https://www.usecorefinance.com/og-image.png",
        width: 1200,
        height: 630,
        alt: "Core Finance - AI-Powered Personal Finance Dashboard"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Core Finance - AI-Powered Personal Finance & Budgeting App",
    description: "Transform your financial life with AI-powered budgeting, automatic expense tracking, and personalized wealth-building insights. Connect 10,000+ banks securely.",
    images: ["https://www.usecorefinance.com/og-image.png"],
    creator: "@corefinance",
    site: "@corefinance"
  },
  keywords: [
    "personal finance app",
    "budget tracker",
    "expense tracker",
    "net worth calculator",
    "AI financial advisor",
    "automated budgeting",
    "money management app",
    "personal finance software",
    "financial planning tool",
    "wealth building app",
    "investment tracker",
    "savings calculator",
    "budgeting app for couples",
    "family budget planner",
    "financial dashboard",
    "expense categorization",
    "spending analysis",
    "financial goals tracker",
    "cash flow management",
    "personal accounting software",
    "financial wellness app",
    "money saving app",
    "budget planner",
    "financial analytics",
    "AI money management",
    "smart budgeting",
    "automated savings",
    "financial insights"
  ],
  authors: [{ name: "Core Finance Team" }],
  creator: "Core Finance",
  publisher: "Core Finance",
  category: "finance",
  classification: "Personal Finance & Budgeting Software",
  referrer: "origin-when-cross-origin",
  metadataBase: new URL("https://www.usecorefinance.com"),
  alternates: {
    canonical: "https://www.usecorefinance.com"
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {})
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#667eea",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/icon.png" type="image/png" />
        <link rel="icon" href="/icon-192x192.png" type="image/png" sizes="192x192" />
        <link rel="shortcut icon" href="/icon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/icon-192x192.png" />
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              "name": "Core Finance",
              "applicationCategory": "FinanceApplication",
              "operatingSystem": "Web",
              "description": "AI-powered personal finance and budgeting app with automatic expense tracking, personalized insights, and wealth-building tools.",
              "url": "https://www.usecorefinance.com",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
              },
              "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": "4.8",
                "ratingCount": "1200"
              }
            }),
          }}
        />
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js')
                    .then(function(registration) {
                      console.log('SW registered: ', registration);
                    })
                    .catch(function(registrationError) {
                      console.log('SW registration failed: ', registrationError);
                    });
                });
              }
            `,
          }}
        />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased text-[var(--foreground)]`}>
        <ErrorBoundary>
          <AuthProvider>
            <FinancialDataProvider>
              <SubscriptionProvider>
                <PreferencesProvider>
                  <PersonalizedBudgetingProvider>
                    <NotificationProvider>
                      <ConditionalLayout>
                        <RouteTransition>
                          {children}
                        </RouteTransition>
                      </ConditionalLayout>
                    </NotificationProvider>
                  </PersonalizedBudgetingProvider>
                </PreferencesProvider>
              </SubscriptionProvider>
            </FinancialDataProvider>
          </AuthProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
