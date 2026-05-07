import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: transactionId } = await params;

    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Authorization header required' }, { status: 401 });
    }

    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { category, name, amount, date, merchant_name } = body;

    const updateFields: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };

    if (category !== undefined) {
      updateFields.category = Array.isArray(category) ? category : [category];
    }
    if (name !== undefined) updateFields.name = name;
    if (amount !== undefined) updateFields.amount = amount;
    if (date !== undefined) updateFields.date = date;
    if (merchant_name !== undefined) updateFields.merchant_name = merchant_name;

    console.log(`PATCH /api/plaid/transactions/${transactionId} - updating:`, Object.keys(updateFields));

    const { data, error } = await (supabase as any)
      .from('transactions')
      .update(updateFields)
      .eq('transaction_id', transactionId)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) {
      console.error('Error updating transaction:', error);
      return NextResponse.json({ error: 'Failed to update transaction' }, { status: 500 });
    }

    if (category !== undefined && data) {
      const merchantKey = (data.merchant_name || data.name || '').trim();
      if (merchantKey) {
        const normalizedName = merchantKey
          .toUpperCase()
          .replace(/\b(INC|LLC|LTD|CORP|CO|COMPANY|GROUP|HOLDINGS|ENTERPRISES?)\b/g, '')
          .replace(/[#*]\d+/g, '')
          .replace(/\s{2,}/g, ' ')
          .trim();

        const categoryValue = Array.isArray(category) ? category[0] : category;

        try {
          await (supabase as any)
            .from('merchant_category_mappings')
            .upsert({
              user_id: user.id,
              merchant_name: merchantKey,
              normalized_name: normalizedName,
              category: categoryValue,
              confidence: 1.0,
              usage_count: 1,
              updated_at: new Date().toISOString(),
            }, {
              onConflict: 'user_id,normalized_name',
            });
          console.log(`Saved merchant mapping: "${normalizedName}" → "${categoryValue}"`);
        } catch (mappingError) {
          console.warn('Failed to save merchant mapping:', mappingError);
        }
      }
    }

    return NextResponse.json({
      success: true,
      transaction: {
        id: data.transaction_id,
        amount: data.amount,
        date: data.date,
        name: data.name,
        category: data.category || ['Other'],
        merchant_name: data.merchant_name || undefined,
        account_id: data.account_id,
      },
    });
  } catch (error) {
    console.error('Transaction update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
