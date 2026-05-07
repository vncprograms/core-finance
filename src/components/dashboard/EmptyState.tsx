"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Shield,
  Lock,
  TrendingUp,
  Target,
  Zap,
  ArrowUpRight,
} from "lucide-react";

interface EmptyStateProps {
  type: "no-accounts" | "no-transactions" | "no-budgets" | "no-goals";
  onAction?: () => void;
  actionLabel?: string;
}

function MockDashboard() {
  return (
    <div className="absolute inset-0 pointer-events-none select-none overflow-hidden rounded-2xl" aria-hidden>
      <div className="p-4 space-y-3 scale-[0.98] origin-top">
        {}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Net Worth", value: "$47,230", change: "+$1,840" },
            { label: "Monthly Spend", value: "$3,210", change: "-$420" },
            { label: "Savings Rate", value: "18.4%", change: "+3.1%" },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-xl bg-white/[0.04] border border-white/[0.05] p-3"
            >
              <p className="text-[9px] text-white/30 uppercase tracking-widest mb-1">{s.label}</p>
              <p className="text-base font-semibold text-white/50">{s.value}</p>
              <p className="text-[10px] text-emerald-400/50 mt-0.5">{s.change}</p>
            </div>
          ))}
        </div>

        {}
        <div className="rounded-xl bg-white/[0.04] border border-white/[0.05] p-3">
          <div className="flex items-end gap-1 h-16">
            {[30, 55, 45, 70, 60, 80, 75, 90, 65, 85, 70, 95].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-sm bg-indigo-500/25"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>

        {}
        <div className="rounded-xl bg-white/[0.04] border border-white/[0.05] p-3 space-y-2">
          {[
            { name: "Whole Foods Market", cat: "Groceries", amount: "-$84.50" },
            { name: "Netflix", cat: "Entertainment", amount: "-$15.99" },
            { name: "Direct Deposit", cat: "Income", amount: "+$3,800" },
            { name: "Shell Gas Station", cat: "Transport", amount: "-$62.10" },
          ].map((t) => (
            <div key={t.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-white/[0.06]" />
                <div>
                  <p className="text-[10px] text-white/40">{t.name}</p>
                  <p className="text-[9px] text-white/20">{t.cat}</p>
                </div>
              </div>
              <p
                className={`text-[10px] font-medium ${
                  t.amount.startsWith("+") ? "text-emerald-400/50" : "text-white/35"
                }`}
              >
                {t.amount}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ type, onAction, actionLabel }: EmptyStateProps) {
  if (type === "no-accounts") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative min-h-[520px] rounded-2xl border border-white/[0.06] overflow-hidden"
      >
        {}
        <MockDashboard />

        {}
        <div
          className="absolute inset-0 rounded-2xl"
          style={{
            background:
              "linear-gradient(to bottom, rgba(7,9,15,0.55) 0%, rgba(7,9,15,0.72) 60%, rgba(7,9,15,0.92) 100%)",
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
          }}
        />

        {}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="max-w-sm"
          >
            {}
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 text-[10.5px] font-semibold text-indigo-300 uppercase tracking-widest mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
              Your dashboard awaits
            </div>

            <h2 className="text-2xl font-bold text-white tracking-tight mb-3 leading-tight">
              Most users find{" "}
              <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                $200+/month
              </span>{" "}
              they didn't know they were wasting.
            </h2>
            <p className="text-sm text-white/45 leading-relaxed mb-7">
              Connect your bank to unlock real-time spending insights, AI-powered budgets, and personalized recommendations — all in one place.
            </p>

            {onAction && (
              <button
                onClick={onAction}
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold px-6 py-3 rounded-xl shadow-lg shadow-indigo-500/25 transition-all hover:scale-[1.02] active:scale-[0.99] mb-6"
              >
                Connect Your Bank
                <ArrowUpRight className="w-4 h-4" />
              </button>
            )}

            {}
            <div className="flex flex-wrap justify-center gap-3 text-xs text-white/35">
              {[
                { icon: Lock, label: "Read-only access" },
                { icon: Shield, label: "Bank-level encryption" },
                { icon: Zap, label: "10,000+ banks via Plaid" },
              ].map(({ icon: Icon, label }) => (
                <span key={label} className="flex items-center gap-1.5">
                  <Icon className="w-3 h-3 text-white/40" />
                  {label}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>
    );
  }

  const config = {
    "no-transactions": {
      icon: TrendingUp,
      title: "No Transactions Yet",
      description:
        "Once you connect your accounts, your transactions will appear here automatically.",
      defaultAction: "Connect Accounts",
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    "no-budgets": {
      icon: Target,
      title: "Create Your First Budget",
      description:
        "Set up budgets to track your spending and reach your financial goals faster.",
      defaultAction: "Create Budget",
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
    "no-goals": {
      icon: Zap,
      title: "Set Financial Goals",
      description:
        "Define your goals to get personalized recommendations and track your progress.",
      defaultAction: "Set Goals",
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
  }[type];

  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center py-14"
    >
      <div className="max-w-sm mx-auto">
        <div
          className={`w-12 h-12 rounded-xl ${config.bg} flex items-center justify-center mx-auto mb-5`}
        >
          <Icon className={`w-6 h-6 ${config.color}`} />
        </div>
        <h3 className="text-base font-semibold text-white mb-2">{config.title}</h3>
        <p className="text-white/40 text-sm mb-6 leading-relaxed">{config.description}</p>
        {onAction && (
          <button
            onClick={onAction}
            className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-500/20 transition-all hover:scale-[1.02]"
          >
            <Icon className="w-4 h-4" />
            {actionLabel || config.defaultAction}
          </button>
        )}
      </div>
    </motion.div>
  );
}
