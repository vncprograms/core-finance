'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Transaction } from '@/lib/storage';
import { parsePlaidDate, isSameCalendarMonth } from '@/lib/plaid-dates';

interface Account {
  id: string;
  name: string;
  type: string;
  subtype: string;
  balances: {
    available: number | null;
    current: number | null;
    iso_currency_code: string | null;
  };
}

interface FinancialDataContextValue {
  accounts: Account[];
  transactions: Transaction[];
  loading: boolean;
  error: string | null;
  totalBalance: number;
  checkingAccounts: Account[];
  savingsAccounts: Account[];
  creditAccounts: Account[];
  investmentAccounts: Account[];
  loanAccounts: Account[];
  totalAssets: number;
  totalLiabilities: number;
  monthlySpending: number;
  monthlyIncome: number;
  netCashFlow: number;
  netWorth: number;
  currentMonthTransactions: Transaction[];
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>;
  
  refreshData: () => void;
  
  refreshTransactionsFromPlaid: () => Promise<void>;
}

const FinancialDataContext = createContext<FinancialDataContextValue | null>(null);

const BALANCE_REFRESH_KEY = 'cf_last_balance_refresh';
const BALANCE_REFRESH_INTERVAL_MS = 15 * 60 * 1000;
const SYNC_INTERVAL_MS = 4 * 60 * 60 * 1000;

function resolveDisplayBalance(account: Account): number {
  const current = account.balances.current;
  const available = account.balances.available;
  if ((current === null || current === 0) && available !== null && available !== 0) return available;
  return current ?? available ?? 0;
}

