import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { BudgetNormalizationEngine } from '@/lib/services/budget-normalization-engine';


export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { month } = body;
    const targetMonth = month || new Date().toISOString().slice(0, 7);

    const { data: profile } = await (supabase as any)
      .from('user_profiles')
      .select('city, state, zip_code')
      .eq('user_id', user.id)
      .single();

    const city = profile?.city || '';
    const state = profile?.state || '';

    const { data: budgets, error: budgetError } = await (supabase as any)
      .from('budgets')
      .select(`
        id,
        limit_amount,
        spent_amount,
        month,
        is_active,
        budget_categories (
          id,
          name,
          icon,
          color
        )
      `)
      .eq('user_id', user.id)
      .eq('month', targetMonth)
      .eq('is_active', true);

    if (budgetError) {
      console.error('Error fetching budgets:', budgetError);
      return NextResponse.json({ error: 'Failed to fetch budgets' }, { status: 500 });
    }

    if (!budgets || budgets.length === 0) {
      return NextResponse.json({
        alerts: [],
        message: 'No active budgets found for this month'
      });
    }

    let engine: BudgetNormalizationEngine | null = null;
    if (city && state) {
      engine = new BudgetNormalizationEngine(city, state);
    }

    const [tYear, tMonth] = targetMonth.split('-').map(Number);
    const daysInMonth = new Date(tYear, tMonth, 0).getDate();
    const today = new Date();
    const dayOfMonth = today.getFullYear() === tYear && today.getMonth() + 1 === tMonth
      ? today.getDate()
      : daysInMonth;
    const remainingDays = Math.max(0, daysInMonth - dayOfMonth);

    const budgetItems = budgets.map((b: any) => {
      const spent = b.spent_amount || 0;
      const limit = b.limit_amount;
      const percentage = limit > 0 ? (spent / limit) * 100 : 0;
      const dailyRate = dayOfMonth > 0 ? spent / dayOfMonth : 0;
      const projectedTotal = spent + (dailyRate * remainingDays);
      const projectedOverage = Math.max(0, projectedTotal - limit);

      return {
        id: b.id,
        category: b.budget_categories?.name || 'Unknown',
        limit,
        spent,
        percentage,
        dailyRate,
        projectedTotal,
        projectedOverage,
        remainingDays,
      };
    });

    const alerts = engine
      ? engine.evaluateAlerts(budgetItems.map((b: any) => ({ id: b.id, category: b.category, limit: b.limit, spent: b.spent })))
      : budgetItems.map((b: any) => {
          const exceeded = b.percentage >= 100;
          const danger = b.percentage >= 90;
          const projectedExceed = !exceeded && b.projectedTotal > b.limit;
          const projectedDanger = !exceeded && !projectedExceed && b.projectedTotal > b.limit * 0.9;

          let alertLevel: string;
          let message: string;
          let shouldNotify: boolean;

          if (exceeded) {
            alertLevel = 'exceeded';
            message = `🚨 ${b.category} exceeded by $${Math.round(b.spent - b.limit)}`;
            shouldNotify = true;
          } else if (danger) {
            alertLevel = 'danger';
            message = `⚠️ ${b.category} at ${Math.round(b.percentage)}%`;
            shouldNotify = true;
          } else if (projectedExceed) {
            alertLevel = 'projected_exceed';
            message = `📈 ${b.category} projected to exceed by $${Math.round(b.projectedOverage)} at current pace ($${Math.round(b.dailyRate)}/day)`;
            shouldNotify = true;
          } else if (projectedDanger) {
            alertLevel = 'projected_warning';
            message = `� ${b.category} on pace to hit ${Math.round((b.projectedTotal / b.limit) * 100)}% — $${Math.round(b.dailyRate)}/day`;
            shouldNotify = false; // warning only, no email
          } else {
            alertLevel = b.percentage >= 75 ? 'warning' : 'safe';
            message = b.percentage >= 75
              ? `⚠️ ${b.category} at ${Math.round(b.percentage)}%`
              : `✅ ${b.category} on track`;
            shouldNotify = b.percentage >= 75;
          }

          return {
            budgetId: b.id,
            category: b.category,
            limit: b.limit,
            spent: b.spent,
            percentage: Math.round(b.percentage * 10) / 10,
            dailyRate: Math.round(b.dailyRate * 100) / 100,
            projectedTotal: Math.round(b.projectedTotal * 100) / 100,
            projectedOverage: Math.round(b.projectedOverage * 100) / 100,
            remainingDays: b.remainingDays,
            alertLevel,
            message,
            shouldNotify,
          };
        });

    const alertsToNotify = alerts.filter((a: any) => a.shouldNotify);
    let emailsSent = 0;

    const { data: prefs } = await (supabase as any)
      .from('budget_preferences')
      .select('budget_alerts_enabled')
      .eq('user_id', user.id)
      .single();

    const alertsEnabled = prefs?.budget_alerts_enabled !== false; // default true

    if (alertsEnabled && alertsToNotify.length > 0 && user.email) {
      const today = new Date().toISOString().split('T')[0];
      const { data: sentAlerts } = await (supabase as any)
        .from('budget_alert_log')
        .select('budget_id')
        .eq('user_id', user.id)
        .eq('alert_date', today);

      const alreadySentIds = new Set((sentAlerts || []).map((a: any) => a.budget_id));

      for (const alert of alertsToNotify) {
        if (alreadySentIds.has(alert.budgetId)) continue;

        try {
          const emailPayload = {
            budgetName: alert.category,
            category: alert.category,
            spent: alert.spent,
            budgetAmount: alert.limit,
            type: alert.alertLevel === 'exceeded' ? 'overage' : 'warning',
          };

          const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
          const emailResponse = await fetch(`${baseUrl}/api/budgets/send-alert-email`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': authHeader || '',
            },
            body: JSON.stringify(emailPayload),
          });

          if (emailResponse.ok) {
            emailsSent++;
            await (supabase as any)
              .from('budget_alert_log')
              .insert({
                user_id: user.id,
                budget_id: alert.budgetId,
                alert_date: today,
                alert_level: alert.alertLevel,
                category: alert.category,
                spent: alert.spent,
                limit_amount: alert.limit,
              });
          }
        } catch (emailErr) {
          console.error(`Failed to send alert for ${alert.category}:`, emailErr);
        }
      }
    }

    let normalizedInsights: any[] = [];
    if (engine) {
      normalizedInsights = budgetItems.map((b: any) => {
        const normalized = engine!.normalizeBudget(b.category, b.limit);
        const postTax = engine!.calculatePostTaxSpending(b.category, b.spent);
        return {
          ...normalized,
          postTax,
        };
      });
    }

    return NextResponse.json({
      alerts,
      alertsSent: emailsSent,
      alertsEnabled,
      normalizedInsights,
      location: city && state ? `${city}, ${state}` : null,
      month: targetMonth,
    });
  } catch (error) {
    console.error('Budget check-alerts error:', error);
    return NextResponse.json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}
