import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { customEmailService } from '@/lib/custom-email';

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    const secretToken = process.env.WAITLIST_LAUNCH_TOKEN;
    
    if (!secretToken) {
      return NextResponse.json(
        { error: 'Launch token not configured' },
        { status: 500 }
      );
    }
    
    if (token !== secretToken) {
      return NextResponse.json(
        { error: 'Unauthorized - Invalid token' },
        { status: 401 }
      );
    }

    const { signupUrl } = await request.json();

    if (!signupUrl) {
      return NextResponse.json(
        { error: 'signupUrl is required' },
        { status: 400 }
      );
    }

    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: 'Supabase admin client not configured' },
        { status: 500 }
      );
    }

    const { data: waitlistEntries, error } = await supabaseAdmin
      .from('waitlist')
      .select('email, name, signed_up')
      .eq('signed_up', false)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching waitlist:', error);
      return NextResponse.json(
        { error: 'Failed to fetch waitlist' },
        { status: 500 }
      );
    }

    if (!waitlistEntries || waitlistEntries.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No waitlist entries to notify',
        sent: 0
      });
    }

    let sentCount = 0;
    let failedCount = 0;

    for (const entry of waitlistEntries) {
      try {
        const success = await customEmailService.sendLaunchEmail(
          entry.email,
          signupUrl,
          entry.name || undefined
        );

        if (success) {
          sentCount++;
        } else {
          failedCount++;
        }

        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (err) {
        console.error(`Failed to send email to ${entry.email}:`, err);
        failedCount++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Launch emails sent to ${sentCount} waitlist members`,
      sent: sentCount,
      failed: failedCount,
      total: waitlistEntries.length
    });

  } catch (error) {
    console.error('Launch email error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
