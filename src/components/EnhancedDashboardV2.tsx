"use client";

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useFinancialData } from "@/hooks/useFinancialData";
import { useAuth } from "@/contexts/AuthContext";
import {
  RefreshCw,
  DollarSign,
  CreditCard,
  Utensils,
  Car,
  ShoppingBag,
  Film,
  HeartPulse,
  Plane,
  Zap,
  Building2,
  ChevronRight,
  CalendarDays,
  Receipt,
  TrendingDown,
  TrendingUp,
  PiggyBank,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { EmptyState } from "./dashboard/EmptyState";
import { calculateCategoryData } from "@/lib/category-calculations";
import { parsePlaidDate, isSameCalendarMonth } from "@/lib/plaid-dates";
import type { Transaction } from "@/lib/storage";

type SpendingPeriod = "1M" | "3M" | "6M";

function getCategoryIcon(category: string): LucideIcon {
  const icons: Record<string, LucideIcon> = {
    "Food and Drink": Utensils,
    Transportation: Car,
    Shopping: ShoppingBag,
    Entertainment: Film,
    Healthcare: HeartPulse,
    Travel: Plane,
    "Bills and Utilities": Zap,
    Financial: Building2,
    Income: DollarSign,
  };
  return icons[category] || CreditCard;
}

function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    "Food and Drink": "#ff6b35",
    Transportation: "#3b82f6",
    Shopping: "#8b5cf6",
    Entertainment: "#f59e0b",
    Healthcare: "#ef4444",
    Travel: "#10b981",
    "Bills and Utilities": "#06b6d4",
    Financial: "#a78bfa",
    Income: "#22c55e",
    Other: "#6b7280",
  };
  return colors[category] || "#6b7280";
}

function spendingByDayOfMonth(transactions: Transaction[], ref: Date) {
  const daysInMonth = new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate();
  const spend: Record<number, number> = {};
  for (let d = 1; d <= daysInMonth; d++) spend[d] = 0;
  for (const t of transactions) {
    if (t.amount <= 0) continue;
    const d = parsePlaidDate(t.date);
    if (!d || !isSameCalendarMonth(d, ref)) continue;
    const day = d.getDate();
    if (day >= 1 && day <= daysInMonth) spend[day] += t.amount;
  }
  return { spend, daysInMonth };
}

type SnapshotBill = {
  id: string;
  name: string;
  amount: number;
  due_date: string;
  is_paid?: boolean;
  is_suggested?: boolean;
  frequency?: string | null;
};

