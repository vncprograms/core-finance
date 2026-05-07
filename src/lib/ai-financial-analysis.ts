"use client";

import { Transaction } from './storage';

export interface FinancialData {
  transactions: Transaction[];
  accounts: unknown[];
  totalBalance: number;
  monthlyIncome: number;
  monthlySpending: number;
}

export interface AIInsight {
  type: 'spending_pattern' | 'savings_opportunity' | 'anomaly' | 'trend' | 'recommendation';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  actionable: boolean;
  action?: string;
  confidence: number;
  category?: string;
  amount?: number;
  timeframe?: string;
}

export interface BudgetRecommendation {
  category: string;
  currentSpending: number;
  recommendedBudget: number;
  reasoning: string;
  priority: 'high' | 'medium' | 'low';
}

export interface SavingsOpportunity {
  title: string;
  description: string;
  potentialSavings: number;
  timeframe: string;
  difficulty: 'easy' | 'medium' | 'hard';
  steps: string[];
}

export class AIFinancialAnalyzer {

  async analyzeFinancialData(data: FinancialData): Promise<AIInsight[]> {
    try {
      const prompt = this.buildAnalysisPrompt(data);
      const response = await this.callOpenAI(prompt);
      return this.parseAIResponse(response);
    } catch (error) {
      console.error('AI analysis failed:', error);
      return this.generateMockInsights(data);
    }
  }

  async generateBudgetRecommendations(data: FinancialData): Promise<BudgetRecommendation[]> {
    try {
      const prompt = this.buildBudgetPrompt(data);
      const response = await this.callOpenAI(prompt);
      return this.parseBudgetResponse(response);
    } catch (error) {
      console.error('Budget analysis failed:', error);
      return this.generateMockBudgetRecommendations(data);
    }
  }

  async findSavingsOpportunities(data: FinancialData): Promise<SavingsOpportunity[]> {
    try {
      const prompt = this.buildSavingsPrompt(data);
      const response = await this.callOpenAI(prompt);
      return this.parseSavingsResponse(response);
    } catch (error) {
      console.error('Savings analysis failed:', error);
      return this.generateMockSavingsOpportunities(data);
    }
  }

  private buildAnalysisPrompt(data: FinancialData): string {
    const recentTransactions = data.transactions.slice(-50);
    const spendingByCategory = this.categorizeSpending(recentTransactions);
    
    return `Analyze this financial data and provide actionable insights:

Financial Summary:
- Total Balance: $${data.totalBalance.toLocaleString()}
- Monthly Income: $${data.monthlyIncome.toLocaleString()}
- Monthly Spending: $${data.monthlySpending.toLocaleString()}
- Savings Rate: ${((data.monthlyIncome - data.monthlySpending) / data.monthlyIncome * 100).toFixed(1)}%

Recent Spending by Category:
${Object.entries(spendingByCategory).map(([category, amount]) => 
  `- ${category}: $${amount.toLocaleString()}`
).join('\n')}

Recent Transactions (last 10):
${recentTransactions.slice(-10).map(t => 
  `- ${t.name}: $${Math.abs(t.amount).toLocaleString()} (${t.category[0]})`
).join('\n')}

Please provide 5-7 specific, actionable financial insights. Focus on:
1. Spending patterns and anomalies
2. Savings opportunities
3. Budget optimization
4. Financial health improvements
5. Risk identification

Format as JSON array with: type, title, description, impact, actionable, action, confidence, category, amount, timeframe`;
  }

  private buildBudgetPrompt(data: FinancialData): string {
    const spendingByCategory = this.categorizeSpending(data.transactions);
    
    return `Create personalized budget recommendations based on this spending data:

Current Monthly Spending by Category:
${Object.entries(spendingByCategory).map(([category, amount]) => 
  `- ${category}: $${amount.toLocaleString()}`
).join('\n')}

Monthly Income: $${data.monthlyIncome.toLocaleString()}
Total Balance: $${data.totalBalance.toLocaleString()}

Provide budget recommendations that:
1. Optimize spending allocation
2. Increase savings potential
3. Are realistic and achievable
4. Consider financial goals

Respond with a JSON object containing a "recommendations" array. Format: {"recommendations": [{"category": "...", "currentSpending": 0, "recommendedBudget": 0, "reasoning": "...", "priority": "high|medium|low"}, ...]}`;
  }

  private buildSavingsPrompt(data: FinancialData): string {
    return `Identify specific savings opportunities based on this financial data:

Monthly Income: $${data.monthlyIncome.toLocaleString()}
Monthly Spending: $${data.monthlySpending.toLocaleString()}
Current Savings Rate: ${((data.monthlyIncome - data.monthlySpending) / data.monthlyIncome * 100).toFixed(1)}%

Recent Transactions:
${data.transactions.slice(-20).map(t => 
  `- ${t.name}: $${Math.abs(t.amount).toLocaleString()} (${t.category[0]})`
).join('\n')}

Find 3-5 specific, actionable savings opportunities with:
1. Clear potential savings amount
2. Realistic timeframe
3. Specific steps to achieve
4. Difficulty level

Respond with a JSON object containing an "opportunities" array. Format: {"opportunities": [{"title": "...", "description": "...", "potentialSavings": 0, "timeframe": "...", "difficulty": "easy|medium|hard", "steps": ["...", "..."]}, ...]}`;
  }

