import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';


export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data, error } = await (supabase as any)
      .from('budget_preferences')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching budget preferences:', error);
      return NextResponse.json({ error: 'Failed to fetch preferences' }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json({
        autoBudgetEnabled: false,
        autoBudgetMethod: 'ai_recommended',
        autoBudgetDay: 1,
        rolloverUnused: false,
        adjustBasedOnSpending: true,
        monthsToAnalyze: 6,
        budgetAlertsEnabled: true
      });
    }

    return NextResponse.json({
      autoBudgetEnabled: data.auto_budget_enabled || false,
      autoBudgetMethod: data.auto_budget_method || 'ai_recommended',
      autoBudgetDay: data.auto_budget_day || 1,
      rolloverUnused: data.rollover_unused || false,
      adjustBasedOnSpending: data.adjust_based_on_spending !== false,
      monthsToAnalyze: data.months_to_analyze || 6,
      budgetAlertsEnabled: data.budget_alerts_enabled !== false
    });
  } catch (error) {
    console.error('Budget preferences GET error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}


export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      autoBudgetEnabled,
      autoBudgetMethod,
      autoBudgetDay,
      rolloverUnused,
      adjustBasedOnSpending,
      monthsToAnalyze,
      budgetAlertsEnabled
    } = body;

    const day = autoBudgetDay || 1;
    if (day < 1 || day > 28) {
      return NextResponse.json({ error: 'autoBudgetDay must be between 1 and 28' }, { status: 400 });
    }

    const validMethods = ['ai_recommended', 'previous_month', 'average', 'custom'];
    const method = autoBudgetMethod || 'ai_recommended';
    if (!validMethods.includes(method)) {
      return NextResponse.json({ error: 'Invalid autoBudgetMethod' }, { status: 400 });
    }

    const { data, error } = await (supabase as any)
      .from('budget_preferences')
      .upsert({
        user_id: user.id,
        auto_budget_enabled: autoBudgetEnabled !== undefined ? autoBudgetEnabled : false,
        auto_budget_method: method,
        auto_budget_day: day,
        rollover_unused: rolloverUnused !== undefined ? rolloverUnused : false,
        adjust_based_on_spending: adjustBasedOnSpending !== undefined ? adjustBasedOnSpending : true,
        months_to_analyze: monthsToAnalyze || 6,
        budget_alerts_enabled: budgetAlertsEnabled !== undefined ? budgetAlertsEnabled : true,
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.error('Error saving budget preferences:', error);
      return NextResponse.json({ error: 'Failed to save preferences' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      preferences: {
        autoBudgetEnabled: data.auto_budget_enabled,
        autoBudgetMethod: data.auto_budget_method,
        autoBudgetDay: data.auto_budget_day,
        rolloverUnused: data.rollover_unused,
        adjustBasedOnSpending: data.adjust_based_on_spending,
        monthsToAnalyze: data.months_to_analyze,
        budgetAlertsEnabled: data.budget_alerts_enabled
      }
    });
  } catch (error) {
    console.error('Budget preferences POST error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}


