"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight, Shield, PieChart, Sparkles, Lock,
  TrendingUp, CreditCard, Target, Zap, Star, CheckCircle,
  BarChart3, Menu, X, ChevronRight, DollarSign, Bell, Layers
} from "lucide-react";
import { AnimatedShaderBackground } from "@/components/ui/animated-shader-background";

const CF_LOGO = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M4 12c5 0 4-8 10-8 0 3 6 3 6 8s-6 5-6 8c-6 0-5-8-10-8Z" fill="currentColor" />
  </svg>
);

function Nav() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const links = [
    { href: "/#features", label: "Features" },
    { href: "/pricing", label: "Pricing" },
    { href: "/security", label: "Security" },
    { href: "/contact", label: "Contact" },
  ];
  return (
    <header className="relative z-50 w-full">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 rounded-lg transition-opacity hover:opacity-90">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-white/15 backdrop-blur-sm text-white shadow-lg border border-white/20">
            {CF_LOGO}
          </div>
          <span className="text-lg font-semibold text-white drop-shadow-md">Core Finance</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {links.map(l => (
            <Link key={l.href} href={l.href} className="text-sm text-white/75 hover:text-white transition-colors">
              {l.label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-2">
          <Link href="/auth" className="rounded-xl px-4 py-2 text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition-all">
            Sign In
          </Link>
          <Link href="/auth" className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-lg hover:bg-white/95 transition-all inline-flex items-center gap-1.5">
            Get Started <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          className="md:hidden p-2 rounded-lg bg-white/10 text-white border border-white/15"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-white/10 bg-black/60 backdrop-blur-xl relative z-50"
          >
            <div className="px-4 py-4 space-y-1">
              {links.map(l => (
                <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)}
                  className="block px-4 py-3 text-sm text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-all">
                  {l.label}
                </Link>
              ))}
              <div className="pt-2 flex flex-col gap-2">
                <Link href="/auth" onClick={() => setMobileOpen(false)}
                  className="block text-center px-4 py-3 text-sm text-white/80 hover:text-white border border-white/15 rounded-xl hover:bg-white/5 transition-all">
                  Sign In
                </Link>
                <Link href="/auth" onClick={() => setMobileOpen(false)}
                  className="block text-center px-4 py-3 text-sm font-semibold text-slate-900 bg-white rounded-xl hover:bg-white/95 transition-all">
                  Get Started Free
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative z-10 mx-auto max-w-6xl px-4 pt-16 pb-28 sm:px-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-white/70 backdrop-blur-sm mb-8"
      >
        <Sparkles className="h-3.5 w-3.5 text-blue-400" />
        AI-powered personal finance — no spreadsheets required
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.05 }}
        className="text-4xl font-bold leading-[1.12] tracking-tight text-white drop-shadow-lg sm:text-6xl md:text-7xl"
      >
        Your money,{" "}
        <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-violet-400 bg-clip-text text-transparent">
          finally
        </span>
        <br />
        under control.
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="mx-auto mt-6 max-w-2xl text-lg text-white/65 leading-relaxed"
      >
        Connect your bank accounts, set budgets by category, and let AI surface
        what matters — all in one sleek dashboard. Trusted by thousands of people
        building smarter financial habits.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.25 }}
        className="mt-10 flex flex-wrap items-center justify-center gap-4"
      >
        <Link
          href="/auth"
          className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-base font-semibold text-slate-900 shadow-xl hover:bg-white/95 hover:scale-[1.02] transition-all duration-200"
        >
          Get Started Free <ArrowUpRight className="h-4 w-4" />
        </Link>
        <Link
          href="/#features"
          className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-7 py-3.5 text-base font-medium text-white/90 backdrop-blur-sm hover:bg-white/10 transition-all duration-200"
        >
          See How It Works <ChevronRight className="h-4 w-4 text-white/50" />
        </Link>
      </motion.div>

      {}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs text-white/40"
      >
        {[
          { icon: Shield, text: "Bank-level encryption" },
          { icon: Lock, text: "Read-only access" },
          { icon: CheckCircle, text: "10,000+ banks supported" },
          { icon: Zap, text: "Real-time sync" },
        ].map(({ icon: Icon, text }) => (
          <div key={text} className="flex items-center gap-1.5">
            <Icon className="h-3.5 w-3.5 text-white/40" />
            {text}
          </div>
        ))}
      </motion.div>
    </section>
  );
}

