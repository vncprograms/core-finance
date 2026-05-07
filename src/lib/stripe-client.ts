import { loadStripe, Stripe } from '@stripe/stripe-js';

let stripePromise: Promise<Stripe | null>;

export const getStripe = () => {
  if (!stripePromise) {
    const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    
    if (!publishableKey) {
      console.warn('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not set in environment variables');
      stripePromise = Promise.resolve(null);
    } else {
      stripePromise = loadStripe(publishableKey);
    }
  }
  
  return stripePromise;
};

export async function redirectToCheckout(sessionId: string) {
  const stripe = await getStripe();
  
  if (!stripe) {
    throw new Error('Stripe is not configured. Please check your environment variables.');
  }
  
  try {
    window.location.href = `https://checkout.stripe.com/c/pay/${sessionId}`;
  } catch (error) {
    console.error('Failed to redirect to Stripe Checkout:', error);
    throw new Error('Failed to redirect to checkout');
  }
}

export async function redirectToCustomerPortal(returnUrl: string) {
  const stripe = await getStripe();
  
  if (!stripe) {
    throw new Error('Stripe failed to initialize');
  }
  
  const response = await fetch('/api/stripe/customer-portal', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ returnUrl }),
  });
  
  const { url } = await response.json();
  
  if (url) {
    window.location.href = url;
  } else {
    throw new Error('Failed to create customer portal session');
  }
}
