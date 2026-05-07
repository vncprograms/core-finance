
import { LocationTaxOptimizer, UserLocation, TaxProfile, TaxOptimizationResult, LocationAwareBudget } from './location-tax-optimizer';

interface Transaction {
  id: string;
  amount: number;
  category: string[];
  date: string;
  name: string;
}

interface CategorySpending {
  category: string;
  totalSpent: number;
  transactionCount: number;
  avgPerMonth: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  recommendation: number;
  confidence: number; // 0-1 scale
}

interface BudgetRecommendation {
  category: string;
  categoryId: string;
  recommendedAmount: number;
  currentAverage: number;
  confidence: number;
  reasoning: string;
  savingsOpportunity?: number;
}

interface AIBudgetAnalysis {
  totalMonthlyIncome: number;
  totalMonthlySpending: number;
  recommendations: BudgetRecommendation[];
  savingsRate: number;
  healthScore: number; // 0-100
  insights: string[];
  taxOptimization?: TaxOptimizationResult;
  locationAdjustedBudgets?: LocationAwareBudget[];
}

export class AIBudgetAnalyzer {
  private transactions: Transaction[];
  private monthsToAnalyze: number;
  private location?: UserLocation;
  private taxProfile?: TaxProfile;

  constructor(
    transactions: Transaction[], 
    monthsToAnalyze: number = 6,
    location?: UserLocation,
    taxProfile?: TaxProfile
  ) {
    this.transactions = transactions;
    this.monthsToAnalyze = monthsToAnalyze;
    this.location = location;
    this.taxProfile = taxProfile;
  }

  
  public analyze(): AIBudgetAnalysis {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - this.monthsToAnalyze);

    const recentTransactions = this.transactions.filter(t => 
      new Date(t.date) >= sixMonthsAgo
    );

    const income = recentTransactions.filter(t => t.amount > 0);
    const expenses = recentTransactions.filter(t => t.amount < 0);

    const categorySpending = this.analyzeCategorySpending(expenses);

    const recommendations = this.generateRecommendations(categorySpending);

    const totalIncome = Math.max(0, this.calculateMonthlyAverage(income.map(t => t.amount)));
    const totalSpending = Math.abs(this.calculateMonthlyAverage(expenses.map(t => t.amount)));
    
    let savingsRate = 0;
    if (totalIncome > 0) {
      const rawSavingsRate = ((totalIncome - totalSpending) / totalIncome) * 100;
      savingsRate = Math.max(-100, Math.min(100, rawSavingsRate));
    } else if (totalSpending > 0) {
      savingsRate = -100;
    }
    
    const healthScore = this.calculateHealthScore(savingsRate, categorySpending, totalIncome, totalSpending);

    const insights = this.generateInsights(categorySpending, savingsRate, totalIncome, totalSpending);

    let taxOptimization: TaxOptimizationResult | undefined;
    let locationAdjustedBudgets: LocationAwareBudget[] | undefined;

    if (this.location && this.taxProfile) {
      const optimizer = new LocationTaxOptimizer(this.location, this.taxProfile);
      taxOptimization = optimizer.optimize();
      locationAdjustedBudgets = optimizer.adjustBudgetsForLocation(recommendations);
      
      insights.push(...taxOptimization.insights);
    }

