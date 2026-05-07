import { NextRequest, NextResponse } from 'next/server';
import { getAccounts, getPlaidItems, updateAccountsBalances, updatePlaidItemStatus } from '@/lib/plaid-storage';
import { plaidClient } from '@/lib/plaid-config';
import { rateLimit, getRateLimitIdentifier, RATE_LIMITS } from '@/lib/rate-limit';
import { createServerSupabaseClient } from '@/lib/supabase';

const BALANCE_CACHE_MS = 20 * 60 * 1000; // 20 minutes
const balanceRefreshCache = new Map<string, number>(); // userId → last successful refresh timestamp

function isPlaidBalanceRateLimited(errData: { error_message?: string; error_code?: string } | null | undefined): boolean {
  if (!errData) return false;
  const code = (errData.error_code || '').toUpperCase();
  const msg = (errData.error_message || '').toLowerCase();
  return (
    code === 'RATE_LIMIT_EXCEEDED' ||
    msg.includes('rate limit') ||
    msg.includes('try again later')
  );
}

function resolveCurrentBalance(
  current: number | null,
  available: number | null
): number | null {
  if (current != null && current !== 0) return current;
  if (available != null && available !== 0) return available;
  return current ?? available ?? 0;
}

export async function GET(request: NextRequest) {
  const identifier = getRateLimitIdentifier(request);
  const rateLimitResult = await rateLimit(identifier, RATE_LIMITS.PLAID);
  
  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      {
        error: 'Rate limit exceeded',
        message: `Too many requests. Please try again in ${Math.ceil((rateLimitResult.resetAt - Date.now()) / 1000)} seconds.`,
      },
      {
        status: 429,
        headers: {
          'X-RateLimit-Limit': RATE_LIMITS.PLAID.maxRequests.toString(),
          'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
          'X-RateLimit-Reset': new Date(rateLimitResult.resetAt).toISOString(),
          'Retry-After': Math.ceil((rateLimitResult.resetAt - Date.now()) / 1000).toString(),
        },
      }
    );
  }
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json(
        { error: 'Authorization header required' },
        { status: 401 }
      );
    }

    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json(
        { error: 'User not authenticated' },
        { status: 401 }
      );
    }

    const userId = user.id;
    const { searchParams } = new URL(request.url);
    const refreshBalances = searchParams.get('refresh_balances') === '1' || searchParams.get('refresh_balances') === 'true';

    const lastRefresh = balanceRefreshCache.get(userId) || 0;
    const cacheStale = Date.now() - lastRefresh > BALANCE_CACHE_MS;
    const itemsNeedingRelink: { item_id: string; institution_name: string; reason: 'consent' | 'login' }[] = [];
    if (refreshBalances && cacheStale) {
      let sawRateLimit = false;
      let refreshSucceeded = false;
      try {
        const items = await getPlaidItems(userId);
        const itemsWithToken = items.filter((item: { access_token?: string }) => !!item?.access_token);
        if (items.length === 0) {
          console.warn('Refresh balances: no Plaid items found for user', userId);
        } else if (itemsWithToken.length < items.length) {
          console.warn('Refresh balances: some items missing access_token', { total: items.length, withToken: itemsWithToken.length });
        }
        const balanceByAccountId: Record<string, { current: number | null; available: number | null }> = {};
        for (let i = 0; i < itemsWithToken.length; i++) {
          const item = itemsWithToken[i];
          const accessToken = (item as { access_token: string }).access_token;
          if (i > 0) {
            await new Promise((r) => setTimeout(r, 350));
          }
          try {
            const res = await plaidClient.accountsBalanceGet({ access_token: accessToken });
            refreshSucceeded = true;
            if ((item as any).status === 'needs_relink') {
              await updatePlaidItemStatus(userId, accessToken, 'active');
            }
            for (const acc of res.data.accounts) {
              balanceByAccountId[acc.account_id] = {
                current: acc.balances.current ?? null,
                available: acc.balances.available ?? null,
              };
            }
          } catch (e: unknown) {
            const errData = e && typeof e === 'object' && 'response' in e
              ? (e as { response?: { data?: { error_message?: string; error_code?: string } } }).response?.data
              : null;
            const errCode = errData?.error_code;
            const msg = errData?.error_message || errData?.error_code || (e instanceof Error ? e.message : String(e));
            console.warn('Plaid accountsBalanceGet failed for one item (continuing with others):', msg);

            if (isPlaidBalanceRateLimited(errData)) {
              sawRateLimit = true;
            }

            if (
              errCode === 'ITEM_LOGIN_REQUIRED' ||
              errCode === 'ITEM_LOCKED' ||
              errCode === 'ITEM_NOT_SUPPORTED' ||
              errCode === 'PENDING_DISCONNECT' ||
              errCode === 'PENDING_EXPIRATION' ||
              errCode === 'ADDITIONAL_CONSENT_REQUIRED'
            ) {
              await updatePlaidItemStatus(userId, accessToken, 'needs_relink');
              itemsNeedingRelink.push({
                item_id: (item as any).item_id || '',
                institution_name: (item as any).institution_name || 'Your bank',
                reason: errCode === 'ADDITIONAL_CONSENT_REQUIRED' ? 'consent' : 'login',
              });
            }
          }
        }
        if (Object.keys(balanceByAccountId).length > 0) {
          const updates = Object.entries(balanceByAccountId).map(([plaid_account_id, bal]) => ({
            plaid_account_id,
            current_balance: resolveCurrentBalance(bal.current, bal.available),
            available_balance: bal.available,
          }));
          await updateAccountsBalances(userId, updates);
        }
        if (refreshSucceeded) {
          balanceRefreshCache.set(userId, Date.now());
        } else if (sawRateLimit) {
          balanceRefreshCache.delete(userId);
        }
      } catch (refreshErr) {
        console.warn('Refresh balances failed (non-fatal):', refreshErr);
        balanceRefreshCache.delete(userId); // allow retry on failure
      }
    } else if (refreshBalances && !cacheStale) {
    }

    const userAccounts = await getAccounts(userId);

    if (itemsNeedingRelink.length === 0) {
      try {
        const items = await getPlaidItems(userId);
        const needsRelinkItems = items.filter((it: any) => it.status === 'needs_relink');
        for (const it of needsRelinkItems) {
          let reason: 'consent' | 'login' = 'login';
          let resolvedName = (it as any).institution_name as string | undefined;
          const accessToken = (it as any).access_token as string | undefined;
          if (accessToken) {
            try {
              const info = await plaidClient.itemGet({ access_token: accessToken });
              const lastErrorCode = (info.data.item as any)?.error?.error_code as string | undefined;
              const consented = new Set<string>([
                ...(((info.data.item as any).consented_products as string[]) || []),
                ...(((info.data.item as any).products as string[]) || []),
              ]);
              if (lastErrorCode === 'ADDITIONAL_CONSENT_REQUIRED' || !consented.has('transactions')) {
                reason = 'consent';
              }
              if (!resolvedName) {
                const instId = (info.data.item as any)?.institution_id as string | undefined;
                if (instId) {
                  try {
                    const inst = await plaidClient.institutionsGetById({
                      institution_id: instId,
                      country_codes: ['US' as any],
                    });
                    resolvedName = inst.data.institution.name;
                  } catch {  }
                }
              }
            } catch (probeErr) {
              console.warn('itemGet probe (relink reason) failed:', probeErr);
            }
          }
          itemsNeedingRelink.push({
            item_id: (it as any).item_id,
            institution_name: resolvedName || 'Your bank',
            reason,
          });
        }
      } catch {  }
    }

    return NextResponse.json({
      accounts: userAccounts,
      needsRelink: itemsNeedingRelink,
    });
  } catch (error) {
    console.error('Error fetching accounts:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : undefined;
    console.error('Error details:', { message: errorMessage, stack: errorStack });
    return NextResponse.json(
      { 
        error: 'Failed to fetch accounts',
        details: errorMessage,
        stack: process.env.NODE_ENV === 'development' ? errorStack : undefined
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const identifier = getRateLimitIdentifier(request);
  const rateLimitResult = await rateLimit(identifier, RATE_LIMITS.PLAID);
  
  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      {
        error: 'Rate limit exceeded',
        message: `Too many requests. Please try again in ${Math.ceil((rateLimitResult.resetAt - Date.now()) / 1000)} seconds.`,
      },
      {
        status: 429,
        headers: {
          'X-RateLimit-Limit': RATE_LIMITS.PLAID.maxRequests.toString(),
          'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
          'X-RateLimit-Reset': new Date(rateLimitResult.resetAt).toISOString(),
          'Retry-After': Math.ceil((rateLimitResult.resetAt - Date.now()) / 1000).toString(),
        },
      }
    );
  }
  
  try {
    const { userId, accounts } = await request.json();

    if (!userId || !accounts) {
      return NextResponse.json({ error: 'User ID and accounts are required' }, { status: 400 });
    }

    const { saveAccounts } = await import('@/lib/plaid-storage');
    await saveAccounts(userId, accounts);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error storing accounts:', error);
    return NextResponse.json(
      { error: 'Failed to store accounts' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json(
        { error: 'Authorization header required' },
        { status: 401 }
      );
    }

    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json(
        { error: 'User not authenticated' },
        { status: 401 }
      );
    }

    const userId = user.id;
    const { searchParams } = new URL(request.url);
    const accountId = searchParams.get('accountId');

    const { deleteAccount, deleteAllAccounts } = await import('@/lib/plaid-storage');

    if (accountId) {
      await deleteAccount(userId, accountId);
      console.log(`Deleted account ${accountId} for user ${userId}`);
    } else {
      await deleteAllAccounts(userId);
      console.log(`Deleted all accounts for user ${userId}`);
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting accounts:', error);
    return NextResponse.json(
      { error: 'Failed to delete accounts' },
      { status: 500 }
    );
  }
}
