import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { AIBudgetAnalyzer } from '@/lib/ai-budget-analyzer';
import { analyzeWithOpenAI, generateInsightsWithOpenAI } from '@/lib/openai-budget-analyzer';

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    let { monthsToAnalyze = 6, location, taxProfile } = body;

    console.log(`AI Budget Analysis requested for user ${user.id}, analyzing ${monthsToAnalyze} months`);

    if (!location || !taxProfile) {
      const { data: profileData } = await (supabase as any)
        .from('user_profiles')
        .select('country, state, city, zip_code, annual_income, filing_status, num_dependents, retirement_401k, hsa_contribution, other_deductions')
        .eq('user_id', user.id)
        .single();

      if (profileData && profileData.state && profileData.city) {
        location = {
          country: profileData.country || 'USA',
          state: profileData.state,
          city: profileData.city,
          zipCode: profileData.zip_code || ''
        };

        taxProfile = {
          annualIncome: profileData.annual_income || 0,
          filingStatus: (profileData.filing_status || 'single') as 'single' | 'married' | 'head_of_household',
          numDependents: profileData.num_dependents || 0,
          retirement401k: profileData.retirement_401k || 0,
          hsaContribution: profileData.hsa_contribution || 0,
          otherDeductions: profileData.other_deductions || 0
        };

        console.log(`Auto-fetched location: ${location.city}, ${location.state}`);
      }
    }

    if (location) {
      console.log(`Location-aware analysis for ${location.city}, ${location.state}`);
    }

    const { data: transactions, error: txError } = await (supabase as any)
      .from('transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(1000);

    if (txError) {
      console.error('Error fetching transactions:', txError);
      return NextResponse.json({
        totalMonthlyIncome: 0,
        totalMonthlySpending: 0,
        recommendations: [],
        savingsRate: 0,
        healthScore: 0,
        insights: ['Connect your bank accounts to get AI-powered budget recommendations']
      });
    }

    if (!transactions || transactions.length === 0) {
      return NextResponse.json({
        totalMonthlyIncome: 0,
        totalMonthlySpending: 0,
        recommendations: [],
        savingsRate: 0,
        healthScore: 0,
        insights: ['Connect your bank accounts to get started with AI budgeting']
      });
    }

    const formattedTransactions = transactions.map((t: any) => ({
      id: t.id,
      amount: t.amount,
      category: t.category || ['Other'],
      date: t.date,
      name: t.name || 'Transaction'
    }));

    const analyzer = new AIBudgetAnalyzer(
      formattedTransactions, 
      monthsToAnalyze,
      location,
      taxProfile
    );
    const analysis = analyzer.analyze();

    const isDataSuspicious = analysis.totalMonthlyIncome < 500 || 
                            (analysis.totalMonthlySpending > analysis.totalMonthlyIncome * 2);
    
    let finalAnalysis = { ...analysis };
    
    if (isDataSuspicious && process.env.OPENAI_API_KEY) {
      console.log('Data appears unrealistic, using OpenAI for validation...');
      try {
        const openAIResult = await analyzeWithOpenAI(
          formattedTransactions,
          analysis.totalMonthlyIncome,
          analysis.totalMonthlySpending,
          location
        );
        
        if (openAIResult.correctedIncome && openAIResult.correctedIncome > analysis.totalMonthlyIncome) {
          console.log(`OpenAI corrected income: ${analysis.totalMonthlyIncome} -> ${openAIResult.correctedIncome}`);
          finalAnalysis.totalMonthlyIncome = openAIResult.correctedIncome;
          
          const rawSavingsRate = ((finalAnalysis.totalMonthlyIncome - finalAnalysis.totalMonthlySpending) / finalAnalysis.totalMonthlyIncome) * 100;
          finalAnalysis.savingsRate = Math.max(-100, Math.min(100, rawSavingsRate));
        }
        
        if (openAIResult.insights.length > 0) {
          finalAnalysis.insights = [...openAIResult.insights, ...finalAnalysis.insights];
        }
        
        if (openAIResult.recommendations.length > 0) {
          finalAnalysis.recommendations = openAIResult.recommendations.map(rec => ({
            ...rec,
            categoryId: '',
            currentAverage: rec.recommendedAmount * 0.9 // Estimate
          }));
        }
        
      } catch (openAIError) {
        console.error('OpenAI analysis failed:', openAIError);
        finalAnalysis.insights.unshift('⚠️ Income data appears incomplete - connect all bank accounts for better recommendations');
      }
    }

    const { data: categories } = await (supabase as any)
      .from('budget_categories')
      .select('*');

    const categoryMap = new Map(
      (categories || []).map((cat: any) => [cat.name, cat.id])
    );

    const enrichedRecommendations = finalAnalysis.recommendations.map(rec => ({
      ...rec,
      categoryId: categoryMap.get(rec.category) || ''
    }));

    const result = {
      ...finalAnalysis,
      recommendations: enrichedRecommendations
    };

    console.log(`AI Analysis complete: ${enrichedRecommendations.length} recommendations generated`);
    console.log(`Final metrics - Income: $${result.totalMonthlyIncome.toFixed(0)}, Spending: $${result.totalMonthlySpending.toFixed(0)}, Savings Rate: ${result.savingsRate.toFixed(1)}%`);

    return NextResponse.json(result);
  } catch (error) {
    console.error('AI Budget analysis error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

