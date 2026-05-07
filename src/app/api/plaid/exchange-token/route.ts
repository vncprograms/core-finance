import { NextRequest, NextResponse } from 'next/server';
import { CountryCode } from 'plaid';
import { plaidClient, plaidEnvIncludesTransactions } from '@/lib/plaid-config';
import { saveAccounts, saveTransactions, updatePlaidItemStatus } from '@/lib/plaid-storage';
import { createServerSupabaseClient, supabaseAdmin } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      console.error('exchange-token: auth failed', authError?.message);
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.warn('exchange-token: START — user', user.id, 'at', new Date().toISOString());
    console.log('exchange-token: auth OK for user', user.id);

    const { publicToken } = await req.json();

    if (!publicToken) {
      return NextResponse.json(
        { error: 'Public token is required' },
        { status: 400 }
      );
    }

    const exchangeResponse = await plaidClient.itemPublicTokenExchange({
      public_token: publicToken,
    });

    const accessToken = exchangeResponse.data.access_token;
    const itemId = exchangeResponse.data.item_id;

    const accountsResponse = await plaidClient.accountsGet({
      access_token: accessToken,
    });

    const plaidAccounts = accountsResponse.data.accounts;
    const institution = accountsResponse.data.item.institution_id;

    let balanceByAccountId: Record<string, { current: number | null; available: number | null }> = {};
    try {
      const balancesResponse = await plaidClient.accountsBalanceGet({
        access_token: accessToken,
      });

      balanceByAccountId = balancesResponse.data.accounts.reduce((acc, account) => {
        acc[account.account_id] = {
          current: account.balances.current,
          available: account.balances.available,
        };
        console.log(`Account ${account.account_id} (${account.name}): current=${account.balances.current}, available=${account.balances.available}`);
        return acc;
      }, {} as Record<string, { current: number | null; available: number | null }>);
      
      console.log(`Successfully fetched balances for ${balancesResponse.data.accounts.length} accounts`);
    } catch (balanceError: any) {
      console.warn('Failed to fetch fresh balances during exchange:', balanceError.message || balanceError);
      console.warn('This is common with some institutions (like Discover/savings accounts). Will use original account balances as fallback.');
      balanceByAccountId = {}; // Keep empty to use original balances
    }

    let institutionName = 'Unknown';
    let institutionLogo: string | null = null;
    let institutionColor: string | null = null;
    if (institution) {
      try {
        const instResponse = await plaidClient.institutionsGetById({
          institution_id: institution,
          country_codes: [CountryCode.Us],
          options: { include_optional_metadata: true },
        });
        institutionName = instResponse.data.institution.name;
        institutionLogo = instResponse.data.institution.logo ?? null;
        institutionColor = instResponse.data.institution.primary_color ?? null;
        console.log(`Institution detected: ${institutionName} (ID: ${institution}), logo: ${institutionLogo ? 'yes' : 'no'}, color: ${institutionColor || 'none'}`);
      } catch {
        console.log(`Failed to fetch institution details for ID: ${institution}`);
      }
    } else {
      console.log('No institution ID provided during exchange');
    }

    let itemError: any = null;

    if (!supabaseAdmin) {
      console.error('exchange-token: supabaseAdmin is null — SUPABASE_SERVICE_ROLE_KEY may be wrong or missing');
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    console.log('exchange-token: saving plaid_item for', institutionName, 'item_id:', itemId);
    const { error: primaryItemError } = await supabaseAdmin
      .from('plaid_items')
      .insert({
        user_id: user.id,
        item_id: itemId,
        access_token: accessToken,
        institution_id: institution,
        institution_name: institutionName,
        status: 'active',
      });

    if (primaryItemError) {
      if (primaryItemError.code === '23505') {
        const { error: duplicateUpdateError } = await supabaseAdmin
          .from('plaid_items')
          .update({
            access_token: accessToken,
            institution_id: institution,
            institution_name: institutionName,
            status: 'active',
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', user.id)
          .eq('item_id', itemId);

        if (!duplicateUpdateError) {
          itemError = null;
        } else {
          const { error: duplicateLegacyUpdateError } = await supabaseAdmin
            .from('plaid_items')
            .update({
              access_token: accessToken,
              accounts: plaidAccounts,
              updated_at: new Date().toISOString(),
            })
            .eq('user_id', user.id)
            .eq('item_id', itemId);

          itemError = duplicateLegacyUpdateError ?? null;
        }
      } else {
        const { error: legacyItemError } = await supabaseAdmin
          .from('plaid_items')
          .insert({
            user_id: user.id,
            item_id: itemId,
            access_token: accessToken,
            accounts: plaidAccounts,
            updated_at: new Date().toISOString(),
          });

        itemError = legacyItemError ?? null;
      }
    }

    if (itemError) {
      console.error('exchange-token: failed to store plaid_item — code:', itemError.code, 'message:', itemError.message);
      return NextResponse.json(
        { error: 'Failed to store connection', detail: itemError.message },
        { status: 500 }
      );
    }

    console.log('exchange-token: plaid_item saved OK');

    console.log(`Processing ${plaidAccounts.length} accounts for ${institutionName}`);
    
    const normalizedAccounts = await Promise.all(plaidAccounts.map(async (account, index) => {
      const balanceSnapshot = balanceByAccountId[account.account_id];
      const currentBalance = balanceSnapshot?.current ?? account.balances.current;
      const availableBalance = balanceSnapshot?.available ?? account.balances.available;

      console.log(`\n--- Account ${index + 1} Processing ---`);
      console.log(`Name: ${account.name}`);
      console.log(`Type: ${account.type}/${account.subtype}`);
      console.log(`Original Current: ${account.balances.current}`);
      console.log(`Original Available: ${account.balances.available}`);
      console.log(`Fresh Current: ${balanceSnapshot?.current}`);
      console.log(`Fresh Available: ${balanceSnapshot?.available}`);
      console.log(`Final Current: ${currentBalance}`);
      console.log(`Final Available: ${availableBalance}`);

      let resolvedCurrent = currentBalance ?? availableBalance ?? 0;
      
      if ((currentBalance === null || currentBalance === 0) && availableBalance !== null && availableBalance !== 0) {
        resolvedCurrent = availableBalance;
        console.log(`✓ Using available balance ${availableBalance} as current (null/zero current detected)`);
      } else if ((currentBalance === null || currentBalance === 0) && (availableBalance === null || availableBalance === 0)) {
        console.log(`⚠️  Both balances are null/zero, setting to 0`);
        resolvedCurrent = 0;
      } else {
        console.log(`✓ Using current balance ${currentBalance}`);
      }
      
      if ((resolvedCurrent === 0 || resolvedCurrent === null) && 
          (account.name?.toLowerCase().includes('discover') || 
           account.official_name?.toLowerCase().includes('discover'))) {
        console.log(`🔍 DISCOVER ACCOUNT DETECTED WITH ZERO BALANCE - Attempting immediate refresh...`);
        
        try {
          const freshBalanceResponse = await plaidClient.accountsBalanceGet({
            access_token: accessToken,
          });
          
          const freshAccount = freshBalanceResponse.data.accounts.find(
            (a: { account_id: string }) => a.account_id === account.account_id
          );
          
          if (freshAccount?.balances) {
            const freshCurrent = freshAccount.balances.current;
            const freshAvailable = freshAccount.balances.available;
            console.log(`🔍 Fresh Discover balance: current=${freshCurrent}, available=${freshAvailable}`);
            
            if (freshCurrent !== null && freshCurrent !== 0) {
              resolvedCurrent = freshCurrent;
              console.log(`✓ Using fresh current balance: ${freshCurrent}`);
            } else if (freshAvailable !== null && freshAvailable !== 0) {
              resolvedCurrent = freshAvailable;
              console.log(`✓ Using fresh available balance: ${freshAvailable}`);
            }
          }
        } catch (refreshError: any) {
          console.warn(`Failed to refresh Discover balance:`, refreshError.message || refreshError);
        }
      }

      const normalizedAccount = {
        id: account.account_id,
        name: account.name,
        official_name: account.official_name ?? undefined,
        type: account.type,
        subtype: account.subtype ?? '',
        mask: account.mask ?? undefined,
        institution_name: institutionName !== 'Unknown' ? institutionName : undefined,
        institution_logo: institutionLogo ?? undefined,
        institution_color: institutionColor ?? undefined,
        balances: {
          available: availableBalance,
          current: resolvedCurrent,
          iso_currency_code: account.balances.iso_currency_code,
        },
      };
      
      console.log(`Final stored balance: ${resolvedCurrent}`);
      console.log(`--- End Account ${index + 1} ---\n`);
      
      return normalizedAccount;
    }));

    if (normalizedAccounts.length === 0) {
      console.error(
        `exchange-token: Plaid returned 0 accounts for item ${itemId} (${institutionName}) — refusing to persist orphan plaid_item`
      );
      try {
        await supabaseAdmin
          .from('plaid_items')
          .delete()
          .eq('user_id', user.id)
          .eq('item_id', itemId);
      } catch (rollbackErr) {
        console.warn('exchange-token: rollback of plaid_items failed (non-fatal):', rollbackErr);
      }
      return NextResponse.json(
        { error: 'No accounts returned from bank. Please try connecting again in a few seconds.' },
        { status: 502 }
      );
    }

    console.log('exchange-token: calling saveAccounts for', normalizedAccounts.length, 'account(s)');
    try {
      await saveAccounts(user.id, normalizedAccounts);
      console.log('exchange-token: saveAccounts completed OK for', normalizedAccounts.length, 'account(s)');
    } catch (storageError) {
      console.error('exchange-token: saveAccounts threw:', storageError);
      try {
        await supabaseAdmin
          .from('plaid_items')
          .delete()
          .eq('user_id', user.id)
          .eq('item_id', itemId);
        console.warn('exchange-token: rolled back plaid_items row after saveAccounts failure');
      } catch (rollbackErr) {
        console.warn('exchange-token: rollback of plaid_items failed (non-fatal):', rollbackErr);
      }
      return NextResponse.json(
        { error: 'Failed to store accounts' },
        { status: 500 }
      );
    }

    let hasTransactionsConsent = true;
    if (plaidEnvIncludesTransactions()) {
      try {
        const itemInfo = await plaidClient.itemGet({ access_token: accessToken });
        const consented = new Set<string>([
          ...(((itemInfo.data.item as any).consented_products as string[]) || []),
          ...(((itemInfo.data.item as any).products as string[]) || []),
          ...(((itemInfo.data.item as any).billed_products as string[]) || []),
        ]);
        if (!consented.has('transactions')) {
          hasTransactionsConsent = false;
          console.warn(
            `exchange-token: Item ${itemId} (${institutionName}) was linked WITHOUT Transactions consent — flagging needs_relink. consented_products=${[...consented].join(',')}`
          );
          await updatePlaidItemStatus(user.id, accessToken, 'needs_relink');
        }
      } catch (probeErr: any) {
        console.warn('exchange-token: itemGet consent probe failed (non-fatal):', probeErr?.message || probeErr);
      }
    }

    if (plaidEnvIncludesTransactions() && hasTransactionsConsent) {
      try {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - 90);

        const transactionsResponse = await plaidClient.transactionsGet({
          access_token: accessToken,
          start_date: startDate.toISOString().split('T')[0],
          end_date: new Date().toISOString().split('T')[0],
        });

        const mappedTransactions = transactionsResponse.data.transactions.map(transaction => ({
          id: transaction.transaction_id,
          amount: transaction.amount,
          date: transaction.date,
          name: transaction.name,
          category: (Array.isArray(transaction.category) && transaction.category.length > 0) ? transaction.category : ['Other'],
          merchant_name: transaction.merchant_name || undefined,
          account_id: transaction.account_id,
        }));

        if (mappedTransactions.length > 0) {
          await saveTransactions(user.id, mappedTransactions);
          console.log(`Saved ${mappedTransactions.length} transactions for ${institutionName}`);
        }
      } catch (transactionSyncError: any) {
        const errCode = transactionSyncError?.response?.data?.error_code;
        if (errCode === 'PRODUCT_NOT_READY' || errCode === 'TRANSACTIONS_NOT_READY') {
          console.log(`Transactions not ready yet for ${institutionName} — will sync on next background job`);
        } else if (errCode === 'ADDITIONAL_CONSENT_REQUIRED') {
          console.warn(`exchange-token: ADDITIONAL_CONSENT_REQUIRED on initial seed for ${institutionName} — flagging needs_relink`);
          await updatePlaidItemStatus(user.id, accessToken, 'needs_relink');
        } else {
          console.warn('Initial transaction sync failed after link:', transactionSyncError.message || transactionSyncError);
        }
      }
    }

    console.warn('exchange-token: SUCCESS — saved', normalizedAccounts.length, 'account(s) for user', user.id);
    return NextResponse.json({
      success: true,
      accounts: normalizedAccounts,
      item_id: itemId,
    });
  } catch (error) {
    console.error('Error exchanging token:', error);
    return NextResponse.json(
      { error: 'Failed to exchange token' },
      { status: 500 }
    );
  }
}
