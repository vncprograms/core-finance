"use client";
import { AuthGuard } from "@/components/AuthGuard";
import { useFinancialData } from "@/hooks/useFinancialData";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Filter, Download, Calendar, DollarSign, TrendingUp, TrendingDown,
  CreditCard, ArrowUpRight, ChevronDown, Check, Building2, X,
} from "lucide-react";
import { useState, useMemo, useCallback, useRef, useEffect } from "react";

const TRANSFER_KEYWORDS = [
  'transfer', 'xfer', 'zelle', 'venmo', 'paypal', 'cash app', 'cashapp',
  'wire', 'ach', 'internal transfer', 'account transfer', 'balance transfer',
];

function txnCategories(t: { category?: unknown }): string[] {
  const c = t.category;
  return Array.isArray(c) ? (c as string[]) : [];
}

function isTransfer(t: { category?: unknown; name?: string }): boolean {
  const cats = txnCategories(t).map((c: string) => c.toLowerCase());
  if (cats.some((c: string) => c.includes('transfer'))) return true;
  const name = (t.name || '').toLowerCase();
  return TRANSFER_KEYWORDS.some(k => name.includes(k));
}

function getMonthOptions() {
  const options: { value: string; label: string; short: string }[] = [];
  const now = new Date();
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    options.push({
      value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleString('default', { month: 'long', year: 'numeric' }),
      short: d.toLocaleString('default', { month: 'short', year: '2-digit' }),
    });
  }
  return options;
}

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

