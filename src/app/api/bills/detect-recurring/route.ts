import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { getTransactions } from '@/lib/plaid-storage';

export async function POST(request: NextRequest) {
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

    const transactions = await getTransactions(userId);

    const merchantGroups: { [key: string]: any[] } = {};
    
    transactions.forEach(transaction => {
      const merchant = transaction.merchant_name || transaction.name;
      if (!merchantGroups[merchant]) {
        merchantGroups[merchant] = [];
      }
      merchantGroups[merchant].push(transaction);
    });

    const recurringBills: any[] = [];
    const subscriptionKeywords = ['gym', 'fitness', 'netflix', 'spotify', 'amazon', 'subscription', 'membership', 'monthly', 'premium'];

    Object.entries(merchantGroups).forEach(([merchant, merchantTransactions]) => {
      if (merchantTransactions.length < 2) return;

      const merchantLower = merchant.toLowerCase();
      const isLikelySubscription = subscriptionKeywords.some(keyword => merchantLower.includes(keyword));

      const amounts = merchantTransactions.map(t => Math.abs(t.amount));
      const avgAmount = amounts.reduce((a, b) => a + b, 0) / amounts.length;
      const similarAmounts = amounts.filter(amt => Math.abs(amt - avgAmount) / avgAmount < 0.1);

      if (similarAmounts.length >= merchantTransactions.length * 0.8 || isLikelySubscription) {
        merchantTransactions.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        const intervals: number[] = [];
        for (let i = 1; i < merchantTransactions.length; i++) {
          const daysDiff = Math.round(
            (new Date(merchantTransactions[i].date).getTime() - new Date(merchantTransactions[i - 1].date).getTime()) / (1000 * 60 * 60 * 24)
          );
          intervals.push(daysDiff);
        }

        const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        let frequency = 'monthly';
        if (avgInterval <= 7) frequency = 'weekly';
        else if (avgInterval <= 14) frequency = 'biweekly';
        else if (avgInterval <= 35) frequency = 'monthly';
        else if (avgInterval <= 100) frequency = 'quarterly';
        else frequency = 'yearly';

        const lastTransaction = merchantTransactions[merchantTransactions.length - 1];
        const lastDate = new Date(lastTransaction.date);
        
        const nextDueDate = new Date(lastDate);
        switch (frequency) {
          case 'weekly':
            nextDueDate.setDate(nextDueDate.getDate() + 7);
            break;
          case 'biweekly':
            nextDueDate.setDate(nextDueDate.getDate() + 14);
            break;
          case 'monthly':
            nextDueDate.setMonth(nextDueDate.getMonth() + 1);
            break;
          case 'quarterly':
            nextDueDate.setMonth(nextDueDate.getMonth() + 3);
            break;
          case 'yearly':
            nextDueDate.setFullYear(nextDueDate.getFullYear() + 1);
            break;
        }

        recurringBills.push({
          name: merchant,
          amount: Math.round(avgAmount * 100) / 100,
          dueDate: nextDueDate.toISOString().split('T')[0],
          category: lastTransaction.category?.[0] || 'Other',
          isRecurring: true,
          frequency,
          merchantName: merchant,
          confidence: isLikelySubscription ? 0.9 : 0.7,
        });
      }
    });

    return NextResponse.json({ 
      bills: recurringBills,
      detected: recurringBills.length 
    });
  } catch (error) {
    console.error('Error detecting recurring bills:', error);
    return NextResponse.json(
      { error: 'Failed to detect recurring bills' },
      { status: 500 }
    );
  }
}