const STATS = [
  { value: "$2.4M+", label: "Saved by users" },
  { value: "50K+", label: "Active users" },
  { value: "10K+", label: "Banks connected" },
  { value: "4.9★", label: "Average rating" },
];

function Stats() {
  return (
    <section className="relative z-10 py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-8 py-10"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="text-center"
              >
                <p className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm text-white/45">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

const FEATURES = [
  {
    icon: BarChart3,
    title: "Smart Budgeting",
    description: "Set monthly limits per Plaid category. Bars fill green → yellow → red as you spend. Email alerts before you overspend.",
    color: "text-blue-400", bg: "bg-blue-500/10", border: "hover:border-blue-500/30",
  },
  {
    icon: Sparkles,
    title: "AI Financial Insights",
    description: "Machine learning analyzes your spending patterns and surfaces personalized recommendations to save more every month.",
    color: "text-violet-400", bg: "bg-violet-500/10", border: "hover:border-violet-500/30",
  },
  {
    icon: Shield,
    title: "Bank-Level Security",
    description: "Powered by Plaid with 256-bit encryption. Read-only access means we can never move your money.",
    color: "text-emerald-400", bg: "bg-emerald-500/10", border: "hover:border-emerald-500/30",
  },
  {
    icon: CreditCard,
    title: "All Accounts in One View",
    description: "Connect checking, savings, credit cards, and investments. See your complete financial picture instantly.",
    color: "text-cyan-400", bg: "bg-cyan-500/10", border: "hover:border-cyan-500/30",
  },
  {
    icon: Bell,
    title: "Proactive Alerts",
    description: "Get notified before you exceed a budget, not after. Smart projections show you where you'll land by month-end.",
    color: "text-amber-400", bg: "bg-amber-500/10", border: "hover:border-amber-500/30",
  },
  {
    icon: TrendingUp,
    title: "Net Worth Tracking",
    description: "Watch your net worth grow over time with automatic calculations across all assets and liabilities.",
    color: "text-pink-400", bg: "bg-pink-500/10", border: "hover:border-pink-500/30",
  },
];

function Features() {
  return (
    <section id="features" className="relative z-10 py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-xs font-medium text-white/50 mb-5">
            <Zap className="h-3.5 w-3.5 text-blue-400" />
            FEATURES
          </div>
          <h2 className="text-3xl font-bold text-white sm:text-4xl md:text-5xl tracking-tight">
            Everything you need to{" "}
            <span className="bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">
              build wealth
            </span>
          </h2>
          <p className="mt-4 text-white/45 max-w-xl mx-auto leading-relaxed">
            Powerful tools that adapt to your financial life and help you make smarter decisions every day.
          </p>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
              className={`group rounded-2xl border border-white/[0.08] bg-white/[0.03] p-7 backdrop-blur-sm transition-all duration-300 ${f.border} hover:bg-white/[0.06]`}
            >
              <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${f.bg} mb-5 group-hover:scale-110 transition-transform duration-300`}>
                <f.icon className={`h-5 w-5 ${f.color}`} />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-white/45 leading-relaxed">{f.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Connect Your Banks",
    description: "Securely link your accounts in seconds via Plaid. We support 10,000+ financial institutions.",
    icon: CreditCard,
  },
  {
    step: "02",
    title: "Set Your Budgets",
    description: "Choose Plaid categories and set monthly spending limits. Takes less than 2 minutes.",
    icon: Target,
  },
  {
    step: "03",
    title: "Track & Get Insights",
    description: "Watch spending fill up your budget meters in real time. Receive AI-powered tips to save more.",
    icon: Sparkles,
  },
];

function HowItWorks() {
  return (
    <section className="relative z-10 py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-xs font-medium text-white/50 mb-5">
            <Layers className="h-3.5 w-3.5 text-cyan-400" />
            HOW IT WORKS
          </div>
          <h2 className="text-3xl font-bold text-white sm:text-4xl tracking-tight">
            Up and running in minutes
          </h2>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-3">
          {HOW_IT_WORKS.map((step, i) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative rounded-2xl border border-white/[0.08] bg-white/[0.03] p-8 text-center"
            >
              <div className="text-5xl font-bold text-white/[0.06] mb-5 leading-none">{step.step}</div>
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.08] mb-4">
                <step.icon className="h-6 w-6 text-white/70" />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">{step.title}</h3>
              <p className="text-sm text-white/45 leading-relaxed">{step.description}</p>
              {i < HOW_IT_WORKS.length - 1 && (
                <div className="hidden sm:block absolute top-1/2 -right-3 z-10">
                  <ChevronRight className="h-5 w-5 text-white/20" />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const TESTIMONIALS = [
  {
    name: "Sarah Chen",
    role: "Software Engineer",
    initials: "SC",
    gradient: "from-blue-500 to-cyan-500",
    content: "Core Finance helped me save $2,400 in just 3 months. The AI insights are incredibly accurate — it spotted a subscription I forgot about in week one.",
    stars: 5,
  },
  {
    name: "Michael Rodriguez",
    role: "Marketing Director",
    initials: "MR",
    gradient: "from-violet-500 to-purple-500",
    content: "Finally a finance app that doesn't feel like a chore. The budget meters make it obvious when I'm overspending and the alerts actually help me course-correct.",
    stars: 5,
  },
  {
    name: "Emily Johnson",
    role: "Freelance Designer",
    initials: "EJ",
    gradient: "from-emerald-500 to-teal-500",
    content: "The automated budget suggestions saved me hours of planning. My net worth has grown 40% this year and I can see exactly why.",
    stars: 5,
  },
];

function Testimonials() {
  return (
    <section id="testimonials" className="relative z-10 py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-xs font-medium text-white/50 mb-5">
            <Star className="h-3.5 w-3.5 text-amber-400" />
            TESTIMONIALS
          </div>
          <h2 className="text-3xl font-bold text-white sm:text-4xl tracking-tight">
            People love Core Finance
          </h2>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-7 flex flex-col gap-5"
            >
              <div className="flex gap-1">
                {Array.from({ length: t.stars }).map((_, j) => (
                  <Star key={j} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-sm text-white/70 leading-relaxed flex-1">&ldquo;{t.content}&rdquo;</p>
              <div className="flex items-center gap-3">
                <div className={`h-9 w-9 rounded-full bg-gradient-to-br ${t.gradient} flex items-center justify-center text-xs font-bold text-white`}>
                  {t.initials}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-white/40">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="relative z-10 py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-3xl border border-white/10 bg-gradient-to-br from-blue-600/10 via-white/[0.02] to-violet-600/10 p-12 sm:p-16 text-center backdrop-blur-md"
        >
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 mb-6">
            <DollarSign className="h-7 w-7 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-white sm:text-4xl tracking-tight mb-4">
            Start your financial journey today
          </h2>
          <p className="text-white/50 max-w-md mx-auto mb-10 leading-relaxed">
            Free to get started. Connect your first account in under 60 seconds and see where your money is going.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/auth"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-8 py-4 text-sm font-semibold text-slate-900 shadow-xl hover:bg-white/95 hover:scale-[1.02] transition-all duration-200">
              Create Free Account <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link href="/pricing"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-8 py-4 text-sm font-medium text-white/75 hover:text-white hover:border-white/25 hover:bg-white/5 transition-all duration-200">
              View Pricing
            </Link>
          </div>
          <p className="mt-6 text-xs text-white/30">No credit card required · Cancel anytime</p>
        </motion.div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative z-10 py-10 border-t border-white/[0.06]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-white/15 text-white border border-white/20 text-xs">
              {CF_LOGO}
            </div>
            <span className="text-sm font-semibold text-white/80">Core Finance</span>
          </div>
          <div className="flex flex-wrap gap-6 text-sm text-white/40">
            {[
              { href: "/privacy", label: "Privacy" },
              { href: "/terms", label: "Terms" },
              { href: "/security", label: "Security" },
              { href: "/contact", label: "Contact" },
              { href: "/pricing", label: "Pricing" },
            ].map(l => (
              <Link key={l.href} href={l.href} className="hover:text-white/70 transition-colors">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
        <p className="mt-8 text-center text-xs text-white/20">
          © {new Date().getFullYear()} Core Finance LLC. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export function FinTechLandingPage() {
  return (
    <div className="min-h-screen w-full relative overflow-x-hidden">
      {}
      <div className="fixed inset-0 z-0 w-full min-w-full min-h-screen">
        <AnimatedShaderBackground />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.2) 50%, rgba(0,0,0,0.45) 100%)" }}
        />
      </div>

      <Nav />
      <Hero />
      <Stats />
      <Features />
      <HowItWorks />
      <Testimonials />
      <CTA />
      <Footer />
    </div>
  );
}
