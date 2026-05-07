import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { syncTransactionsForUser } from '@/lib/plaid-sync';
import { computeAndSyncBudgetSpending } from '@/lib/budget-sync';

export async function POST(request: NextRequest) {
  try {
    if (!process.env.PLAID_CLIENT_ID || !process.env.PLAID_SECRET) {
      return NextResponse.json(
        {
          error: 'Plaid is not configured. Please contact support.',
          details: 'Missing PLAID_CLIENT_ID or PLAID_SECRET environment variables.',
        },
        { status: 503 }
      );
    }

    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Authorization header required' }, { status: 401 });
    }

    if (!supabaseAdmin) {
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    const { data: authData, error: userError } = await supabaseAdmin.auth.getUser(
      authHeader.replace('Bearer ', '')
    );
    const user = authData.user;

    if (userError || !user) {
      return NextResponse.json({ error: 'User not authenticated' }, { status: 401 });
    }

    const { totalTransactions, errors } = await syncTransactionsForUser(user.id);

    const currentMonth = new Date().toISOString().slice(0, 7);
    let budgetSyncError: string | undefined;
    try {
      await computeAndSyncBudgetSpending(supabaseAdmin, user.id, currentMonth);
    } catch (e) {
      budgetSyncError = e instanceof Error ? e.message : 'Budget sync failed';
      console.warn('[plaid/sync-transactions] budget recompute:', budgetSyncError);
    }

    return NextResponse.json({
      success: true,
      transactionsSynced: totalTransactions,
      errors: errors.length > 0 ? errors : undefined,
      message: `Successfully synced ${totalTransactions} transactions`,
      budgetSyncError,
    });
  } catch (error) {
    console.error('Error syncing transactions:', error);
    return NextResponse.json(
      {
        error: 'Failed to sync transactions',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
