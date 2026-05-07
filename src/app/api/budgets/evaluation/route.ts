import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";
import { BudgetEvaluationService } from "@/lib/services/budget-evaluation";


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

    const service = new BudgetEvaluationService(supabase);
    const evaluations = await service.evaluateBudgetsForMonth(user.id, month);

    return NextResponse.json({ evaluations });
  } catch (error: any) {
    console.error('Error fetching budget evaluations:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch budget evaluations' },
      { status: 500 }
    );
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
    const { budgetId, month } = body;

    if (!budgetId || !month) {
      return NextResponse.json(
        { error: 'budgetId and month are required' },
        { status: 400 }
      );
    }

    const { data: budget, error: budgetError } = await supabase
      .from('budgets')
      .select('*')
      .eq('id', budgetId)
      .eq('user_id', user.id)
      .single();

    if (budgetError || !budget) {
      return NextResponse.json(
        { error: 'Budget not found' },
        { status: 404 }
      );
    }

    const service = new BudgetEvaluationService(supabase);
    const evaluation = await service.evaluateSingleBudget(
      user.id,
      budgetId,
      budget.category_id,
      month,
      budget.base_amount || budget.limit_amount,
      budget.adjust_for_travel !== false
    );

    return NextResponse.json({ evaluation });
  } catch (error: any) {
    console.error('Error evaluating budget:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to evaluate budget' },
      { status: 500 }
    );
  }
}
