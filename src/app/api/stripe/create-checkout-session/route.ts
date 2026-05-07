import { NextRequest, NextResponse } from 'next/server';
import { stripe, STRIPE_CONFIG, getPlanByName } from '@/lib/stripe';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const { planName, userId: userIdFromBody } = await request.json();

    if (!planName) {
      return NextResponse.json(
        { error: 'Plan name is required' },
        { status: 400 }
      );
    }

    const plan = getPlanByName(planName);
    if (!plan) {
      return NextResponse.json(
        { error: 'Invalid plan name' },
        { status: 400 }
      );
    }

    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json(
        { error: 'Authorization header required' },
        { status: 401 }
      );
    }

    const { data: user, error: userError } = await supabase.auth.getUser(authHeader.replace('Bearer ', ''));
    
    if (userError || !user) {
      return NextResponse.json(
        { error: 'User not authenticated' },
        { status: 401 }
      );
    }

    const userId = user.user.id || userIdFromBody;
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID not found' },
        { status: 400 }
      );
    }

    if (!stripe) {
      return NextResponse.json(
        { error: 'Stripe is not configured. Please check your environment variables.' },
        { status: 500 }
      );
    }

    const normalizedPlanName = planName.toLowerCase();

    let priceId = plan.stripe_price_id;
    if (!priceId || priceId === '' || priceId === 'price_premium_monthly_placeholder') {
      const { getPremiumPriceId } = await import('@/lib/stripe');
      const fetchedPriceId = await getPremiumPriceId();
      if (!fetchedPriceId) {
        return NextResponse.json(
          { error: 'Premium price not found. Please create a price in Stripe Dashboard or set STRIPE_PREMIUM_MONTHLY_PRICE_ID.' },
          { status: 500 }
        );
      }
      priceId = fetchedPriceId;
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${STRIPE_CONFIG.success_url}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: STRIPE_CONFIG.cancel_url,
      customer_email: user.user.email,
      metadata: {
        userId: userId,
        planName: normalizedPlanName,
      },
      subscription_data: {
        metadata: {
          userId: userId,
          planName: normalizedPlanName,
        },
      },
    });

    return NextResponse.json({ 
      sessionId: session.id,
      url: session.url 
    });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
