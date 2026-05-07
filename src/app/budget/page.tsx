"use client";

import { useState, useEffect, useCallback } from "react";
import { AuthGuard } from "@/components/AuthGuard";
import { useBudget, type BudgetSyncApiResponse } from "@/hooks/useBudget";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Loader2, Trash2, BarChart3, Target, ChevronLeft, ChevronRight,
  AlertTriangle, CheckCircle, TrendingUp, RefreshCw, Tag, X
} from "lucide-react";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);

const CATEGORY_META: Record<string, { icon: string; color: string; bg: string }> = {
  "Food and Drink":      { icon: "🍔", color: "text-orange-400",  bg: "bg-orange-500/15" },
  "Transportation":      { icon: "🚗", color: "text-blue-400",    bg: "bg-blue-500/15" },
  "Shopping":            { icon: "🛍️", color: "text-purple-400",  bg: "bg-purple-500/15" },
  "Entertainment":       { icon: "🎮", color: "text-yellow-400",  bg: "bg-yellow-500/15" },
  "Healthcare":          { icon: "❤️", color: "text-red-400",     bg: "bg-red-500/15" },
  "Travel":              { icon: "✈️", color: "text-emerald-400", bg: "bg-emerald-500/15" },
  "Bills and Utilities": { icon: "🏠", color: "text-cyan-400",    bg: "bg-cyan-500/15" },
  "Financial":           { icon: "💰", color: "text-green-400",   bg: "bg-green-500/15" },
  "Income":              { icon: "📈", color: "text-lime-400",    bg: "bg-lime-500/15" },
  "Other":               { icon: "📦", color: "text-slate-400",   bg: "bg-slate-500/15" },
};

function getCategoryMeta(name: string) {
  return CATEGORY_META[name] ?? { icon: "📌", color: "text-slate-400", bg: "bg-slate-500/15" };
}

function progressColor(pct: number) {
  if (pct > 100) return "bg-red-500";
  if (pct >= 80)  return "bg-amber-500";
  if (pct >= 50)  return "bg-yellow-400";
  return "bg-emerald-500";
}

function progressGlow(pct: number) {
  if (pct > 100) return "shadow-[0_0_8px_rgba(239,68,68,0.6)]";
  if (pct >= 80)  return "shadow-[0_0_8px_rgba(245,158,11,0.5)]";
  return "shadow-[0_0_8px_rgba(16,185,129,0.4)]";
}

function StatusBadge({ pct }: { pct: number }) {
  if (pct > 100) return (
    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-red-400 bg-red-500/15 px-2 py-0.5 rounded-full">
      <AlertTriangle className="w-2.5 h-2.5" /> Over budget
    </span>
  );
  if (pct >= 80) return (
    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded-full">
      <AlertTriangle className="w-2.5 h-2.5" /> Approaching limit
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-full">
      <CheckCircle className="w-2.5 h-2.5" /> On track
    </span>
  );
}

function getMonthLabel(month: string) {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m - 1).toLocaleString("default", { month: "long", year: "numeric" });
}

