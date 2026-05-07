

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { customEmailService } from '@/lib/custom-email';
import { calendarMonthToISODateRange } from '@/lib/calendar-month';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    
    const authHeader = req.headers.get('Authorization');
    const apiKey = req.headers.get('X-API-Key');
    const cronSecret = process.env.CRON_SECRET;

    let supabase;
    let userId: string | undefined;

    if (apiKey && cronSecret && apiKey === cronSecret) {
      userId = body.userId as string | undefined;

      if (!userId) {
        supabase = createServerSupabaseClient();
        return await monitorAllUsers(supabase);
      }

      supabase = createServerSupabaseClient();
      const { data: { user } } = await supabase.auth.admin.getUserById(userId);
      if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
    } else if (authHeader) {
      supabase = createServerSupabaseClient(authHeader);
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      userId = user.id;
    } else {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const { month } = body;
    const targetMonth = (month as string | undefined) || new Date().toISOString().slice(0, 7);

    console.log(`Monitoring budgets for user ${userId}, month ${targetMonth}`);

    await syncBudgetSpending(supabase, userId, targetMonth);

    const alerts = await checkAndSendBudgetAlerts(supabase, userId, targetMonth);


    return NextResponse.json({
      success: true,
      month: targetMonth,
      alertsSent: alerts.filter(a => a.sent).length,
      alertsFailed: alerts.filter(a => !a.sent).length,
      alerts
    });
  } catch (error) {
    console.error('Budget monitoring error:', error);
    return NextResponse.json({
      error: 'Budget monitoring failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}


async function syncBudgetSpending(supabase: any, userId: string, month: string) {
  const { startDate, endDate } = calendarMonthToISODateRange(month);

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .gte('date', startDate)
    .lte('date', endDate);

  if (!transactions) return;

  const spendingByCategory: Record<string, number> = {};
  
  transactions.forEach((tx: any) => {
    if (tx.amount < 0) {
      const category = mapTransactionCategory(tx.category);
      const amount = Math.abs(tx.amount);
      spendingByCategory[category] = (spendingByCategory[category] || 0) + amount;
    }
  });

  const { data: budgets } = await supabase
    .from('budgets')
    .select(`
      *,
      budget_categories(name)
    `)
    .eq('user_id', userId)
    .eq('month', month)
    .eq('is_active', true);

  if (!budgets) return;

  for (const budget of budgets) {
    const categoryName = budget.budget_categories?.name || 'Other';
    const spentAmount = spendingByCategory[categoryName] || 0;
    
    if (Math.abs(budget.spent_amount - spentAmount) > 0.01) {
      await supabase
        .from('budgets')
        .update({
          spent_amount: spentAmount,
          updated_at: new Date().toISOString()
        })
        .eq('id', budget.id);
    }
  }
}


async function checkAndSendBudgetAlerts(
  supabase: any,
  userId: string,
  month: string
): Promise<Array<{ category: string; sent: boolean; type: string }>> {
  const alerts: Array<{ category: string; sent: boolean; type: string }> = [];

  const { data: { user } } = await supabase.auth.admin.getUserById(userId);
  if (!user?.email) {
    return alerts;
  }

  const { data: budgets } = await supabase
    .from('budgets')
    .select(`
      *,
      budget_categories(name)
    `)
    .eq('user_id', userId)
    .eq('month', month)
    .eq('is_active', true);

  if (!budgets) return alerts;

  const today = new Date().toISOString().split('T')[0];

  for (const budget of budgets) {
    const categoryName = budget.budget_categories?.name || 'Other';
    const spentAmount = budget.spent_amount || 0;
    const limitAmount = budget.limit_amount || 0;
    
    if (limitAmount <= 0) continue;

    const percentage = (spentAmount / limitAmount) * 100;
    
    let alertType: string | null = null;
    if (percentage >= 100) {
      alertType = 'overspend';
    } else if (percentage >= 80) {
      alertType = 'approaching_limit';
    }

    if (alertType) {
      const { data: existingAlerts } = await supabase
        .from('budget_alerts')
        .select('id')
        .eq('user_id', userId)
        .eq('budget_id', budget.id)
        .eq('alert_type', alertType)
        .gte('created_at', `${today}T00:00:00.000Z`)
        .limit(1);

      if (!existingAlerts || existingAlerts.length === 0) {
        const overage = Math.max(0, spentAmount - limitAmount);
        const remaining = Math.max(0, limitAmount - spentAmount);

        const emailSubject = percentage >= 100 
          ? `Budget Exceeded: ${categoryName}`
          : `Budget Alert: ${categoryName}`;

        const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://usecorefinance.com';
        const emailHtml = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: system-ui, sans-serif; background: #0a0a0a; color: #fff; padding: 20px; }
              .container { max-width: 600px; margin: 0 auto; background: #1a1a1a; border-radius: 16px; padding: 32px; }
              .alert-badge { background: ${percentage >= 100 ? '#ef4444' : '#f59e0b'}; padding: 12px 24px; border-radius: 8px; display: inline-block; margin-bottom: 24px; font-weight: 600; }
              .amount { font-size: 36px; font-weight: bold; color: ${percentage >= 100 ? '#ef4444' : '#f59e0b'}; margin: 16px 0; }
              .details { background: #252525; padding: 20px; border-radius: 12px; margin: 24px 0; }
              .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #2a2a2a; }
              .detail-row:last-child { border-bottom: none; }
              .button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; margin-top: 24px; font-weight: 600; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="alert-badge">⚠️ ${percentage >= 100 ? 'Budget Exceeded' : 'Budget Alert'}</div>
              <h1>${percentage >= 100 ? `Your ${categoryName} budget has been exceeded` : `You've used ${Math.round(percentage)}% of your ${categoryName} budget`}</h1>
              <div style="text-align: center;">
                <div class="amount">${percentage >= 100 ? `$${overage.toFixed(2)} over budget` : `$${remaining.toFixed(2)} remaining`}</div>
              </div>
              <div class="details">
                <div class="detail-row">
                  <span>Category:</span>
                  <span>${categoryName}</span>
                </div>
                <div class="detail-row">
                  <span>Budget:</span>
                  <span>$${limitAmount.toFixed(2)}</span>
                </div>
                <div class="detail-row">
                  <span>Spent:</span>
                  <span style="color: ${percentage >= 100 ? '#ef4444' : '#f59e0b'};">$${spentAmount.toFixed(2)}</span>
                </div>
                <div class="detail-row">
                  <span>Percentage:</span>
                  <span style="color: ${percentage >= 100 ? '#ef4444' : '#f59e0b'};">${Math.round(percentage)}%</span>
                </div>
              </div>
              <div style="text-align: center;">
                <a href="${appUrl}/budget" class="button">View Budgets</a>
              </div>
            </div>
          </body>
          </html>
        `;

        try {
          const emailSent = await customEmailService.sendEmail({
            to: user.email,
            subject: emailSubject,
            html: emailHtml,
            text: `${emailSubject}\n\n${percentage >= 100 ? `You've exceeded your ${categoryName} budget by $${overage.toFixed(2)}.` : `You've used ${Math.round(percentage)}% of your ${categoryName} budget.`}`
          });

          if (emailSent) {
            await supabase
              .from('budget_alerts')
              .insert({
                user_id: userId,
                budget_id: budget.id,
                alert_type: alertType,
                message: percentage >= 100
                  ? `You've exceeded your ${categoryName} budget by $${overage.toFixed(2)}`
                  : `You're approaching your ${categoryName} budget limit (${Math.round(percentage)}% used)`,
                threshold_percentage: percentage >= 100 ? 100 : 80,
                is_read: false
              });

            alerts.push({ category: categoryName, sent: true, type: alertType });
          } else {
            alerts.push({ category: categoryName, sent: false, type: alertType });
          }
        } catch (error) {
          console.error(`Error sending alert for ${categoryName}:`, error);
          alerts.push({ category: categoryName, sent: false, type: alertType });
        }
      }
    }
  }

  return alerts;
}


async function monitorAllUsers(supabase: any) {
  const { data: budgets } = await supabase
    .from('budgets')
    .select('user_id')
    .eq('is_active', true)
    .eq('month', new Date().toISOString().slice(0, 7));

  if (!budgets) {
    return NextResponse.json({ success: true, message: 'No active budgets to monitor' });
  }

  const userIds: string[] = [...new Set<string>(budgets.map((b: any) => b.user_id as string))];
  const results = [];

  for (const userId of userIds) {
    try {
      const result = await checkAndSendBudgetAlerts(
        supabase,
        userId,
        new Date().toISOString().slice(0, 7)
      );
      results.push({ userId, alerts: result.length });
    } catch (error) {
      console.error(`Error monitoring user ${userId}:`, error);
      results.push({ userId, error: error instanceof Error ? error.message : 'Unknown error' });
    }
  }

  return NextResponse.json({
    success: true,
    usersMonitored: userIds.length,
    results
  });
}


function mapTransactionCategory(transactionCategory: string | string[]): string {
  const categories = Array.isArray(transactionCategory) 
    ? transactionCategory 
    : [transactionCategory || 'Other'];
  
  const categoryStr = categories.join(' ').toLowerCase();

  if (categoryStr.includes('food') || categoryStr.includes('restaurant') || categoryStr.includes('dining') || categoryStr.includes('grocery')) {
    return 'Food & Dining';
  }
  if (categoryStr.includes('housing') || categoryStr.includes('rent') || categoryStr.includes('mortgage')) {
    return 'Housing';
  }
  if (categoryStr.includes('transport') || categoryStr.includes('gas') || categoryStr.includes('car')) {
    return 'Transportation';
  }
  if (categoryStr.includes('health') || categoryStr.includes('medical')) {
    return 'Healthcare';
  }
  if (categoryStr.includes('entertainment') || categoryStr.includes('recreation')) {
    return 'Entertainment';
  }
  if (categoryStr.includes('shop') || categoryStr.includes('store')) {
    return 'Shopping';
  }
  if (categoryStr.includes('travel') || categoryStr.includes('hotel') || categoryStr.includes('airline')) {
    return 'Travel';
  }

  return 'Other';
}
