import { NextRequest, NextResponse } from 'next/server';
import { SubscriptionService } from '@/lib/subscription-service';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const { planName } = await request.json();

    if (!planName || planName !== 'premium') {
      return NextResponse.json(
        { error: 'Invalid plan name. Must be "premium"' },
        { status: 400 }
      );
    }

    const { data: user, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json(
        { error: 'User not authenticated' },
        { status: 401 }
      );
    }

    const currentSubscription = await SubscriptionService.getUserSubscription(user.user.id);
    
    if (!currentSubscription) {
      return NextResponse.json(
        { error: 'No active subscription found' },
        { status: 404 }
      );
    }

    if (!currentSubscription.canUpgrade) {
      return NextResponse.json(
        { error: 'Cannot upgrade from current plan' },
        { status: 400 }
      );
    }

    if (currentSubscription.planName === 'premium') {
      return NextResponse.json(
        { error: 'Already on Premium plan' },
        { status: 400 }
      );
    }

    const success = await SubscriptionService.upgradeSubscription(user.user.id, 'premium');

    if (!success) {
      return NextResponse.json(
        { error: 'Failed to upgrade subscription' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Successfully upgraded to ${planName} plan`,
      newPlan: planName,
    });
  } catch (error) {
    console.error('Error upgrading subscription:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
