import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { plaidClient } from '@/lib/plaid-config';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: accountId } = await params;

    const authHeader = req.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { data: items, error: itemsError } = await supabase
      .from('plaid_items')
      .select('access_token')
      .eq('user_id', user.id);

    if (itemsError || !items || items.length === 0) {
      return NextResponse.json(
        { error: 'Account not found' },
        { status: 404 }
      );
    }

    let plaidAccount: any = null;
    let matchedAccessToken: string | null = null;
    for (const item of items) {
      const accessTok = (item as { access_token?: string }).access_token;
      if (!accessTok) continue;

      try {
        const accountsResponse = await plaidClient.accountsGet({
          access_token: accessTok,
        });

        const matched = accountsResponse.data.accounts.find(
          (a: { account_id: string }) => a.account_id === accountId
        );

        if (matched) {
          let mergedBalances = matched.balances;
          try {
            const balancesResponse = await plaidClient.accountsBalanceGet({
              access_token: accessTok,
            });

            const balanceMatched = balancesResponse.data.accounts.find(
              (a: { account_id: string }) => a.account_id === accountId
            );

            if (balanceMatched?.balances) {
              mergedBalances = balanceMatched.balances;
            }
          } catch {
          }

          plaidAccount = {
            ...matched,
            balances: mergedBalances,
          };
          matchedAccessToken = accessTok;
          break;
        }
      } catch {
      }
    }

    if (!plaidAccount) {
      return NextResponse.json(
        { error: 'Account not found in Plaid' },
        { status: 404 }
      );
    }

    const current = plaidAccount.balances.current;
    const available = plaidAccount.balances.available;
    
    let resolvedCurrent = current ?? available ?? 0;
    
    if ((current === null || current === 0) && available !== null && available !== 0) {
      resolvedCurrent = available;
    } else if ((current === null || current === 0) && (available === null || available === 0)) {
      try {
        console.log(`Attempting fresh balance fetch for account ${accountId}`);
        const balanceResponse = await plaidClient.accountsBalanceGet({
          access_token: matchedAccessToken!,
        });
        const balanceMatched = balanceResponse.data.accounts.find(
          (a: { account_id: string }) => a.account_id === accountId
        );
        if (balanceMatched?.balances) {
          const freshCurrent = balanceMatched.balances.current;
          const freshAvailable = balanceMatched.balances.available;
          console.log(`Fresh balance for ${accountId}: current=${freshCurrent}, available=${freshAvailable}`);
          
          if ((freshCurrent === null || freshCurrent === 0) && freshAvailable !== null && freshAvailable !== 0) {
            resolvedCurrent = freshAvailable;
          } else {
            resolvedCurrent = freshCurrent ?? freshAvailable ?? 0;
          }
        } else {
          console.log(`No balance data found in fresh fetch for ${accountId}`);
        }
      } catch (balanceError: any) {
        console.warn(`Failed to get fresh balance for ${accountId}:`, balanceError.message || balanceError);
        console.warn(`This is common with some institutions. Using original balance values for ${accountId}.`);
        resolvedCurrent = current ?? available ?? 0;
        console.log(`Using fallback balance for ${accountId}: ${resolvedCurrent}`);
      }
    }
    
    console.log(`Refreshing account ${accountId}: current=${current}, available=${available}, resolved=${resolvedCurrent}`);
    
    const { error: updateError } = await supabase
      .from('accounts')
      .update({
        current_balance: resolvedCurrent,
        available_balance: available,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id)
      .eq('plaid_account_id', accountId);

    if (updateError && updateError.code !== '42P01') {
      console.error('Error updating account:', updateError);
      return NextResponse.json(
        { error: 'Failed to refresh account' },
        { status: 500 }
      );
    }

    if (updateError?.code === '42P01') {
      const { error: legacyUpdateError } = await supabase
        .from('plaid_accounts')
        .update({
          current_balance: resolvedCurrent,
          available_balance: plaidAccount.balances.available,
          last_synced: new Date().toISOString(),
        })
        .eq('user_id', user.id)
        .eq('account_id', accountId);

      if (legacyUpdateError) {
        console.error('Error updating legacy account:', legacyUpdateError);
        return NextResponse.json(
          { error: 'Failed to refresh account' },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in account refresh:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
