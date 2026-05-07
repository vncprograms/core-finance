"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const GoogleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" viewBox="0 0 48 48">
    <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s12-5.373 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-2.641-.21-5.236-.611-7.743z" />
    <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
    <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
    <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.022 35.026 44 30.038 44 24c0-2.641-.21-5.236-.611-7.743z" />
  </svg>
);

export interface Testimonial {
  avatarSrc: string;
  name: string;
  handle: string;
  text: string;
}

export interface SignInPageProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  heroImageSrc?: string;
  testimonials?: Testimonial[];
  onSignIn?: (event: React.FormEvent<HTMLFormElement>) => void;
  onGoogleSignIn?: () => void;
  onResetPassword?: () => void;
  onCreateAccount?: () => void;
  error?: string | null;
  message?: string | null;
  loading?: boolean;
  backHref?: string;
  appName?: string;
  
  footerEmail?: string;
}

const GlassInputWrapper = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div
    className={cn(
      "rounded-xl border border-white/10 bg-white/[0.06] backdrop-blur-md transition-all duration-200",
      "focus-within:border-violet-400/50 focus-within:bg-white/[0.08] focus-within:ring-1 focus-within:ring-violet-400/20",
      className
    )}
  >
    {children}
  </div>
);

export function SignInPage({
  title = "Welcome",
  description = "Access your account and continue your journey with us",
  heroImageSrc: _heroImageSrc,
  testimonials: _testimonials = [],
  onSignIn,
  onGoogleSignIn,
  onResetPassword,
  onCreateAccount,
  error = null,
  message = null,
  loading = false,
  backHref = "/",
  appName = "Core Finance",
  footerEmail = "vince@corefinance.com",
}: SignInPageProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col bg-[#0c0c14]">
      {}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse 100% 80% at 70% 20%, rgba(99, 102, 241, 0.25) 0%, transparent 50%), radial-gradient(ellipse 80% 60% at 20% 80%, rgba(139, 92, 246, 0.2) 0%, transparent 50%), radial-gradient(ellipse 60% 80% at 80% 60%, rgba(59, 130, 246, 0.15) 0%, transparent 45%)",
        }}
      />

      {}
      <header className="relative z-10 flex items-center justify-between px-4 py-4 sm:px-6 md:px-8">
        <Link
          href={backHref}
          className="flex items-center gap-2.5 rounded-xl transition-opacity hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-white/20"
        >
          <div className="grid h-9 w-9 place-items-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur-sm">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M4 12c5 0 4-8 10-8 0 3 6 3 6 8s-6 5-6 8c-6 0-5-8-10-8Z" fill="currentColor" />
            </svg>
          </div>
          <span className="text-base font-semibold tracking-tight text-white sm:text-lg">{appName}</span>
        </Link>
        <Link
          href={backHref}
          className="text-sm text-white/60 transition-colors hover:text-white"
        >
          ← Back to home
        </Link>
      </header>

      {}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-6 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-[400px] rounded-2xl border border-white/10 bg-black/40 px-6 py-8 shadow-2xl backdrop-blur-xl sm:px-8 sm:py-10"
        >
          <div className="mb-6">
            <h1 className="text-2xl font-light tracking-tight text-white sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1 text-sm text-white/55">{description}</p>
          </div>

          {error && (
            <div
              className="mb-4 rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-3 text-sm text-red-200"
              role="alert"
            >
              {error}
            </div>
          )}
          {message && !error && (
            <div className="mb-4 rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white/90">
              {message}
            </div>
          )}

          <form className="space-y-4" onSubmit={onSignIn}>
            <div>
              <label htmlFor="signin-email" className="mb-1 block text-sm font-medium text-white/70">
                Email Address
              </label>
              <GlassInputWrapper>
                <input
                  id="signin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email address"
                  required
                  className="w-full rounded-xl bg-transparent px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none"
                />
              </GlassInputWrapper>
            </div>

            <div>
              <label htmlFor="signin-password" className="mb-1 block text-sm font-medium text-white/70">
                Password
              </label>
              <GlassInputWrapper>
                <div className="relative">
                  <input
                    id="signin-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    required
                    className="w-full rounded-xl bg-transparent px-4 py-3 pr-11 text-sm text-white placeholder:text-white/40 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-white/50 transition-colors hover:bg-white/10 hover:text-white"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </GlassInputWrapper>
            </div>

            <div className="flex items-center justify-between gap-3 text-sm">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  name="rememberMe"
                  className="sign-in-checkbox h-3.5 w-3.5 rounded border-white/30 bg-white/10 text-violet-500 focus:ring-violet-500/50"
                />
                <span className="text-white/80">Keep me signed in</span>
              </label>
              {onResetPassword && (
                <button
                  type="button"
                  onClick={onResetPassword}
                  className="text-violet-400 transition-colors hover:text-violet-300 hover:underline"
                >
                  Forgot password?
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-600 py-3 font-medium text-white shadow-lg shadow-indigo-500/20 transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <div className="relative my-5">
            <span className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/10" />
            </span>
            <span className="relative flex justify-center">
              <span className="bg-black/40 px-3 text-xs text-white/50">Or continue with</span>
            </span>
          </div>

          <button
            type="button"
            onClick={onGoogleSignIn}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/15 bg-white/5 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10"
          >
            <GoogleIcon />
            Sign in with Google
          </button>

          <p className="mt-5 text-center text-sm text-white/55">
            Don&apos;t have an account?{" "}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onCreateAccount?.();
              }}
              className="font-medium text-violet-400 transition-colors hover:text-violet-300 hover:underline"
            >
              Sign up
            </button>
          </p>
        </motion.div>
      </main>

      {}
      <footer className="relative z-10 mt-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-4 text-xs text-white/45 sm:justify-between sm:px-6 md:px-8">
        <span>© {new Date().getFullYear()} {appName}</span>
        {footerEmail && (
          <a href={`mailto:${footerEmail}`} className="hover:text-white/70 transition-colors">
            {footerEmail}
          </a>
        )}
        <div className="flex items-center gap-4">
          <Link href="/privacy" className="hover:text-white/70 transition-colors">Privacy</Link>
          <Link href="/terms" className="hover:text-white/70 transition-colors">Terms</Link>
        </div>
      </footer>
    </div>
  );
}
