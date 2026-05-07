import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";
import { LocationResolverService } from "@/lib/services/location-resolver";
import { ContextClassifierService } from "@/lib/services/context-classifier";
import { HomeProfileService } from "@/lib/services/home-profile";


export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { transactionIds } = body;

    const locationResolver = new LocationResolverService(supabase);
    const contextClassifier = new ContextClassifierService(supabase);
    const homeProfileService = new HomeProfileService(supabase);

    let homeProfile = await homeProfileService.getHomeProfile(user.id);
    if (!homeProfile) {
      homeProfile = await homeProfileService.autoComputeHomeLocation(user.id);
    }

    let query = supabase
      .from('transactions')
      .select('id, user_id, merchant_name, name, date, amount, category')
      .eq('user_id', user.id)
      .eq('pending', false);

    if (transactionIds && transactionIds.length > 0) {
      query = query.in('id', transactionIds);
    } else {
      const { data: taggedTransactions } = await supabase
        .from('transaction_location_tags')
        .select('transaction_id')
        .eq('user_id', user.id);

      const taggedIds = taggedTransactions?.map(t => t.transaction_id) || [];
      if (taggedIds.length > 0) {
        query = query.not('id', 'in', `(${taggedIds.join(',')})`);
      }
    }

    const { data: transactions, error: txError } = await query;

    if (txError) {
      throw new Error(`Failed to fetch transactions: ${txError.message}`);
    }

    if (!transactions || transactions.length === 0) {
      return NextResponse.json({ 
        resolved: 0,
        message: 'No transactions to resolve'
      });
    }

    let resolved = 0;
    for (const transaction of transactions) {
      try {
        const locationTag = await locationResolver.resolveTransactionLocation(
          {
            id: transaction.id,
            userId: transaction.user_id,
            merchantName: transaction.merchant_name,
            name: transaction.name,
            date: transaction.date,
            amount: transaction.amount,
            category: transaction.category,
          },
          homeProfile
        );

        await locationResolver.saveLocationTag(locationTag);

        const context = await contextClassifier.classifyTransaction(
          transaction.id,
          user.id,
          locationTag,
          homeProfile,
          transaction.merchant_name || transaction.name
        );

        await contextClassifier.saveContext(context);
        resolved++;
      } catch (error) {
        console.error(`Error resolving transaction ${transaction.id}:`, error);
      }
    }

    return NextResponse.json({
      resolved,
      total: transactions.length,
      message: `Resolved ${resolved} of ${transactions.length} transactions`
    });
  } catch (error: any) {
    console.error('Error resolving locations:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to resolve locations' },
      { status: 500 }
    );
  }
}
