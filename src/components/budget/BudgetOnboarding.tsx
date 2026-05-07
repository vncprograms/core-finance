"use client";
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  BarChart3,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Shield,
  Zap,
  RefreshCw,
  Check,
  X,
  CreditCard,
  PiggyBank,
} from "lucide-react";

interface IncomeData {
  averageMonthlyIncome: number;
  lowestMonth: number;
  highestMonth: number;
  variability: number;
  isUnstable: boolean;
  recommendedBudgetBase: number;
  monthlyBreakdown: { month: string; amount: number }[];
  recurringIncome: { name: string; frequency: number; averageAmount: number }[];
  totalMonthsAnalyzed: number;
}

interface SpendingCategory {
  name: string;
  totalSpent: number;
  monthlyAverage: number;
  transactionCount: number;
  suggestedBudget: number;
  isFixed: boolean;
}

interface Subscription {
  name: string;
  averageAmount: number;
  monthsPresent: number;
  category: string;
}

interface SpendingData {
  categories: SpendingCategory[];
  subscriptions: Subscription[];
  totalMonthlyExpenses: number;
  fixedExpenses: number;
  flexibleExpenses: number;
  monthsAnalyzed: number;
}

interface SuggestedBudget {
  category: string;
  suggestedLimit: number;
  monthlyAverage: number;
  isFixed: boolean;
  confidence: string;
}

interface AnalysisData {
  income: IncomeData;
  spending: SpendingData;
  suggestedBudgets: SuggestedBudget[];
  summary: {
    estimatedMonthlyIncome: number;
    totalMonthlyExpenses: number;
    fixedExpenses: number;
    flexibleExpenses: number;
    savingsCapacity: number;
    savingsRate: number;
    subscriptionCount: number;
    isConservativeMode: boolean;
  };
}

interface Props {
  onComplete: () => void;
  onSkip?: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  'Food and Drink': '#ff6b35',
  'Transportation': '#3b82f6',
  'Shopping': '#8b5cf6',
  'Entertainment': '#f59e0b',
  'Healthcare': '#ef4444',
  'Bills and Utilities': '#06b6d4',
  'Travel': '#10b981',
  'Other': '#6b7280',
};

const CATEGORY_ICONS: Record<string, string> = {
  'Food and Drink': 'Coffee',
  'Transportation': 'Car',
  'Shopping': 'ShoppingBag',
  'Entertainment': 'Gamepad2',
  'Healthcare': 'Heart',
  'Bills and Utilities': 'Home',
  'Travel': 'Plane',
  'Other': 'MoreHorizontal',
};

