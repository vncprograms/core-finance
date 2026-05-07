"use client";
import { motion } from "framer-motion";
import { Check, Star, Shield, Zap, CreditCard, Crown, Loader2, ArrowLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { AnimatedShaderBackground } from "@/components/ui/animated-shader-background";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { supabase } from "@/lib/supabase";
import { useState, useRef, useEffect } from "react";

export default function PricingPage() {
  const { user } = useAuth();
  const { subscription, isActive, planDisplayName } = useSubscription();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [highlightAuthNotice, setHighlightAuthNotice] = useState(false);
  const authNoticeRef = useRef<HTMLDivElement | null>(null);
  const highlightTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (highlightTimeoutRef.current) {
        clearTimeout(highlightTimeoutRef.current);
      }
    };
  }, []);

  const handleSubscribe = async (planName: string) => {
    if (!user) {
      setHighlightAuthNotice(true);
      authNoticeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (highlightTimeoutRef.current) {
        clearTimeout(highlightTimeoutRef.current);
      }
      highlightTimeoutRef.current = setTimeout(() => setHighlightAuthNotice(false), 3500);
      return;
    }

    if (planName === 'Free') {
      window.location.href = '/onboarding';
      return;
    }

    try {
      setLoadingPlan(planName);
      
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session?.access_token) {
        console.error('Session error:', sessionError);
        throw new Error('No valid session found. Please sign in again.');
      }

      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          planName: planName.toLowerCase(),
          userId: user.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout session');
      }

      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (error) {
      console.error('Error creating checkout session:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to start checkout. Please try again.';
      alert(`Error: ${errorMessage}`);
    } finally {
      setLoadingPlan(null);
    }
  };

  const getButtonText = (planName: string) => {
    if (loadingPlan === planName) {
      return (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Processing...
        </>
      );
    }

    if (!user) {
      return planName === 'Free' ? 'Get Started Free' : `Sign Up for ${planName}`;
    }

    if (planName === 'Free') {
      return 'Get Started Free';
    }

    if (isActive && planDisplayName === planName) {
      return 'Current Plan';
    }

    if (isActive && planDisplayName !== planName) {
      return `Upgrade to ${planName}`;
    }

    return `Start ${planName} Trial`;
  };

  const isCurrentPlan = (planName: string) => {
    return isActive && planDisplayName === planName;
  };

  const plans = [
    {
      name: "Free",
      price: 0,
      period: "forever",
      description: "Perfect for getting started with basic financial tracking",
      features: [
        "Connect up to 2 bank accounts",
        "Up to 3 budgets",
        "Up to 2 goals",
        "Transaction categorization",
        "30-day transaction history",
        "Basic insights",
        "Mobile app access"
      ],
      limitations: [
        "Limited to 2 accounts",
        "Limited to 3 budgets",
        "Limited to 2 goals",
        "No AI budget generation",
        "No advanced analytics"
      ],
      cta: "Get Started Free",
      popular: false,
      icon: CreditCard
    },
    {
      name: "Premium",
      price: 9.99,
      period: "month",
      description: "Everything you need for comprehensive financial management",
      features: [
        "Everything in Free",
        "Unlimited bank accounts",
        "Unlimited budgets",
        "Unlimited goals",
        "Unlimited transaction history",
        "AI-powered budget generation",
        "Advanced AI insights & recommendations",
        "AI financial advisor chat",
        "Custom budget categories",
        "Bill tracking & reminders",
        "Goal setting & tracking",
        "Export data to CSV/PDF",
        "Advanced investment tracking",
        "Tax optimization insights",
        "Family account sharing",
        "Priority customer support",
        "Advanced analytics & reports",
        "Custom integrations",
        "Advanced security features"
      ],
      limitations: [],
      cta: "Go Premium",
      popular: true,
      icon: Crown
    }
  ];

  const TESTIMONIALS = [
    { name: "Sarah Chen", role: "Software Engineer", initials: "SC", gradient: "from-blue-500 to-cyan-500", content: "Core Finance helped me save $3,200 in my first year by showing me exactly where my money was going.", stars: 5 },
    { name: "Michael Rodriguez", role: "Marketing Manager", initials: "MR", gradient: "from-violet-500 to-purple-500", content: "The AI insights are incredible. It caught spending patterns I never noticed and suggested better alternatives.", stars: 5 },
    { name: "Emily Johnson", role: "Teacher", initials: "EJ", gradient: "from-emerald-500 to-teal-500", content: "Finally, a budgeting app that actually works. The goal tracking feature helped me save for my dream vacation.", stars: 5 },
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

      <div className="relative z-10 max-w-6xl mx-auto px-6 pb-24 pt-8">
        {}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-xs font-medium text-white/50 mb-6">
            <Shield className="h-3.5 w-3.5 text-blue-400" /> Simple, transparent pricing
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight mb-4">
            Start free.{" "}<span className="bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">Upgrade anytime.</span>
          </h1>
          <p className="text-white/50 max-w-xl mx-auto leading-relaxed">
            No hidden fees, no lock-in contracts. Cancel anytime.
          </p>
        </motion.div>

        {}
        {!user && (
          <motion.div ref={authNoticeRef} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className={`mb-8 rounded-2xl border p-5 text-center transition-all duration-300 ${highlightAuthNotice ? 'border-blue-400/50 bg-blue-500/10 shadow-[0_0_30px_rgba(59,130,246,0.2)]' : 'border-white/[0.08] bg-white/[0.03]'}`}>
            <p className="text-sm text-white/60 mb-3">Create a free account to get started</p>
            <div className="flex gap-3 justify-center">
              <Link href="/auth" className="px-5 py-2.5 text-sm font-semibold text-slate-900 bg-white rounded-xl hover:bg-white/95 transition-all">Sign Up Free</Link>
              <Link href="/auth" className="px-5 py-2.5 text-sm font-medium text-white border border-white/15 rounded-xl hover:bg-white/[0.06] transition-all">Sign In</Link>
            </div>
          </motion.div>
        )}

        {}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-16 max-w-3xl mx-auto">
          {plans.map((plan, i) => {
            const Icon = plan.icon;
            const isCurrent = isCurrentPlan(plan.name);
            return (
              <motion.div key={plan.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="relative">
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 px-3 py-1 rounded-full shadow-lg">
                      <Star className="w-3 h-3 fill-white" /> Most Popular
                    </span>
                  </div>
                )}
                <div className={`rounded-2xl border p-7 h-full flex flex-col ${plan.popular ? 'border-blue-500/40 bg-blue-500/[0.06]' : 'border-white/[0.08] bg-white/[0.03]'}`}>
                  <div className="flex items-center gap-3 mb-5">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${plan.name === 'Free' ? 'bg-blue-500/15' : 'bg-amber-500/15'}`}>
                      <Icon className={`w-5 h-5 ${plan.name === 'Free' ? 'text-blue-400' : 'text-amber-400'}`} />
                    </div>
                    <div>
                      <p className="text-base font-semibold text-white">{plan.name}</p>
                      <p className="text-xs text-white/40">{plan.description}</p>
                    </div>
                  </div>
                  <div className="mb-6">
                    <span className="text-4xl font-bold text-white">${plan.price}</span>
                    <span className="text-white/40 text-sm ml-1">/{plan.period}</span>
                  </div>
                  <ul className="space-y-2.5 mb-7 flex-1">
                    {plan.features.map((f, fi) => (
                      <li key={fi} className="flex items-start gap-2.5 text-sm text-white/70">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" /> {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => handleSubscribe(plan.name)}
                    disabled={loadingPlan === plan.name || isCurrent}
                    className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                      isCurrent ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 cursor-default'
                      : plan.popular ? 'bg-white text-slate-900 hover:bg-white/95 shadow-lg'
                      : 'border border-white/15 text-white hover:bg-white/[0.06]'
                    }`}>
                    {getButtonText(plan.name)}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>

        {}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-16">
          <h2 className="text-2xl font-bold text-white text-center mb-8 tracking-tight">What our users say</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <motion.div key={t.name} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 flex flex-col gap-4">
                <div className="flex gap-1">{Array.from({ length: t.stars }).map((_, j) => <Star key={j} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />)}</div>
                <p className="text-sm text-white/60 leading-relaxed flex-1">&ldquo;{t.content}&rdquo;</p>
                <div className="flex items-center gap-2.5">
                  <div className={`h-8 w-8 rounded-full bg-gradient-to-br ${t.gradient} flex items-center justify-center text-[10px] font-bold text-white`}>{t.initials}</div>
                  <div><p className="text-xs font-semibold text-white">{t.name}</p><p className="text-[11px] text-white/35">{t.role}</p></div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="rounded-2xl border border-white/[0.08] bg-gradient-to-br from-blue-600/10 via-white/[0.02] to-violet-600/10 p-10 text-center">
          <h2 className="text-2xl font-bold text-white mb-3 tracking-tight">Ready to take control?</h2>
          <p className="text-white/45 text-sm max-w-sm mx-auto mb-7">Join thousands already saving money and reaching their financial goals.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/auth" className="inline-flex items-center justify-center gap-2 px-7 py-3 bg-white text-slate-900 text-sm font-semibold rounded-xl hover:bg-white/95 transition-all shadow-lg">
              Get Started Free <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link href="/" className="inline-flex items-center justify-center px-7 py-3 border border-white/15 text-white text-sm font-medium rounded-xl hover:bg-white/[0.05] transition-all">
              Learn More
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

