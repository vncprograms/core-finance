import { supabaseAdmin } from './supabase';
import { stripe } from './stripe';
import { SUBSCRIPTION_PLANS } from './stripe';

export interface SubscriptionStatus {
  id: string;
  userId: string;
  planName: 'free' | 'premium';
  status: 'active' | 'canceled' | 'past_due' | 'unpaid' | 'incomplete' | 'incomplete_expired' | 'trialing';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  stripeCustomerId: string;
  stripeSubscriptionId: string;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  daysUntilRenewal: number;
  canUpgrade: boolean;
  canDowngrade: boolean;
  features: string[];
}

export interface SubscriptionLimits {
  maxAccounts: number;
  maxTransactions: number;
  maxBudgets: number;
  maxGoals: number;
  hasAIInsights: boolean;
  hasAdvancedAnalytics: boolean;
  hasExportData: boolean;
  hasPrioritySupport: boolean;
  hasCustomCategories: boolean;
  hasBillTracking: boolean;
  hasInvestmentTracking: boolean;
  hasFamilySharing: boolean;
}

export class SubscriptionService {
  
  static async getUserSubscription(userId: string): Promise<SubscriptionStatus | null> {
    if (!supabaseAdmin) {
      console.warn('supabaseAdmin not initialized; treating user as free plan:', userId);
      return null;
    }
    try {
      const { data: subscription, error } = await supabaseAdmin
        .from('user_subscriptions')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error || !subscription) {
        return null;
      }

      return this.formatSubscriptionStatus(subscription);
    } catch (error) {
      console.error('Error getting user subscription:', error);
      return null;
    }
  }

  
  static async hasActiveSubscription(userId: string): Promise<boolean> {
    const subscription = await this.getUserSubscription(userId);
    return subscription?.isActive || false;
  }

  
  static async getUserPlan(userId: string): Promise<'free' | 'premium'> {
    const subscription = await this.getUserSubscription(userId);
    return subscription?.planName || 'free';
  }

  
  static async getSubscriptionLimits(userId: string): Promise<SubscriptionLimits> {
    const plan = await this.getUserPlan(userId);
    return this.getPlanLimits(plan);
  }

  
  static async canAccessFeature(userId: string, feature: keyof SubscriptionLimits): Promise<boolean> {
    const limits = await this.getSubscriptionLimits(userId);
    return Boolean(limits[feature]);
  }

  
  static async canPerformAction(userId: string, action: 'create_account' | 'create_budget' | 'create_goal' | 'export_data'): Promise<boolean> {
    const limits = await this.getSubscriptionLimits(userId);
    
    switch (action) {
      case 'create_account':
        return supabaseAdmin ? await this.checkAccountLimit(userId, limits.maxAccounts) : true;
      case 'create_budget':
        if (!supabaseAdmin) return true;
        return limits.maxBudgets === -1 || await this.checkBudgetCount(userId) < limits.maxBudgets;
      case 'create_goal':
        if (!supabaseAdmin) return true;
        return limits.maxGoals === -1 || await this.checkGoalCount(userId) < limits.maxGoals;
      case 'export_data':
        return limits.hasExportData;
      default:
        return false;
    }
  }

  
  static async createSubscription(
    userId: string,
    planName: 'premium',
    stripeCustomerId: string,
    stripeSubscriptionId: string
  ): Promise<SubscriptionStatus | null> {
    if (!supabaseAdmin) {
      throw new Error('Supabase admin client not initialized. SUPABASE_SERVICE_ROLE_KEY must be set.')
    }
    try {
      const now = new Date();
      const currentPeriodEnd = new Date(now);
      currentPeriodEnd.setMonth(currentPeriodEnd.getMonth() + 1);

      const { data: subscription, error } = await supabaseAdmin
        .from('user_subscriptions')
        .insert({
          user_id: userId,
          stripe_customer_id: stripeCustomerId,
          stripe_subscription_id: stripeSubscriptionId,
          plan_name: planName,
          status: 'active',
          current_period_start: now.toISOString(),
          current_period_end: currentPeriodEnd.toISOString(),
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating subscription:', error);
        return null;
      }

      return this.formatSubscriptionStatus(subscription);
    } catch (error) {
      console.error('Error creating subscription:', error);
      return null;
    }
  }

  
  static async updateSubscriptionStatus(
    userId: string,
    status: SubscriptionStatus['status'],
    currentPeriodStart?: Date,
    currentPeriodEnd?: Date
  ): Promise<boolean> {
    try {
      const updateData: Record<string, unknown> = {
        status,
        updated_at: new Date().toISOString(),
      };

      if (currentPeriodStart) {
        updateData.current_period_start = currentPeriodStart.toISOString();
      }
      if (currentPeriodEnd) {
        updateData.current_period_end = currentPeriodEnd.toISOString();
      }

      if (!supabaseAdmin) {
        throw new Error('Supabase admin client not initialized.')
      }
      const { error } = await supabaseAdmin
        .from('user_subscriptions')
        .update(updateData)
        .eq('user_id', userId);

      if (error) {
        console.error('Error updating subscription status:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error updating subscription status:', error);
      return false;
    }
  }

  
  static async cancelSubscription(userId: string): Promise<boolean> {
    try {
      const subscription = await this.getUserSubscription(userId);
      if (!subscription) {
        return false;
      }

      if (stripe) {
        await stripe.subscriptions.cancel(subscription.stripeSubscriptionId);
      }

      return await this.updateSubscriptionStatus(userId, 'canceled');
    } catch (error) {
      console.error('Error canceling subscription:', error);
      return false;
    }
  }

  
  static async upgradeSubscription(userId: string, newPlan: 'premium'): Promise<boolean> {
    try {
      const subscription = await this.getUserSubscription(userId);
      if (!subscription) {
        return false;
      }

      if (!supabaseAdmin) {
        throw new Error('Supabase admin client not initialized.')
      }
      if (stripe) {
        const newPriceId = SUBSCRIPTION_PLANS[newPlan].stripe_price_id;
        await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
          items: [{
            id: subscription.stripeSubscriptionId,
            price: newPriceId,
          }],
          proration_behavior: 'create_prorations',
        });
      }

      return await this.updateSubscriptionStatus(userId, 'active');
    } catch (error) {
      console.error('Error upgrading subscription:', error);
      return false;
    }
  }

  
  static async getSubscriptionAnalytics(userId: string) {
    const subscription = await this.getUserSubscription(userId);
    if (!subscription) {
      return null;
    }

    const limits = await this.getSubscriptionLimits(userId);
    const usage = await this.getUsageStats(userId);

    return {
      subscription,
      limits,
      usage,
      utilization: {
        accounts: limits.maxAccounts === -1 ? 0 : (usage.accounts / limits.maxAccounts) * 100,
        budgets: limits.maxBudgets === -1 ? 0 : (usage.budgets / limits.maxBudgets) * 100,
        goals: limits.maxGoals === -1 ? 0 : (usage.goals / limits.maxGoals) * 100,
      }
    };
  }


  private static formatSubscriptionStatus(subscription: Record<string, unknown>): SubscriptionStatus {
    const now = new Date();
    const currentPeriodEnd = new Date(subscription.current_period_end as string);
    const isActive = subscription.status === 'active' && currentPeriodEnd > now;
    const daysUntilRenewal = Math.ceil((currentPeriodEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    return {
      id: subscription.id as string,
      userId: subscription.user_id as string,
      planName: subscription.plan_name as 'premium' | 'free',
      status: subscription.status as 'active' | 'canceled' | 'past_due' | 'unpaid' | 'incomplete' | 'incomplete_expired' | 'trialing',
      currentPeriodStart: new Date(subscription.current_period_start as string),
      currentPeriodEnd: currentPeriodEnd,
      stripeCustomerId: subscription.stripe_customer_id as string,
      stripeSubscriptionId: subscription.stripe_subscription_id as string,
      createdAt: new Date(subscription.created_at as string),
      updatedAt: new Date(subscription.updated_at as string),
      isActive,
      daysUntilRenewal: Math.max(0, daysUntilRenewal),
      canUpgrade: subscription.plan_name !== 'premium',
      canDowngrade: subscription.plan_name !== 'free',
      features: this.getPlanFeatures(subscription.plan_name as 'premium' | 'free'),
    };
  }

  private static getPlanLimits(plan: 'free' | 'premium'): SubscriptionLimits {
    const limits = {
      free: {
        maxAccounts: 2,
        maxTransactions: 100,
        maxBudgets: 15,
        maxGoals: 2,
        hasAIInsights: false,
        hasAdvancedAnalytics: false,
        hasExportData: false,
        hasPrioritySupport: false,
        hasCustomCategories: false,
        hasBillTracking: false,
        hasInvestmentTracking: false,
        hasFamilySharing: false,
      },
      premium: {
        maxAccounts: -1, // unlimited
        maxTransactions: -1,
        maxBudgets: -1,
        maxGoals: -1,
        hasAIInsights: true,
        hasAdvancedAnalytics: true,
        hasExportData: true,
        hasPrioritySupport: true,
        hasCustomCategories: true,
        hasBillTracking: true,
        hasInvestmentTracking: true,
        hasFamilySharing: true,
      },
    };

    return limits[plan];
  }

  private static getPlanFeatures(plan: 'free' | 'premium'): string[] {
    const features = {
      free: [
        'Basic financial tracking',
        'Up to 2 bank accounts',
        'Up to 3 budgets',
        'Up to 2 goals',
        'Transaction categorization',
        '30-day transaction history',
        'Basic budget tracking',
      ],
      premium: [
        'Everything in Free',
        'Unlimited bank accounts',
        'Unlimited budgets',
        'Unlimited goals',
        'Unlimited transaction history',
        'Advanced AI insights & recommendations',
        'AI financial advisor chat',
        'Custom budget categories',
        'Bill tracking & reminders',
        'Goal setting & tracking',
        'Export data to CSV/PDF',
        'Advanced investment tracking',
        'Tax optimization insights',
        'Family account sharing',
        'Priority customer support',
        'Advanced analytics & reports',
        'Custom integrations',
        'Advanced security features',
      ],
    };

    return features[plan];
  }

  private static async checkAccountLimit(userId: string, maxAccounts: number): Promise<boolean> {
    if (maxAccounts === -1) return true;
    
    if (!supabaseAdmin) {
      throw new Error('Supabase admin client not initialized.')
    }
    const { count } = await supabaseAdmin
      .from('accounts')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);
    
    return (count || 0) < maxAccounts;
  }

  private static async checkBudgetCount(userId: string): Promise<number> {
    if (!supabaseAdmin) {
      throw new Error('Supabase admin client not initialized.')
    }
    const currentMonth = new Date().toISOString().slice(0, 7);
    const { count } = await supabaseAdmin
      .from('budgets')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('month', currentMonth)
      .eq('is_active', true);
    
    return count || 0;
  }

  private static async checkGoalCount(userId: string): Promise<number> {
    if (!supabaseAdmin) {
      throw new Error('Supabase admin client not initialized.')
    }
    const { count } = await supabaseAdmin
      .from('goals')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);
    
    return count || 0;
  }

  public static async getUsageStats(userId: string) {
    if (!supabaseAdmin) {
      throw new Error('Supabase admin client not initialized. SUPABASE_SERVICE_ROLE_KEY must be set.')
    }
    const [accounts, budgets, goals] = await Promise.all([
      supabaseAdmin.from('accounts').select('*', { count: 'exact', head: true }).eq('user_id', userId),
      supabaseAdmin.from('budgets').select('*', { count: 'exact', head: true }).eq('user_id', userId),
      supabaseAdmin.from('goals').select('*', { count: 'exact', head: true }).eq('user_id', userId),
    ]);

    return {
      accounts: accounts.count || 0,
      budgets: budgets.count || 0,
      goals: goals.count || 0,
    };
  }
}
