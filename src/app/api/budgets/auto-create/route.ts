import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { AutoBudgetService } from '@/lib/auto-budget-service';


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

    console.log(`Auto-creating budgets for user ${user.id}, month ${targetMonth}`);

    const autoBudgetService = new AutoBudgetService(supabase, user.id);
    const result = await autoBudgetService.createAutoBudgets(targetMonth);

    if (!result.success) {
      return NextResponse.json(result, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Auto-budget creation error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}


export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const autoBudgetService = new AutoBudgetService(supabase, user.id);
    const shouldCreate = await autoBudgetService.shouldCreateBudgetsForCurrentMonth();
    const preferences = await autoBudgetService.getAutoBudgetPreferences();
    const { location, taxProfile } = await autoBudgetService.getUserLocationAndTaxProfile();

    return NextResponse.json({
      shouldCreate,
      preferences,
      hasLocation: location !== null && taxProfile !== null,
      location: location ? `${location.city}, ${location.state}` : null
    });
  } catch (error) {
    console.error('Auto-budget check error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}


