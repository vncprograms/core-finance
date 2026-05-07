

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { LocationAwareBudgetGenerator } from '@/lib/services/location-aware-budget-generator';

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { category, monthsToAnalyze = 6 } = body;

    const openAIApiKey = process.env.OPENAI_API_KEY;

    const generator = new LocationAwareBudgetGenerator(
      supabase,
      user.id,
      openAIApiKey
    );

    if (category) {
      const recommendation = await generator.generateBudgetForCategory(category, monthsToAnalyze);
      
      if (!recommendation) {
        return NextResponse.json({
          error: `No transactions found for category "${category}". Connect your bank accounts and start spending to generate location-aware budgets.`
        }, { status: 404 });
      }

      return NextResponse.json({
        success: true,
        recommendation
      });
    } else {
      const recommendations = await generator.generateAllBudgets(monthsToAnalyze);
      
      return NextResponse.json({
        success: true,
        recommendations,
        count: recommendations.length
      });
    }
  } catch (error) {
    console.error('Error generating location-aware budgets:', error);
    return NextResponse.json({
      error: 'Failed to generate location-aware budgets',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