export function BudgetOnboarding({ onComplete, onSkip }: Props) {
  const { session } = useAuth();
  const [step, setStep] = useState(0); // 0=loading, 1=income, 2=spending, 3=review
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [confirmedIncome, setConfirmedIncome] = useState<number>(0);
  const [budgetEdits, setBudgetEdits] = useState<Record<string, number>>({});
  const [enabledCategories, setEnabledCategories] = useState<Set<string>>(new Set());
  const [creating, setCreating] = useState(false);

  const fetchAnalysis = useCallback(async () => {
    if (!session?.access_token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/budgets/analyze', {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (!res.ok) throw new Error('Failed to analyze transactions');
      const data: AnalysisData = await res.json();
      setAnalysis(data);
      setConfirmedIncome(data.income.recommendedBudgetBase);

      const edits: Record<string, number> = {};
      const enabled = new Set<string>();
      data.suggestedBudgets.forEach(s => {
        edits[s.category] = s.suggestedLimit;
        enabled.add(s.category);
      });
      setBudgetEdits(edits);
      setEnabledCategories(enabled);
      setStep(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  }, [session?.access_token]);

  useEffect(() => {
    fetchAnalysis();
  }, [fetchAnalysis]);

  const handleCreateBudgets = async () => {
    if (!session?.access_token || !analysis) return;
    setCreating(true);
    try {
      const currentMonth = new Date().toISOString().slice(0, 7);

      const catRes = await fetch('/api/budget-categories', {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      const catData = await catRes.json();
      const existingCategories: { id: string; name: string }[] = catData.categories || [];

      for (const [category, limit] of Object.entries(budgetEdits)) {
        if (!enabledCategories.has(category) || limit <= 0) continue;

        let catId = existingCategories.find(c => c.name === category)?.id;

        if (!catId) {
          const createRes = await fetch('/api/budget-categories', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${session.access_token}`,
            },
            body: JSON.stringify({
              name: category,
              description: '',
              icon: CATEGORY_ICONS[category] || 'DollarSign',
              color: CATEGORY_COLORS[category] || '#6B7280',
              isEssential: ['Food and Drink', 'Transportation', 'Bills and Utilities', 'Healthcare'].includes(category),
            }),
          });
          if (createRes.ok) {
            const newCat = await createRes.json();
            catId = newCat.id;
          }
        }

        if (!catId) continue;

        await fetch('/api/budgets', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            categoryId: catId,
            limit,
            month: currentMonth,
            spentAmount: 0,
            adjustForTravel: true,
          }),
        });
      }

      onComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create budgets');
    } finally {
      setCreating(false);
    }
  };

  const toggleCategory = (cat: string) => {
    setEnabledCategories(prev => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat); else next.add(cat);
      return next;
    });
  };

  const updateBudgetAmount = (cat: string, val: number) => {
    setBudgetEdits(prev => ({ ...prev, [cat]: val }));
  };

  const totalBudgeted = Object.entries(budgetEdits)
    .filter(([cat]) => enabledCategories.has(cat))
    .reduce((s, [, v]) => s + v, 0);
  const budgetVsIncome = confirmedIncome > 0 ? Math.round((totalBudgeted / confirmedIncome) * 100) : 0;

  const fmt = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-12 text-center">
        <RefreshCw className="w-10 h-10 text-blue-400 animate-spin mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">Analyzing Your Finances</h3>
        <p className="text-white/40 text-sm">Scanning your last 90 days of transactions...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.04] p-8 text-center">
        <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">Analysis Error</h3>
        <p className="text-white/50 text-sm mb-4">{error}</p>
        <button onClick={fetchAnalysis} className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-500 transition-colors">
          Try Again
        </button>
      </div>
    );
  }

  if (!analysis) return null;

  return (
    <div className="space-y-6">
      {}
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                step === s ? 'bg-blue-500 text-white' :
                step > s ? 'bg-emerald-500/20 text-emerald-400' :
                'bg-white/[0.06] text-white/30'
              }`}>
                {step > s ? <Check className="w-4 h-4" /> : s}
              </div>
              {s < 3 && <div className={`w-12 h-px ${step > s ? 'bg-emerald-500/40' : 'bg-white/[0.08]'}`} />}
            </div>
          ))}
        </div>
        {onSkip && (
          <button onClick={onSkip} className="text-white/30 hover:text-white/60 text-sm transition-colors">
            Skip Setup
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {}
        {step === 1 && (
          <motion.div key="income" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
            className="rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden">
            <div className="p-6 border-b border-white/[0.06]">
              <div className="flex items-center gap-3 mb-1">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white">Step 1: Your Income</h2>
                  <p className="text-white/40 text-sm">We analyzed {analysis.income.totalMonthsAnalyzed} month(s) of deposits</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {}
              <div className="text-center py-4">
                <p className="text-white/50 text-sm mb-2">We estimate your monthly income is</p>
                <div className="flex items-center justify-center gap-2">
                  <DollarSign className="w-8 h-8 text-emerald-400" />
                  <input
                    type="number"
                    value={confirmedIncome}
                    onChange={e => setConfirmedIncome(Number(e.target.value))}
                    className="text-4xl font-bold text-white bg-transparent border-b-2 border-emerald-500/40 focus:border-emerald-400 outline-none text-center w-48 transition-colors"
                  />
                </div>
                <p className="text-white/30 text-xs mt-2">You can adjust this amount</p>
              </div>

              {}
              {analysis.income.isUnstable && (
                <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/[0.06] border border-amber-500/20">
                  <Shield className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-amber-300 font-medium text-sm">Conservative Mode Activated</p>
                    <p className="text-white/40 text-xs mt-1">
                      Your income varies by {Math.round(analysis.income.variability * 100)}%. We&apos;re using your lowest recent month (${fmt(analysis.income.lowestMonth)}) as the budget base to keep you safe.
                    </p>
                  </div>
                </div>
              )}

              {}
              {analysis.income.monthlyBreakdown.length > 0 && (
                <div>
                  <p className="text-white/50 text-xs uppercase tracking-wider mb-3">Monthly Income History</p>
                  <div className="grid grid-cols-3 gap-2">
                    {analysis.income.monthlyBreakdown.map(m => (
                      <div key={m.month} className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                        <p className="text-white/40 text-xs">{new Date(m.month + '-01').toLocaleString('default', { month: 'short', year: '2-digit' })}</p>
                        <p className="text-white font-semibold text-sm">${fmt(m.amount)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {}
              {analysis.income.recurringIncome.length > 0 && (
                <div>
                  <p className="text-white/50 text-xs uppercase tracking-wider mb-3">Recurring Income Detected</p>
                  <div className="space-y-2">
                    {analysis.income.recurringIncome.slice(0, 5).map((inc, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-emerald-400" />
                          <span className="text-white text-sm capitalize">{inc.name}</span>
                        </div>
                        <span className="text-emerald-400 font-medium text-sm">${fmt(inc.averageAmount)}/mo</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-white/[0.06] flex justify-end">
              <button onClick={() => setStep(2)}
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl transition-colors text-sm">
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {}
        {step === 2 && (
          <motion.div key="spending" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
            className="rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden">
            <div className="p-6 border-b border-white/[0.06]">
              <div className="flex items-center gap-3 mb-1">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-violet-400" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white">Step 2: Your Spending</h2>
                  <p className="text-white/40 text-sm">Based on {analysis.spending.monthsAnalyzed} month(s) of transactions</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] text-center">
                  <p className="text-white/40 text-xs mb-1">Monthly Expenses</p>
                  <p className="text-white font-bold text-lg">${fmt(analysis.spending.totalMonthlyExpenses)}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] text-center">
                  <p className="text-white/40 text-xs mb-1">Fixed</p>
                  <p className="text-white font-bold text-lg">${fmt(analysis.spending.fixedExpenses)}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] text-center">
                  <p className="text-white/40 text-xs mb-1">Flexible</p>
                  <p className="text-white font-bold text-lg">${fmt(analysis.spending.flexibleExpenses)}</p>
                </div>
              </div>

              {}
              {analysis.spending.subscriptions.length > 0 && (
                <div>
                  <p className="text-white/50 text-xs uppercase tracking-wider mb-3">
                    <Zap className="w-3 h-3 inline mr-1" />
                    Recurring Subscriptions Detected ({analysis.spending.subscriptions.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {analysis.spending.subscriptions.map((sub, i) => (
                      <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-medium">
                        <CreditCard className="w-3 h-3" />
                        <span className="capitalize">{sub.name}</span>
                        <span className="text-white/30">${sub.averageAmount}/mo</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {}
              <div>
                <p className="text-white/50 text-xs uppercase tracking-wider mb-3">Category Spending (monthly avg)</p>
                <div className="space-y-2">
                  {analysis.spending.categories.map(cat => {
                    const pct = confirmedIncome > 0 ? (cat.monthlyAverage / confirmedIncome) * 100 : 0;
                    return (
                      <div key={cat.name} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                        <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: CATEGORY_COLORS[cat.name] || '#6b7280' }} />
                        <span className="text-white text-sm flex-1">{cat.name}</span>
                        <span className="text-white/50 text-xs">{pct.toFixed(0)}%</span>
                        <span className="text-white font-medium text-sm w-20 text-right">${fmt(cat.monthlyAverage)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-white/[0.06] flex justify-between">
              <button onClick={() => setStep(1)}
                className="flex items-center gap-2 px-5 py-2.5 bg-white/[0.04] hover:bg-white/[0.08] text-white/70 font-medium rounded-xl transition-colors text-sm border border-white/[0.08]">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={() => setStep(3)}
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl transition-colors text-sm">
                Set Budgets <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {}
        {step === 3 && (
          <motion.div key="review" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
            className="rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden">
            <div className="p-6 border-b border-white/[0.06]">
              <div className="flex items-center gap-3 mb-1">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white">Step 3: Review Your Budgets</h2>
                  <p className="text-white/40 text-sm">Adjust amounts, toggle categories on/off, then activate</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {}
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white/50 text-sm">Budget vs Income</span>
                  <span className={`text-sm font-semibold ${budgetVsIncome > 100 ? 'text-red-400' : budgetVsIncome > 85 ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {budgetVsIncome}% of income
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/[0.06]">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${budgetVsIncome > 100 ? 'bg-red-400' : budgetVsIncome > 85 ? 'bg-amber-400' : 'bg-emerald-400'}`}
                    style={{ width: `${Math.min(budgetVsIncome, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between mt-2 text-xs text-white/30">
                  <span>Total budgeted: ${fmt(totalBudgeted)}</span>
                  <span>Income: ${fmt(confirmedIncome)}</span>
                </div>
              </div>

              {budgetVsIncome > 100 && (
                <div className="flex items-start gap-3 p-3 rounded-xl bg-red-500/[0.06] border border-red-500/20">
                  <AlertTriangle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                  <p className="text-red-300 text-xs">Your total budgets exceed your estimated income. Consider reducing some amounts.</p>
                </div>
              )}

              {}
              <div className="space-y-2">
                {analysis.suggestedBudgets.map(s => {
                  const enabled = enabledCategories.has(s.category);
                  const amount = budgetEdits[s.category] || s.suggestedLimit;
                  return (
                    <div key={s.category}
                      className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                        enabled ? 'bg-white/[0.03] border-white/[0.08]' : 'bg-white/[0.01] border-white/[0.04] opacity-50'
                      }`}>
                      <button onClick={() => toggleCategory(s.category)}
                        className={`w-5 h-5 rounded flex items-center justify-center shrink-0 transition-colors ${
                          enabled ? 'bg-blue-500 text-white' : 'bg-white/[0.06] border border-white/[0.15]'
                        }`}>
                        {enabled && <Check className="w-3 h-3" />}
                      </button>
                      <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: CATEGORY_COLORS[s.category] || '#6b7280' }} />
                      <span className="text-white text-sm flex-1">{s.category}</span>
                      <span className="text-white/30 text-xs">avg ${fmt(s.monthlyAverage)}</span>
                      <div className="flex items-center gap-1">
                        <span className="text-white/40 text-sm">$</span>
                        <input
                          type="number"
                          value={amount}
                          onChange={e => updateBudgetAmount(s.category, Number(e.target.value))}
                          disabled={!enabled}
                          className="w-20 bg-white/[0.06] border border-white/[0.1] rounded-lg px-2 py-1.5 text-white text-sm text-right focus:outline-none focus:ring-1 focus:ring-blue-500/40 disabled:opacity-30"
                        />
                      </div>
                      {s.confidence === 'high' && <CheckCircle className="w-4 h-4 text-emerald-400/60 shrink-0" />}
                    </div>
                  );
                })}
              </div>

              {}
              <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-500/[0.06] border border-emerald-500/20">
                <div className="flex items-center gap-2">
                  <PiggyBank className="w-5 h-5 text-emerald-400" />
                  <span className="text-emerald-300 text-sm font-medium">Estimated Monthly Savings</span>
                </div>
                <span className={`text-lg font-bold ${confirmedIncome - totalBudgeted >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  ${fmt(confirmedIncome - totalBudgeted)}
                </span>
              </div>
            </div>

            <div className="p-4 border-t border-white/[0.06] flex justify-between">
              <button onClick={() => setStep(2)}
                className="flex items-center gap-2 px-5 py-2.5 bg-white/[0.04] hover:bg-white/[0.08] text-white/70 font-medium rounded-xl transition-colors text-sm border border-white/[0.08]">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={handleCreateBudgets} disabled={creating || enabledCategories.size === 0}
                className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium rounded-xl transition-colors text-sm">
                {creating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {creating ? 'Creating...' : `Activate ${enabledCategories.size} Budgets`}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
