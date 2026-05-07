

import { SupabaseClient } from '@supabase/supabase-js';

export interface BudgetEvaluation {
  id?: string;
  userId: string;
  budgetId: string;
  month: string; // YYYY-MM
  categoryId: string;
  baseBudgetAmount: number;
  effectiveBudgetAmount: number;
  spentAmount: number;
  remainingAmount: number;
  homeSpentAmount: number;
  travelSpentAmount: number;
  status: 'OK' | 'WARNING' | 'OVER';
  percentageUsed: number;
  locationMultiplier: number;
}

export interface LocationMultiplier {
  userId: string;
  categoryId: string;
  multiplier: number; // Clamped between 0.9 and 1.5
  homeAvgSpend?: number;
  awayAvgSpend?: number;
  sampleSize: number;
}

export class BudgetEvaluationService {
  constructor(private supabase: SupabaseClient) {}

  
  async evaluateBudgetsForMonth(
    userId: string,
    month: string
  ): Promise<BudgetEvaluation[]> {
    const { data: budgets, error: budgetsError } = await this.supabase
      .from('budgets')
      .select('*')
      .eq('user_id', userId)
      .eq('month', month)
      .eq('is_active', true);

    if (budgetsError) {
      throw new Error(`Failed to fetch budgets: ${budgetsError.message}`);
    }

    if (!budgets || budgets.length === 0) {
      return [];
    }

    const evaluations: BudgetEvaluation[] = [];

    const evaluationPromises = budgets.map(budget =>
      this.evaluateSingleBudget(
        userId,
        budget.id,
        budget.category_id,
        month,
        budget.base_amount || budget.limit_amount,
        budget.adjust_for_travel !== false // Default to true
      )
    );

    const results = await Promise.allSettled(evaluationPromises);
    
    for (const result of results) {
      if (result.status === 'fulfilled') {
        evaluations.push(result.value);
      } else {
        console.error('Error evaluating budget:', result.reason);
      }
    }

    return evaluations;
  }

  
  async evaluateSingleBudget(
    userId: string,
    budgetId: string,
    categoryId: string,
    month: string,
    baseBudgetAmount: number,
    adjustForTravel: boolean
  ): Promise<BudgetEvaluation> {
    const categoryName = await this.getCategoryName(categoryId);
    
    const monthStart = `${month}-01`;
    const monthEnd = this.getMonthEnd(month);

    const { data: allTransactions, error: txError } = await this.supabase
      .from('transactions')
      .select(`
        id,
        amount,
        category,
        merchant_name,
        date
      `)
      .eq('user_id', userId)
      .gte('date', monthStart)
      .lte('date', monthEnd)
      .eq('pending', false); // Exclude pending transactions

    if (txError) {
      console.error('Error fetching transactions:', txError);
    }

    const transactions = (allTransactions || []).filter(tx => 
      this.matchesCategory(tx.category, categoryName)
    );

    const { homeSpent, travelSpent } = await this.splitSpendingByContext(
      userId,
      transactions || []
    );

    const totalSpent = homeSpent + travelSpent;

    let effectiveBudget = baseBudgetAmount;
    let multiplier = 1.0;

    if (adjustForTravel && travelSpent > 0) {
      multiplier = await this.getLocationMultiplier(userId, categoryId);

      const travelSpendShare = totalSpent > 0 ? travelSpent / totalSpent : 0;

      effectiveBudget =
        baseBudgetAmount + baseBudgetAmount * (multiplier - 1) * travelSpendShare;
    }

    const remainingAmount = effectiveBudget - totalSpent;
    const percentageUsed = effectiveBudget > 0 ? (totalSpent / effectiveBudget) * 100 : 0;
    const status = this.calculateStatus(percentageUsed);

    const evaluation: BudgetEvaluation = {
      userId,
      budgetId,
      month,
      categoryId,
      baseBudgetAmount,
      effectiveBudgetAmount: effectiveBudget,
      spentAmount: totalSpent,
      remainingAmount,
      homeSpentAmount: homeSpent,
      travelSpentAmount: travelSpent,
      status,
      percentageUsed,
      locationMultiplier: multiplier,
    };

    await this.saveEvaluation(evaluation);

    return evaluation;
  }

  
  private async splitSpendingByContext(
    userId: string,
    transactions: any[]
  ): Promise<{ homeSpent: number; travelSpent: number }> {
    let homeSpent = 0;
    let travelSpent = 0;

    for (const transaction of transactions) {
      const context = await this.getTransactionContext(transaction.id);
      const amount = Math.abs(transaction.amount || 0); // Use absolute value

      if (context === 'TRAVEL') {
        travelSpent += amount;
      } else {
        homeSpent += amount;
      }
    }

    return { homeSpent, travelSpent };
  }

  
  private async getTransactionContext(transactionId: string): Promise<'HOME' | 'TRAVEL'> {
    const { data, error } = await this.supabase
      .from('transaction_contexts')
      .select('context')
      .eq('transaction_id', transactionId)
      .single();

    if (error || !data) {
      return 'HOME'; // Default to HOME
    }

    return data.context === 'TRAVEL' ? 'TRAVEL' : 'HOME';
  }

  
  async getLocationMultiplier(userId: string, categoryId: string): Promise<number> {
    const { data: existing, error } = await this.supabase
      .from('location_multipliers')
      .select('*')
      .eq('user_id', userId)
      .eq('category_id', categoryId)
      .single();

    if (!error && existing && existing.sample_size >= 10) {
      return existing.multiplier;
    }

    const multiplier = await this.computeLocationMultiplier(userId, categoryId);
    return multiplier;
  }

  
  private async computeLocationMultiplier(
    userId: string,
    categoryId: string
  ): Promise<number> {
    const categoryName = await this.getCategoryName(categoryId);
    
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const { data: allTransactions, error } = await this.supabase
      .from('transactions')
      .select(`
        id,
        amount,
        date,
        category
      `)
      .eq('user_id', userId)
      .gte('date', ninetyDaysAgo.toISOString().split('T')[0])
      .eq('pending', false);

    if (error) {
      return 1.0;
    }

    const transactions = (allTransactions || []).filter(tx => 
      this.matchesCategory(tx.category, categoryName)
    );

    if (error || !transactions || transactions.length < 10) {
      return 1.0;
    }

    let homeTotal = 0;
    let homeCount = 0;
    let awayTotal = 0;
    let awayCount = 0;

    for (const transaction of transactions) {
      const context = await this.getTransactionContext(transaction.id);
      const amount = Math.abs(transaction.amount || 0);

      if (context === 'TRAVEL') {
        awayTotal += amount;
        awayCount++;
      } else {
        homeTotal += amount;
        homeCount++;
      }
    }

    if (homeCount === 0 || awayCount === 0) {
      return 1.0; // Not enough data for both contexts
    }

    const homeAvg = homeTotal / homeCount;
    const awayAvg = awayTotal / awayCount;

    let multiplier = awayAvg / homeAvg;
    multiplier = Math.max(0.9, Math.min(1.5, multiplier));

    await this.supabase
      .from('location_multipliers')
      .upsert(
        {
          user_id: userId,
          category_id: categoryId,
          multiplier,
          home_avg_spend: homeAvg,
          away_avg_spend: awayAvg,
          sample_size: transactions.length,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: 'user_id,category_id',
        }
      );

    return multiplier;
  }

  
  private calculateStatus(percentageUsed: number): 'OK' | 'WARNING' | 'OVER' {
    if (percentageUsed >= 100) {
      return 'OVER';
    } else if (percentageUsed >= 80) {
      return 'WARNING';
    } else {
      return 'OK';
    }
  }

  
  private async saveEvaluation(evaluation: BudgetEvaluation): Promise<void> {
    const { error } = await this.supabase
      .from('budget_evaluations')
      .upsert(
        {
          user_id: evaluation.userId,
          budget_id: evaluation.budgetId,
          month: evaluation.month,
          category_id: evaluation.categoryId,
          base_budget_amount: evaluation.baseBudgetAmount,
          effective_budget_amount: evaluation.effectiveBudgetAmount,
          spent_amount: evaluation.spentAmount,
          remaining_amount: evaluation.remainingAmount,
          home_spent_amount: evaluation.homeSpentAmount,
          travel_spent_amount: evaluation.travelSpentAmount,
          status: evaluation.status,
          percentage_used: evaluation.percentageUsed,
          location_multiplier: evaluation.locationMultiplier,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: 'user_id,budget_id,month',
        }
      );

    if (error) {
      console.error('Error saving budget evaluation:', error);
      throw new Error(`Failed to save budget evaluation: ${error.message}`);
    }
  }

  
  async getEvaluation(
    userId: string,
    budgetId: string,
    month: string
  ): Promise<BudgetEvaluation | null> {
    const { data, error } = await this.supabase
      .from('budget_evaluations')
      .select('*')
      .eq('user_id', userId)
      .eq('budget_id', budgetId)
      .eq('month', month)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new Error(`Failed to fetch evaluation: ${error.message}`);
    }