  private async callOpenAI(prompt: string): Promise<string> {
    const response = await fetch('/api/ai/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.response;
  }

  private categorizeSpending(transactions: Transaction[]): Record<string, number> {
    const spending: Record<string, number> = {};
    
    transactions
      .filter(t => t.amount < 0)
      .forEach(t => {
        const category = t.category[0] || 'Other';
        spending[category] = (spending[category] || 0) + Math.abs(t.amount);
      });
    
    return spending;
  }

  private parseAIResponse(response: string): AIInsight[] {
    try {
      const parsed = JSON.parse(response);
      if (parsed.insights && Array.isArray(parsed.insights)) {
        return parsed.insights;
      }
      if (Array.isArray(parsed)) {
        return parsed;
      }
      return this.generateMockInsights({} as FinancialData);
    } catch {
      return this.generateMockInsights({} as FinancialData);
    }
  }

  private parseBudgetResponse(response: string): BudgetRecommendation[] {
    try {
      const parsed = JSON.parse(response);
      if (parsed.recommendations && Array.isArray(parsed.recommendations)) {
        return parsed.recommendations;
      }
      if (parsed.budgets && Array.isArray(parsed.budgets)) {
        return parsed.budgets;
      }
      if (parsed.data && Array.isArray(parsed.data)) {
        return parsed.data;
      }
      if (Array.isArray(parsed)) {
        return parsed;
      }
      return this.generateMockBudgetRecommendations({} as FinancialData);
    } catch {
      return this.generateMockBudgetRecommendations({} as FinancialData);
    }
  }

  private parseSavingsResponse(response: string): SavingsOpportunity[] {
    try {
      const parsed = JSON.parse(response);
      if (parsed.opportunities && Array.isArray(parsed.opportunities)) {
        return parsed.opportunities;
      }
      if (parsed.savings && Array.isArray(parsed.savings)) {
        return parsed.savings;
      }
      if (parsed.data && Array.isArray(parsed.data)) {
        return parsed.data;
      }
      if (Array.isArray(parsed)) {
        return parsed;
      }
      return this.generateMockSavingsOpportunities({} as FinancialData);
    } catch {
      return this.generateMockSavingsOpportunities({} as FinancialData);
    }
  }

  private generateMockInsights(_data: FinancialData): AIInsight[] {
    return [
      {
        type: 'spending_pattern',
        title: 'High Dining Out Spending',
        description: 'You spend 23% more on dining out than the average person in your income bracket. Consider cooking at home 2 more times per week.',
        impact: 'high',
        actionable: true,
        action: 'Set a weekly dining budget of $80',
        confidence: 0.85,
        category: 'Food and Drink',
        amount: 450,
        timeframe: 'monthly'
      },
      {
        type: 'savings_opportunity',
        title: 'Subscription Optimization',
        description: 'You have 8 active subscriptions totaling $127/month. Review and cancel unused services to save $40-60/month.',
        impact: 'medium',
        actionable: true,
        action: 'Audit subscriptions and cancel unused ones',
        confidence: 0.92,
        amount: 50,
        timeframe: 'monthly'
      },
      {
        type: 'trend',
        title: 'Increasing Transportation Costs',
        description: 'Your transportation spending has increased 15% over the last 3 months. Consider carpooling or public transit.',
        impact: 'medium',
        actionable: true,
        action: 'Explore alternative transportation options',
        confidence: 0.78,
        category: 'Transportation',
        timeframe: 'quarterly'
      }
    ];
  }

  private generateMockBudgetRecommendations(_data: FinancialData): BudgetRecommendation[] {
    return [
      {
        category: 'Food and Drink',
        currentSpending: 650,
        recommendedBudget: 500,
        reasoning: 'Reduce dining out frequency and focus on home cooking',
        priority: 'high'
      },
      {
        category: 'Entertainment',
        currentSpending: 200,
        recommendedBudget: 150,
        reasoning: 'Look for free or low-cost entertainment options',
        priority: 'medium'
      },
      {
        category: 'Shopping',
        currentSpending: 400,
        recommendedBudget: 300,
        reasoning: 'Implement a 24-hour rule before non-essential purchases',
        priority: 'high'
      }
    ];
  }

  private generateMockSavingsOpportunities(_data: FinancialData): SavingsOpportunity[] {
    return [
      {
        title: 'Automated Savings Transfer',
        description: 'Set up automatic transfers of $200/month to savings account',
        potentialSavings: 2400,
        timeframe: 'annually',
        difficulty: 'easy',
        steps: [
          'Set up automatic transfer for payday',
          'Start with $200/month',
          'Increase by $50 every 3 months'
        ]
      },
      {
        title: 'Energy Bill Optimization',
        description: 'Switch to energy-efficient appliances and habits',
        potentialSavings: 360,
        timeframe: 'annually',
        difficulty: 'medium',
        steps: [
          'Audit current energy usage',
          'Replace old appliances',
          'Implement energy-saving habits'
        ]
      }
    ];
  }
}

export const aiAnalyzer = new AIFinancialAnalyzer();
