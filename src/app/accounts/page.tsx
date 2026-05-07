'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { PlaidLink } from '@/components/PlaidLink';
import { Button } from '@/components/ui/Button';
import { 
  Plus, 
  Trash2, 
  RefreshCw, 
  Shield, 
  Building2, 
  CreditCard, 
  Wallet, 
  Landmark,
  PiggyBank,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  ExternalLink,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotifications } from '@/contexts/NotificationContext';


const ACCOUNT_TYPE_META: Record<string, {
  icon: React.ElementType;
  color: string;
  bgColor: string;
  borderColor: string;
  label: string;
  subtypes?: Record<string, string>;
}> = {
  depository: {
    icon: Building2,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/20',
    label: 'Bank Account',
    subtypes: { checking: 'Checking', savings: 'Savings', 'money market': 'Money Market', cd: 'CD', 'cash management': 'Cash Mgmt' },
  },
  credit: {
    icon: CreditCard,
    color: 'text-violet-400',
    bgColor: 'bg-violet-500/10',
    borderColor: 'border-violet-500/20',
    label: 'Credit Card',
  },
  loan: {
    icon: Wallet,
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/20',
    label: 'Loan',
  },
  investment: {
    icon: TrendingUp,
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-500/10',
    borderColor: 'border-emerald-500/20',
    label: 'Investment',
  },
  other: {
    icon: Landmark,
    color: 'text-zinc-400',
    bgColor: 'bg-zinc-500/10',
    borderColor: 'border-zinc-500/20',
    label: 'Other',
  },
};


const CLEARBIT_DOMAINS: Record<string, string> = {
  chase: 'chase.com',
  'bank of america': 'bankofamerica.com',
  'bofa': 'bankofamerica.com',
  'wells fargo': 'wellsfargo.com',
  discover: 'discover.com',
  'discover bank': 'discover.com',
  'capital one': 'capitalone.com',
  citi: 'citi.com',
  citibank: 'citi.com',
  'american express': 'americanexpress.com',
  amex: 'americanexpress.com',
  pnc: 'pnc.com',
  ally: 'ally.com',
  'ally bank': 'ally.com',
  'us bank': 'usbank.com',
  'td bank': 'td.com',
  schwab: 'schwab.com',
  'charles schwab': 'schwab.com',
  fidelity: 'fidelity.com',
  vanguard: 'vanguard.com',
  usaa: 'usaa.com',
  'navy federal': 'navyfederal.org',
  sofi: 'sofi.com',
  marcus: 'marcus.com',
  synchrony: 'synchrony.com',
  barclays: 'barclays.com',
  hsbc: 'us.hsbc.com',
  'goldman sachs': 'goldmansachs.com',
  'morgan stanley': 'morganstanley.com',
  'first republic': 'firstrepublic.com',
  truist: 'truist.com',
  'huntington bank': 'huntington.com',
  'key bank': 'key.com',
  'fifth third': '53.com',
  'regions bank': 'regions.com',
  'm&t bank': 'mtb.com',
  'citizens bank': 'citizensbank.com',
  'capital one bank': 'capitalone.com',
  'column': 'column.com',
  'column bank': 'column.com',
  'chime': 'chime.com',
  'current': 'current.com',
  'dave': 'dave.com',
  'varo': 'varomoney.com',
  'cash app': 'cash.app',
  'paypal': 'paypal.com',
  'venmo': 'venmo.com',
  'robinhood': 'robinhood.com',
  'webull': 'webull.com',
  'betterment': 'betterment.com',
  'wealthfront': 'wealthfront.com',
  'acorns': 'acorns.com',
  'credit karma': 'creditkarma.com',
  'affirm': 'affirm.com',
  'apple card': 'apple.com',
  'goldman sachs bank': 'goldmansachs.com',
  'sallie mae': 'salliemae.com',
  'navient': 'navient.com',
};