function IncomeAnalysisPanel({ transactions, accountFilter }: { transactions: any[]; accountFilter: Set<string> }) {
  const now = new Date();

  const monthlyData = useMemo(() => {
    const months: { key: string; label: string }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
        label: d.toLocaleString('default', { month: 'short' }),
      });
    }

    return months.map(({ key, label }) => {
      const [y, m] = key.split('-').map(Number);
      const txns = transactions.filter(t => {
        if (accountFilter.size > 0 && !accountFilter.has(t.account_id)) return false;
        if (isTransfer(t)) return false;
        const d = new Date(t.date);
        return d.getFullYear() === y && d.getMonth() + 1 === m;
      });
      const income = txns.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
      const expenses = txns.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
      return { key, label, income, expenses, net: income - expenses };
    });
  }, [transactions, accountFilter]);

  const avgIncome = monthlyData.reduce((s, m) => s + m.income, 0) / (monthlyData.filter(m => m.income > 0).length || 1);
  const avgExpenses = monthlyData.reduce((s, m) => s + m.expenses, 0) / (monthlyData.filter(m => m.expenses > 0).length || 1);
  const maxVal = Math.max(...monthlyData.map(m => Math.max(m.income, m.expenses)), 1);

  const currentKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const incomeSources = useMemo(() => {
    const sources: Record<string, number> = {};
    transactions
      .filter(t => {
        if (accountFilter.size > 0 && !accountFilter.has(t.account_id)) return false;
        if (isTransfer(t)) return false;
        if (t.amount >= 0) return false;
        const d = new Date(t.date);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        return key === currentKey;
      })
      .forEach(t => {
        const name = t.merchant_name || t.name || 'Other';
        sources[name] = (sources[name] || 0) + Math.abs(t.amount);
      });
    return Object.entries(sources)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [transactions, accountFilter, currentKey]);

  const thisMonthData = monthlyData[monthlyData.length - 1];
  const prevMonthData = monthlyData[monthlyData.length - 2];
  const incomeChange = prevMonthData?.income > 0
    ? ((thisMonthData.income - prevMonthData.income) / prevMonthData.income) * 100
    : 0;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      {}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Avg Monthly Income', value: fmt(avgIncome), color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'Avg Monthly Expenses', value: fmt(avgExpenses), color: 'text-red-400', bg: 'bg-red-500/10' },
          { label: 'MoM Income Change', value: `${incomeChange >= 0 ? '+' : ''}${incomeChange.toFixed(1)}%`, color: incomeChange >= 0 ? 'text-emerald-400' : 'text-red-400', bg: incomeChange >= 0 ? 'bg-emerald-500/10' : 'bg-red-500/10' },
        ].map(s => (
          <div key={s.label} className={`rounded-xl border border-white/[0.07] ${s.bg} p-4`}>
            <p className={`text-base font-semibold tabular-nums ${s.color}`}>{s.value}</p>
            <p className="text-[11px] text-white/35 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {}
      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
        <p className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-4">Income vs Expenses — Last 6 Months</p>
        <div className="flex items-end gap-3 h-36">
          {monthlyData.map(m => (
            <div key={m.key} className="flex-1 flex flex-col items-center gap-1">
              <div className="w-full flex gap-1 items-end" style={{ height: '112px' }}>
                {}
                <div className="flex-1 flex flex-col justify-end">
                  <div
                    className="w-full rounded-t-sm bg-emerald-500/50 hover:bg-emerald-500/70 transition-colors"
                    style={{ height: `${(m.income / maxVal) * 100}%`, minHeight: m.income > 0 ? 3 : 0 }}
                    title={`Income: ${fmt(m.income)}`}
                  />
                </div>
                {}
                <div className="flex-1 flex flex-col justify-end">
                  <div
                    className="w-full rounded-t-sm bg-red-500/40 hover:bg-red-500/60 transition-colors"
                    style={{ height: `${(m.expenses / maxVal) * 100}%`, minHeight: m.expenses > 0 ? 3 : 0 }}
                    title={`Expenses: ${fmt(m.expenses)}`}
                  />
                </div>
              </div>
              <span className="text-[9px] text-white/30">{m.label}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-4 mt-3">
          <span className="flex items-center gap-1.5 text-[10px] text-white/40"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/50 inline-block" />Income</span>
          <span className="flex items-center gap-1.5 text-[10px] text-white/40"><span className="w-2.5 h-2.5 rounded-sm bg-red-500/40 inline-block" />Expenses</span>
          <span className="text-[10px] text-white/25 ml-auto">Excludes transfers</span>
        </div>
      </div>

      {}
      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
        <p className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3">Net Flow by Month</p>
        <div className="space-y-2.5">
          {monthlyData.map(m => {
            const isPositive = m.net >= 0;
            return (
              <div key={m.key} className="flex items-center gap-3">
                <span className="text-[11px] text-white/40 w-8 shrink-0">{m.label}</span>
                <div className="flex-1 h-2 rounded-full bg-white/[0.06] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${isPositive ? 'bg-emerald-500/60' : 'bg-red-500/50'}`}
                    style={{ width: `${Math.min(100, (Math.abs(m.net) / maxVal) * 100)}%` }}
                  />
                </div>
                <span className={`text-[11px] font-medium tabular-nums w-24 text-right shrink-0 ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                  {isPositive ? '+' : ''}{fmt(m.net)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {}
      {incomeSources.length > 0 && (
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
          <p className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3">
            Top Income Sources — {new Date(now.getFullYear(), now.getMonth()).toLocaleString('default', { month: 'long' })}
          </p>
          <div className="space-y-2.5">
            {incomeSources.map(([name, amount]) => (
              <div key={name} className="flex items-center justify-between">
                <span className="text-sm text-white/70 truncate flex-1 mr-4">{name}</span>
                <span className="text-sm font-semibold text-emerald-400 tabular-nums shrink-0">{fmt(amount)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default function TransactionsPage() {
  const { transactions, accounts, loading, error, updateTransaction, refreshTransactionsFromPlaid } = useFinancialData();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  const [showEditForm, setShowEditForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'transactions' | 'income'>('transactions');
  
  const [hideTransfers, setHideTransfers] = useState(false);
  const [syncingFromBank, setSyncingFromBank] = useState(false);

  const [selectedAccounts, setSelectedAccounts] = useState<Set<string>>(new Set());
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const accountDropdownRef = useRef<HTMLDivElement>(null);

  const monthOptions = useMemo(() => getMonthOptions(), []);
  const [selectedMonths, setSelectedMonths] = useState<Set<string>>(new Set());

  const [merchantPrompt, setMerchantPrompt] = useState<{ merchantName: string; category: string; matchCount: number } | null>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (accountDropdownRef.current && !accountDropdownRef.current.contains(e.target as Node)) {
        setShowAccountDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const accountMap = useMemo(() => {
    const map = new Map<string, { name: string; type: string; subtype: string }>();
    accounts.forEach(a => map.set(a.id, { name: a.name, type: a.type, subtype: a.subtype }));
    return map;
  }, [accounts]);

  const toggleAccount = (id: string) => {
    setSelectedAccounts(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleMonth = (m: string) => {
    setSelectedMonths(prev => {
      const next = new Set(prev);
      next.has(m) ? next.delete(m) : next.add(m);
      return next;
    });
  };

  const filteredTransactions = useMemo(() => {
    let filtered = transactions;

    if (selectedAccounts.size > 0) filtered = filtered.filter(t => selectedAccounts.has(t.account_id));

    if (selectedMonths.size > 0) {
      filtered = filtered.filter(t => {
        const d = new Date(t.date);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        return selectedMonths.has(key);
      });
    }

    if (hideTransfers) filtered = filtered.filter(t => !isTransfer(t));

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter(t =>
        (t.name || '').toLowerCase().includes(q) ||
        txnCategories(t).some((c: string) => c.toLowerCase().includes(q))
      );
    }

    if (filterType !== 'all') {
      filtered = filtered.filter(t => filterType === 'income' ? t.amount < 0 : t.amount > 0);
    }

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'date': return new Date(b.date).getTime() - new Date(a.date).getTime();
        case 'amount': return Math.abs(b.amount) - Math.abs(a.amount);
        case 'name': return a.name.localeCompare(b.name);
        default: return 0;
      }
    });
  }, [transactions, selectedAccounts, selectedMonths, hideTransfers, searchTerm, filterType, sortBy]);

  const { displayIncome, displayExpenses, displayNetFlow } = useMemo(() => {
    let txns = transactions;
    if (selectedAccounts.size > 0) txns = txns.filter(t => selectedAccounts.has(t.account_id));
    if (selectedMonths.size > 0) {
      txns = txns.filter(t => {
        const d = new Date(t.date);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        return selectedMonths.has(key);
      });
    }
    if (hideTransfers) txns = txns.filter(t => !isTransfer(t));
    const income = txns.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
    const expenses = txns.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
    return { displayIncome: income, displayExpenses: expenses, displayNetFlow: income - expenses };
  }, [transactions, selectedAccounts, selectedMonths, hideTransfers]);

  const handleEditTransaction = (t: any) => { setEditingTransaction(t); setShowEditForm(true); };
  const handleCancelEdit = () => { setShowEditForm(false); setEditingTransaction(null); };

  const handleCategorizeTransaction = useCallback((transaction: any, category: string) => {
    if (!category) return;
    updateTransaction(transaction.id, { category: [category] });
    const key = (transaction.merchant_name || transaction.name).toLowerCase().trim();
    const matches = transactions.filter(t => t.id !== transaction.id && (t.merchant_name || t.name).toLowerCase().trim() === key && txnCategories(t)[0] !== category);
    if (matches.length > 0) setMerchantPrompt({ merchantName: transaction.merchant_name || transaction.name, category, matchCount: matches.length });
  }, [transactions, updateTransaction]);

  const handleApplyToAllMerchant = useCallback(() => {
    if (!merchantPrompt) return;
    const key = merchantPrompt.merchantName.toLowerCase().trim();
    transactions.forEach(t => {
      if ((t.merchant_name || t.name).toLowerCase().trim() === key && txnCategories(t)[0] !== merchantPrompt.category)
        updateTransaction(t.id, { category: [merchantPrompt.category] });
    });
    setMerchantPrompt(null);
  }, [merchantPrompt, transactions, updateTransaction]);

  const handleSaveTransaction = (u: any) => {
    updateTransaction(u.id, { name: u.name, amount: u.amount, category: u.category, date: u.date, merchant_name: u.merchant_name });
    setShowEditForm(false);
    setEditingTransaction(null);
  };

  const handlePlaidSync = async () => {
    setSyncingFromBank(true);
    try {
      await refreshTransactionsFromPlaid();
    } finally {
      setSyncingFromBank(false);
    }
  };

  const handleExport = (format: 'csv' | 'json') => {
    const headers = ['Date', 'Name', 'Amount', 'Category', 'Merchant', 'Account'];
    if (format === 'csv') {
      const rows = filteredTransactions.map(t => [t.date, t.name, t.amount, txnCategories(t).join('; '), t.merchant_name || '', accountMap.get(t.account_id)?.name || '']);
      const csv = [headers, ...rows].map(r => r.map(f => `"${f}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'transactions.csv'; a.click();
    } else {
      const json = JSON.stringify(filteredTransactions, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'transactions.json'; a.click();
    }
  };

  const accountFilterLabel = selectedAccounts.size === 0 ? 'All Accounts' : selectedAccounts.size === 1 ? accountMap.get([...selectedAccounts][0])?.name || '1 Account' : `${selectedAccounts.size} Accounts`;

  const hiddenByTransferFilter =
    transactions.length > 0 &&
    hideTransfers &&
    filteredTransactions.length === 0 &&
    !searchTerm &&
    filterType === 'all' &&
    selectedAccounts.size === 0 &&
    selectedMonths.size === 0;

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-indigo-500/30 border-t-indigo-500" />
        <p className="text-white/50 text-sm">Loading transactions...</p>
      </div>
    </div>
  );

  return (
    <AuthGuard>
      <div className="min-h-screen px-4 sm:px-6 py-8">
        <div className="mx-auto max-w-5xl space-y-6">

          {}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-start">
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">Transactions</h1>
              <p className="text-white/40 text-sm mt-0.5">View and manage your financial transactions</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePlaidSync}
                disabled={syncingFromBank}
                className="inline-flex items-center gap-2 rounded-xl border border-indigo-500/35 bg-indigo-500/15 px-3.5 py-2 text-sm font-medium text-indigo-200 transition-all hover:bg-indigo-500/25 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {syncingFromBank ? (
                  <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-indigo-300/40 border-t-indigo-200" />
                ) : null}
                {syncingFromBank ? 'Syncing…' : 'Sync from bank'}
              </button>
              <div className="relative group">
                <button className="p-2.5 bg-white/[0.05] hover:bg-white/[0.08] border border-white/[0.08] rounded-xl transition-all">
                  <Download className="w-4 h-4 text-white/60" />
                </button>
                <div className="absolute right-0 top-full mt-2 w-44 bg-zinc-900/95 backdrop-blur-xl border border-white/15 rounded-xl shadow-xl opacity-0 group-hover:opacity-100 transition-all z-10">
                  <div className="p-1.5">
                    {(['csv', 'json'] as const).map(f => (
                      <button key={f} onClick={() => handleExport(f)} className="w-full text-left px-3 py-2 text-sm text-white/70 hover:text-white hover:bg-white/[0.08] rounded-lg transition-all">
                        Export as {f.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-100/90">
              <span className="font-medium">Could not load data.</span>{' '}
              <span className="text-amber-100/70">{error}</span>
              {' '}
              <button type="button" onClick={handlePlaidSync} className="font-semibold text-amber-200 underline decoration-amber-400/50 underline-offset-2 hover:text-white">
                Try again
              </button>
            </div>
          )}

          {}
          <div className="flex items-center gap-1 border-b border-white/[0.06] pb-0">
            {(['transactions', 'income'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-all ${activeTab === tab ? 'text-white border-b-2 border-indigo-500' : 'text-white/45 hover:text-white/70'}`}
              >
                {tab === 'income' ? 'Income Analysis' : 'Transactions'}
              </button>
            ))}
          </div>

          {}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-3.5 h-3.5 text-white/35" />
              <span className="text-[11px] text-white/35 uppercase tracking-widest">Filter by month</span>
              {selectedMonths.size > 0 && (
                <button onClick={() => setSelectedMonths(new Set())} className="text-[11px] text-white/40 hover:text-white/70 ml-auto transition-colors">
                  Clear
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {monthOptions.map(opt => {
                const active = selectedMonths.has(opt.value);
                return (
                  <button
                    key={opt.value}
                    onClick={() => toggleMonth(opt.value)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-all ${
                      active
                        ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300'
                        : 'bg-white/[0.04] border-white/[0.08] text-white/45 hover:text-white/70 hover:bg-white/[0.07]'
                    }`}
                  >
                    {opt.short}
                  </button>
                );
              })}
            </div>
            {selectedMonths.size > 0 && (
              <p className="text-[11px] text-white/30 mt-1.5">
                Showing {selectedMonths.size} month{selectedMonths.size > 1 ? 's' : ''} selected
              </p>
            )}
          </div>

          {activeTab === 'income' ? (
            <IncomeAnalysisPanel transactions={transactions} accountFilter={selectedAccounts} />
          ) : (
            <>
              {}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Income', value: fmt(displayIncome), icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                  { label: 'Expenses', value: fmt(displayExpenses), icon: TrendingDown, color: 'text-red-400', bg: 'bg-red-500/10' },
                  { label: 'Net Flow', value: (displayNetFlow >= 0 ? '+' : '') + fmt(displayNetFlow), icon: DollarSign, color: displayNetFlow >= 0 ? 'text-emerald-400' : 'text-red-400', bg: displayNetFlow >= 0 ? 'bg-emerald-500/10' : 'bg-red-500/10' },
                ].map((s, i) => (
                  <motion.div key={s.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-4">
                    <div className={`inline-flex w-7 h-7 rounded-lg ${s.bg} items-center justify-center mb-2.5`}>
                      <s.icon className={`w-3.5 h-3.5 ${s.color}`} />
                    </div>
                    <p className={`text-sm font-semibold tabular-nums ${s.color}`}>{s.value}</p>
                    <p className="text-[10px] text-white/30 mt-0.5">{s.label}{hideTransfers ? ' · excl. transfers' : ''}</p>
                  </motion.div>
                ))}
              </div>

              {}
              <div className="space-y-3">
                {}
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                    <input
                      type="text" placeholder="Search transactions…" value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 bg-white/[0.05] border border-white/[0.08] rounded-xl text-white placeholder-white/30 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
                    />
                  </div>
                  <select value={filterType} onChange={e => setFilterType(e.target.value)}
                    className="px-3.5 py-2.5 bg-white/[0.05] border border-white/[0.08] rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
                    style={{ colorScheme: 'dark' }}>
                    <option value="all">All</option>
                    <option value="income">Income only</option>
                    <option value="expense">Expenses only</option>
                  </select>
                  <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                    className="px-3.5 py-2.5 bg-white/[0.05] border border-white/[0.08] rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
                    style={{ colorScheme: 'dark' }}>
                    <option value="date">Sort: Date</option>
                    <option value="amount">Sort: Amount</option>
                    <option value="name">Sort: Name</option>
                  </select>
                </div>

                {}
                <div className="flex flex-wrap items-center gap-2.5">
                  {}
                  <div className="relative" ref={accountDropdownRef}>
                    <button onClick={() => setShowAccountDropdown(!showAccountDropdown)}
                      className="flex items-center gap-2 px-3.5 py-2.5 bg-white/[0.05] border border-white/[0.08] rounded-xl text-white text-sm hover:bg-white/[0.08] transition-all">
                      <Building2 className="w-3.5 h-3.5 text-white/40" />
                      <span className="text-sm truncate max-w-[140px]">{accountFilterLabel}</span>
                      <ChevronDown className={`w-3.5 h-3.5 text-white/40 transition-transform ${showAccountDropdown ? 'rotate-180' : ''}`} />
                    </button>
                    <AnimatePresence>
                      {showAccountDropdown && (
                        <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                          className="absolute top-full left-0 mt-1.5 w-64 bg-zinc-900/95 backdrop-blur-xl border border-white/15 rounded-xl shadow-2xl z-20">
                          <div className="p-1.5 border-b border-white/[0.07]">
                            <button onClick={() => setSelectedAccounts(new Set())}
                              className="w-full text-left px-3 py-2 text-sm text-white/60 hover:bg-white/[0.08] rounded-lg flex items-center gap-2">
                              {selectedAccounts.size === 0 ? <Check className="w-3.5 h-3.5 text-indigo-400" /> : <span className="w-3.5 h-3.5" />}
                              All Accounts
                            </button>
                          </div>
                          <div className="p-1.5 max-h-56 overflow-y-auto">
                            {accounts.map(a => (
                              <button key={a.id} onClick={() => toggleAccount(a.id)}
                                className="w-full text-left px-3 py-2 text-sm text-white hover:bg-white/[0.08] rounded-lg flex items-center gap-2">
                                {selectedAccounts.has(a.id) ? <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0" /> : <span className="w-3.5 h-3.5 border border-white/20 rounded shrink-0" />}
                                <span className="truncate">{a.name}</span>
                                <span className="text-white/25 text-xs ml-auto">{a.subtype}</span>
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {}
                  <button
                    onClick={() => setHideTransfers(!hideTransfers)}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-sm transition-all ${
                      hideTransfers
                        ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300'
                        : 'bg-white/[0.04] border-white/[0.08] text-white/45 hover:bg-white/[0.07]'
                    }`}
                  >
                    <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${hideTransfers ? 'bg-indigo-500 border-indigo-500' : 'border-white/30'}`}>
                      {hideTransfers && <svg width="8" height="8" viewBox="0 0 8 8" fill="none"><path d="M1.5 4l2 2 3-3" stroke="white" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                    </span>
                    Hide transfers
                  </button>

                  {}
                  {selectedAccounts.size > 0 && (
                    <button onClick={() => setSelectedAccounts(new Set())}
                      className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-500/15 text-indigo-300 text-xs rounded-full border border-indigo-400/30 hover:bg-indigo-500/25 transition-all">
                      {accountFilterLabel} <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              {}
              <div className="rounded-2xl border border-white/[0.07] overflow-hidden">
                <div className="px-5 py-3 bg-white/[0.02] border-b border-white/[0.06] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-white/35" />
                    <span className="text-xs font-semibold text-white/35 uppercase tracking-wider">Transactions</span>
                  </div>
                  <span className="text-xs text-white/25">{filteredTransactions.length} result{filteredTransactions.length !== 1 ? 's' : ''}</span>
                </div>

                {filteredTransactions.length === 0 ? (
                  <div className="text-center py-14 px-4">
                    <CreditCard className="w-8 h-8 text-white/10 mx-auto mb-3" />
                    <p className="text-sm font-medium text-white/50 mb-1">No transactions found</p>
                    <p className="text-xs text-white/25 max-w-xs mx-auto">
                      {hiddenByTransferFilter
                        ? 'Every transaction is being treated as a transfer. Turn off “Hide transfers” to see them.'
                        : searchTerm || filterType !== 'all' || selectedAccounts.size > 0 || selectedMonths.size > 0 || hideTransfers
                          ? 'Try adjusting your filters or sync again.'
                          : accounts.length === 0
                            ? 'Connect your bank on the Accounts page to import transactions.'
                            : transactions.length === 0
                              ? 'No transactions in your account yet. Use “Sync from bank” — Plaid can take a minute after you first connect.'
                              : 'Try adjusting your filters'}
                    </p>
                    {accounts.length > 0 && transactions.length === 0 && (
                      <button
                        type="button"
                        onClick={handlePlaidSync}
                        disabled={syncingFromBank}
                        className="mt-4 rounded-lg border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white/80 hover:bg-white/[0.1] disabled:opacity-50"
                      >
                        {syncingFromBank ? 'Syncing…' : 'Sync from bank'}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="divide-y divide-white/[0.05]">
                    {filteredTransactions.map((t, i) => {
                      const isIncome = t.amount < 0;
                      const amountColor = isIncome ? 'text-emerald-400' : 'text-white/75';
                      const cat = txnCategories(t)[0] || 'Other';
                      const ICONS: Record<string, string> = {
                        'Food and Drink': '🍔', 'Restaurants': '🍔', 'Groceries': '🛒',
                        'Transportation': '🚗', 'Shopping': '🛍️', 'Entertainment': '🎮',
                        'Healthcare': '❤️', 'Travel': '✈️', 'Bills and Utilities': '🏠',
                        'Financial': '💰', 'Income': '💵', 'Transfer': '↔️', 'Other': '📦',
                      };
                      return (
                        <motion.div key={t.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(i * 0.015, 0.25) }}
                          className="flex items-center gap-3 px-4 py-3.5 hover:bg-white/[0.025] transition-colors group">
                          <div className={`w-8 h-8 rounded-xl ${isIncome ? 'bg-emerald-500/15' : 'bg-white/[0.06]'} flex items-center justify-center shrink-0 text-sm`}>
                            {isIncome ? <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" /> : (ICONS[cat] || '💳')}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">{t.name}</p>
                            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                              <span className="text-[10px] text-white/30 bg-white/[0.04] px-1.5 py-0.5 rounded">{cat}</span>
                              <span className="text-[10px] text-white/20">
                                {new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                              </span>
                              {accountMap.get(t.account_id)?.name && (
                                <span className="text-[10px] text-white/15 hidden sm:inline truncate max-w-[100px]">· {accountMap.get(t.account_id)?.name}</span>
                              )}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <p className={`text-sm font-semibold tabular-nums ${amountColor}`}>
                              {isIncome ? '+' : '-'}${Math.abs(t.amount).toFixed(2)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                            <button onClick={() => handleEditTransaction(t)}
                              className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] text-white/40 hover:text-white transition-all" title="Edit">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <select onChange={e => handleCategorizeTransaction(t, e.target.value)} value={txnCategories(t)[0] || ''}
                              className="px-2 py-1 bg-white/[0.06] border border-white/[0.08] rounded-lg text-white text-xs focus:outline-none max-w-[120px]"
                              style={{ colorScheme: 'dark' }}>
                              <option value="">Re-categorize…</option>
                              {['Food and Drink','Shopping','Transportation','Entertainment','Healthcare','Bills and Utilities','Income','Transfer','Financial','Travel','Other'].map(o => (
                                <option key={o} value={o}>{o}</option>
                              ))}
                            </select>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {}
      <AnimatePresence>
        {merchantPrompt && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4">
            <div className="bg-zinc-900/95 backdrop-blur-xl border border-indigo-400/30 rounded-xl shadow-2xl p-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-indigo-500/20 flex items-center justify-center shrink-0">
                  <Filter className="w-4 h-4 text-indigo-400" />
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm font-medium">
                    Apply &ldquo;{merchantPrompt.category}&rdquo; to all{' '}
                    <span className="text-indigo-300">{merchantPrompt.merchantName}</span> transactions?
                  </p>
                  <p className="text-white/40 text-xs mt-0.5">{merchantPrompt.matchCount} other transaction{merchantPrompt.matchCount !== 1 ? 's' : ''} found</p>
                  <div className="flex gap-2 mt-2.5">
                    <button onClick={handleApplyToAllMerchant} className="px-3 py-1.5 bg-indigo-500/25 text-indigo-300 text-xs font-medium rounded-lg border border-indigo-400/30 hover:bg-indigo-500/35 transition-all">Apply to All</button>
                    <button onClick={() => setMerchantPrompt(null)} className="px-3 py-1.5 bg-white/[0.05] text-white/50 text-xs font-medium rounded-lg border border-white/[0.08] hover:bg-white/[0.08] transition-all">Skip</button>
                  </div>
                </div>
                <button onClick={() => setMerchantPrompt(null)} className="text-white/25 hover:text-white/50 transition-colors"><X className="w-4 h-4" /></button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {}
      {showEditForm && editingTransaction && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-[400px] rounded-2xl border border-white/[0.1] bg-zinc-950/95 backdrop-blur-xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-semibold text-white">Edit Transaction</h2>
              <button onClick={handleCancelEdit} className="p-1.5 rounded-lg hover:bg-white/[0.08] text-white/40 transition-all"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={e => {
              e.preventDefault();
              const fd = new FormData(e.target as HTMLFormElement);
              handleSaveTransaction({ ...editingTransaction, name: fd.get('name'), amount: parseFloat(fd.get('amount') as string), category: [fd.get('category')], date: fd.get('date'), merchant_name: fd.get('merchant_name') });
            }} className="space-y-3">
              {[{ label: 'Name', name: 'name', type: 'text', val: editingTransaction.name, req: true },
                { label: 'Amount', name: 'amount', type: 'number', val: editingTransaction.amount, req: true },
                { label: 'Date', name: 'date', type: 'date', val: editingTransaction.date, req: true },
                { label: 'Merchant', name: 'merchant_name', type: 'text', val: editingTransaction.merchant_name || '', req: false },
              ].map(f => (
                <div key={f.name}>
                  <label className="block text-xs font-medium text-white/50 mb-1.5">{f.label}</label>
                  <input name={f.name} type={f.type} defaultValue={f.val} required={f.req} step={f.name === 'amount' ? '0.01' : undefined}
                    className="w-full px-3.5 py-2.5 bg-white/[0.05] border border-white/[0.09] rounded-xl text-white text-sm placeholder-white/25 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all" />
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-white/50 mb-1.5">Category</label>
                <select name="category" defaultValue={txnCategories(editingTransaction)[0] || ''}
                  className="w-full px-3.5 py-2.5 bg-white/[0.05] border border-white/[0.09] rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
                  style={{ colorScheme: 'dark' }}>
                  {['Food and Drink','Shopping','Transportation','Entertainment','Healthcare','Bills and Utilities','Income','Transfer','Financial','Travel','Other'].map(o => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2.5 pt-1">
                <button type="button" onClick={handleCancelEdit} className="flex-1 py-2.5 rounded-xl text-sm text-white/50 border border-white/[0.09] hover:bg-white/[0.05] transition-all">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-slate-900 bg-white hover:bg-white/95 transition-all">Save</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AuthGuard>
  );
}
