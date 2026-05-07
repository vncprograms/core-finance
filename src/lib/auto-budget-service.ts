

import { createServerSupabaseClient } from './supabase';
import { AIBudgetAnalyzer } from './ai-budget-analyzer';
import { LocationTaxOptimizer, UserLocation, TaxProfile } from './location-tax-optimizer';

export interface AutoBudgetPreferences {
  autoBudgetEnabled: boolean;
  autoBudgetMethod: 'ai_recommended' | 'previous_month' | 'average' | 'custom';
  autoBudgetDay: number; // Day of month to create budgets (1-28)
  rolloverUnused: boolean;
  adjustBasedOnSpending: boolean;
  monthsToAnalyze: number;
}

export interface AutoBudgetResult {
  success: boolean;
  budgetsCreated: number;
  totalBudgeted: number;
  method: string;
  locationAdjusted: boolean;
  insights: string[];
  error?: string;
}


export class AutoBudgetService {
  private supabase: any;
  private userId: string;

  constructor(supabase: any, userId: string) {
    this.supabase = supabase;
    this.userId = userId;
  }

  
  async getUserLocationAndTaxProfile(): Promise<{
    location: UserLocation | null;
    taxProfile: TaxProfile | null;
  }> {
    try {
      const { data, error } = await this.supabase
        .from('user_profiles')
        .select('country, state, city, zip_code, annual_income, filing_status, num_dependents, retirement_401k, hsa_contribution, other_deductions')
        .eq('user_id', this.userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching user location:', error);
        return { location: null, taxProfile: null };
      }

      if (!data || !data.state || !data.city) {
        return { location: null, taxProfile: null };
      }

      const location: UserLocation = {
        country: data.country || 'USA',
        state: data.state,
        city: data.city,
        zipCode: data.zip_code || ''
      };

      const taxProfile: TaxProfile = {
        annualIncome: data.annual_income || 0,
        filingStatus: (data.filing_status || 'single') as 'single' | 'married' | 'head_of_household',
        numDependents: data.num_dependents || 0,
        retirement401k: data.retirement_401k || 0,
        hsaContribution: data.hsa_contribution || 0,
        otherDeductions: data.other_deductions || 0
      };

      return { location, taxProfile };
    } catch (error) {
      console.error('Error in getUserLocationAndTaxProfile:', error);
      return { location: null, taxProfile: null };
    }
  }

  
  async getAutoBudgetPreferences(): Promise<AutoBudgetPreferences | null> {
    try {
      const { data, error } = await this.supabase
        .from('budget_preferences')
        .select('*')
        .eq('user_id', this.userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching budget preferences:', error);
        return null;
      }

      if (!data) {
        return {
          autoBudgetEnabled: false,
          autoBudgetMethod: 'ai_recommended',
          autoBudgetDay: 1,
          rolloverUnused: false,
          adjustBasedOnSpending: true,
          monthsToAnalyze: 6
        };
      }

      return {
        autoBudgetEnabled: data.auto_budget_enabled || false,
        autoBudgetMethod: data.auto_budget_method || 'ai_recommended',
        autoBudgetDay: data.auto_budget_day || 1,
        rolloverUnused: data.rollover_unused || false,
        adjustBasedOnSpending: data.adjust_based_on_spending !== false,
        monthsToAnalyze: data.months_to_analyze || 6
      };
    } catch (error) {
      console.error('Error in getAutoBudgetPreferences:', error);
      return null;
    }
  }

  
  async createAutoBudgets(month: string): Promise<AutoBudgetResult> {
    try {
      const preferences = await this.getAutoBudgetPreferences();
      if (!preferences || !preferences.autoBudgetEnabled) {
        return {
          success: false,
          budgetsCreated: 0,
          totalBudgeted: 0,
          method: 'none',
          locationAdjusted: false,
          insights: ['Automatic budgeting is not enabled'],
          error: 'Auto-budgeting is disabled'
        };
      }

      const { location, taxProfile } = await this.getUserLocationAndTaxProfile();
      const hasLocation = location !== null && taxProfile !== null;

      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - preferences.monthsToAnalyze);
      
      const { data: transactions, error: txError } = await this.supabase
        .from('transactions')
        .select('*')
        .eq('user_id', this.userId)
        .gte('date', sixMonthsAgo.toISOString().split('T')[0])
        .order('date', { ascending: false })
        .limit(1000);

      if (txError) {
        console.error('Error fetching transactions:', txError);
        return {
          success: false,
          budgetsCreated: 0,
          totalBudgeted: 0,
          method: preferences.autoBudgetMethod,
          locationAdjusted: false,
          insights: ['Failed to fetch transactions'],
          error: 'Transaction fetch failed'
        };
      }

      if (!transactions || transactions.length === 0) {
        return {
          success: false,
          budgetsCreated: 0,
          totalBudgeted: 0,
          method: preferences.autoBudgetMethod,
          locationAdjusted: false,
          insights: ['No transactions found. Connect your bank accounts to enable automatic budgeting.'],
          error: 'No transactions available'
        };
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
        preferences.monthsToAnalyze,
        location || undefined,
        taxProfile || undefined
      );
      
      const analysis = analyzer.analyze();

      let finalRecommendations = analysis.recommendations;
      let locationAdjusted = false;
      const insights = [...analysis.insights];

      if (hasLocation && location && taxProfile && analysis.locationAdjustedBudgets) {
        finalRecommendations = analysis.recommendations.map((rec, index) => {
          const adjusted = analysis.locationAdjustedBudgets![index];
          return {
            ...rec,
            recommendedAmount: adjusted.locationAdjusted,
            reasoning: `${rec.reasoning} Adjusted for ${location.city} cost of living (${adjusted.reasoning}).`
          };
        });
        locationAdjusted = true;
        insights.push(`📍 Budgets adjusted for ${location.city}, ${location.state} cost of living`);
      }

      const { data: categories } = await this.supabase
        .from('budget_categories')
        .select('*');

      const categoryMap = new Map(
        (categories || []).map((cat: any) => [cat.name, cat.id])
      );

      const budgetsToCreate = finalRecommendations
        .filter((rec) => {
          const categoryId = categoryMap.get(rec.category);
          return categoryId && rec.recommendedAmount > 0;
        })
        .map((rec) => ({
          user_id: this.userId,
          category_id: categoryMap.get(rec.category),
          month: month,
          limit_amount: rec.recommendedAmount,
          spent_amount: 0,
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }));

      if (budgetsToCreate.length === 0) {
        return {
          success: false,
          budgetsCreated: 0,
          totalBudgeted: 0,
          method: preferences.autoBudgetMethod,
          locationAdjusted,
          insights: ['No valid budget categories found'],
          error: 'No budgets to create'
        };
      }

      await this.supabase
        .from('budgets')
        .delete()
        .eq('user_id', this.userId)
        .eq('month', month);

      const { data: createdBudgets, error: insertError } = await this.supabase
        .from('budgets')
        .insert(budgetsToCreate)
        .select();

      if (insertError) {
        console.error('Error creating budgets:', insertError);
        return {
          success: false,
          budgetsCreated: 0,
          totalBudgeted: 0,
          method: preferences.autoBudgetMethod,
          locationAdjusted,
          insights: ['Failed to create budgets'],
          error: insertError.message
        };
      }

      const totalBudgeted = budgetsToCreate.reduce(
        (sum, b) => sum + b.limit_amount,
        0
      );

      await this.supabase.from('budget_rollover_history').insert({
        user_id: this.userId,
        from_month: this.getPreviousMonth(month),
        to_month: month,
        method: preferences.autoBudgetMethod,
        budgets_created: createdBudgets.length,
        total_budgeted: totalBudgeted
      });

      return {
        success: true,
        budgetsCreated: createdBudgets.length,
        totalBudgeted,
        method: preferences.autoBudgetMethod,
        locationAdjusted,
        insights: [
          `✅ Created ${createdBudgets.length} budgets for ${month}`,
          ...insights
        ]
      };
    } catch (error) {
      console.error('Error in createAutoBudgets:', error);
      return {
        success: false,
        budgetsCreated: 0,
        totalBudgeted: 0,
        method: 'ai_recommended',
        locationAdjusted: false,
        insights: [],
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  
  async shouldCreateBudgetsForCurrentMonth(): Promise<boolean> {
    const preferences = await this.getAutoBudgetPreferences();
    if (!preferences || !preferences.autoBudgetEnabled) {
      return false;
    }

    const today = new Date();
    const currentDay = today.getDate();
    const currentMonth = today.toISOString().slice(0, 7);

    if (currentDay !== preferences.autoBudgetDay) {
      return false;
    }

    const { data } = await this.supabase
      .from('budgets')
      .select('id')
      .eq('user_id', this.userId)
      .eq('month', currentMonth)
      .limit(1);

    if (data && data.length > 0) {
      const { data: history } = await this.supabase
        .from('budget_rollover_history')
        .select('id')
        .eq('user_id', this.userId)
        .eq('to_month', currentMonth)
        .limit(1);

      return !history || history.length === 0;
    }

    return true;
  }

  
  private getPreviousMonth(month: string): string {
    const [year, monthNum] = month.split('-').map(Number);
    const date = new Date(year, monthNum - 1, 1);
    date.setMonth(date.getMonth() - 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  }
}


