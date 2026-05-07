import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { customEmailService } from '@/lib/custom-email';

export async function POST(request: NextRequest) {
  try {
    const { email, password, fullName } = await request.json();

    if (!email || !password || !fullName) {
      return NextResponse.json({ error: 'Email, password, and full name are required' }, { status: 400 });
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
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
      fullName
    );

    if (!emailSent) {
      console.error('Failed to send custom confirmation email');
    }

    return NextResponse.json({
      success: true,
      message: 'User created successfully. Check your email for confirmation.',
      user: {
        id: data.user.id,
        email: data.user.email,
        email_confirmed: false
      }
    });

  } catch (error) {
    console.error('Custom signup error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
