import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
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

    const { data: subscription, error: subError } = (await (supabase as any)
      .from('user_subscriptions')
      .select('*')
      .eq('user_id', user.user.id)
      .single()) as { data: any; error: any };

    if (subError || !subscription) {
      return NextResponse.json({
        hasSubscription: false,
        subscription: null,
      });
    }

    const normalizedPlanName = subscription.plan_name || 'free';

    return NextResponse.json({
      hasSubscription: true,
      subscription: {
        id: subscription.id,
        planName: normalizedPlanName,
        status: subscription.status,
        currentPeriodStart: subscription.current_period_start,
        currentPeriodEnd: subscription.current_period_end,
        stripeCustomerId: subscription.stripe_customer_id,
        stripeSubscriptionId: subscription.stripe_subscription_id,
        createdAt: subscription.created_at,
        updatedAt: subscription.updated_at,
      },
    });
  } catch (error) {
    console.error('Error getting subscription status:', error);
    return NextResponse.json(
      { error: 'Failed to get subscription status' },
      { status: 500 }
    );
  }
}
