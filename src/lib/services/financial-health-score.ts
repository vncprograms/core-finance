

import { SupabaseClient } from '@supabase/supabase-js';

export interface FinancialHealthScore {
  score: number; // 0-100
  grade: 'A+' | 'A' | 'A-' | 'B+' | 'B' | 'B-' | 'C+' | 'C' | 'C-' | 'D' | 'F';
  breakdown: {
    budgetAdherence: number; // 0-100
    consistency: number; // 0-100
    savingsRate: number; // 0-100
    overBudgetFrequency: number; // 0-100 (inverse - lower frequency = higher score)
  };
  insights: string[];
  recommendations: string[];
}

export interface BudgetOverageRecord {
  budgetId: string;
  categoryName: string;
  month: string;
  overageAmount: number;
  overagePercentage: number;
  dateExceeded: string;
}

export class FinancialHealthScoreService {
  constructor(
    private supabase: SupabaseClient,
    private userId: string
  ) {}

  
  async calculateHealthScore(monthsToAnalyze: number = 6): Promise<FinancialHealthScore> {
    try {
      const overages = await this.getBudgetOverages(monthsToAnalyze);
      
      const budgetAdherence = this.calculateBudgetAdherence(overages);
      
      const consistency = await this.calculateConsistency(monthsToAnalyze);
      
      const savingsRate = await this.calculateSavingsRateScore(monthsToAnalyze);
      
      const overBudgetFrequency = this.calculateOverBudgetFrequencyScore(overages);

      const overallScore = Math.round(
        budgetAdherence * 0.35 +      // 35% - staying within budget
        consistency * 0.25 +           // 25% - consistent spending
        savingsRate * 0.25 +           // 25% - saving money
        overBudgetFrequency * 0.15     // 15% - avoiding overages
      );

      const grade = this.getGrade(overallScore);
      const insights = this.generateInsights(overages, budgetAdherence, consistency, savingsRate, overBudgetFrequency);
      const recommendations = this.generateRecommendations(overages, overallScore);

      return {
        score: overallScore,
        grade,
        breakdown: {
          budgetAdherence,
          consistency,
          savingsRate,
          overBudgetFrequency
        },
        insights,
        recommendations
      };
    } catch (error) {
      console.error('Error calculating financial health score:', error);
      return {
        score: 50,
        grade: 'C',
        breakdown: {
          budgetAdherence: 50,
          consistency: 50,
          savingsRate: 50,
          overBudgetFrequency: 50
        },
        insights: ['Unable to calculate financial health score'],
        recommendations: ['Connect your bank accounts and set up budgets to track your financial health']
      };
    }
  }

  
  private async getBudgetOverages(monthsToAnalyze: number): Promise<BudgetOverageRecord[]> {
    const cutoffDate = new Date();
    cutoffDate.setMonth(cutoffDate.getMonth() - monthsToAnalyze);
    const cutoffMonth = cutoffDate.toISOString().slice(0, 7);

    const { data: budgets, error } = await this.supabase
      .from('budgets')
      .select(`
        id,
        month,
        limit_amount,
        spent_amount,
        updated_at,
        budget_categories(name)
      `)
      .eq('user_id', this.userId)
      .gte('month', cutoffMonth)
      .eq('is_active', true);

    if (error || !budgets) {
      return [];
    }

    const overages: BudgetOverageRecord[] = [];

    for (const budget of budgets) {
      const spent = budget.spent_amount || 0;
      const limit = budget.limit_amount || 0;
      
      if (limit > 0 && spent > limit) {
        const overageAmount = spent - limit;
        const overagePercentage = ((spent / limit) - 1) * 100;

        const categoryName = (budget.budget_categories as any)?.name || 'Unknown';
        overages.push({
          budgetId: budget.id,
          categoryName,
          month: budget.month,
          overageAmount,
          overagePercentage,
          dateExceeded: budget.updated_at || new Date().toISOString()
        });
      }
    }

    return overages;
  }

  
  private calculateBudgetAdherence(overages: BudgetOverageRecord[]): number {
    if (overages.length === 0) {
      return 100; // Perfect adherence
    }

    const monthlyOverages = new Map<string, number>();
    overages.forEach(o => {
      const count = monthlyOverages.get(o.month) || 0;
      monthlyOverages.set(o.month, count + 1);
    });

    const monthsWithOverages = monthlyOverages.size;
    
    const adherenceScore = Math.max(0, 100 - (monthsWithOverages * 15));
    
    return Math.round(adherenceScore);
  }

  
  private async calculateConsistency(monthsToAnalyze: number): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setMonth(cutoffDate.getMonth() - monthsToAnalyze);

    const { data: transactions } = await this.supabase
      .from('transactions')
      .select('amount, date')
      .eq('user_id', this.userId)
      .gte('date', cutoffDate.toISOString().split('T')[0])
      .lt('amount', 0); // Only expenses

    if (!transactions || transactions.length === 0) {
      return 50; // Neutral score if no data
    }

    const monthlySpending = new Map<string, number>();
    transactions.forEach((tx: any) => {
      const month = tx.date.slice(0, 7);
      const current = monthlySpending.get(month) || 0;
      monthlySpending.set(month, current + Math.abs(tx.amount));
    });

