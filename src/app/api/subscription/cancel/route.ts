import { NextRequest, NextResponse } from 'next/server';
import { SubscriptionService } from '@/lib/subscription-service';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const { reason, feedback } = await request.json();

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

    if (!currentSubscription.isActive) {
      return NextResponse.json(
        { error: 'Subscription is not active' },
        { status: 400 }
      );
    }

    const success = await SubscriptionService.cancelSubscription(user.user.id);

    if (!success) {
      return NextResponse.json(
        { error: 'Failed to cancel subscription' },
        { status: 500 }
      );
    }

    if (reason) {
      console.log(`Subscription cancelled by user ${user.user.id}. Reason: ${reason}`);
    }

    if (feedback) {
      console.log(`User feedback: ${feedback}`);
    }

    return NextResponse.json({
      success: true,
      message: 'Subscription cancelled successfully',
      cancellationDate: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error cancelling subscription:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
