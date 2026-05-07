"use client";
import { motion } from "framer-motion";
import { Mail, Phone, MessageSquare, Clock, Send, HelpCircle, Shield, ArrowLeft, CheckCircle, Loader2 } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { AnimatedShaderBackground } from "@/components/ui/animated-shader-background";

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '', category: 'general' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSent(true);
      setFormData({ name: '', email: '', subject: '', message: '', category: 'general' });
    }, 1500);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const contactMethods = [
    {
      icon: Mail,
      title: "Email Support",
      description: "Get help via email within 24 hours",
      contact: "support@coreai.com",
      availability: "24/7"
    },
    {
      icon: MessageSquare,
      title: "Live Chat",
      description: "Chat with our support team in real-time",
      contact: "Available in app",
      availability: "Mon-Fri, 9AM-6PM PST"
    },
    {
      icon: Phone,
      title: "Phone Support",
      description: "Speak directly with our support team",
      contact: "+1 (555) 123-4567",
      availability: "Mon-Fri, 9AM-6PM PST"
    }
  ];

  const faqs = [
    {
      question: "How do I connect my bank account?",
      answer: "We use Plaid, a secure, bank-level service to connect your accounts. Simply click 'Add Account' and follow the secure authentication process."
    },
    {
      question: "Is my financial data safe?",
      answer: "Yes! We use 256-bit encryption, read-only access, and are SOC 2 compliant. We never sell your data and you can delete it anytime."
    },
    {
      question: "Can I cancel my subscription anytime?",
      answer: "Absolutely. You can cancel your subscription at any time from your account settings. No cancellation fees or hidden charges."
    },
    {
      question: "Do you support international banks?",
      answer: "Currently, we support US and Canadian banks. We're working on expanding to more countries soon."
    },
    {
      question: "How accurate are the AI insights?",
      answer: "Our AI analyzes your spending patterns and provides personalized recommendations. The more data you provide, the more accurate the insights become."
    },
    {
      question: "Can I export my data?",
      answer: "Yes! You can export all your data in CSV or PDF format from your account settings at any time."
    }
  ];

  const inputCls = "w-full px-3.5 py-2.5 bg-white/[0.06] border border-white/[0.10] rounded-xl text-white text-sm placeholder-white/25 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all";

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
            <MessageSquare className="h-3.5 w-3.5 text-blue-400" /> We respond within 24 hours
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight mb-4">
            Get in{" "}<span className="bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">touch</span>
          </h1>
          <p className="text-white/50 max-w-lg mx-auto leading-relaxed">
            Have questions? Need help? We&apos;re here to support you on your financial journey.
          </p>
        </motion.div>

        {}
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          {}
          <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-7">
              <div className="flex items-center gap-2.5 mb-6">
                <Send className="w-4 h-4 text-blue-400" />
                <h2 className="text-base font-semibold text-white">Send us a message</h2>
              </div>

              {sent ? (
                <div className="flex flex-col items-center py-10 gap-3 text-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/15 flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-emerald-400" />
                  </div>
                  <p className="text-sm font-semibold text-white">Message sent!</p>
                  <p className="text-xs text-white/45">We&apos;ll get back to you within 24 hours.</p>
                  <button onClick={() => setSent(false)} className="mt-3 text-xs text-blue-400 hover:text-blue-300 transition-colors underline">Send another</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1.5">Name</label>
                      <input type="text" name="name" value={formData.name} onChange={handleInputChange} required placeholder="Jane Doe" className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1.5">Email</label>
                      <input type="email" name="email" value={formData.email} onChange={handleInputChange} required placeholder="you@example.com" className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-white/60 mb-1.5">Category</label>
                    <select name="category" value={formData.category} onChange={handleInputChange} className={inputCls} style={{ colorScheme: 'dark' }}>
                      <option value="general">General Question</option>
                      <option value="technical">Technical Support</option>
                      <option value="billing">Billing & Subscription</option>
                      <option value="security">Security & Privacy</option>
                      <option value="feature">Feature Request</option>
                      <option value="bug">Bug Report</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-white/60 mb-1.5">Subject</label>
                    <input type="text" name="subject" value={formData.subject} onChange={handleInputChange} required placeholder="Brief description" className={inputCls} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-white/60 mb-1.5">Message</label>
                    <textarea name="message" value={formData.message} onChange={handleInputChange} required rows={5} placeholder="How can we help?" className={`${inputCls} resize-none`} />
                  </div>
                  <button type="submit" disabled={isSubmitting}
                    className="w-full py-2.5 rounded-xl text-sm font-semibold text-slate-900 bg-white hover:bg-white/95 shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                    {isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</> : <><Send className="w-4 h-4" /> Send Message</>}
                  </button>
                </form>
              )}
            </div>
          </motion.div>

          {}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="space-y-4">
            {contactMethods.map((m, i) => (
              <div key={m.title} className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
                  <m.icon className="w-4 h-4 text-blue-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{m.title}</p>
                  <p className="text-xs text-white/40 mt-0.5">{m.description}</p>
                  <p className="text-xs text-blue-400 mt-1 font-medium">{m.contact}</p>
                  <p className="text-[11px] text-white/30 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" />{m.availability}
                  </p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-2xl font-bold text-white text-center mb-8 tracking-tight">Frequently asked questions</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {faqs.map((faq, i) => (
              <motion.div key={faq.question} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07 }}
                className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5">
                <div className="flex items-start gap-2.5 mb-2">
                  <HelpCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <h3 className="text-sm font-semibold text-white">{faq.question}</h3>
                </div>
                <p className="text-xs text-white/45 leading-relaxed pl-6">{faq.answer}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