export function FinancialDataProvider({ children }: { children: ReactNode }) {
  const { user, session } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAccounts = useCallback(async (refreshBalances = false) => {
    if (!user?.id || !session?.access_token) return;

    let shouldRefresh = refreshBalances;
    if (refreshBalances && typeof window !== 'undefined') {
      const lastRefresh = parseInt(localStorage.getItem(BALANCE_REFRESH_KEY) || '0', 10);
      if (Date.now() - lastRefresh < BALANCE_REFRESH_INTERVAL_MS) {
        shouldRefresh = false;
      }
    }

    const url = shouldRefresh ? '/api/plaid/accounts?refresh_balances=1' : '/api/plaid/accounts';
    return fetch(url, {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then(async (r) => {
        let data: { accounts?: Account[]; error?: string; details?: string } = {};
        try {
          data = await r.json();
        } catch {
          
        }
        if (!r.ok) {
          console.error('Accounts fetch failed:', r.status, data);
          setError(data.error || data.details || 'Failed to fetch accounts');
          setAccounts([]);
          return;
        }
        setAccounts(data.accounts || []);
        if (shouldRefresh && typeof window !== 'undefined') {
          localStorage.setItem(BALANCE_REFRESH_KEY, Date.now().toString());
        }
      })
      .catch(err => {
        console.error('Error fetching accounts:', err);
        setError('Failed to fetch accounts');
      });
  }, [user?.id, session?.access_token]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchTransactions = useCallback(async (syncFirst = false) => {
    if (!user?.id || !session?.access_token) return;

    const url = syncFirst ? '/api/plaid/transactions?sync=1' : '/api/plaid/transactions';
    return fetch(url, {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then(async (r) => {
        let data: { transactions?: Transaction[]; error?: string; details?: string } = {};
        try {
          data = await r.json();
        } catch {
          
        }
        if (!r.ok) {
          console.error('Transactions fetch failed:', r.status, data);
          setError(data.error || data.details || 'Failed to fetch transactions');
          setTransactions([]);
          return;
        }
        setError(null);
        setTransactions(data.transactions || []);
      })
      .catch(err => {
        console.error('Error fetching transactions:', err);
        setError('Failed to fetch transactions');
      });
  }, [user?.id, session?.access_token]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!user?.id || !session?.access_token) {
      if (!user?.id) setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        await fetchAccounts(true);
        await fetchTransactions(false);
        if (!cancelled) await fetchTransactions(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id, session?.access_token, fetchAccounts, fetchTransactions]);

  useEffect(() => {
    const handleFocus = () => {
      if (user?.id && session?.access_token) {
        fetchAccounts(true);
        fetchTransactions(true);
      }
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [user?.id, session?.access_token, fetchAccounts, fetchTransactions]);

  useEffect(() => {
    if (!user?.id || !session?.access_token) return;
    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        fetchAccounts(true);
        fetchTransactions(true);
      }
    }, SYNC_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [user?.id, session?.access_token, fetchAccounts, fetchTransactions]);

  const totalBalance = accounts.reduce((sum, a) => {
    const bal = resolveDisplayBalance(a);
    return sum + (a.type === 'credit' || a.type === 'loan' ? -Math.abs(bal) : bal);
  }, 0);

  const checkingAccounts = accounts.filter(a => a.subtype === 'checking');
  const savingsAccounts = accounts.filter(a => a.subtype === 'savings');
  const creditAccounts = accounts.filter(a => a.type === 'credit');
  const investmentAccounts = accounts.filter(a => a.type === 'investment');
  const loanAccounts = accounts.filter(a => a.type === 'loan');

  const totalAssets = accounts
    .filter(a => a.type === 'depository' || a.type === 'investment')
    .reduce((sum, a) => sum + resolveDisplayBalance(a), 0);
  const totalLiabilities = accounts
    .filter(a => a.type === 'credit' || a.type === 'loan')
    .reduce((sum, a) => sum + Math.abs(resolveDisplayBalance(a)), 0);

  const now = new Date();
  const currentMonthTransactions = transactions.filter(t => {
    const d = parsePlaidDate(t.date);
    return d != null && isSameCalendarMonth(d, now);
  });

  const monthlySpending = currentMonthTransactions
    .filter(t => t.amount > 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const monthlyIncome = currentMonthTransactions
    .filter(t => {
      if (t.amount >= 0) return false;
      const abs = Math.abs(t.amount);
      const cat = Array.isArray(t.category) && t.category.length > 0 ? t.category[0].toLowerCase() : '';
      if (cat.includes('income') || cat.includes('salary') || cat.includes('payroll') ||
          cat.includes('deposit') || cat.includes('transfer') || cat.includes('credit')) return true;
      if (abs < 10) return false;
      return abs > 50;
    })
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const netCashFlow = monthlyIncome - monthlySpending;
  const netWorth = totalBalance;

  const updateTransaction = useCallback(async (transactionId: string, updates: Partial<Transaction>) => {
    if (!session?.access_token) return;
    setTransactions(prev => prev.map(t => t.id === transactionId ? { ...t, ...updates } : t));
    try {
      const res = await fetch(`/api/plaid/transactions/${transactionId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });
      if (!res.ok) await fetchTransactions();
    } catch {
      await fetchTransactions();
    }
  }, [session?.access_token, fetchTransactions]);

  const refreshData = useCallback(() => {
    fetchAccounts();
    fetchTransactions();
  }, [fetchAccounts, fetchTransactions]);

  const refreshTransactionsFromPlaid = useCallback(async () => {
    await fetchTransactions(true);
  }, [fetchTransactions]);

  return (
    <FinancialDataContext.Provider value={{
      accounts, transactions, loading, error,
      totalBalance, checkingAccounts, savingsAccounts, creditAccounts,
      investmentAccounts, loanAccounts, totalAssets, totalLiabilities,
      monthlySpending, monthlyIncome, netCashFlow, netWorth,
      currentMonthTransactions, updateTransaction, refreshData, refreshTransactionsFromPlaid,
    }}>
      {children}
    </FinancialDataContext.Provider>
  );
}

export function useFinancialDataContext() {
  const ctx = useContext(FinancialDataContext);
  if (!ctx) throw new Error('useFinancialDataContext must be used within FinancialDataProvider');
  return ctx;
}
