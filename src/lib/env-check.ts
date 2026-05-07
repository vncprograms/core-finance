export function checkEnvironmentConfig() {
  const config = {
    supabase: {
      url: process.env.NEXT_PUBLIC_SUPABASE_URL,
      anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    },
    stripe: {
      secretKey: process.env.STRIPE_SECRET_KEY,
      publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
    },
    plaid: {
      clientId: process.env.PLAID_CLIENT_ID,
      secret: process.env.PLAID_SECRET,
    }
  };

  if (!config.stripe.secretKey) {
    console.warn('STRIPE_SECRET_KEY is not set in environment variables. Stripe features will be disabled.');
  }

  if (!config.plaid.clientId) {
    console.warn('PLAID_CLIENT_ID is not set in environment variables. Plaid features will be disabled.');
  }

  return config;
}





