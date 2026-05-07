import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient, supabaseAdmin } from "@/lib/supabase";
import { customEmailService } from "@/lib/custom-email";
import { computeAndSyncBudgetSpending } from "@/lib/budget-sync";

function num(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}


export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { month } = await req.json().catch(() => ({}));
    const targetMonth = month || new Date().toISOString().slice(0, 7);
    
    console.log(`Syncing budget spending for user ${user.id}, month ${targetMonth}`);

    const computation = await computeAndSyncBudgetSpending(supabase, user.id, targetMonth);

    console.log(`Successfully updated ${computation.updatedCount} budgets`);

    const { data: updatedBudgets, error: refreshError } = (await (supabase as any)
      .from('budgets')
      .select('*')
      .eq('user_id', user.id)
      .eq('month', targetMonth)
      .eq('is_active', true)) as unknown as { data: any[] | null; error: any };
    
    if (refreshError) {
      console.error('Error refreshing budgets after sync:', refreshError);
    }

    const budgetsToCheck = updatedBudgets || [];
    const alertCategoryIds = [...new Set(budgetsToCheck.map((b: any) => b.category_id).filter(Boolean))];
    const alertCategoryNameById: Record<string, string> = {};
    const readCatsClient = supabaseAdmin || supabase;
    if (alertCategoryIds.length > 0) {
      const { data: alertCats } = await (readCatsClient as any)
        .from('budget_categories')
        .select('id, name')
        .in('id', alertCategoryIds);
      for (const c of alertCats || []) {
        if (c?.id && c?.name) alertCategoryNameById[String(c.id)] = String(c.name);
      }
    }
    const emailAlerts: Array<{
      budgetId: string;
      category: string;
      type: string;
      percentage: number;
      emailSent?: boolean;
    }> = [];
    
    for (const budget of budgetsToCheck) {
      const categoryName =
        (budget.category_id ? alertCategoryNameById[String(budget.category_id)] : undefined) || 'Other';
      const spentAmount = num(budget.spent_amount);
      const limitAmount = num(budget.limit_amount);
      
      if (limitAmount <= 0) continue;
      
      const percentage = (spentAmount / limitAmount) * 100;
      
      let alertType: string | null = null;
      let shouldSendEmail = false;
      
      if (percentage >= 100) {
        alertType = 'overspend';
        shouldSendEmail = true;
      } else if (percentage >= 80) {
        alertType = 'approaching_limit';
        shouldSendEmail = true;
      }
      
      if (shouldSendEmail && alertType) {
        const today = new Date().toISOString().split('T')[0];
        const { data: existingAlerts } = await supabase
          .from('budget_alerts')
          .select('id')
          .eq('user_id', user.id)
          .eq('budget_id', budget.id)
          .eq('alert_type', alertType)
          .gte('created_at', `${today}T00:00:00.000Z`)
          .limit(1);
        
        if (!existingAlerts || existingAlerts.length === 0) {
          let emailNotificationsEnabled = true;
          const { data: bp, error: bpErr } = await supabase
            .from('budget_preferences')
            .select('budget_alerts_enabled')
            .eq('user_id', user.id)
            .maybeSingle();
          if (!bpErr && bp && bp.budget_alerts_enabled === false) {
            emailNotificationsEnabled = false;
          }
          
          if (emailNotificationsEnabled && user.email) {
            const overage = Math.max(0, spentAmount - limitAmount);
            const remaining = Math.max(0, limitAmount - spentAmount);
            
            const emailSubject = percentage >= 100 
              ? `Budget Exceeded: ${categoryName}`
              : `Budget Alert: ${categoryName}`;
            
            const emailHtml = `
              <!DOCTYPE html>
              <html>
              <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <style>
                  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0a0a0a; color: #ffffff; margin: 0; padding: 20px; }
                  .container { max-width: 600px; margin: 0 auto; background: #1a1a1a; border-radius: 16px; padding: 32px; border: 1px solid #2a2a2a; }
                  .header { text-align: center; margin-bottom: 32px; }
                  .logo { font-size: 32px; font-weight: bold; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
                  .alert-badge { background: linear-gradient(135deg, ${percentage >= 100 ? '#ef4444 0%, #dc2626 100%' : '#f59e0b 0%, #d97706 100%'}); color: white; padding: 12px 24px; border-radius: 8px; display: inline-block; margin-bottom: 24px; font-weight: 600; }
                  .amount { font-size: 36px; font-weight: bold; color: ${percentage >= 100 ? '#ef4444' : '#f59e0b'}; margin: 16px 0; }
                  .details { background: #252525; padding: 20px; border-radius: 12px; margin: 24px 0; }
                  .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #2a2a2a; }
                  .detail-row:last-child { border-bottom: none; }
                  .label { color: #a0a0a0; }
                  .value { font-weight: 600; }
                  .button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; margin-top: 24px; font-weight: 600; }
                  .footer { margin-top: 32px; text-align: center; color: #666; font-size: 14px; }
                </style>
              </head>
              <body>
                <div class="container">
                  <div class="header">
                    <div class="logo">CF</div>
                    <div class="alert-badge">${percentage >= 100 ? 'Budget Exceeded' : 'Budget Alert'}</div>
                  </div>
                  
                  <h1 style="color: #ffffff; margin: 0 0 16px 0;">${percentage >= 100 ? `Your ${categoryName} budget has been exceeded` : `You've used ${Math.round(percentage)}% of your ${categoryName} budget`}</h1>
                  
                  <div style="text-align: center;">
                    <div class="amount">${percentage >= 100 ? `$${overage.toFixed(2)} over budget` : `$${remaining.toFixed(2)} remaining`}</div>
                  </div>

                  <div class="details">
                    <div class="detail-row">
                      <span class="label">Budget Category:</span>
                      <span class="value">${categoryName}</span>
                    </div>
                    <div class="detail-row">
                      <span class="label">Budget Amount:</span>
                      <span class="value">$${limitAmount.toFixed(2)}</span>
                    </div>
                    <div class="detail-row">
                      <span class="label">Current Spending:</span>
                      <span class="value" style="color: ${percentage >= 100 ? '#ef4444' : '#f59e0b'};">$${spentAmount.toFixed(2)}</span>
                    </div>
                    ${percentage >= 100 ? `
                    <div class="detail-row">
                      <span class="label">Overage:</span>
                      <span class="value" style="color: #ef4444;">$${overage.toFixed(2)}</span>
                    </div>
                    ` : `
                    <div class="detail-row">
                      <span class="label">Remaining:</span>
                      <span class="value" style="color: #10b981;">$${remaining.toFixed(2)}</span>
                    </div>
                    `}
                    <div class="detail-row">
                      <span class="label">Percentage Used:</span>
                      <span class="value" style="color: ${percentage >= 100 ? '#ef4444' : '#f59e0b'};">${Math.round(percentage)}%</span>
                    </div>
                  </div>

                  <div style="text-align: center;">
                    <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://usecorefinance.com'}/budget" class="button">View Budgets</a>
                  </div>

                  <div class="footer">
                    <p>This is an automated notification from Core Finance.</p>
                    <p>You're receiving this because you have budget alerts enabled.</p>
                  </div>
                </div>
              </body>
              </html>
            `;
            
            const emailText = `
${percentage >= 100 ? 'Budget Exceeded' : 'Budget Alert'}: ${categoryName}

${percentage >= 100 
  ? `Your ${categoryName} budget has been exceeded by $${overage.toFixed(2)}.`
  : `You've used ${Math.round(percentage)}% of your ${categoryName} budget. You have $${remaining.toFixed(2)} remaining.`}

Budget Details:
- Category: ${categoryName}
- Budget Amount: $${limitAmount.toFixed(2)}
- Current Spending: $${spentAmount.toFixed(2)}
${percentage >= 100 
  ? `- Overage: $${overage.toFixed(2)}`
  : `- Remaining: $${remaining.toFixed(2)}`}
- Percentage Used: ${Math.round(percentage)}%

View your budgets: ${process.env.NEXT_PUBLIC_APP_URL || 'https://usecorefinance.com'}/budget

This is an automated notification from Core Finance.
            `;
            
            try {
              const emailSent = await customEmailService.sendEmail({
                to: user.email,
                subject: emailSubject,
                html: emailHtml,
                text: emailText
              });
              
              if (emailSent) {
                await supabase
                  .from('budget_alerts')
                  .insert({
                    user_id: user.id,
                    budget_id: budget.id,
                    alert_type: alertType,
                    message: percentage >= 100
                      ? `You've exceeded your ${categoryName} budget by $${overage.toFixed(2)} (${Math.round(percentage)}%)`
                      : `You're approaching your ${categoryName} budget limit (${Math.round(percentage)}% used)`,
                    threshold_percentage: percentage >= 100 ? 100 : 80,
                    is_read: false
                  });
                
                emailAlerts.push({
                  budgetId: budget.id,
                  category: categoryName,
                  type: alertType,
                  percentage: Math.round(percentage),
                  emailSent: true
                });
                
                console.log(`Sent ${alertType} email alert for budget ${budget.id} (${categoryName})`);
              } else {
                console.error(`Failed to send email alert for budget ${budget.id}`);
                emailAlerts.push({
                  budgetId: budget.id,
                  category: categoryName,
                  type: alertType,
                  percentage: Math.round(percentage),
                  emailSent: false
                });
              }
            } catch (emailError) {
              console.error(`Error sending email alert for budget ${budget.id}:`, emailError);
            }
          }
        } else {
          console.log(`Skipping ${alertType} alert for budget ${budget.id} - already sent today`);
        }
      }
    }

    return NextResponse.json({
      success: true,
      month: computation.month,
      totalTransactions: computation.totalTransactions,
      expenseTransactions: computation.expenseTransactions,
      totalExpenseDollars: computation.totalExpenseDollars,
      matchedByCategory: computation.matchedByCategory,
      unmatchedTotal: computation.unmatchedTotal,
      unmatchedSample: computation.unmatchedSample,
      updatedCount: computation.updatedCount,
      updates: computation.updates,
      spendingByCategory: computation.spendingByCategory,
      emailAlertsSent: emailAlerts.filter(a => a.emailSent).length,
      emailAlerts
    });
  } catch (error) {
    console.error('Budget sync error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