function guessClearbitDomain(institutionName: string): string | null {
  const lower = institutionName.toLowerCase().trim();
  for (const [key, domain] of Object.entries(CLEARBIT_DOMAINS)) {
    if (lower.includes(key)) return domain;
  }
  const slug = lower
    .replace(/\s+(bank|bancorp|financial|credit union|na|n\.?a\.?|inc\.?|corp\.?|llc\.?)$/i, '')
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9]/g, '');
  if (slug.length >= 2) return `${slug}.com`;
  return null;
}


interface AccountData {
  id: string;
  name: string;
  official_name?: string;
  type: string;
  subtype: string;
  mask?: string;
  institution_name?: string;
  institution_logo?: string;
  institution_color?: string;
  created_at?: string;
  last_synced?: string;
  balances: {
    available: number | null;
    current: number | null;
    iso_currency_code: string;
  };
}

interface InstitutionGroup {
  name: string;
  logo: string | null;
  color: string | null;
  accounts: AccountData[];
  totalBalance: number;
}


function formatCurrency(value: number | null | undefined): string {
  const v = value ?? 0;
  return v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function resolveBalance(account: AccountData): number {
  const c = account.balances.current;
  const a = account.balances.available;
  if ((c === null || c === 0) && a !== null && a !== 0) return a;
  return c ?? a ?? 0;
}

function getTypeMeta(type: string) {
  return ACCOUNT_TYPE_META[type.toLowerCase()] || ACCOUNT_TYPE_META.other;
}

function getSubtypeLabel(type: string, subtype: string): string {
  const meta = getTypeMeta(type);
  if (meta.subtypes && subtype) {
    return meta.subtypes[subtype.toLowerCase()] || subtype.replace(/_/g, ' ');
  }
  return subtype ? subtype.replace(/_/g, ' ') : '';
}

function getLogoSrc(account: AccountData): string | null {
  if (account.institution_logo) {
    const logo = account.institution_logo;
    if (logo.startsWith('data:')) return logo;
    if (logo.startsWith('http')) return logo;
    if (logo.startsWith('PHN2Z') || logo.startsWith('PD94b')) {
      return `data:image/svg+xml;base64,${logo}`;
    }
    return `data:image/png;base64,${logo}`;
  }

  if (account.institution_name) {
    const domain = guessClearbitDomain(account.institution_name);
    if (domain) {
      return `https://logo.clearbit.com/${domain}?size=128&format=png`;
    }
  }

  return null;
}

function groupByInstitution(accounts: AccountData[]): InstitutionGroup[] {
  const groups: Record<string, InstitutionGroup> = {};
  for (const account of accounts) {
    const key = account.institution_name || 'Other';
    if (!groups[key]) {
      groups[key] = {
        name: key,
        logo: account.institution_logo || null,
        color: account.institution_color || null,
        accounts: [],
        totalBalance: 0,
      };
    }
    groups[key].accounts.push(account);
    if (!groups[key].logo && account.institution_logo) groups[key].logo = account.institution_logo;
    if (!groups[key].color && account.institution_color) groups[key].color = account.institution_color;
    const bal = resolveBalance(account);
    const isDebt = account.type === 'credit' || account.type === 'loan';
    groups[key].totalBalance += isDebt ? -Math.abs(bal) : bal;
  }
  return Object.values(groups).sort((a, b) => b.totalBalance - a.totalBalance);
}


function InstitutionLogo({ account, size = 48 }: { account: AccountData; size?: number }) {
  const [errored, setErrored] = useState(false);
  const src = getLogoSrc(account);
  const meta = getTypeMeta(account.type);
  const monogram = (account.institution_name || account.name || 'BK').slice(0, 2).toUpperCase();

  if (src && !errored) {
    return (
      <div
        className="rounded-xl border flex items-center justify-center flex-shrink-0 overflow-hidden bg-white/5"
        style={{
          width: size,
          height: size,
          borderColor: account.institution_color ? `${account.institution_color}30` : 'rgba(255,255,255,0.08)',
          backgroundColor: account.institution_color ? `${account.institution_color}12` : undefined,
        }}
      >
        <img
          src={src}
          alt={account.institution_name || 'Bank'}
          className="w-full h-full object-contain p-1.5"
          referrerPolicy="no-referrer"
          onError={() => setErrored(true)}
        />
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl ${meta.bgColor} ${meta.borderColor} border flex items-center justify-center flex-shrink-0`}
      style={{ width: size, height: size }}
    >
      <span className={`text-sm font-bold ${meta.color}`}>{monogram}</span>
    </div>
  );
}


function GroupLogo({ group }: { group: InstitutionGroup }) {
  const [errored, setErrored] = useState(false);
  const dummyAccount: AccountData = {
    id: '',
    name: group.name,
    type: group.accounts[0]?.type || 'other',
    subtype: '',
    institution_name: group.name,
    institution_logo: group.logo || undefined,
    institution_color: group.color || undefined,
    balances: { available: null, current: null, iso_currency_code: 'USD' },
  };

  const src = getLogoSrc(dummyAccount);
  const monogram = group.name.slice(0, 2).toUpperCase();

  if (src && !errored) {
    return (
      <div
        className="w-12 h-12 rounded-xl border flex items-center justify-center flex-shrink-0 overflow-hidden bg-white/5"
        style={{
          borderColor: group.color ? `${group.color}35` : 'rgba(255,255,255,0.08)',
          backgroundColor: group.color ? `${group.color}12` : 'rgba(255,255,255,0.03)',
        }}
      >
        <img
          src={src}
          alt={group.name}
          className="w-full h-full object-contain p-1.5"
          referrerPolicy="no-referrer"
          onError={() => setErrored(true)}
        />
      </div>
    );
  }

  return (
    <div
      className="w-12 h-12 rounded-xl border flex items-center justify-center flex-shrink-0"
      style={{
        borderColor: group.color ? `${group.color}35` : 'rgba(255,255,255,0.08)',
        backgroundColor: group.color ? `${group.color}12` : 'rgba(255,255,255,0.03)',
      }}
    >
      <span className="text-sm font-bold" style={{ color: group.color || 'rgba(255,255,255,0.5)' }}>{monogram}</span>
    </div>
  );
}


export default function AccountsPage() {
  const { user, session, isLoading: authLoading } = useAuth();
  const { addNotification } = useNotifications();

  const [accounts, setAccounts] = useState<AccountData[]>([]);
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingAccounts, setIsFetchingAccounts] = useState(true);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [shouldAutoOpenPlaid, setShouldAutoOpenPlaid] = useState(false);
  const [needsRelinkItems, setNeedsRelinkItems] = useState<{ item_id: string; institution_name: string; reason?: 'consent' | 'login' }[]>([]);
  const [relinkingItemId, setRelinkingItemId] = useState<string | null>(null);

  const searchParams = useSearchParams();
  const oauthStateId = searchParams.get('oauth_state_id');
  const receivedRedirectUri = useMemo(() => {
    if (oauthStateId && typeof window !== 'undefined') return window.location.href;
    return null;
  }, [oauthStateId]);

  
  const institutionGroups = useMemo(() => groupByInstitution(accounts), [accounts]);

  const totalBalance = useMemo(() => {
    return accounts.reduce((sum, a) => {
      const bal = resolveBalance(a);
      const isDebt = a.type === 'credit' || a.type === 'loan';
      return sum + (isDebt ? -Math.abs(bal) : bal);
    }, 0);
  }, [accounts]);

  const totalAssets = useMemo(() => {
    return accounts
      .filter(a => a.type !== 'credit' && a.type !== 'loan')
      .reduce((s, a) => s + resolveBalance(a), 0);
  }, [accounts]);

  const totalLiabilities = useMemo(() => {
    return accounts
      .filter(a => a.type === 'credit' || a.type === 'loan')
      .reduce((s, a) => s + Math.abs(resolveBalance(a)), 0);
  }, [accounts]);

  
  const fetchAccounts = useCallback(async (refreshBalances = false) => {
    if (!user?.id || !session?.access_token) return;
    try {
      const url = refreshBalances ? '/api/plaid/accounts?refresh_balances=1' : '/api/plaid/accounts';
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (!res.ok) throw new Error('Failed to fetch accounts');
      const data = await res.json();
      setAccounts(data.accounts || []);
      setNeedsRelinkItems(data.needsRelink || []);
    } catch (err) {
      console.error('Error fetching accounts:', err);
      addNotification({ title: 'Error', message: 'Failed to load connected accounts', type: 'error' });
    } finally {
      setIsFetchingAccounts(false);
    }
  }, [user?.id, session?.access_token, addNotification]);

  
  const fetchLinkToken = useCallback(async (autoOpen = false) => {
    if (autoOpen) setShouldAutoOpenPlaid(true);
    setIsLoading(true);
    try {
      const { data: { session: freshSession } } = await supabase.auth.getSession();
      const token = freshSession?.access_token;
      if (!token) {
        setShouldAutoOpenPlaid(false);
        addNotification({ title: 'Session Expired', message: 'Please sign in again to link a bank account', type: 'error' });
        return;
      }

      const res = await fetch('/api/plaid/create-link-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || 'Failed to create link token');
      setLinkToken(data.link_token);
    } catch (err) {
      console.error('Error fetching link token:', err);
      setShouldAutoOpenPlaid(false);
      addNotification({ title: 'Connection Failed', message: err instanceof Error ? err.message : 'Could not initialize bank connection', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [addNotification]);

  
  const fetchRelinkToken = useCallback(async (itemId: string) => {
    setRelinkingItemId(itemId);
    setIsLoading(true);
    try {
      const { data: { session: freshSession } } = await supabase.auth.getSession();
      const token = freshSession?.access_token;
      if (!token) {
        setShouldAutoOpenPlaid(false);
        setRelinkingItemId(null);
        addNotification({ title: 'Session Expired', message: 'Please sign in again to reconnect your bank', type: 'error' });
        return;
      }

      const res = await fetch('/api/plaid/create-link-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ item_id: itemId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || 'Failed to create relink token');
      setLinkToken(data.link_token);
      setShouldAutoOpenPlaid(true);
    } catch (err) {
      console.error('Error fetching relink token:', err);
      setShouldAutoOpenPlaid(false);
      setRelinkingItemId(null);
      addNotification({ title: 'Reconnect Failed', message: err instanceof Error ? err.message : 'Could not start reconnection', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [addNotification]);

  
  const handlePlaidSuccess = useCallback(async (publicToken: string) => {
    setIsLoading(true);
    try {
      const { data: { session: freshSession } } = await supabase.auth.getSession();
      const token = freshSession?.access_token;

      if (!token) {
        addNotification({ title: 'Session Expired', message: 'Please sign in again and reconnect your bank', type: 'error' });
        setIsLoading(false);
        setShouldAutoOpenPlaid(false);
        setLinkToken(null);
        return;
      }

      const res = await fetch('/api/plaid/exchange-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ publicToken }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Failed to connect account (${res.status})`);

      addNotification({ title: 'Account Connected', message: `Successfully linked ${data.accounts?.length || 0} account(s)`, type: 'success' });

      fetch('/api/plaid/sync-transactions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});

      await fetchAccounts();
    } catch (err) {
      console.error('Error exchanging token:', err);
      addNotification({ title: 'Error', message: err instanceof Error ? err.message : 'Failed to connect bank account', type: 'error' });
    } finally {
      setIsLoading(false);
      setShouldAutoOpenPlaid(false);
      setLinkToken(null);
      setRelinkingItemId(null);
    }
  }, [fetchAccounts, addNotification]);

  
  const handlePlaidExit = useCallback(() => {
    setShouldAutoOpenPlaid(false);
    setLinkToken(null);
    setRelinkingItemId(null);
  }, []);

  
  const handleDelete = async (accountId: string) => {
    if (!session?.access_token) return;
    setIsDeleting(accountId);
    try {
      const res = await fetch(`/api/plaid/accounts/${accountId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errData.error || 'Failed to delete account');
      }
      setAccounts(prev => prev.filter(a => a.id !== accountId));
      setDeleteConfirmId(null);
      addNotification({ title: 'Account Removed', message: 'The account has been disconnected', type: 'success' });
    } catch (err) {
      console.error('Error deleting account:', err);
      addNotification({ title: 'Error', message: err instanceof Error ? err.message : 'Failed to remove account', type: 'error' });
    } finally {
      setIsDeleting(null);
    }
  };

  
  const handleRefresh = async (accountId: string) => {
    if (!session?.access_token) return;
    setIsRefreshing(accountId);
    try {
      const res = await fetch(`/api/plaid/accounts/${accountId}/refresh`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (!res.ok) throw new Error('Failed to refresh account');
      await fetchAccounts();
      addNotification({ title: 'Refreshed', message: 'Account data updated', type: 'success' });
    } catch (err) {
      console.error('Error refreshing account:', err);
      addNotification({ title: 'Error', message: 'Failed to refresh account', type: 'error' });
    } finally {
      setIsRefreshing(null);
    }
  };

  
  const handleRefreshAll = async () => {
    if (!session?.access_token || accounts.length === 0) return;
    setIsRefreshing('all');
    try {
      await Promise.all(
        accounts.map(a =>
          fetch(`/api/plaid/accounts/${a.id}/refresh`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${session.access_token}` },
          })
        )
      );
      await fetchAccounts();
      addNotification({ title: 'All Refreshed', message: 'All account balances updated', type: 'success' });
    } catch {
      addNotification({ title: 'Error', message: 'Some accounts failed to refresh', type: 'error' });
    } finally {
      setIsRefreshing(null);
    }
  };

  
  useEffect(() => {
    if (user?.id && session?.access_token) fetchAccounts(true);
  }, [user?.id, session?.access_token, fetchAccounts]);

  useEffect(() => {
    if (oauthStateId && user?.id && session?.access_token && !linkToken) {
      fetchLinkToken(true);
    }
  }, [oauthStateId, user?.id, session?.access_token, linkToken, fetchLinkToken]);

  
  const ConnectButton = ({ text = 'Add Account', compact = false }: { text?: string; compact?: boolean }) => {
    if (linkToken) {
      return (
        <PlaidLink
          token={linkToken}
          onSuccess={handlePlaidSuccess}
          onExit={handlePlaidExit}
          buttonText={text}
          autoOpen={shouldAutoOpenPlaid || !!receivedRedirectUri}
          loading={isLoading}
          receivedRedirectUri={receivedRedirectUri}
          className="btn-primary"
        />
      );
    }
    return (
      <Button
        onClick={() => fetchLinkToken(true)}
        disabled={isLoading}
        className={compact ? 'btn-primary text-sm px-4 py-2' : 'btn-primary'}
      >
        {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
        {isLoading ? 'Connecting...' : text}
      </Button>
    );
  };

  
  if (authLoading || isFetchingAccounts) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-white/[0.1] border-t-cyan-400" />
          <p className="text-white/50 text-sm">Loading accounts...</p>
        </div>
      </div>
    );
  }

  
  return (
    <div className="min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">

        {}
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">Accounts</h1>
            <p className="text-sm mt-0.5 text-white/50">
              All your accounts in one place
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {accounts.length > 0 && (
              <button
                onClick={handleRefreshAll}
                disabled={isRefreshing === 'all'}
                className="flex items-center gap-2 text-sm px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/70 hover:text-white hover:bg-white/[0.08] transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing === 'all' ? 'animate-spin' : ''}`} />
                Refresh all
              </button>
            )}
            {}
            {accounts.length > 0 && <ConnectButton text="Add account" compact />}
          </div>
        </motion.div>

        {}
        {needsRelinkItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl bg-amber-500/10 border border-amber-500/25 p-4 space-y-3"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-amber-300">
                  {needsRelinkItems.length === 1
                    ? `${needsRelinkItems[0].institution_name} needs to be reconnected`
                    : `${needsRelinkItems.length} accounts need to be reconnected`}
                </p>
                <p className="text-xs text-amber-400/70 mt-0.5">
                  {needsRelinkItems.every(i => i.reason === 'consent')
                    ? 'Grant Transactions access to import history. Click Reconnect, then check the Transactions box on your bank\u2019s screen.'
                    : needsRelinkItems.some(i => i.reason === 'consent')
                      ? 'Some accounts need additional permissions; others need credentials updated. Click Reconnect to fix.'
                      : 'Your login credentials changed. Reconnect to restore live data.'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pl-8">
              {needsRelinkItems.map(item => (
                <button
                  key={item.item_id}
                  onClick={() => fetchRelinkToken(item.item_id)}
                  disabled={isLoading && relinkingItemId === item.item_id}
                  className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 transition-colors disabled:opacity-60"
                >
                  {isLoading && relinkingItemId === item.item_id
                    ? <RefreshCw className="w-3 h-3 animate-spin" />
                    : <ExternalLink className="w-3 h-3" />}
                  Reconnect {item.institution_name}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {}
        {accounts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.05 }}
            className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-6 sm:p-7"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-white/40 mb-1">Net worth</p>
                <p className={`text-2xl sm:text-3xl font-bold tabular-nums ${totalBalance >= 0 ? 'text-white' : 'text-red-400'}`}>
                  {totalBalance < 0 ? '−' : ''}${formatCurrency(Math.abs(totalBalance))}
                </p>
                <p className="text-xs mt-1 text-white/40">
                  {accounts.length} account{accounts.length !== 1 ? 's' : ''} linked
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
                  <ArrowUpRight className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-medium text-white/40">Assets</p>
                  <p className="text-lg font-semibold tabular-nums text-white">${formatCurrency(totalAssets)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center flex-shrink-0">
                  <ArrowDownRight className="w-5 h-5 text-red-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-medium text-white/40">Liabilities</p>
                  <p className="text-lg font-semibold tabular-nums text-red-400">${formatCurrency(totalLiabilities)}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {}
        {accounts.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-10 sm:p-12 text-center"
          >
            <div className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center bg-white/[0.06] border border-white/[0.08]">
              <PiggyBank className="w-8 h-8 text-white/40" />
            </div>
            <h3 className="text-lg font-semibold mb-1.5 text-white">No accounts connected yet</h3>
            <p className="mb-6 max-w-sm mx-auto text-white/50 text-sm">
              Link your bank accounts and credit cards to see balances and transactions in one dashboard.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-6 mb-6 text-xs text-white/40">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                Read-only access
              </span>
              <span className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-cyan-400" />
                Bank-level encryption
              </span>
            </div>
            <ConnectButton text="Connect your first account" />
          </motion.div>
        )}

        {}
        {accounts.length > 0 && (
          <div className="space-y-6">
            <AnimatePresence mode="popLayout">
              {institutionGroups.map((group, gi) => (
                <motion.div
                  key={group.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2, delay: gi * 0.04 }}
                  className="rounded-2xl bg-white/[0.03] border border-white/[0.06] overflow-hidden"
                >
                  {}
                  <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-white/[0.06]">
                    <div className="flex items-center gap-4 min-w-0">
                      <GroupLogo group={group} />
                      <div className="min-w-0">
                        <h3 className="font-semibold text-white truncate">{group.name}</h3>
                        <p className="text-xs text-white/50">
                          {group.accounts.length} account{group.accounts.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className={`text-base font-semibold tabular-nums ${group.totalBalance >= 0 ? 'text-white' : 'text-red-400'}`}>
                        {group.totalBalance < 0 ? '−' : ''}${formatCurrency(Math.abs(group.totalBalance))}
                      </p>
                    </div>
                  </div>

                  {}
                  <div className="divide-y divide-white/[0.04]">
                    {group.accounts.map((account) => {
                      const meta = getTypeMeta(account.type);
                      const balance = resolveBalance(account);
                      const isDebt = account.type === 'credit' || account.type === 'loan';
                      const subtypeLabel = getSubtypeLabel(account.type, account.subtype || '');

                      return (
                        <div
                          key={account.id}
                          className="relative group px-5 sm:px-6 py-4 transition-colors hover:bg-white/[0.03]"
                        >
                          <div className="flex items-center gap-4">
                            <InstitutionLogo account={account} size={44} />

                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="text-sm font-medium truncate text-white">
                                  {account.name}
                                </h4>
                                {subtypeLabel && (
                                  <span className={`text-xs font-medium px-2 py-0.5 rounded-lg ${meta.bgColor} ${meta.color}`}>
                                    {subtypeLabel}
                                  </span>
                                )}
                                {account.mask && (
                                  <span className="text-xs text-white/40">
                                    ····{account.mask}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 mt-1 text-xs text-white/40">
                                <span className="flex items-center gap-1 text-emerald-500">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Linked
                                </span>
                                {account.last_synced && (
                                  <>
                                    <span className="opacity-50">·</span>
                                    <span>Updated {new Date(account.last_synced).toLocaleDateString()}</span>
                                  </>
                                )}
                              </div>
                            </div>

                            <div className="text-right flex-shrink-0">
                              <p className={`text-base font-semibold tabular-nums ${isDebt ? 'text-red-400' : 'text-white'}`}>
                                {isDebt ? '−' : ''}${formatCurrency(Math.abs(balance))}
                              </p>
                              <p className="text-[10px] text-white/40">
                                {isDebt ? 'Owed' : 'Available'}
                              </p>
                            </div>

                            {}
                            <div className="flex items-center gap-1 flex-shrink-0 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => handleRefresh(account.id)}
                                disabled={isRefreshing === account.id}
                                className="p-2 rounded-lg transition-colors text-white/50 hover:text-white hover:bg-white/[0.06] disabled:opacity-50"
                                title="Refresh balance"
                              >
                                <RefreshCw className={`w-4 h-4 ${isRefreshing === account.id ? 'animate-spin' : ''}`} />
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(account.id)}
                                className="p-2 rounded-lg transition-colors text-white/50 hover:text-red-400 hover:bg-red-500/10"
                                title="Disconnect"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {}
                          <AnimatePresence>
                            {deleteConfirmId === account.id && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-4 pt-4 border-t border-white/[0.06]"
                              >
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl p-4 bg-red-500/5 border border-red-500/20">
                                  <div>
                                    <p className="text-sm font-medium text-white">
                                      Disconnect {account.name}?
                                    </p>
                                    <p className="text-xs text-white/50 mt-0.5">
                                      This will remove the account from your profile.
                                    </p>
                                  </div>
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() => setDeleteConfirmId(null)}
                                      className="text-sm px-4 py-2 rounded-xl border border-white/[0.1] text-white/70 hover:bg-white/[0.06] transition-colors"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      onClick={() => handleDelete(account.id)}
                                      disabled={isDeleting === account.id}
                                      className="text-sm font-medium px-4 py-2 rounded-xl bg-red-600 text-white hover:bg-red-500 transition-colors flex items-center gap-2 disabled:opacity-50"
                                    >
                                      {isDeleting === account.id && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                                      Remove
                                    </button>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex items-start gap-3 p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]"
        >
          <Shield className="w-4 h-4 flex-shrink-0 mt-0.5 text-white/40" />
          <p className="text-xs leading-relaxed text-white/40">
            Read-only access via Plaid. We never store your credentials or move funds.{' '}
            <a href="https://plaid.com/safety/" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline inline-flex items-center gap-0.5">
              Learn more <ExternalLink className="w-3 h-3" />
            </a>
          </p>
        </motion.div>

      </div>
    </div>
  );
}
