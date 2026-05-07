'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { PlaidLink } from '@/components/PlaidLink';


export default function OAuthRedirectPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'done' | 'error'>('loading');

  const receivedRedirectUri =
    typeof window !== 'undefined' ? window.location.href : null;

  const fetchLinkToken = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        setError('You need to be signed in. Redirecting to login…');
        setStatus('error');
        setTimeout(() => router.push('/auth'), 2000);
        return;
      }

      const res = await fetch('/api/plaid/create-link-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create link token');

      setLinkToken(data.link_token);
      setStatus('ready');
    } catch (err) {
      console.error('OAuth redirect: failed to get link token', err);
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setStatus('error');
    }
  }, [router]);

  useEffect(() => {
    const oauthStateId = searchParams.get('oauth_state_id');
    if (!oauthStateId) {
      router.replace('/accounts');
      return;
    }
    fetchLinkToken();
  }, [searchParams, fetchLinkToken, router]);

  const handleSuccess = useCallback(async (publicToken: string) => {
    setStatus('done');
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) throw new Error('Not authenticated');

      const res = await fetch('/api/plaid/exchange-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ publicToken }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to connect account');
      }
    } catch (err) {
      console.error('OAuth redirect: exchange-token failed', err);
    } finally {
      router.replace('/accounts');
    }
  }, [router]);

  const handleExit = useCallback(() => {
    router.replace('/accounts');
  }, [router]);

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-[#07090f] flex items-center justify-center">
        <div className="text-center space-y-4 px-6">
          <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="#f87171" strokeWidth="1.5"/>
              <path d="M12 7v6M12 17h.01" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <p className="text-red-400 text-sm">{error}</p>
          <button
            onClick={() => router.push('/accounts')}
            className="text-indigo-400 text-sm hover:text-indigo-300 underline underline-offset-2"
          >
            Go to Accounts
          </button>
        </div>
      </div>
    );
  }

  if (status === 'done') {
    return (
      <div className="min-h-screen bg-[#07090f] flex items-center justify-center">
        <div className="text-center space-y-3 px-6">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M20 6L9 17l-5-5" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <p className="text-zinc-300 text-sm">Account connected! Redirecting…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07090f] flex items-center justify-center">
      <div className="text-center space-y-4 px-6">
        <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto animate-pulse">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M3 12h18M3 6h18M3 18h18" stroke="#818cf8" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
        <p className="text-zinc-400 text-sm">
          {status === 'loading' ? 'Completing bank connection…' : 'Opening secure link…'}
        </p>

        {}
        {status === 'ready' && linkToken && receivedRedirectUri && (
          <PlaidLink
            linkToken={linkToken}
            onSuccess={handleSuccess}
            onExit={handleExit}
            autoOpen
            receivedRedirectUri={receivedRedirectUri}
            buttonText="Finish connecting"
          />
        )}
      </div>
    </div>
  );
}
