import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { rateLimit, getRateLimitIdentifier, RATE_LIMITS, detectBot } from '@/lib/rate-limit';
import { getTransactions } from '@/lib/plaid-storage';
import { detectRecurringTransactions } from '@/lib/recurring-transactions';

export async function GET(request: NextRequest) {
  try {

    const identifier = getRateLimitIdentifier(request);
    const rateLimitResult = await rateLimit(identifier, RATE_LIMITS.GENERAL);
    
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      );
    }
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

    const { data: bills, error } = await (supabase as any)
      .from('bills')
      .select('*')
      .eq('user_id', userId)
      .order('due_date', { ascending: true });

    if (error) {
      console.error('Error fetching bills:', error);
      return NextResponse.json(
        { error: 'Database error: ' + error.message, details: error },
        { status: 500 }
      );
    }

    const stored = bills || [];
    const storedNameKeys = new Set(
      stored.map((b: { name?: string }) => (b.name || '').toLowerCase().replace(/\s+/g, ' ').trim()).filter(Boolean)
    );

    let suggested_bills: Record<string, unknown>[] = [];
    try {
      const txs = await getTransactions(userId);
      const detected = detectRecurringTransactions(txs as any);
      for (const rt of detected) {
        const nameKey = (rt.name || '').toLowerCase().replace(/\s+/g, ' ').trim();
        if (nameKey && storedNameKeys.has(nameKey)) continue;
        const freq =
          rt.frequency === 'bi-weekly'
            ? 'biweekly'
            : rt.frequency === 'weekly'
              ? 'weekly'
              : rt.frequency;
        suggested_bills.push({
          id: `suggested-${rt.id}`,
          name: rt.name,
          amount: Math.round(rt.amount * 100) / 100,
          due_date: rt.nextDueDate,
          next_due_date: rt.nextDueDate,
          category: rt.category || 'Other',
          is_paid: false,
          is_recurring: true,
          frequency: freq,
          merchant_name: rt.merchant || rt.name,
          last_paid_date: rt.lastProcessed || null,
          is_suggested: true,
          confidence: rt.confidence,
        });
      }
    } catch (e) {
      console.warn('GET /api/bills: suggested bills skipped:', e);
    }

    return NextResponse.json({ bills: stored, suggested_bills });
  } catch (error: any) {
    console.error('Error in GET /api/bills:', error);
    return NextResponse.json(
      { error: 'Server error: ' + (error?.message || 'Unknown error') },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    if (detectBot(request)) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const identifier = getRateLimitIdentifier(request);
    const rateLimitResult = await rateLimit(identifier, RATE_LIMITS.GENERAL);
    
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      );
    }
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
    const { name, amount, dueDate, category, isRecurring, frequency, merchantName } = await request.json();

    if (!name || !amount || !dueDate) {
      return NextResponse.json(
        { error: 'Name, amount, and due date are required' },
        { status: 400 }
      );
    }

    let nextDueDate = dueDate;
    if (isRecurring && frequency) {
      const currentDate = new Date(dueDate);
      switch (frequency) {
        case 'weekly':
          currentDate.setDate(currentDate.getDate() + 7);
          break;
        case 'biweekly':
          currentDate.setDate(currentDate.getDate() + 14);
          break;
        case 'monthly':
          currentDate.setMonth(currentDate.getMonth() + 1);
          break;
        case 'quarterly':
          currentDate.setMonth(currentDate.getMonth() + 3);
          break;
        case 'yearly':
          currentDate.setFullYear(currentDate.getFullYear() + 1);
          break;
      }
      nextDueDate = currentDate.toISOString().split('T')[0];
    }

    const { data: bill, error } = await (supabase as any)
      .from('bills')
      .insert({
        user_id: userId,
        name,
        amount,
        due_date: dueDate,
        next_due_date: nextDueDate,
        category: category || 'Other',
        is_recurring: isRecurring || false,
        frequency: frequency || 'monthly',
        merchant_name: merchantName || null,
        is_paid: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating bill:', error);
      return NextResponse.json(
        { error: 'Failed to create bill' },
        { status: 500 }
      );
    }

    return NextResponse.json({ bill });
  } catch (error) {
    console.error('Error in POST /api/bills:', error);
    return NextResponse.json(
      { error: 'Failed to create bill' },
      { status: 500 }
    );
  }
}





