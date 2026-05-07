import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { BudgetNormalizationEngine } from '@/lib/services/budget-normalization-engine';


export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const month = searchParams.get('month') || new Date().toISOString().slice(0, 7);

    const { data: profile } = await (supabase as any)
      .from('user_profiles')
      .select('city, state, zip_code, country')
      .eq('user_id', user.id)
      .single();

    if (!profile?.city || !profile?.state) {
      return NextResponse.json({
        hasLocation: false,
        message: 'Set your city and state in Settings to unlock location-aware budget insights.',
        normalizedBudgets: [],
        postTaxSpending: [],
        locationProfile: null,
      });
    }

    const engine = new BudgetNormalizationEngine(
      profile.city,
      profile.state,
      profile.zip_code
    );

    const locationProfile = engine.buildLocationProfile();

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
      .eq('month', month)
      .eq('is_active', true);

    if (budgetError) {
      console.error('Error fetching budgets:', budgetError);
      return NextResponse.json({ error: 'Failed to fetch budgets' }, { status: 500 });
    }

    if (!budgets || budgets.length === 0) {
      return NextResponse.json({
        hasLocation: true,
        locationProfile,
        normalizedBudgets: [],
        postTaxSpending: [],
        alerts: [],
        message: 'No active budgets for this month.',
      });
    }

    const budgetItems = budgets.map((b: any) => ({
      category: b.budget_categories?.name || 'Unknown',
      limit: b.limit_amount,
    }));

    const normalizedBudgets = engine.normalizeAll(budgetItems);

    const spendingItems = budgets.map((b: any) => ({
      category: b.budget_categories?.name || 'Unknown',
      spent: b.spent_amount || 0,
    }));

    const postTaxSpending = engine.calculateAllPostTax(spendingItems);

    const alertItems = budgets.map((b: any) => ({
      id: b.id,
      category: b.budget_categories?.name || 'Unknown',
      limit: b.limit_amount,
      spent: b.spent_amount || 0,
    }));

    const alerts = engine.evaluateAlerts(alertItems);

    const summaryInsights = generateSummaryInsights(
      locationProfile,
      normalizedBudgets,
      postTaxSpending,
      alerts
    );

    return NextResponse.json({
      hasLocation: true,
      locationProfile,
      normalizedBudgets,
      postTaxSpending,
      alerts,
      summaryInsights,
      month,
    });
  } catch (error) {
    console.error('Location insights error:', error);
    return NextResponse.json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}


function generateSummaryInsights(
  profile: any,
  normalized: any[],
  postTax: any[],
  alerts: any[]
): string[] {
  const insights: string[] = [];

  const overallPct = Math.round((profile.overallCostIndex - 1) * 100);
  if (overallPct > 10) {
    insights.push(
      `📍 ${profile.city}, ${profile.state} is ${overallPct}% more expensive than the national average. Your budgets are adjusted accordingly.`
    );
  } else if (overallPct < -10) {
    insights.push(
      `💰 ${profile.city}, ${profile.state} is ${Math.abs(overallPct)}% cheaper than average — great for stretching your budget.`
    );
  } else {
    insights.push(
      `📍 ${profile.city}, ${profile.state} is close to the national average cost of living.`
    );
  }

  const tightBudgets = normalized.filter((n: any) =>
    n.tightnessLabel === 'very_tight' || n.tightnessLabel === 'tight'
  );
  if (tightBudgets.length > 0) {
    const names = tightBudgets.map((b: any) => b.category).join(', ');
    insights.push(
      `🔍 Your ${names} budget${tightBudgets.length > 1 ? 's are' : ' is'} tight relative to ${profile.city} costs. Consider adjusting if you're consistently over.`
    );
  }

  const totalTaxImpact = postTax.reduce((sum: number, p: any) => sum + p.taxAmount, 0);
  if (totalTaxImpact > 10) {
    insights.push(
      `💸 Sales tax adds ~$${Math.round(totalTaxImpact)} to your monthly spending in ${profile.state}. Factor this into your budgets.`
    );
  }

  const exceededCount = alerts.filter((a: any) => a.alertLevel === 'exceeded').length;
  if (exceededCount > 0) {
    insights.push(
      `🚨 ${exceededCount} budget${exceededCount > 1 ? 's have' : ' has'} been exceeded this month.`
    );
  }

  return insights;
}