export function EnhancedDashboardV2() {
  const { user, session } = useAuth();
  const {
    accounts,
    transactions,
    loading,
    totalBalance,
    monthlyIncome,
    error,
    refreshData,
    refreshTransactionsFromPlaid,
  } = useFinancialData();

  const [spendingPeriod, setSpendingPeriod] = useState<SpendingPeriod>("6M");
  const [syncing, setSyncing] = useState(false);
  const [billsSnapshot, setBillsSnapshot] = useState<SnapshotBill[]>([]);

  useEffect(() => {
    if (!session?.access_token) {
      setBillsSnapshot([]);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/bills", {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        const data = await res.json();
        if (!res.ok || cancelled) return;
        const stored: SnapshotBill[] = (data.bills || []).map((b: SnapshotBill) => ({ ...b, is_suggested: false }));
        const suggested: SnapshotBill[] = (data.suggested_bills || []).map((b: SnapshotBill) => ({
          ...b,
          is_suggested: true,
        }));
        const merged = [...stored, ...suggested].sort(
          (a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
        );
        setBillsSnapshot(merged.slice(0, 8));
      } catch {
        if (!cancelled) setBillsSnapshot([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [session?.access_token]);

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

  const now = new Date();
  const cy = now.getFullYear();
  const cm = now.getMonth();
  const refMonthStart = new Date(cy, cm, 1);
  const monthLabel = refMonthStart.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const { categoryData: pieCategories, totalSpending: monthExpenseTotal } = useMemo(
    () => calculateCategoryData(transactions),
    [transactions]
  );

  const pieData = useMemo(
    () =>
      pieCategories.map((item) => ({
        name: item.name,
        value: item.originalValue,
        percentage: item.percentage,
        color: getCategoryColor(item.name),
      })),
    [pieCategories]
  );

  const spendingChartData = useMemo(() => {
    const periodMonths: Record<SpendingPeriod, number> = { "1M": 1, "3M": 3, "6M": 6 };
    const monthCount = periodMonths[spendingPeriod];
    const months: { key: string; name: string }[] = [];
    const spendingByKey: Record<string, number> = {};
    const ref = new Date();

    for (let i = monthCount - 1; i >= 0; i--) {
      const date = new Date(ref.getFullYear(), ref.getMonth() - i, 1);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      months.push({ key, name: date.toLocaleDateString("en-US", { month: "short" }) });
      spendingByKey[key] = 0;
    }

    for (const t of transactions) {
      if (t.amount <= 0) continue;
      const d = parsePlaidDate(t.date);
      if (!d) continue;
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (key in spendingByKey) spendingByKey[key] += t.amount;
    }

    return months.map(({ key, name }) => ({
      name,
      amount: Math.round(spendingByKey[key] * 100) / 100,
    }));
  }, [transactions, spendingPeriod]);

  const { spend: spendingByDay, daysInMonth } = useMemo(
    () => spendingByDayOfMonth(transactions, refMonthStart),
    [transactions, cy, cm]
  );

  const calendarCells = useMemo(() => {
    const firstDow = new Date(cy, cm, 1).getDay();
    const cells: ({ type: "pad" } | { type: "day"; day: number; amount: number })[] = [];
    for (let i = 0; i < firstDow; i++) cells.push({ type: "pad" });
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ type: "day", day: d, amount: spendingByDay[d] || 0 });
    }
    return cells;
  }, [cy, cm, daysInMonth, spendingByDay]);

  const dayOfMonth = now.getDate();
  const daysInCurrentMonth = new Date(cy, cm + 1, 0).getDate();

  const avgDailySpend = useMemo(() => {
    if (dayOfMonth <= 0) return 0;
    return monthExpenseTotal / dayOfMonth;
  }, [monthExpenseTotal, dayOfMonth]);

  const projectedMonthSpend = useMemo(() => avgDailySpend * daysInCurrentMonth, [avgDailySpend, daysInCurrentMonth]);

  const cashFlowMonth = useMemo(
    () => monthlyIncome - monthExpenseTotal,
    [monthlyIncome, monthExpenseTotal]
  );

  const topMerchantThisMonth = useMemo(() => {
    const totals = new Map<string, number>();
    for (const t of transactions) {
      if (t.amount <= 0) continue;
      const d = parsePlaidDate(t.date);
      if (!d || !isSameCalendarMonth(d, refMonthStart)) continue;
      const label = (t.merchant_name || t.name || "Other").trim() || "Other";
      totals.set(label, (totals.get(label) || 0) + t.amount);
    }
    let best = { name: "—", amount: 0 };
    for (const [name, amount] of totals) {
      if (amount > best.amount) best = { name, amount };
    }
    return best;
  }, [transactions, refMonthStart]);

  const largestPurchaseThisMonth = useMemo(() => {
    let max = 0;
    let label = "—";
    for (const t of transactions) {
      if (t.amount <= 0) continue;
      const d = parsePlaidDate(t.date);
      if (!d || !isSameCalendarMonth(d, refMonthStart)) continue;
      if (t.amount > max) {
        max = t.amount;
        label = t.merchant_name || t.name || "Purchase";
      }
    }
    return { label, amount: max };
  }, [transactions, refMonthStart]);

  const recentTransactions = useMemo(() => {
    return [...transactions]
      .filter((t) => {
        const d = parsePlaidDate(t.date);
        return d != null;
      })
      .sort((a, b) => {
        const da = parsePlaidDate(a.date)!.getTime();
        const db = parsePlaidDate(b.date)!.getTime();
        return db - da;
      })
      .slice(0, 5);
  }, [transactions]);

  const fullName = (user?.user_metadata?.full_name as string | undefined)?.trim();
  const firstName = fullName?.split(" ")[0];
  const displayName = firstName || user?.email?.split("@")[0] || "there";

  const handleSync = async () => {
    setSyncing(true);
    try {
      await refreshTransactionsFromPlaid();
      refreshData();
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-indigo-500/30 border-t-indigo-400" />
          <p className="text-sm text-white/50">Loading from your accounts…</p>
        </div>
      </div>
    );
  }

  if (!loading && accounts.length === 0) {
    return (
      <div className="min-h-screen p-4 lg:p-6">
        <div className="mx-auto max-w-lg">
          <EmptyState type="no-accounts" onAction={() => (window.location.href = "/accounts")} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 pb-24 sm:p-6 sm:pb-8">
      <div className="mx-auto max-w-7xl flex flex-col xl:flex-row gap-6 xl:items-start">
        <div className="flex-1 min-w-0 space-y-6">
        {}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-white/35">
              {now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
              Hi, {displayName}
            </h1>
            <p className="mt-0.5 text-sm text-white/40">
              Numbers below come from your linked accounts (same data as Transactions).
            </p>
          </div>
          <button
            type="button"
            onClick={handleSync}
            disabled={syncing}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-indigo-500/35 bg-indigo-500/15 px-4 py-2.5 text-sm font-medium text-indigo-100 transition-colors hover:bg-indigo-500/25 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Syncing…" : "Sync from bank"}
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-100/90">
            {error}{" "}
            <button type="button" onClick={handleSync} className="font-semibold underline">
              Retry
            </button>
          </div>
        )}

        {}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.05] to-transparent p-6"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
            Net worth
          </p>
          <p className="mt-2 text-4xl font-semibold tracking-tight text-white">
            {formatCurrency(totalBalance)}
          </p>
          <p className="mt-1 text-sm text-white/35">
            Income this month (Plaid):{" "}
            <span className="text-emerald-400/90">{formatCurrency(monthlyIncome)}</span>
          </p>
        </motion.div>

        {}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-white/35">Cash flow (month)</p>
            <p className={`mt-1 text-lg font-semibold tabular-nums ${cashFlowMonth >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
              {cashFlowMonth >= 0 ? "+" : "−"}
              {formatCurrency(Math.abs(cashFlowMonth))}
            </p>
            <p className="text-[11px] text-white/40 mt-0.5">Income minus spending (this calendar month)</p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-white/35">Avg spend / day</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-white">{formatCurrency(avgDailySpend)}</p>
            <p className="text-[11px] text-white/40 mt-0.5">
              Pace → ~{formatCurrency(projectedMonthSpend)} by month-end
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-white/35 flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-sky-400" /> Top merchant
            </p>
            <p className="mt-1 text-sm font-semibold text-white truncate">{topMerchantThisMonth.name}</p>
            <p className="text-[11px] text-white/45 tabular-nums">{formatCurrency(topMerchantThisMonth.amount)} this month</p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-white/35 flex items-center gap-1">
              <TrendingDown className="h-3 w-3 text-amber-400" /> Largest purchase
            </p>
            <p className="mt-1 text-sm font-semibold text-white truncate">{largestPurchaseThisMonth.label}</p>
            <p className="text-[11px] text-white/45 tabular-nums">{formatCurrency(largestPurchaseThisMonth.amount)}</p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-4 sm:col-span-2">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-white/35 flex items-center gap-1">
              <PiggyBank className="h-3 w-3 text-indigo-300" /> Accounts
            </p>
            <p className="mt-1 text-sm text-white/80">
              {accounts.length} linked · balances roll into net worth above
            </p>
            <Link
              href="/accounts"
              className="inline-flex items-center gap-1 mt-2 text-xs font-medium text-indigo-300 hover:text-indigo-200"
            >
              Manage accounts <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
                  Spending by month
                </h2>
                <p className="mt-1 text-lg font-semibold text-white">{formatCurrency(monthExpenseTotal)}</p>
                <p className="text-xs text-white/35">Outflows in {monthLabel}</p>
              </div>
              <div className="flex gap-1">
                {(["1M", "3M", "6M"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setSpendingPeriod(p)}
                    className={`rounded-lg px-2.5 py-1 text-[10px] font-medium transition-colors ${
                      spendingPeriod === p
                        ? "border border-indigo-500/40 bg-indigo-500/20 text-indigo-200"
                        : "text-white/35 hover:text-white/60"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={spendingChartData}>
                  <defs>
                    <linearGradient id="homeSpendGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#818cf8" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.2)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="rgba(255,255,255,0.2)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => (v === 0 ? "$0" : v < 1000 ? `$${v}` : `$${(v / 1000).toFixed(1)}k`)}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(10,10,18,0.95)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                      fontSize: "12px",
                      color: "#e2e8f0",
                    }}
                    labelStyle={{ color: "#cbd5e1" }}
                    itemStyle={{ color: "#f1f5f9" }}
                    formatter={(value: number | string) => [formatCurrency(Number(value)), "Spent"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#a5b4fc"
                    strokeWidth={2}
                    fill="url(#homeSpendGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 sm:p-6"
          >
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
              This month by category
            </h2>
            <p className="mt-1 text-xs text-white/35">Expense transactions only (Plaid: positive amounts)</p>
            <div className="relative mx-auto mt-2 h-[220px] max-w-[280px]">
              {pieData.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={58}
                        outerRadius={88}
                        paddingAngle={2}
                        dataKey="value"
                        strokeWidth={0}
                      >
                        {pieData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} opacity={0.9} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number | string, _n, p) => {
                          const payload = (p as { payload?: { name?: string; percentage?: number } })?.payload;
                          const pct = payload?.percentage != null ? ` (${payload.percentage.toFixed(0)}%)` : "";
                          return [`${formatCurrency(Number(value))}${pct}`, payload?.name || "Category"];
                        }}
                        contentStyle={{
                          backgroundColor: "rgba(10,10,18,0.95)",
                          border: "1px solid rgba(255,255,255,0.1)",
                          borderRadius: "12px",
                          fontSize: "12px",
                          color: "#e2e8f0",
                        }}
                        labelStyle={{ color: "#cbd5e1" }}
                        itemStyle={{ color: "#f1f5f9" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-white">{formatCurrency(monthExpenseTotal)}</span>
                    <span className="text-[10px] text-white/35">spent</span>
                  </div>
                </>
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
                  <span className="text-xl font-bold text-white/50">{formatCurrency(0)}</span>
                  <span className="text-xs text-white/30">No expense transactions this month</span>
                </div>
              )}
            </div>
            <div className="mt-2 max-h-36 space-y-1.5 overflow-y-auto pr-1">
              {pieData.length > 0 ? (
                pieData.slice(0, 8).map((cat) => {
                  const Icon = getCategoryIcon(cat.name);
                  return (
                    <div key={cat.name} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-white/70">
                        <span
                          className="flex h-6 w-6 items-center justify-center rounded-md"
                          style={{ backgroundColor: `${cat.color}22` }}
                        >
                          <Icon className="h-3 w-3" style={{ color: cat.color }} />
                        </span>
                        {cat.name}
                      </span>
                      <span className="font-medium tabular-nums text-white/60">{formatCurrency(cat.value)}</span>
                    </div>
                  );
                })
              ) : null}
            </div>
          </motion.div>
        </div>

        {}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 sm:p-6"
        >
          <div className="mb-4 flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-indigo-400/80" />
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
              Spending by day — {monthLabel}
            </h2>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium text-white/30">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell, idx) =>
              cell.type === "pad" ? (
                <div key={`pad-${idx}`} />
              ) : (
                <div
                  key={cell.day}
                  className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl border px-0.5 py-1.5 text-center transition-colors ${
                    cell.amount > 0
                      ? "border-indigo-500/35 bg-indigo-500/15"
                      : "border-white/[0.06] bg-white/[0.02]"
                  }`}
                >
                  <span className="text-[10px] text-white/40">{cell.day}</span>
                  <span className="mt-0.5 text-[10px] font-semibold tabular-nums text-white/85">
                    {cell.amount > 0 ? formatCurrency(cell.amount) : "—"}
                  </span>
                </div>
              )
            )}
          </div>
        </motion.div>

        {}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 sm:p-6"
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
              Recent activity
            </h2>
            <a
              href="/transactions"
              className="inline-flex items-center gap-0.5 text-xs font-medium text-indigo-300 hover:text-indigo-200"
            >
              All transactions <ChevronRight className="h-3 w-3" />
            </a>
          </div>
          <div className="divide-y divide-white/[0.05]">
            {recentTransactions.length ? (
              recentTransactions.map((tx) => {
                const expense = tx.amount > 0;
                const cat = Array.isArray(tx.category) && tx.category[0] ? tx.category[0] : "Other";
                const Icon = getCategoryIcon(cat);
                const color = getCategoryColor(cat);
                const d = parsePlaidDate(tx.date);
                return (
                  <div key={tx.id} className="flex items-center justify-between gap-3 py-3 first:pt-0">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                        style={{ backgroundColor: `${color}18` }}
                      >
                        <Icon className="h-4 w-4" style={{ color }} />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-white/90">{tx.merchant_name || tx.name}</p>
                        <p className="text-[10px] text-white/35">
                          {d
                            ? d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
                            : tx.date}{" "}
                          · {cat}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 text-sm font-semibold tabular-nums ${expense ? "text-white/75" : "text-emerald-400"}`}
                    >
                      {expense ? "-" : "+"}
                      {formatCurrency(Math.abs(tx.amount))}
                    </span>
                  </div>
                );
              })
            ) : (
              <p className="py-6 text-center text-sm text-white/35">No transactions yet. Sync or check Accounts.</p>
            )}
          </div>
        </motion.div>

        </div>

        <aside className="w-full xl:w-[min(100%,320px)] shrink-0 space-y-3 xl:sticky xl:top-4 self-start">
          <div className="rounded-2xl border border-fuchsia-500/25 bg-gradient-to-b from-fuchsia-500/[0.1] to-white/[0.02] p-4 shadow-lg shadow-fuchsia-950/20">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-fuchsia-100/90 flex items-center gap-2">
                <Receipt className="h-3.5 w-3.5 opacity-90" />
                Bills snapshot
              </h2>
              <Link
                href="/bills"
                className="text-[10px] font-medium text-fuchsia-200/95 hover:text-white inline-flex items-center gap-0.5"
              >
                Open <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {billsSnapshot.length === 0 ? (
              <p className="text-xs text-white/50 leading-relaxed">
                No upcoming bills yet. On the Bills page, save any <span className="text-violet-200">detected</span> charge
                so it appears here after sync.
              </p>
            ) : (
              <ul className="space-y-2">
                {billsSnapshot.map((b) => {
                  const due = new Date(b.due_date);
                  const days = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                  return (
                    <li
                      key={b.id}
                      className={`flex items-start justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs ${
                        b.is_suggested
                          ? "border-violet-400/30 bg-violet-500/[0.1]"
                          : b.is_paid
                            ? "border-emerald-500/25 bg-emerald-500/[0.08]"
                            : days <= 3 && days >= 0
                              ? "border-amber-500/30 bg-amber-500/[0.08]"
                              : days < 0
                                ? "border-rose-500/30 bg-rose-500/[0.08]"
                                : "border-white/[0.08] bg-white/[0.04]"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-white/95 truncate">{b.name}</p>
                        <p className="text-[10px] text-white/45 mt-0.5">
                          {due.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          {b.is_suggested
                            ? " · from bank"
                            : b.is_paid
                              ? " · paid"
                              : days < 0
                                ? ` · ${Math.abs(days)}d overdue`
                                : days <= 3
                                  ? ` · ${days}d`
                                  : ""}
                        </p>
                      </div>
                      <span className="shrink-0 font-semibold tabular-nums text-white/85">
                        {formatCurrency(Number(b.amount))}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

      </div>

      <p className="text-center text-[10px] text-white/25 mt-6">
        © {now.getFullYear()} Core Finance
      </p>
    </div>
  );
}
