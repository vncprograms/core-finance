import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    let { recommendations, month, useLocationAdjustment = true } = body;

    if (!recommendations || !Array.isArray(recommendations)) {
      return NextResponse.json({ error: 'Recommendations array is required' }, { status: 400 });
    }

    const targetMonth = month || new Date().toISOString().slice(0, 7);

    console.log(`Generating AI budgets for user ${user.id}, month ${targetMonth}`);

    if (useLocationAdjustment) {
      const { data: profileData } = await (supabase as any)
        .from('user_profiles')
        .select('country, state, city, zip_code, annual_income, filing_status, num_dependents, retirement_401k, hsa_contribution, other_deductions')
        .eq('user_id', user.id)
        .single();

      if (profileData && profileData.state && profileData.city) {
        const { LocationTaxOptimizer } = await import('@/lib/location-tax-optimizer');
        
        const location = {
          country: profileData.country || 'USA',
          state: profileData.state,
          city: profileData.city,
          zipCode: profileData.zip_code || ''
        };

        const taxProfile = {
          annualIncome: profileData.annual_income || 0,
          filingStatus: (profileData.filing_status || 'single') as 'single' | 'married' | 'head_of_household',
          numDependents: profileData.num_dependents || 0,
          retirement401k: profileData.retirement_401k || 0,
          hsaContribution: profileData.hsa_contribution || 0,
          otherDeductions: profileData.other_deductions || 0
        };

        const optimizer = new LocationTaxOptimizer(location, taxProfile);
        const adjustedBudgets = optimizer.adjustBudgetsForLocation(recommendations);

        recommendations = recommendations.map((rec: any, index: number) => {
          const adjusted = adjustedBudgets[index];
          if (adjusted) {
            return {
              ...rec,
              recommendedAmount: adjusted.locationAdjusted,
              reasoning: `${rec.reasoning || ''} Adjusted for ${location.city} cost of living (${adjusted.reasoning}).`.trim()
            };
          }
          return rec;
        });

        console.log(`Applied location adjustments for ${location.city}, ${location.state}`);
      }
    }

    await (supabase as any)
      .from('budgets')
      .delete()
      .eq('user_id', user.id)
      .eq('month', targetMonth);

    const budgetsToCreate = recommendations
      .filter((rec: any) => rec.categoryId && rec.recommendedAmount > 0)
      .map((rec: any) => ({
        user_id: user.id,
        category_id: rec.categoryId,
        month: targetMonth,
        limit_amount: rec.recommendedAmount,
        spent_amount: 0,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }));

    if (budgetsToCreate.length === 0) {
      return NextResponse.json({ 
        success: true,
        message: 'No budgets to create',
        count: 0
      });
    }

    const { data: createdBudgets, error: insertError } = await (supabase as any)
      .from('budgets')
      .insert(budgetsToCreate)
      .select(`
        *,
        budget_categories(name, description, icon, color, is_essential)
      `);

    if (insertError) {
      console.error('Error creating budgets:', insertError);
      return NextResponse.json({ error: 'Failed to create budgets' }, { status: 500 });
    }

    const transformedBudgets = (createdBudgets || []).map((budget: any) => ({
      id: budget.id,
      categoryId: budget.category_id,
      name: budget.budget_categories?.name || 'Unknown',
      description: budget.budget_categories?.description || '',
      icon: budget.budget_categories?.icon || 'DollarSign',
      color: budget.budget_categories?.color || '#6B7280',
      isEssential: budget.budget_categories?.is_essential || false,
      limit: budget.limit_amount,
      spent: budget.spent_amount,
      remaining: budget.limit_amount - budget.spent_amount,
      percentage: 0,
      month: budget.month,
      isActive: budget.is_active
    }));

    console.log(`Created ${transformedBudgets.length} AI-generated budgets`);

    return NextResponse.json({
      success: true,
      budgets: transformedBudgets,
      count: transformedBudgets.length,
      month: targetMonth
    });
  } catch (error) {
    console.error('AI Budget generation error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

