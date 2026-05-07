"use client";
import { motion } from "framer-motion";
import { Shield, Lock, Eye, Server, FileText, CheckCircle, AlertTriangle, Users, Zap, Globe, ArrowLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { AnimatedShaderBackground } from "@/components/ui/animated-shader-background";

export default function SecurityPage() {
  const securityFeatures = [
    {
      icon: Lock,
      title: "256-Bit Encryption",
      description: "All data is encrypted using industry-standard AES-256 encryption both in transit and at rest.",
      status: "active"
    },
    {
      icon: Eye,
      title: "Read-Only Access",
      description: "We can only view your financial data - we cannot move, transfer, or withdraw money from your accounts.",
      status: "active"
    },
    {
      icon: Server,
      title: "SOC 2 Compliance",
      description: "We maintain SOC 2 Type II compliance, ensuring the highest standards of data security and privacy.",
      status: "active"
    },
    {
      icon: FileText,
      title: "Bank-Level Security",
      description: "Our security measures meet or exceed the standards used by major financial institutions.",
      status: "active"
    },
    {
      icon: Users,
      title: "Multi-Factor Authentication",
      description: "Optional 2FA adds an extra layer of security to protect your account from unauthorized access.",
      status: "active"
    },
    {
      icon: Zap,
      title: "Real-Time Monitoring",
      description: "24/7 security monitoring detects and prevents unauthorized access attempts in real-time.",
      status: "active"
    }
  ];

  const privacyPrinciples = [
    {
      title: "Data Minimization",
      description: "We only collect the data necessary to provide our services and help you manage your finances effectively."
    },
    {
      title: "Purpose Limitation",
      description: "Your data is only used for the purposes you've explicitly consented to - never for marketing or selling to third parties."
    },
    {
      title: "Transparency",
      description: "We're completely transparent about what data we collect, how we use it, and who has access to it."
    },
    {
      title: "User Control",
      description: "You have full control over your data - view, export, or delete it at any time with just a few clicks."
    }
  ];

  const compliance = [
    {
      name: "SOC 2 Type II",
      description: "Audited security controls for data protection",
      status: "Certified"
    },
    {
      name: "PCI DSS",
      description: "Payment card industry data security standards",
      status: "Compliant"
    },
    {
      name: "GDPR",
      description: "General Data Protection Regulation compliance",
      status: "Compliant"
    },
    {
      name: "CCPA",
      description: "California Consumer Privacy Act compliance",
      status: "Compliant"
    }
  ];

  const dataHandling = [
    {
      category: "Account Information",
      data: "Account numbers, balances, transaction history",
      retention: "Until you delete your account",
      purpose: "Financial analysis and budgeting"
    },
    {
      category: "Personal Information",
      data: "Name, email, phone number",
      retention: "Until you delete your account",
      purpose: "Account management and support"
    },
    {
      category: "Transaction Data",
      data: "Merchant names, amounts, categories, dates",
      retention: "7 years (for tax purposes)",
      purpose: "Spending analysis and insights"
    },
    {
      category: "Usage Analytics",
      data: "App usage patterns, feature interactions",
      retention: "2 years",
      purpose: "Product improvement and user experience"
    }
  ];

  const RIGHTS = [
    { title: "Access Your Data", description: "Download all your data in a machine-readable format anytime.", icon: FileText },
    { title: "Delete Your Data", description: "Permanently delete your account and all associated data.", icon: AlertTriangle },
    { title: "Control Sharing", description: "Choose what data to share and with whom.", icon: Users },
    { title: "Data Portability", description: "Export your data to other financial apps or services.", icon: Globe },
    { title: "Opt-Out", description: "Unsubscribe from marketing communications anytime.", icon: Eye },
    { title: "Request Information", description: "Ask us about how we use your data at any time.", icon: Server },
  ];

  return (
    <div className="min-h-screen w-full relative overflow-x-hidden text-white">
      <div className="fixed inset-0 z-0 w-full min-h-screen">
        <AnimatedShaderBackground />
        <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.5) 100%)" }} />
      </div>

      {}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 w-full border-b border-white/[0.06]">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-white/15 text-white border border-white/20">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M4 12c5 0 4-8 10-8 0 3 6 3 6 8s-6 5-6 8c-6 0-5-8-10-8Z" fill="currentColor"/></svg>
          </div>
          <span className="text-base font-semibold text-white">Core Finance</span>
        </Link>
        <Link href="/" className="flex items-center gap-1.5 text-sm text-white/60 hover:text-white transition-colors">
          <ArrowLeft className="h-3.5 w-3.5" /> Home
        </Link>
      </header>

      <div className="relative z-10 max-w-6xl mx-auto px-6 pb-24 pt-8 space-y-16">
        {}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-xs font-medium text-white/50 mb-6">
            <Shield className="h-3.5 w-3.5 text-emerald-400" /> Bank-level security
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight mb-4">
            Your data is{" "}<span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">safe with us</span>
          </h1>
          <p className="text-white/50 max-w-xl mx-auto leading-relaxed">
            We never sell your data. Read-only access means we can never move your money. You&apos;re always in control.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 mt-6 text-xs text-white/35">
            {["256-bit encryption","Read-only access","SOC 2 compliant","GDPR compliant"].map(t => (
              <span key={t} className="flex items-center gap-1.5"><CheckCircle className="w-3 h-3 text-emerald-400" />{t}</span>
            ))}
          </div>
        </motion.div>

        {}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-2xl font-bold text-white text-center mb-8 tracking-tight">How we protect your data</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {securityFeatures.map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07 }}
                className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 hover:bg-white/[0.05] transition-colors group">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <f.icon className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-sm font-semibold text-white">{f.title}</h3>
                  <span className="text-[10px] font-medium text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full">Active</span>
                </div>
                <p className="text-xs text-white/45 leading-relaxed">{f.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-2xl font-bold text-white text-center mb-8 tracking-tight">Our privacy principles</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {privacyPrinciples.map((p, i) => (
              <motion.div key={p.title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6">
                <h3 className="text-sm font-semibold text-white mb-2">{p.title}</h3>
                <p className="text-xs text-white/45 leading-relaxed">{p.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-2xl font-bold text-white text-center mb-8 tracking-tight">Compliance & certifications</h2>
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
            {compliance.map((c, i) => (
              <motion.div key={c.name} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 text-center">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center mx-auto mb-3">
                  <CheckCircle className="w-5 h-5 text-blue-400" />
                </div>
                <p className="text-sm font-semibold text-white mb-1">{c.name}</p>
                <p className="text-[11px] text-white/35 mb-2">{c.description}</p>
                <span className="text-[10px] font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">{c.status}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-2xl font-bold text-white text-center mb-8 tracking-tight">How we handle your data</h2>
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    {["Category","What we collect","Retention","Purpose"].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-white/40 uppercase tracking-wider px-5 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {dataHandling.map(d => (
                    <tr key={d.category} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-3 text-sm font-medium text-white">{d.category}</td>
                      <td className="px-5 py-3 text-xs text-white/50">{d.data}</td>
                      <td className="px-5 py-3 text-xs text-white/50 whitespace-nowrap">{d.retention}</td>
                      <td className="px-5 py-3 text-xs text-white/50">{d.purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>

        {}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-2xl font-bold text-white text-center mb-8 tracking-tight">Your rights & controls</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {RIGHTS.map((r, i) => (
              <motion.div key={r.title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07 }}
                className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 hover:bg-white/[0.05] transition-colors group">
                <div className="w-9 h-9 rounded-xl bg-violet-500/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <r.icon className="w-4 h-4 text-violet-400" />
                </div>
                <h3 className="text-sm font-semibold text-white mb-1">{r.title}</h3>
                <p className="text-xs text-white/40 leading-relaxed">{r.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="rounded-2xl border border-white/[0.08] bg-gradient-to-br from-emerald-600/10 via-white/[0.02] to-blue-600/10 p-10 text-center">
          <h2 className="text-2xl font-bold text-white mb-3 tracking-tight">Questions about security?</h2>
          <p className="text-white/45 text-sm max-w-sm mx-auto mb-7">Our security team is here to help. Contact us with any questions about how we protect your data.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/contact" className="inline-flex items-center justify-center gap-2 px-7 py-3 bg-white text-slate-900 text-sm font-semibold rounded-xl hover:bg-white/95 transition-all shadow-lg">
              Contact Us <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link href="/privacy" className="inline-flex items-center justify-center px-7 py-3 border border-white/15 text-white text-sm font-medium rounded-xl hover:bg-white/[0.05] transition-all">
              Privacy Policy
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

