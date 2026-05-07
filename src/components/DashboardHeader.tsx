"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useFinancialData } from "@/hooks/useFinancialData";
import { Settings, Plus, TrendingUp, TrendingDown } from "lucide-react";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}k`;
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

export function DashboardHeader() {
  const { user } = useAuth();
  const { totalBalance, monthlySpending, monthlyIncome, loading } = useFinancialData();

  const fullName = (user?.user_metadata?.full_name as string | undefined)?.trim();
  const displayName = fullName?.split(" ")[0] || user?.email?.split("@")[0] || "there";

  const savingsRate =
    monthlyIncome > 0
      ? Math.max(0, Math.min(100, ((monthlyIncome - monthlySpending) / monthlyIncome) * 100))
      : 0;

  const stats = [
    {
      label: "Net Worth",
      value: loading ? "—" : fmt(totalBalance),
      sub: null,
      positive: totalBalance >= 0,
    },
    {
      label: "Month Spend",
      value: loading ? "—" : fmt(monthlySpending),
      sub: null,
      positive: false,
    },
    {
      label: "Savings Rate",
      value: loading ? "—" : `${savingsRate.toFixed(0)}%`,
      sub: null,
      positive: savingsRate >= 20,
    },
  ];

  return (
    <header className="flex items-center justify-between gap-4 px-4 py-2.5 border-b border-white/[0.06] bg-black/20 rounded-t-2xl">
      {}
      <div className="shrink-0">
        <p className="text-[13px] font-medium text-white leading-tight">
          {getGreeting()}, {displayName}
        </p>
        <p className="text-[11px] text-white/30 leading-tight mt-0.5">
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </p>
      </div>

      {}
      <div className="hidden sm:flex items-center gap-1 flex-1 justify-center">
        {stats.map((s, i) => (
          <div key={s.label} className="flex items-center">
            <div className="px-3 py-1 text-center">
              <p className="text-[9.5px] font-medium text-white/30 uppercase tracking-[0.08em] leading-none mb-0.5">
                {s.label}
              </p>
              <p className={`text-[13px] font-semibold leading-none ${s.positive ? "text-emerald-400" : "text-white/80"}`}>
                {s.value}
              </p>
            </div>
            {i < stats.length - 1 && (
              <div className="w-px h-5 bg-white/[0.07]" />
            )}
          </div>
        ))}
      </div>

      {}
      <div className="flex items-center gap-1 shrink-0">
        <Link
          href="/accounts"
          className="flex items-center gap-1.5 text-[11px] font-medium text-white/50 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] px-2.5 py-1.5 rounded-lg transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Add Account</span>
        </Link>
        <Link
          href="/settings"
          className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/[0.06] transition-colors"
          title="Settings"
        >
          <Settings className="w-4 h-4" />
        </Link>
      </div>
    </header>
  );
}
