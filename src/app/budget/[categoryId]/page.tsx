"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { AuthGuard } from "@/components/AuthGuard";
import { useBudget } from "@/hooks/useBudget";
import { useFinancialData } from "@/hooks/useFinancialData";
import { ArrowLeft, Receipt, Wallet, BarChart3 } from "lucide-react";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);

function monthLabel(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m - 1).toLocaleString("default", { month: "long", year: "numeric" });
}

export default function BudgetCategoryDetailsPage() {
  const params = useParams<{ categoryId: string }>();
  const searchParams = useSearchParams();
  const month = searchParams.get("month") || new Date().toISOString().slice(0, 7);
  const categoryId = params.categoryId;

  const { budgets, fetchBudgets } = useBudget();
  const { transactions } = useFinancialData();

  useEffect(() => {
    void fetchBudgets(month);
  }, [fetchBudgets, month]);

  const budget = useMemo(
    () => budgets.find((b) => b.categoryId === categoryId && b.month === month),
    [budgets, categoryId, month]
  );

  const categoryName = budget?.name || "Category";

  const categoryTransactions = useMemo(() => {
    const [y, m] = month.split("-").map(Number);
    return transactions
      .filter((t) => {
        if (!(t.amount > 0)) return false; // expenses only
        const d = new Date(t.date);
        if (d.getFullYear() !== y || d.getMonth() + 1 !== m) return false;
        const cat = Array.isArray(t.category) ? t.category[0] : "";
        return cat === categoryName;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, month, categoryName]);

  const merchantBreakdown = useMemo(() => {
    const grouped: Record<string, { count: number; total: number }> = {};
    for (const tx of categoryTransactions) {
      const key = tx.merchant_name || tx.name || "Unknown";
      if (!grouped[key]) grouped[key] = { count: 0, total: 0 };
      grouped[key].count += 1;
      grouped[key].total += tx.amount;
    }
    return Object.entries(grouped)
      .map(([merchant, stats]) => ({ merchant, ...stats }))
      .sort((a, b) => b.total - a.total);
  }, [categoryTransactions]);

  const totalSpent = categoryTransactions.reduce((s, t) => s + t.amount, 0);

  return (
    <AuthGuard>
      <div className="min-h-screen px-4 sm:px-6 py-6 sm:py-8">
        <div className="mx-auto max-w-3xl space-y-5">
          <div className="flex items-center justify-between">
            <Link
              href={`/budget?month=${month}`}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-white/80 hover:bg-white/[0.08]"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Budgets
            </Link>
            <span className="text-sm text-white/50">{monthLabel(month)}</span>
          </div>

          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-5">
            <h1 className="text-xl font-semibold text-white">{categoryName} Breakdown</h1>
            <p className="text-white/45 text-sm mt-1">Transactions and merchant totals for this budget category.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-4">
              <Wallet className="w-4 h-4 text-blue-400 mb-1.5" />
              <p className="text-xs text-white/50">Budget Limit</p>
              <p className="text-lg font-semibold text-white">{fmt(budget?.limit || 0)}</p>
            </div>
            <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-4">
              <BarChart3 className="w-4 h-4 text-emerald-400 mb-1.5" />
              <p className="text-xs text-white/50">Total Spent (Transactions)</p>
              <p className="text-lg font-semibold text-emerald-400">{fmt(totalSpent)}</p>
            </div>
            <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-4">
              <Receipt className="w-4 h-4 text-indigo-400 mb-1.5" />
              <p className="text-xs text-white/50">Transactions</p>
              <p className="text-lg font-semibold text-white">{categoryTransactions.length}</p>
            </div>
          </div>

          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] overflow-hidden">
            <div className="px-5 py-3 border-b border-white/[0.06]">
              <h2 className="text-xs font-semibold text-white/40 uppercase tracking-wider">Merchant Breakdown</h2>
            </div>
            <div className="divide-y divide-white/[0.05]">
              {merchantBreakdown.length === 0 ? (
                <p className="px-5 py-8 text-sm text-white/45">No transactions found for this category in {monthLabel(month)}.</p>
              ) : (
                merchantBreakdown.map((row) => (
                  <div key={row.merchant} className="px-5 py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm text-white">{row.merchant}</p>
                      <p className="text-xs text-white/40">{row.count} transaction{row.count === 1 ? "" : "s"}</p>
                    </div>
                    <p className="text-sm font-medium text-white tabular-nums">{fmt(row.total)}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] overflow-hidden">
            <div className="px-5 py-3 border-b border-white/[0.06]">
              <h2 className="text-xs font-semibold text-white/40 uppercase tracking-wider">Transactions</h2>
            </div>
            <div className="divide-y divide-white/[0.05]">
              {categoryTransactions.map((t) => (
                <div key={t.id} className="px-5 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm text-white truncate">{t.name}</p>
                    <p className="text-xs text-white/40">
                      {new Date(t.date).toLocaleDateString()} {t.merchant_name ? `· ${t.merchant_name}` : ""}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-white tabular-nums shrink-0">{fmt(t.amount)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}

