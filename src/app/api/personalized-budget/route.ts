import { NextRequest, NextResponse } from 'next/server';
import { PersonalizedBudgetingEngine } from '@/lib/personalized-budgeting';

export async function POST(request: NextRequest) {
  try {
    const { userProfile, currentSpending, budgetCategory } = await request.json();

    if (!userProfile) {
      return NextResponse.json({ error: 'User profile is required' }, { status: 400 });
    }

    const engine = new PersonalizedBudgetingEngine(userProfile);
    
    const personalizedBudget = engine.generatePersonalizedBudget();
    
    const budgetInsights = engine.generateBudgetInsights(currentSpending || {});
    
    const optimalSavingsRate = engine.calculateOptimalSavingsRate();
    
    const locationData = engine.getLocationData(userProfile.location.state);
    
    const categoryInsights = [];
    if (budgetCategory) {
      const category = personalizedBudget.find(c => c.category === budgetCategory);
      if (category) {
        const current = currentSpending?.[budgetCategory] || 0;
        const percentage = (current / category.recommended) * 100;
        
        if (percentage > 120) {
          categoryInsights.push({
            type: 'warning',
            message: `You're spending ${percentage.toFixed(0)}% more than recommended on ${budgetCategory}.`,
            recommendation: `Consider reducing by $${Math.round(current - category.recommended)} to stay within budget.`,
            impact: 'high'
          });
        } else if (percentage < 80 && category.priority === 'essential') {
          categoryInsights.push({
            type: 'info',
            message: `You're spending ${percentage.toFixed(0)}% less than recommended on ${budgetCategory}.`,
            recommendation: `This might indicate under-spending on essentials. Consider if you need to increase this budget.`,
            impact: 'medium'
          });
        } else {
          categoryInsights.push({
            type: 'success',
            message: `Your spending on ${budgetCategory} is within recommended range.`,
            recommendation: `Keep up the good work! You're managing this category well.`,
            impact: 'low'
          });
        }
      }
    }
    
    const monthlyIncome = userProfile.income.net / 12;
    const totalSpending = Object.values(currentSpending || {}).reduce((sum: number, amount: unknown) => sum + (typeof amount === 'number' ? amount : 0), 0);
    const savingsRate = monthlyIncome > 0 ? (monthlyIncome - totalSpending) / monthlyIncome : 0;
    
    const healthInsights = [];
    
    if (savingsRate < 0.1) {
      healthInsights.push({
        type: 'warning',
        message: 'Your savings rate is below 10%.',
        recommendation: 'Consider reducing discretionary spending to build your emergency fund.',
        impact: 'high'
      });
    } else if (savingsRate > 0.2) {
      healthInsights.push({
        type: 'success',
        message: 'Excellent savings rate!',
        recommendation: 'Consider investing excess savings in tax-advantaged accounts.',
        impact: 'low'
      });
    }
    
    if (locationData.costOfLivingIndex > 120) {
      healthInsights.push({
        type: 'info',
        message: `You're in a high cost-of-living area (${locationData.state}).`,
        recommendation: 'Focus on the 50/30/20 rule: 50% needs, 30% wants, 20% savings.',
        impact: 'medium'
      });
    }
    
    if (userProfile.taxes.totalRate > 0.25) {
      healthInsights.push({
        type: 'info',
        message: `Your effective tax rate is ${(userProfile.taxes.totalRate * 100).toFixed(1)}%.`,
        recommendation: 'Consider maximizing tax-advantaged accounts like 401k and HSA.',
        impact: 'medium'
      });
    }
    
    return NextResponse.json({
      personalizedBudget,
      budgetInsights,
      optimalSavingsRate,
      locationData,
      categoryInsights,
      healthInsights,
      financialHealth: {
        savingsRate,
        totalSpending,
        monthlyIncome,
        healthScore: Math.min(100, Math.max(0, savingsRate * 500)) // Convert to 0-100 score
      }
    });
    
  } catch (error) {
    console.error('Error generating AI insights:', error);
    return NextResponse.json(
      { 
        error: 'Failed to generate AI insights',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}