import { NextRequest, NextResponse } from 'next/server';
import { supabase, supabaseAdmin } from '@/lib/supabase';
import { customEmailService } from '@/lib/custom-email';
import { rateLimit, getRateLimitIdentifier, RATE_LIMITS, detectBot, checkSuspiciousPatterns } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    if (detectBot(request)) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const identifier = getRateLimitIdentifier(request);
    const rateLimitResult = await rateLimit(identifier, { maxRequests: 3, windowMs: 15 * 60 * 1000 }); // 3 per 15 min
    
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        {
          error: 'Rate limit exceeded',
          message: `Too many requests. Please try again in ${Math.ceil((rateLimitResult.resetAt - Date.now()) / 1000)} seconds.`,
        },
        { status: 429 }
      );
    }

    const { email, name, referralSource } = await request.json();

    if (checkSuspiciousPatterns(request, { email, name, referralSource })) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Valid email is required' },
        { status: 400 }
      );
    }

    const db = supabaseAdmin ?? supabase;

    const { data: existing } = await db
      .from('waitlist')
      .select('id, email, created_at')
      .eq('email', email.toLowerCase().trim())
      .single();

    if (existing) {
      const { data: allEntries } = await db
        .from('waitlist')
        .select('id, created_at')
        .order('created_at', { ascending: true });

      const index = allEntries?.findIndex(entry => entry.id === existing.id) ?? -1;
      const position = index >= 0 ? index + 1 : 0;

      return NextResponse.json({
        success: true,
        message: 'You\'re already on the waitlist!',
        position,
        alreadyExists: true
      });
    }

    const { data, error } = await db
      .from('waitlist')
      .insert({
        email: email.toLowerCase().trim(),
        name: name || null,
        referral_source: referralSource || null,
      })
      .select('id, email, created_at, position')
      .single();

    if (error) {
      console.error('Waitlist signup error:', error);

      const msg = (error as any)?.message || '';
      const code = (error as any)?.code || '';
      const isDuplicate = code === '23505' || msg.toLowerCase().includes('duplicate') || msg.toLowerCase().includes('unique');
      if (isDuplicate) {
        return NextResponse.json({
          success: true,
          message: 'You\'re already on the waitlist!',
          position: 0,
          alreadyExists: true
        });
      }

      return NextResponse.json(
        { error: 'Failed to join waitlist. Please try again.' },
        { status: 500 }
      );
    }

    const { data: allEntries } = await db
      .from('waitlist')
      .select('id, created_at')
      .order('created_at', { ascending: true });

    const index = allEntries?.findIndex(entry => entry.id === data.id) ?? -1;
    const position = index >= 0 ? index + 1 : 0;

    let emailSent = false;
    try {
      emailSent = await customEmailService.sendWaitlistConfirmationEmail(
        data.email,
        position,
        name || undefined
      );
      if (emailSent) {
        console.log(`✅ Waitlist confirmation email sent to ${data.email}`);
      } else {
        console.warn(`⚠️ Failed to send waitlist confirmation email to ${data.email}`);
      }
    } catch (emailError) {
      console.error(`❌ Error sending waitlist confirmation email to ${data.email}:`, emailError);
    }

    return NextResponse.json({
      success: true,
      message: 'Successfully joined the waitlist!',
      position,
      email: data.email,
      emailSent // Include email status in response
    });

  } catch (error) {
    console.error('Waitlist signup error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
