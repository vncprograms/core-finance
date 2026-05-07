import { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Sign In or Create Account",
  description: "Sign in to Core Finance or create a free account to start AI-powered budgeting, expense tracking, and personalized financial insights.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Sign In to Core Finance",
    description: "AI-powered personal finance — budgeting, expense tracking, and smart financial insights.",
    type: "website",
  },
};

export default function AuthPage() {
  return (
    <Suspense>
      <AuthForm />
    </Suspense>
  );
}
