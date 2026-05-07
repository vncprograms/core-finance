
import type { TransactionsGetRequest } from 'plaid';
import { supabaseAdmin } from '@/lib/supabase';
import { saveTransactions, updatePlaidItemStatus } from '@/lib/plaid-storage';
import { plaidClient } from '@/lib/plaid-config';

export interface SyncTransactionsResult {
  totalTransactions: number;
  errors: string[];
}

export async function syncTransactionsForUser(userId: string): Promise<SyncTransactionsResult> {
  const errors: string[] = [];
  let totalTransactions = 0;

  if (!supabaseAdmin) {
    throw new Error('Server configuration error');
  }

  const { data: plaidItems, error: itemsError } = await supabaseAdmin
    .from('plaid_items')
    .select('*')
    .eq('user_id', userId);

  if (itemsError || !plaidItems || plaidItems.length === 0) {
    return { totalTransactions: 0, errors: [] };
  }

  for (const item of plaidItems) {
    const accessToken = item.access_token as string | undefined;
    try {
      if (!accessToken) {
        errors.push(`Item ${item.item_id}: missing access token`);
        continue;
      }
      if (item.status === 'error' || item.status === 'revoked') {
        errors.push(`Item ${item.item_id}: status is ${item.status}`);
        continue;
      }

      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 90);
      const endDate = new Date();
      const transactionsRequest: TransactionsGetRequest = {
        access_token: accessToken,
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
      };

      const transactionsResponse = await plaidClient.transactionsGet(transactionsRequest);
      const transactions = transactionsResponse.data.transactions;

      const mappedTransactions = transactions.map((transaction) => ({
        id: transaction.transaction_id,
        amount: transaction.amount,
        date: transaction.date,
        name: transaction.name,
        category:
          Array.isArray(transaction.category) && transaction.category.length > 0
            ? transaction.category
            : ['Other'],
        merchant_name: transaction.merchant_name || undefined,
        account_id: transaction.account_id,
      }));

      await saveTransactions(userId, mappedTransactions);
      totalTransactions += mappedTransactions.length;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error_type?: string; error_code?: string; error_message?: string } } };
      let msg = error instanceof Error ? error.message : 'Unknown error';
      if (err?.response?.data) {
        const d = err.response.data;
        msg = `${d.error_type || ''}: ${d.error_code || ''} - ${d.error_message || msg}`;
        if (d.error_code === 'ADDITIONAL_CONSENT_REQUIRED') {
          msg +=
            ' — Open Plaid Link in update mode (reconnect flow) so the user can grant Transactions consent.';
        }
        const RELINK_ERROR_CODES = new Set([
          'ADDITIONAL_CONSENT_REQUIRED',
          'ITEM_LOGIN_REQUIRED',
          'ITEM_LOCKED',
          'ITEM_NOT_SUPPORTED',
          'PENDING_DISCONNECT',
          'PENDING_EXPIRATION',
        ]);
        if (accessToken && d.error_code && RELINK_ERROR_CODES.has(d.error_code)) {
          await updatePlaidItemStatus(userId, accessToken, 'needs_relink');
        } else if (d.error_type === 'ITEM_ERROR' && accessToken) {
          await updatePlaidItemStatus(userId, accessToken, 'error');
        }
      }
      errors.push(`Item ${item.item_id}: ${msg}`);
    }
  }

  return { totalTransactions, errors };
}
