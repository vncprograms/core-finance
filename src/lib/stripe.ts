import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn('STRIPE_SECRET_KEY is not set in environment variables. Stripe features will be disabled.');
}

export const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2025-09-30.clover',
  typescript: true,
}) : null;

export const STRIPE_CONFIG = {
  products: {
    premium: 'prod_TFqHgjU36cF0TX',
  },
  prices: {
    premium_monthly: process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID || '', // Will be fetched dynamically if empty
  },
  webhook_secret: process.env.STRIPE_WEBHOOK_SECRET || '',
  success_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard?success=true`,
  cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/pricing?canceled=true`,
};

export async function getPremiumPriceId(): Promise<string | null> {
  if (STRIPE_CONFIG.prices.premium_monthly && STRIPE_CONFIG.prices.premium_monthly !== '') {
    return STRIPE_CONFIG.prices.premium_monthly;
  }

  if (!stripe) {
    console.warn('Stripe not configured, cannot fetch price ID');
    return null;
  }

  try {
    const prices = await stripe.prices.list({
      product: STRIPE_CONFIG.products.premium,
      active: true,
      limit: 1,
    });

    if (prices.data.length > 0) {
      const priceId = prices.data[0].id;
      STRIPE_CONFIG.prices.premium_monthly = priceId;
      return priceId;
    }

    console.warn(`No active prices found for product ${STRIPE_CONFIG.products.premium}`);
    return null;
  } catch (error) {
    console.error('Error fetching price ID from Stripe:', error);
    return null;
  }
}

export const SUBSCRIPTION_PLANS = {
  premium: {
    name: 'Premium',
    price: 9.99,
    interval: 'month',
    features: [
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
      'Advanced security features'
    ],
    stripe_price_id: STRIPE_CONFIG.prices.premium_monthly,
  },
};

export function getPlanByPriceId(priceId: string) {
  for (const [key, plan] of Object.entries(SUBSCRIPTION_PLANS)) {
    if (plan.stripe_price_id === priceId) {
      return { key, ...plan };
    }
  }
  return null;
}

export function getPlanByName(planName: string) {
  const normalizedName = planName.toLowerCase();
  for (const [key, plan] of Object.entries(SUBSCRIPTION_PLANS)) {
    if (plan.name.toLowerCase() === normalizedName) {
      return { key, ...plan };
    }
  }
  return null;
}
