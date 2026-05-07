import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { customEmailService } from '@/lib/custom-email';
import { rateLimit, getRateLimitIdentifier, RATE_LIMITS, detectBot, checkSuspiciousPatterns } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    if (detectBot(request)) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const identifier = getRateLimitIdentifier(request);
    const rateLimitResult = await rateLimit(identifier, RATE_LIMITS.AUTH);
    
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        {
          error: 'Rate limit exceeded',
          message: `Too many requests. Please try again in ${Math.ceil((rateLimitResult.resetAt - Date.now()) / 1000)} seconds.`,
        },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': RATE_LIMITS.AUTH.maxRequests.toString(),
            'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
            'Retry-After': Math.ceil((rateLimitResult.resetAt - Date.now()) / 1000).toString(),
          },
        }
      );
    }

    const { email, password, name } = await request.json();

    if (checkSuspiciousPatterns(request, { email, password, name })) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email format' }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    }

    if (!email || !password || !name) {
      return NextResponse.json({ error: 'Email, password, and name are required' }, { status: 400 });
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
          name: name,
        },
        emailRedirectTo: undefined
      },
    });

    if (error) {
      console.error('Supabase signup error:', error);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (!data.user) {
      return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
    }

    const confirmationUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://usecorefinance.com'}/email-confirmation?token=${data.user.id}&email=${encodeURIComponent(email)}`;

    const emailSent = await customEmailService.sendConfirmationEmail(
      email,
      confirmationUrl,
      name
    );

    if (!emailSent) {
      console.error('Failed to send custom confirmation email');
    }

    return NextResponse.json({
      token: data.session?.access_token || null, // May be null if email confirmation required
      user: {
        id: data.user.id,
        email: data.user.email,
        name: name,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

