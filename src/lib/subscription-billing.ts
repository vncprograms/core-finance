import { stripe } from './stripe';
import { supabaseAdmin } from './supabase';
import { SubscriptionService } from './subscription-service';

export interface BillingInfo {
  nextBillingDate: Date;
  amount: number;
  currency: string;
  interval: 'month' | 'year';
  status: 'active' | 'past_due' | 'canceled' | 'unpaid';
  paymentMethod: {
    type: string;
    last4: string;
    brand: string;
  } | null;
  invoices: {
    id: string;
    amount: number;
    status: string;
    date: Date;
    url: string;
  }[];
}

export class SubscriptionBilling {
  
  static async getBillingInfo(userId: string): Promise<BillingInfo | null> {
    try {
      const subscription = await SubscriptionService.getUserSubscription(userId);
      if (!subscription) {
        return null;
      }

      if (!stripe) {
        return null;
      }

      const stripeSubscription = await stripe.subscriptions.retrieve(
        subscription.stripeSubscriptionId
      );

      const customer = await stripe.customers.retrieve(subscription.stripeCustomerId);

      const invoices = await stripe.invoices.list({
        customer: subscription.stripeCustomerId,
        limit: 5,
      });

      return {
        nextBillingDate: new Date((stripeSubscription as any).current_period_end * 1000),
        amount: (stripeSubscription as any).items.data[0].price.unit_amount || 0,
        currency: (stripeSubscription as any).currency.toUpperCase(),
        interval: ((stripeSubscription as any).items.data[0].price.recurring?.interval as 'month' | 'year') || 'month',
        status: (stripeSubscription as any).status,
        paymentMethod: (customer as any).invoice_settings?.default_payment_method ? {
          type: 'card',
          last4: '****',
          brand: 'visa',
        } : null,
        invoices: (invoices as any).data.map((invoice: any) => ({
          id: invoice.id,
          amount: invoice.amount_paid,
          status: invoice.status || 'unknown',
          date: new Date(invoice.created * 1000),
          url: invoice.hosted_invoice_url || '',
        })),
      };
    } catch (error) {
      console.error('Error getting billing info:', error);
      return null;
    }
  }

  
  static async updatePaymentMethod(userId: string, paymentMethodId: string): Promise<boolean> {
    try {
      const subscription = await SubscriptionService.getUserSubscription(userId);
      if (!subscription) {
        return false;
      }

      if (!stripe) {
        throw new Error('Stripe is not configured');
      }

      await stripe.paymentMethods.attach(paymentMethodId, {
        customer: subscription.stripeCustomerId,
      });

      await stripe.customers.update(subscription.stripeCustomerId, {
        invoice_settings: {
          default_payment_method: paymentMethodId,
        },
      });

      return true;
    } catch (error) {
      console.error('Error updating payment method:', error);
      return false;
    }
  }

  
  static async getUpcomingInvoice(userId: string) {
    try {
      const subscription = await SubscriptionService.getUserSubscription(userId);
      if (!subscription) {
        return null;
      }

      if (!stripe) {
        throw new Error('Stripe is not configured');
      }

      const upcomingInvoice = await (stripe.invoices as any).retrieveUpcoming({
        customer: subscription.stripeCustomerId,
      });

      return {
        amount: upcomingInvoice.amount_due,
        currency: upcomingInvoice.currency.toUpperCase(),
        date: new Date(upcomingInvoice.period_end * 1000),
        items: upcomingInvoice.lines.data.map((item: any) => ({
          description: item.description,
          amount: item.amount,
          quantity: item.quantity,
        })),
      };
    } catch (error) {
      console.error('Error getting upcoming invoice:', error);
      return null;
    }
  }

  
  static async handleRenewal(subscriptionId: string): Promise<boolean> {
    try {
      if (!supabaseAdmin) {
        throw new Error('Supabase admin client not initialized. SUPABASE_SERVICE_ROLE_KEY must be set.')
      }
      const { data: subscription, error } = await supabaseAdmin
        .from('user_subscriptions')
        .select('*')
        .eq('stripe_subscription_id', subscriptionId)
        .single();

      if (error || !subscription) {
        console.error('Subscription not found:', error);
        return false;
      }

      if (!stripe) {
        throw new Error('Stripe is not configured');
      }

      const stripeSubscription = await stripe.subscriptions.retrieve(subscriptionId);

      if (!supabaseAdmin) {
        throw new Error('Supabase admin client not initialized.')
      }
      const { error: updateError } = await supabaseAdmin
        .from('user_subscriptions')
        .update({
          status: stripeSubscription.status,
          current_period_start: new Date((stripeSubscription as any).current_period_start * 1000).toISOString(),
          current_period_end: new Date((stripeSubscription as any).current_period_end * 1000).toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('stripe_subscription_id', subscriptionId);

      if (updateError) {
        console.error('Error updating subscription:', updateError);
        return false;
      }

      await this.sendRenewalNotification(subscription.user_id, stripeSubscription);

      return true;
    } catch (error) {
      console.error('Error handling renewal:', error);
      return false;
    }
  }

  
  static async handleCancellation(subscriptionId: string): Promise<boolean> {
    try {
      if (!supabaseAdmin) {
        throw new Error('Supabase admin client not initialized.')
      }
      const { error } = await supabaseAdmin
        .from('user_subscriptions')
        .update({
          status: 'canceled',
          updated_at: new Date().toISOString(),
        })
        .eq('stripe_subscription_id', subscriptionId);

      if (error) {
        console.error('Error updating subscription status:', error);
        return false;
      }

      if (!supabaseAdmin) {
        throw new Error('Supabase admin client not initialized.')
      }
      const { data: subscription } = await supabaseAdmin
        .from('user_subscriptions')
        .select('user_id')
        .eq('stripe_subscription_id', subscriptionId)
        .single();

      if (subscription) {
        await this.sendCancellationNotification(subscription.user_id);
      }

      return true;
    } catch (error) {
      console.error('Error handling cancellation:', error);
      return false;
    }
  }

  
  static async handleFailedPayment(subscriptionId: string): Promise<boolean> {
    try {
      if (!supabaseAdmin) {
        throw new Error('Supabase admin client not initialized.')
      }
      const { error } = await supabaseAdmin
        .from('user_subscriptions')
        .update({
          status: 'past_due',
          updated_at: new Date().toISOString(),
        })
        .eq('stripe_subscription_id', subscriptionId);

      if (error) {
        console.error('Error updating subscription status:', error);
        return false;
      }

      const { data: subscription } = await supabaseAdmin
        .from('user_subscriptions')
        .select('user_id')
        .eq('stripe_subscription_id', subscriptionId)
        .single();

      if (subscription) {
        await this.sendPaymentFailureNotification(subscription.user_id);
      }

      return true;
    } catch (error) {
      console.error('Error handling failed payment:', error);
      return false;
    }
  }

  
  static async getUsageForBilling(userId: string) {
    try {
      const limits = await SubscriptionService.getSubscriptionLimits(userId);
      const usage = await SubscriptionService.getUsageStats(userId);

      return {
        accounts: {
          used: usage.accounts,
          limit: limits.maxAccounts,
          percentage: limits.maxAccounts === -1 ? 0 : (usage.accounts / limits.maxAccounts) * 100,
        },
        budgets: {
          used: usage.budgets,
          limit: limits.maxBudgets,
          percentage: limits.maxBudgets === -1 ? 0 : (usage.budgets / limits.maxBudgets) * 100,
        },
        goals: {
          used: usage.goals,
          limit: limits.maxGoals,
          percentage: limits.maxGoals === -1 ? 0 : (usage.goals / limits.maxGoals) * 100,
        },
      };
    } catch (error) {
      console.error('Error getting usage for billing:', error);
      return null;
    }
  }

  private static async sendRenewalNotification(userId: string, _subscription: unknown) {
    console.log('Sending renewal notification to user:', userId);
  }

  private static async sendCancellationNotification(userId: string) {
    console.log('Sending cancellation notification to user:', userId);
  }

  private static async sendPaymentFailureNotification(userId: string) {
    console.log('Sending payment failure notification to user:', userId);
  }
}