    const amounts = Array.from(monthlySpending.values());
    if (amounts.length < 2) {
      return 50;
    }

    const mean = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    const variance = amounts.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / amounts.length;
    const stdDev = Math.sqrt(variance);
    const cv = mean > 0 ? stdDev / mean : 0;

    const consistencyScore = Math.max(0, 100 - (cv * 100));
    
    return Math.round(consistencyScore);
  }

  
  private async calculateSavingsRateScore(monthsToAnalyze: number): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setMonth(cutoffDate.getMonth() - monthsToAnalyze);

    const { data: transactions } = await this.supabase
      .from('transactions')
      .select('amount, date')
      .eq('user_id', this.userId)
      .gte('date', cutoffDate.toISOString().split('T')[0]);

    if (!transactions || transactions.length === 0) {
      return 50;
    }

    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach((tx: any) => {
      if (tx.amount > 0) {
        totalIncome += tx.amount;
      } else {
        totalExpenses += Math.abs(tx.amount);
      }
    });

    if (totalIncome === 0) {
      return 50; // Can't calculate without income
    }

    const savingsRate = ((totalIncome - totalExpenses) / totalIncome) * 100;
    
    let score = 0;
    if (savingsRate >= 20) {
      score = 100;
    } else if (savingsRate >= 10) {
      score = 75;
    } else if (savingsRate >= 5) {
      score = 50;
    } else if (savingsRate >= 0) {
      score = 25;
    } else {
      score = Math.max(0, 25 + (savingsRate * 5)); // Negative savings = very low score
    }

    return Math.round(score);
  }

  
  private calculateOverBudgetFrequencyScore(overages: BudgetOverageRecord[]): number {
    if (overages.length === 0) {
      return 100; // Perfect - no overages
    }

    const avgOveragePercentage = overages.reduce((sum, o) => sum + o.overagePercentage, 0) / overages.length;
    
    const score = Math.max(0, 100 - (avgOveragePercentage * 0.5));
    
    return Math.round(score);
  }

  
  private getGrade(score: number): FinancialHealthScore['grade'] {
    if (score >= 97) return 'A+';
    if (score >= 93) return 'A';
    if (score >= 90) return 'A-';
    if (score >= 87) return 'B+';
    if (score >= 83) return 'B';
    if (score >= 80) return 'B-';
    if (score >= 77) return 'C+';
    if (score >= 73) return 'C';
    if (score >= 70) return 'C-';
    if (score >= 60) return 'D';
    return 'F';
  }

  
  private generateInsights(
    overages: BudgetOverageRecord[],
    budgetAdherence: number,
    consistency: number,
    savingsRate: number,
    overBudgetFrequency: number
  ): string[] {
    const insights: string[] = [];

    if (overages.length > 0) {
      const topOverage = overages.reduce((max, o) => 
        o.overagePercentage > max.overagePercentage ? o : max
      );
      insights.push(`You've exceeded your ${topOverage.categoryName} budget ${overages.length} time(s) in the past 6 months.`);
    } else {
      insights.push('Great job! You\'ve stayed within all your budgets.');
    }

    if (budgetAdherence >= 80) {
      insights.push('Excellent budget adherence - you consistently stay within your limits.');
    } else if (budgetAdherence < 50) {
      insights.push('Consider reviewing your budgets - you frequently exceed them.');
    }

    if (consistency >= 75) {
      insights.push('Your spending is consistent month-to-month, which makes budgeting easier.');
    } else {
      insights.push('Your spending varies significantly. Consider averaging your expenses for better budgeting.');
    }

    if (savingsRate >= 75) {
      insights.push('Outstanding savings rate! You\'re building wealth effectively.');
    } else if (savingsRate < 25) {
      insights.push('Your savings rate is low. Try to save at least 10% of your income.');
    }

    return insights;
  }

  
  private generateRecommendations(
    overages: BudgetOverageRecord[],
    overallScore: number
  ): string[] {
    const recommendations: string[] = [];

    if (overages.length > 0) {
      const categories = [...new Set(overages.map(o => o.categoryName))];
      recommendations.push(`Review and adjust budgets for: ${categories.join(', ')}`);
    }

    if (overallScore < 70) {
      recommendations.push('Set up location-aware budgets to account for travel spending.');
      recommendations.push('Enable budget alerts to get notified before exceeding limits.');
    }

    if (overallScore >= 85) {
      recommendations.push('Maintain your excellent financial discipline!');
      recommendations.push('Consider increasing your savings goals.');
    }

    return recommendations;
  }

  
  async saveHealthScore(score: FinancialHealthScore): Promise<void> {
    try {
      await this.supabase
        .from('financial_health_scores')
        .upsert({
          user_id: this.userId,
          score: score.score,
          grade: score.grade,
          budget_adherence: score.breakdown.budgetAdherence,
          consistency: score.breakdown.consistency,
          savings_rate: score.breakdown.savingsRate,
          over_budget_frequency: score.breakdown.overBudgetFrequency,
          insights: score.insights,
          recommendations: score.recommendations,
          calculated_at: new Date().toISOString()
        }, {
          onConflict: 'user_id'
        });
    } catch (error) {
      console.error('Error saving health score:', error);
    }
  }
}