    return {
      id: data.id,
      userId: data.user_id,
      budgetId: data.budget_id,
      month: data.month,
      categoryId: data.category_id,
      baseBudgetAmount: data.base_budget_amount,
      effectiveBudgetAmount: data.effective_budget_amount,
      spentAmount: data.spent_amount,
      remainingAmount: data.remaining_amount,
      homeSpentAmount: data.home_spent_amount,
      travelSpentAmount: data.travel_spent_amount,
      status: data.status,
      percentageUsed: data.percentage_used,
      locationMultiplier: data.location_multiplier,
    };
  }

  
  private getMonthEnd(month: string): string {
    const [year, monthNum] = month.split('-').map(Number);
    const lastDay = new Date(year, monthNum, 0).getDate();
    return `${month}-${lastDay.toString().padStart(2, '0')}`;
  }

  
  private async getCategoryName(categoryId: string): Promise<string> {
    const { data, error } = await this.supabase
      .from('budget_categories')
      .select('name')
      .eq('id', categoryId)
      .single();

    if (error || !data) {
      console.error('Error fetching category name:', error);
      return 'Other'; // Default fallback
    }

    return data.name;
  }

  
  private matchesCategory(transactionCategory: string[] | null, budgetCategoryName: string): boolean {
    if (!transactionCategory || transactionCategory.length === 0) {
      return budgetCategoryName === 'Other';
    }

    const categoryMapping: Record<string, string> = {
      'Rent': 'Housing',
      'Mortgage': 'Housing',
      'Home Improvement': 'Housing',
      'Utilities': 'Housing',
      'Food and Drink': 'Food & Dining',
      'Restaurants': 'Food & Dining',
      'Groceries': 'Food & Dining',
      'Fast Food': 'Food & Dining',
      'Coffee Shop': 'Food & Dining',
      'Transportation': 'Transportation',
      'Gas': 'Transportation',
      'Public Transportation': 'Transportation',
      'Taxi': 'Transportation',
      'Parking': 'Transportation',
      'Car Service': 'Transportation',
      'Healthcare': 'Healthcare',
      'Medical': 'Healthcare',
      'Pharmacy': 'Healthcare',
      'Doctor': 'Healthcare',
      'Entertainment': 'Entertainment',
      'Recreation': 'Entertainment',
      'Arts': 'Entertainment',
      'Music': 'Entertainment',
      'Movies & DVDs': 'Entertainment',
      'Sporting Events': 'Entertainment',
      'Amusement': 'Entertainment',
      'Gyms and Fitness Centers': 'Entertainment',
      'Shops': 'Shopping',
      'Shopping': 'Shopping',
      'Clothing': 'Shopping',
      'Electronics': 'Shopping',
      'Sporting Goods': 'Shopping',
      'Bookstores': 'Shopping',
      'General Merchandise': 'Shopping',
      'Education': 'Education',
      'Tuition': 'Education',
      'Student Loan': 'Education',
      'Credit Card Payment': 'Debt Payment',
      'Loan Payment': 'Debt Payment',
      'Credit Card': 'Debt Payment',
      'Other': 'Other',
      'General': 'Other',
    };

    for (const plaidCategory of transactionCategory) {
      const mappedCategory = categoryMapping[plaidCategory] || 'Other';
      if (mappedCategory === budgetCategoryName) {
        return true;
      }
    }

    return false;
  }
}
