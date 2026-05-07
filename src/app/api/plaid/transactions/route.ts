import { NextRequest, NextResponse } from 'next/server';
import { getTransactions, saveTransactions } from '@/lib/plaid-storage';
import { createServerSupabaseClient } from '@/lib/supabase';
import { syncTransactionsForUser } from '@/lib/plaid-sync';

export async function GET(request: NextRequest) {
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
    const shouldSync = searchParams.get('sync') === '1' || searchParams.get('sync') === 'true';

    if (shouldSync && process.env.PLAID_CLIENT_ID && process.env.PLAID_SECRET) {
      await syncTransactionsForUser(userId);
    }

    const transactions = await getTransactions(userId);
    return NextResponse.json({ transactions });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : undefined;
    console.error('Error details:', { message: errorMessage, stack: errorStack });
    return NextResponse.json(
      { 
        error: 'Failed to fetch transactions',
        details: errorMessage,
        stack: process.env.NODE_ENV === 'development' ? errorStack : undefined
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId, transactions } = await request.json();

    if (!userId || !transactions) {
      return NextResponse.json({ error: 'User ID and transactions are required' }, { status: 400 });
    }

    await saveTransactions(userId, transactions);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error storing transactions:', error);
    return NextResponse.json(
      { error: 'Failed to store transactions' },
      { status: 500 }
    );
  }
}