function offsetMonth(base: string, delta: number): string {
  const [y, m] = base.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default function BudgetPage() {
  const { session } = useAuth();
  const router = useRouter();
  const {
    budgets, budgetCategories, loading, fetchBudgets, fetchBudgetCategories,
    createBudget, deleteBudget, createBudgetCategory, deleteBudgetCategory, syncBudgetSpending,
    totalBudgeted, totalSpent,
  } = useBudget();

  const todayMonth = new Date().toISOString().slice(0, 7);
  const [month, setMonth] = useState(todayMonth);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [amount, setAmount] = useState("");
  const [creating, setCreating] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [creatingCat, setCreatingCat] = useState(false);
  const [catError, setCatError] = useState<string | null>(null);
  const [deletingCatId, setDeletingCatId] = useState<string | null>(null);

  const [plaidSuggestions, setPlaidSuggestions] = useState<Array<{
    category: string; suggestedLimit: number; monthlyAverage: number; confidence: string;
  }>>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  const SYNC_KEY = "cf_last_plaid_sync";
  const SYNC_INTERVAL_MS = 2 * 60 * 60 * 1000; // 2 hours
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [syncInfo, setSyncInfo] = useState<BudgetSyncApiResponse | null>(null);

  const getAuthHeaders = useCallback((): Record<string, string> => {
    return session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {};
  }, [session]);

  const pullPlaidTransactions = useCallback(async () => {
    try {
      const response = await fetch("/api/plaid/sync-transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      });
      if (response.ok) {
        localStorage.setItem(SYNC_KEY, Date.now().toString());
        setLastSynced(new Date());
      }
    } catch {
    }
  }, [getAuthHeaders]);

  const refresh = useCallback(async (m: string, forcePlaid = false) => {
    setSyncing(true);
    try {
      const lastPull = parseInt(localStorage.getItem(SYNC_KEY) || "0", 10);
      const shouldPull = forcePlaid || (Date.now() - lastPull > SYNC_INTERVAL_MS);
      if (shouldPull) {
        await pullPlaidTransactions();
      }
      try {
        const syncResult = await syncBudgetSpending(m);
        setSyncInfo(syncResult?.success ? syncResult : null);
      } catch {
        setSyncInfo(null);
        await fetchBudgets(m);
      }
      const stored = localStorage.getItem(SYNC_KEY);
      if (stored) setLastSynced(new Date(parseInt(stored, 10)));
    } finally {
      setSyncing(false);
    }
  }, [syncBudgetSpending, fetchBudgets, pullPlaidTransactions]);

  useEffect(() => {
    fetchBudgetCategories();
    const stored = localStorage.getItem(SYNC_KEY);
    if (stored) setLastSynced(new Date(parseInt(stored, 10)));
  }, [fetchBudgetCategories]);

  useEffect(() => {
    refresh(month);
  }, [month]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadPlaidSuggestions = useCallback(async () => {
    if (plaidSuggestions.length > 0) return; // already loaded
    setLoadingSuggestions(true);
    try {
      const res = await fetch("/api/budgets/analyze", { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        setPlaidSuggestions(data.suggestedBudgets || []);
      }
    } catch {  } finally {
      setLoadingSuggestions(false);
    }
  }, [plaidSuggestions.length, getAuthHeaders]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (!selectedCategoryId || !Number.isFinite(num) || num <= 0) {
      setCreateError("Pick a category and enter an amount greater than 0.");
      return;
    }
    const alreadyExists = budgets.some((b) => b.categoryId === selectedCategoryId);
    if (alreadyExists) {
      setCreateError("A budget for this category already exists this month.");
      return;
    }
    setCreating(true);
    setCreateError(null);
    try {
      await createBudget(selectedCategoryId, num, month);
      await refresh(month);
      setAmount("");
      setSelectedCategoryId("");
      setShowForm(false);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "Failed to create budget");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteBudget(id);
      await fetchBudgets(month);
    } finally {
      setDeletingId(null);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) { setCatError("Category name is required."); return; }
    setCreatingCat(true);
    setCatError(null);
    try {
      await createBudgetCategory({ name: newCatName.trim(), description: newCatDesc.trim() });
      setNewCatName("");
      setNewCatDesc("");
      setShowCategoryForm(false);
    } catch (err) {
      setCatError(err instanceof Error ? err.message : "Failed to create category");
    } finally {
      setCreatingCat(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    setDeletingCatId(id);
    try {
      await deleteBudgetCategory(id);
    } catch (err) {
      setCatError(err instanceof Error ? err.message : "Failed to delete category");
      setTimeout(() => setCatError(null), 3000);
    } finally {
      setDeletingCatId(null);
    }
  };

  const totalPct = totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0;
  const remaining = totalBudgeted - totalSpent;
  const availableCategories = budgetCategories.filter(
    (c) => c.name !== "Income" && !budgets.some((b) => b.categoryId === c.id)
  );

  return (
    <AuthGuard>
      <div className="min-h-screen px-4 sm:px-6 py-6 sm:py-8">
        <div className="mx-auto max-w-2xl space-y-5">

          {}
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">Budget</h1>
              <p className="text-white/40 text-sm mt-0.5">
                Spending syncs from Plaid every 2 hours.{" "}
                {lastSynced && (
                  <span className="text-white/25">
                    Last pull: {lastSynced.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => refresh(month, true)}
                disabled={syncing}
                title="Pull latest from Plaid and recalculate spending (ignores 2h cooldown)"
                className="p-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white/50 hover:text-white hover:bg-white/[0.08] transition-all"
              >
                <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
              </button>
              <button
                onClick={() => setShowCategoryForm(!showCategoryForm)}
                title="Create custom category"
                className="p-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white/50 hover:text-white hover:bg-white/[0.08] transition-all"
              >
                <Tag className="w-4 h-4" />
              </button>
              <button
                onClick={() => { setShowForm(v => !v); if (!showForm) loadPlaidSuggestions(); }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-all"
              >
                <Plus className="w-4 h-4" />
                Add Budget
              </button>
            </div>
          </div>

          {}
          <div className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/[0.06] px-4 py-3">
            <button
              onClick={() => setMonth(offsetMonth(month, -1))}
              className="p-1.5 rounded-lg hover:bg-white/[0.08] text-white/50 hover:text-white transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-medium text-white">{getMonthLabel(month)}</span>
            <button
              onClick={() => setMonth(offsetMonth(month, 1))}
              disabled={month >= todayMonth}
              className="p-1.5 rounded-lg hover:bg-white/[0.08] text-white/50 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {syncInfo?.success && (syncInfo.unmatchedTotal ?? 0) > 0 && (
            <div className="rounded-xl bg-white/[0.02] border border-white/[0.05] px-4 py-2.5 text-center">
              <p className="text-[11px] text-amber-400/85 leading-relaxed">
                {syncInfo.unmatchedTotal} transaction
                {(syncInfo.unmatchedTotal ?? 0) === 1 ? "" : "s"} weren&apos;t matched to any budget category — add a
                budget for those categories or adjust transactions.
                {syncInfo.unmatchedSample && syncInfo.unmatchedSample.length > 0 ? (
                  <span className="text-white/40">
                    {" "}
                    e.g. {syncInfo.unmatchedSample
                      .slice(0, 2)
                      .map((s) => s.name || s.merchant_name || s.category)
                      .join(", ")}
                  </span>
                ) : null}
              </p>
            </div>
          )}

          {}
          {budgets.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-3 gap-3"
            >
              {[
                { label: "Budgeted", value: fmt(totalBudgeted), icon: Target, color: "text-blue-400" },
                { label: "Spent",    value: fmt(totalSpent),    icon: BarChart3, color: totalPct > 100 ? "text-red-400" : totalPct >= 80 ? "text-amber-400" : "text-emerald-400" },
                { label: "Remaining",value: fmt(Math.max(0, remaining)), icon: TrendingUp, color: remaining < 0 ? "text-red-400" : "text-emerald-400" },
              ].map((s) => (
                <div key={s.label} className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
                  <s.icon className={`w-4 h-4 mx-auto mb-1.5 ${s.color}`} />
                  <p className={`text-base font-semibold ${s.color}`}>{s.value}</p>
                  <p className="text-[10px] text-white/40 mt-0.5">{s.label}</p>
                </div>
              ))}
            </motion.div>
          )}

          {}
          <AnimatePresence>
            {showCategoryForm && (
              <motion.div
                key="cat-form"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="rounded-2xl bg-white/[0.03] border border-indigo-500/20 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xs font-semibold text-white/40 uppercase tracking-wider">New Category</h2>
                    <button onClick={() => setShowCategoryForm(false)} className="text-white/25 hover:text-white/60 transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <form onSubmit={handleCreateCategory} className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1.5">Category name</label>
                      <input
                        type="text"
                        value={newCatName}
                        onChange={e => setNewCatName(e.target.value)}
                        placeholder="e.g. Subscriptions"
                        maxLength={50}
                        className="w-full rounded-xl bg-white/[0.06] border border-white/[0.08] px-4 py-2.5 text-white text-sm placeholder-white/25 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1.5">Description (optional)</label>
                      <input
                        type="text"
                        value={newCatDesc}
                        onChange={e => setNewCatDesc(e.target.value)}
                        placeholder="Short description"
                        maxLength={200}
                        className="w-full rounded-xl bg-white/[0.06] border border-white/[0.08] px-4 py-2.5 text-white text-sm placeholder-white/25 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                      />
                    </div>
                    {catError && <p className="text-red-400 text-xs">{catError}</p>}
                    <div className="flex gap-2 pt-1">
                      <button type="button" onClick={() => setShowCategoryForm(false)}
                        className="flex-1 py-2.5 rounded-xl text-sm text-white/60 border border-white/[0.08] hover:bg-white/[0.05] transition-all">
                        Cancel
                      </button>
                      <button type="submit" disabled={creatingCat || !newCatName.trim()}
                        className="flex-1 py-2.5 rounded-xl font-medium text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 flex items-center justify-center gap-2 text-sm transition-all">
                        {creatingCat ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                        {creatingCat ? "Creating…" : "Create Category"}
                      </button>
                    </div>
                  </form>

                  {}
                  {budgetCategories.filter(c => c.isCustom).length > 0 && (
                    <div className="mt-4 pt-4 border-t border-white/[0.06]">
                      <p className="text-[10px] text-white/30 uppercase tracking-wider mb-2">Your custom categories</p>
                      <div className="space-y-1.5">
                        {budgetCategories.filter(c => c.isCustom).map(c => (
                          <div key={c.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/[0.04] group">
                            <span className="text-sm text-white/70">{c.name}</span>
                            <button
                              onClick={() => handleDeleteCategory(c.id)}
                              disabled={deletingCatId === c.id}
                              className="opacity-0 group-hover:opacity-100 p-1 rounded text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-50"
                            >
                              {deletingCatId === c.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {}
          <AnimatePresence>
            {showForm && (
              <motion.div
                key="form"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-5">
                  <h2 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-4">New Budget</h2>

                  {}
                  {(loadingSuggestions || plaidSuggestions.length > 0) && (
                    <div className="mb-4">
                      <p className="text-[10px] text-white/30 uppercase tracking-wider mb-2">
                        {loadingSuggestions ? "Loading your spending…" : "From your Plaid data — click to pre-fill"}
                      </p>
                      {loadingSuggestions ? (
                        <div className="flex items-center gap-2 text-white/30 text-xs py-2">
                          <Loader2 className="w-3 h-3 animate-spin" /> Analyzing transactions…
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {plaidSuggestions
                            .filter(s => s.category !== "Income" && s.category !== "Financial" && s.monthlyAverage > 0)
                            .filter(s => !budgets.some(b => b.name === s.category))
                            .slice(0, 8)
                            .map(s => {
                              const meta = getCategoryMeta(s.category);
                              const catObj = availableCategories.find(c => c.name === s.category);
                              if (!catObj) return null;
                              return (
                                <button
                                  key={s.category}
                                  type="button"
                                  onClick={() => {
                                    setSelectedCategoryId(catObj.id);
                                    setAmount(String(s.suggestedLimit));
                                  }}
                                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-all ${
                                    selectedCategoryId === catObj.id
                                      ? "bg-indigo-500/20 border-indigo-500/40 text-indigo-300"
                                      : "bg-white/[0.04] border-white/[0.07] text-white/60 hover:bg-white/[0.08] hover:text-white/80"
                                  }`}
                                >
                                  <span>{meta.icon}</span>
                                  <span>{s.category}</span>
                                  <span className="text-white/30 ml-0.5">{fmt(s.suggestedLimit)}</span>
                                </button>
                              );
                            })}
                        </div>
                      )}
                    </div>
                  )}

                  <form onSubmit={handleCreate} className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1.5">Category</label>
                      <select
                        value={selectedCategoryId}
                        onChange={(e) => setSelectedCategoryId(e.target.value)}
                        className="w-full rounded-xl bg-white/[0.06] border border-white/[0.08] px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                        style={{ colorScheme: "dark" }}
                      >
                        <option value="">Select Plaid category…</option>
                        {availableCategories.map((c) => {
                          const meta = getCategoryMeta(c.name);
                          return (
                            <option key={c.id} value={c.id}>
                              {meta.icon} {c.name}
                            </option>
                          );
                        })}
                      </select>
                      {availableCategories.length === 0 && budgetCategories.length > 0 && (
                        <p className="text-xs text-white/30 mt-1.5">All categories have budgets this month.</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1.5">Monthly limit ($)</label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 text-sm">$</span>
                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          placeholder="500"
                          className="w-full rounded-xl bg-white/[0.06] border border-white/[0.08] pl-8 pr-4 py-2.5 text-white text-sm placeholder-white/25 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                        />
                      </div>
                    </div>
                    {createError && <p className="text-red-400 text-xs">{createError}</p>}
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => { setShowForm(false); setCreateError(null); }}
                        className="flex-1 py-2.5 rounded-xl text-sm text-white/60 border border-white/[0.08] hover:bg-white/[0.05] transition-all"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={creating || !selectedCategoryId || !amount}
                        className="flex-1 py-2.5 rounded-xl font-medium text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm transition-all"
                      >
                        {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                        {creating ? "Adding…" : "Add Budget"}
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="rounded-2xl bg-white/[0.03] border border-white/[0.06] overflow-hidden"
          >
            <div className="px-5 pt-5 pb-3 flex items-center justify-between">
              <h2 className="text-xs font-semibold text-white/40 uppercase tracking-wider">
                {getMonthLabel(month)}
              </h2>
              {syncing && (
                <span className="flex items-center gap-1.5 text-[10px] text-white/30">
                  <RefreshCw className="w-3 h-3 animate-spin" /> Syncing…
                </span>
              )}
            </div>

            {loading && budgets.length === 0 ? (
              <div className="px-5 pb-6 flex items-center gap-2 text-white/40 text-sm">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading…
              </div>
            ) : budgets.length === 0 ? (
              <div className="px-5 pb-8 pt-3 text-center">
                <BarChart3 className="w-10 h-10 text-white/15 mx-auto mb-3" />
                <p className="text-white/50 text-sm font-medium mb-1">No budgets for this month</p>
                <p className="text-white/30 text-xs max-w-xs mx-auto leading-relaxed">
                  Add a budget above — e.g. <strong className="text-white/50">Food and Drink $400</strong>. As Plaid syncs your
                  transactions the bar fills green → yellow → red.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.05]">
                {budgets.map((b, i) => {
                  const meta = getCategoryMeta(b.name);
                  const pct = b.percentage;
                  const clampedPct = Math.min(pct, 100);
                  return (
                    <motion.div
                      key={b.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="px-5 py-4 group hover:bg-white/[0.02] transition-colors cursor-pointer"
                      onClick={() => router.push(`/budget/${b.categoryId}?month=${month}`)}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        {}
                        <div className={`w-9 h-9 rounded-xl ${meta.bg} flex items-center justify-center text-base shrink-0`}>
                          {meta.icon}
                        </div>

                        {}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium text-white truncate">{b.name}</span>
                            <StatusBadge pct={pct} />
                          </div>
                          <p className={`text-xs mt-0.5 ${meta.color}`}>
                            {fmt(b.spent)} spent · {fmt(Math.max(0, b.limit - b.spent))} left
                          </p>
                        </div>

                        {}
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs text-white/40 tabular-nums">{fmt(b.limit)}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleDelete(b.id);
                            }}
                            disabled={deletingId === b.id}
                            className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-50"
                            title="Delete budget"
                          >
                            {deletingId === b.id
                              ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              : <Trash2 className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      {}
                      <div className="h-2.5 rounded-full bg-white/[0.07] overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full ${progressColor(pct)} ${progressGlow(pct)}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${clampedPct}%` }}
                          transition={{ duration: 0.7, ease: "easeOut", delay: i * 0.05 }}
                        />
                      </div>

                      {pct > 100 && (
                        <p className="text-[10px] text-red-400/80 mt-1.5 flex items-center gap-1">
                          <AlertTriangle className="w-2.5 h-2.5" />
                          {fmt(b.spent - b.limit)} over budget
                        </p>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>

          {}
          {budgets.length > 1 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="rounded-xl bg-white/[0.03] border border-white/[0.06] px-5 py-4"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-white/40">Overall spending</span>
                <span className="text-xs text-white/60 tabular-nums">{Math.round(totalPct)}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${progressColor(totalPct)}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(totalPct, 100)}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