    return {
      totalMonthlyIncome: totalIncome,
      totalMonthlySpending: totalSpending,
      recommendations,
      savingsRate,
      healthScore,
      insights,
      taxOptimization,
      locationAdjustedBudgets
    };
  }

  
  private analyzeCategorySpending(expenses: Transaction[]): CategorySpending[] {
    const categoryMap = new Map<string, number[]>();

    expenses.forEach(transaction => {
      const category = transaction.category[0] || 'Other';
      const amount = Math.abs(transaction.amount);
      
      if (!categoryMap.has(category)) {
        categoryMap.set(category, []);
      }
      categoryMap.get(category)!.push(amount);
    });

    const categorySpending: CategorySpending[] = [];
    
    categoryMap.forEach((amounts, category) => {
      const totalSpent = amounts.reduce((sum, amt) => sum + amt, 0);
      const avgPerMonth = totalSpent / this.monthsToAnalyze;
      const trend = this.detectTrend(amounts);
      const recommendation = this.calculateRecommendation(avgPerMonth, trend);
      const confidence = this.calculateConfidence(amounts);

      categorySpending.push({
        category,
        totalSpent,
        transactionCount: amounts.length,
        avgPerMonth,
        trend,
        recommendation,
        confidence
      });
    });

    return categorySpending.sort((a, b) => b.totalSpent - a.totalSpent);
  }

  
  private detectTrend(amounts: number[]): 'increasing' | 'decreasing' | 'stable' {
    if (amounts.length < 3) return 'stable';

    const firstHalf = amounts.slice(0, Math.floor(amounts.length / 2));
    const secondHalf = amounts.slice(Math.floor(amounts.length / 2));

    const firstAvg = firstHalf.reduce((sum, amt) => sum + amt, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, amt) => sum + amt, 0) / secondHalf.length;

    const changePercent = ((secondAvg - firstAvg) / firstAvg) * 100;

    if (changePercent > 10) return 'increasing';
    if (changePercent < -10) return 'decreasing';
    return 'stable';
  }

  
  private calculateRecommendation(avgPerMonth: number, trend: string): number {
    switch (trend) {
      case 'increasing':
        return Math.ceil(avgPerMonth * 1.15);
      case 'decreasing':
        return Math.ceil(avgPerMonth);
      case 'stable':
        return Math.ceil(avgPerMonth * 1.10);
      default:
        return Math.ceil(avgPerMonth * 1.10);
    }
  }

  
  private calculateConfidence(amounts: number[]): number {
    if (amounts.length < 3) return 0.5;

    const avg = amounts.reduce((sum, amt) => sum + amt, 0) / amounts.length;
    const variance = amounts.reduce((sum, amt) => sum + Math.pow(amt - avg, 2), 0) / amounts.length;
    const stdDev = Math.sqrt(variance);
    const coefficientOfVariation = stdDev / avg;

    if (coefficientOfVariation < 0.2) return 0.95;
    if (coefficientOfVariation < 0.4) return 0.85;
    if (coefficientOfVariation < 0.6) return 0.70;
    return 0.60;
  }

  
  private generateRecommendations(categorySpending: CategorySpending[]): BudgetRecommendation[] {
    return categorySpending.map(cat => {
      const reasoning = this.generateReasoning(cat);
      const savingsOpportunity = this.identifySavingsOpportunity(cat);

      return {
        category: cat.category,
        categoryId: '', // Will be filled by API when mapping to budget_categories
        recommendedAmount: cat.recommendation,
        currentAverage: cat.avgPerMonth,
        confidence: cat.confidence,
        reasoning,
        savingsOpportunity
      };
    });
  }

  
  private generateReasoning(cat: CategorySpending): string {
    const trendText = {
      'increasing': 'Your spending here is trending up',
      'decreasing': 'Your spending here is trending down',
      'stable': 'Your spending here is consistent'
    }[cat.trend];

    const confidenceText = cat.confidence > 0.85 ? 'with high confidence' : 'based on available data';

    return `${trendText}. We recommend $${cat.recommendation.toFixed(0)}/month ${confidenceText}.`;
  }

  
  private identifySavingsOpportunity(cat: CategorySpending): number | undefined {
    const savingsCategories = ['Food & Dining', 'Entertainment', 'Shopping', 'Transportation'];
    
    if (savingsCategories.includes(cat.category) && cat.avgPerMonth > 200) {
      const potentialSavings = cat.avgPerMonth * 0.125; // 12.5%
      return Math.round(potentialSavings);
    }

    return undefined;
  }

  
  private calculateHealthScore(savingsRate: number, categorySpending: CategorySpending[], totalIncome: number, totalSpending: number): number {
    if (totalIncome === 0 && totalSpending > 0) {
      return 10; // Very low score - spending without income data
    }
    
    if (totalSpending > totalIncome * 1.5) {
      return 20; // Very low score - spending 150%+ of income
    }
    
    let score = 0;

    if (savingsRate >= 20) score += 40;
    else if (savingsRate >= 15) score += 35;
    else if (savingsRate >= 10) score += 25;
    else if (savingsRate >= 5) score += 15;
    else if (savingsRate > 0) score += 5;
    else if (savingsRate > -20) score += 2; // Small credit for being close

    const avgConfidence = categorySpending.reduce((sum, cat) => sum + cat.confidence, 0) / categorySpending.length;
    score += Math.round(avgConfidence * 30);

    const essentialCategories = categorySpending.filter(cat => 
      ['Housing', 'Food & Dining', 'Transportation', 'Healthcare'].includes(cat.category)
    );
    const hasEssentials = essentialCategories.length >= 3;
    score += hasEssentials ? 30 : 15;

    return Math.min(Math.round(score), 100);
  }

  
  private generateInsights(
    categorySpending: CategorySpending[], 
    savingsRate: number, 
    income: number, 
    spending: number
  ): string[] {
    const insights: string[] = [];

    if (savingsRate < 10) {
      insights.push(`💡 Your savings rate is ${savingsRate.toFixed(1)}%. Aim for at least 20% to build wealth faster.`);
    } else if (savingsRate >= 20) {
      insights.push(`🎉 Great job! You're saving ${savingsRate.toFixed(1)}% of your income.`);
    }

    const topCategory = categorySpending[0];
    if (topCategory) {
      const percentOfSpending = (topCategory.avgPerMonth / spending) * 100;
      if (percentOfSpending > 30) {
        insights.push(`⚠️ ${topCategory.category} is ${percentOfSpending.toFixed(0)}% of your spending. Consider if this aligns with your priorities.`);
      }
    }

    const increasingCategories = categorySpending.filter(cat => cat.trend === 'increasing');
    if (increasingCategories.length > 2) {
      insights.push(`📈 ${increasingCategories.length} categories are trending up. Review these to stay on budget.`);
    }

    const savingsCategories = ['Food & Dining', 'Entertainment', 'Shopping', 'Transportation'];
    const totalSavingsOpportunity = categorySpending
      .filter(cat => savingsCategories.includes(cat.category) && cat.avgPerMonth > 200)
      .reduce((sum, cat) => sum + (cat.avgPerMonth * 0.125), 0);
    
    if (totalSavingsOpportunity > 100) {
      insights.push(`💰 Potential to save $${totalSavingsOpportunity.toFixed(0)}/month by optimizing discretionary spending.`);
    }

    if (spending > income * 0.95) {
      insights.push(`⚠️ You're spending ${((spending / income) * 100).toFixed(0)}% of your income. Consider ways to increase income or reduce expenses.`);
    }

    return insights;
  }

  
  private calculateMonthlyAverage(amounts: number[]): number {
    if (amounts.length === 0) return 0;
    const total = amounts.reduce((sum, amt) => sum + amt, 0);
    return total / this.monthsToAnalyze;
  }
}

