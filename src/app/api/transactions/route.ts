import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  try {
    if (!supabaseAdmin) {
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get('categoryId');
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    let query = supabaseAdmin
      .from('transactions')
      .select(`
        *,
        categories(name),
        accounts(name)
      `)
      .order('date', { ascending: false })
      .limit(50);

    if (categoryId) {
      query = query.eq('category_id', categoryId);
    }

    if (from) {
      query = query.gte('date', from);
    }

    if (to) {
      query = query.lte('date', to);
    }

    const { data: transactions, error } = (await query) as { data: any[]; error: any };

    if (error) {
      console.error('Error fetching transactions:', error);
      return NextResponse.json({ error: 'Failed to fetch transactions' }, { status: 500 });
    }

    const items = transactions?.map(transaction => ({
      id: transaction.id,
      date: transaction.date,
      merchant: transaction.merchant,
      category: transaction.categories?.name || 'Uncategorized',
      amount: transaction.amount,
      description: transaction.description,
      account: transaction.accounts?.name
    })) || [];

    return NextResponse.json({ items });
  } catch (error) {
    console.error('Transaction API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!supabaseAdmin) {
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    const body = await req.json();
    const { merchant, amount, categoryId, accountId, date, description } = body;

    const { data, error } = (await (supabaseAdmin as any)
      .from('transactions')
      .insert({
        merchant,
        amount,
        category_id: categoryId,
        account_id: accountId,
        date,
        description,
        user_id: '00000000-0000-0000-0000-000000000000' // Replace with actual user ID
      })
      .select()) as { data: any[]; error: any };

    if (error) {
      console.error('Error creating transaction:', error);
      return NextResponse.json({ error: 'Failed to create transaction' }, { status: 500 });
    }

    return NextResponse.json(data[0], { status: 201 });
  } catch (error) {
    console.error('Transaction creation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}