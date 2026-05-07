import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const error = requestUrl.searchParams.get('error');
  const errorDescription = requestUrl.searchParams.get('error_description');
  const type = requestUrl.searchParams.get('type');

  console.log('Auth callback received:', { code: !!code, error, type });

  if (error) {
    console.error('Supabase OAuth error:', error, errorDescription);
    return NextResponse.redirect(
      new URL(`/auth?error=${encodeURIComponent(error)}`, requestUrl.origin)
    );
  }

  if (code) {
    try {
      const { data, error: sessionError } = await supabase.auth.exchangeCodeForSession(code);

      if (sessionError) {
        console.error('Error exchanging code for session:', sessionError);
        return NextResponse.redirect(
          new URL('/auth?error=session_error', requestUrl.origin)
        );
      }

      if (data.session && data.user) {
        console.log('Successfully authenticated user:', data.user.email);
        
        if (type === 'recovery' || requestUrl.searchParams.get('recovery') === 'true') {
          console.log('Password recovery detected, redirecting to reset password page');
          return NextResponse.redirect(
            new URL('/reset-password-confirm?verified=true', requestUrl.origin)
          );
        }
        
        console.log('Email/OAuth confirmed, redirecting to onboarding');
        return NextResponse.redirect(
          new URL('/onboarding', requestUrl.origin)
        );
      }
    } catch (err) {
      console.error('Unexpected error during callback:', err);
      return NextResponse.redirect(
        new URL('/auth?error=unexpected_error', requestUrl.origin)
      );
    }
  }

  console.log('No code or error, redirecting to home');
  return NextResponse.redirect(new URL('/', requestUrl.origin));
}

