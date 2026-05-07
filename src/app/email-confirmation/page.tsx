"use client";
import { useState, useEffect, useCallback, Suspense } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Mail, CheckCircle, RefreshCw, XCircle } from "lucide-react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

console.log('Email confirmation page module loaded');

export const dynamic = 'force-dynamic';

function EmailConfirmationContent() {
  console.log('EmailConfirmationContent component rendering');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [email, setEmail] = useState("");
  const [verificationStatus, setVerificationStatus] = useState<'pending' | 'success' | 'error'>('pending');
  const [isClient, setIsClient] = useState(false);

  const { user } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleEmailVerification = useCallback(async (token: string) => {
    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        token_hash: token,
        type: 'signup'
      });

      if (error) {
        console.error('Email verification error:', error);
        setError(error.message);
        setVerificationStatus('error');
      } else {
        setSuccess(true);
        setVerificationStatus('success');
        localStorage.removeItem('signup-email');
        setTimeout(() => {
          router.push('/');
        }, 2000);
      }
    } catch (err) {
      console.error('Unexpected error during email verification:', err);
      setError('An unexpected error occurred during verification');
      setVerificationStatus('error');
    } finally {
      setLoading(false);
    }
  }, [router]);

  const handleSupabaseCallback = useCallback(async (code: string) => {
    console.log('Starting Supabase callback with code:', code);
    setLoading(true);
    setError(null);

    try {
      console.log('Exchanging code for session...');
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);

      console.log('Supabase callback result:', { data, error });

      if (error) {
        console.error('Supabase callback error:', error);
        setError(error.message);
        setVerificationStatus('error');
      } else if (data.session && data.user) {
        console.log('Email verification successful via Supabase callback');
        setSuccess(true);
        setVerificationStatus('success');
        localStorage.removeItem('signup-email');
        setTimeout(() => {
          router.push('/');
        }, 3000);
      } else {
        console.log('No session or user returned from Supabase callback');
        setError('Failed to verify email. Please try again.');
        setVerificationStatus('error');
      }
    } catch (err) {
      console.error('Unexpected error during Supabase callback:', err);
      setError('An unexpected error occurred during verification');
      setVerificationStatus('error');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!isClient) return;
    
    console.log('Email confirmation useEffect running, isClient:', isClient);
    
    const token = searchParams.get('token');
    const type = searchParams.get('type');
    const code = searchParams.get('code');
    
    console.log('Email confirmation page loaded with params:', { token, type, code });
    console.log('Current URL:', window.location.href);
    
    if (token && type === 'signup') {
      console.log('Handling token-based verification');
      handleEmailVerification(token);
    } else if (code) {
      console.log('Handling code-based verification with code:', code);
      handleSupabaseCallback(code);
    } else {
      console.log('No verification params found, showing email confirmation prompt');
      const emailParam = searchParams.get('email');
      const storedEmail = localStorage.getItem('signup-email');
      
      if (emailParam) {
        setEmail(emailParam);
      } else if (storedEmail) {
        setEmail(storedEmail);
      } else if (user?.email) {
        setEmail(user.email);
      } else {
        console.log('No email found, redirecting to signup');
        router.push('/auth');
      }
    }
  }, [searchParams, user, isClient, router, handleEmailVerification, handleSupabaseCallback]);

  const handleResendConfirmation = async () => {
    if (!email) return;
    
    setLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email,
      });

      if (error) {
        setError(error.message);
      } else {
        setSuccess(true);
      }
    } catch (err) {
      setError("Failed to resend confirmation email");
    } finally {
      setLoading(false);
    }
  };

  if (!isClient) {
    return (
      <div className="min-h-screen w-screen bg-black text-white relative overflow-hidden flex flex-col">
        {}
        <div className="fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-1/2 right-1/4 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-orange-500/20 rounded-full blur-3xl animate-pulse delay-2000"></div>
        </div>

        <div className="relative flex-1 flex items-center justify-center px-6">
          <div className="relative z-10 w-full max-w-7xl mx-auto">
            {}
            <div className="relative max-w-2xl mx-auto">
              {}
              <div className="absolute inset-0 bg-gradient-to-br from-gray-800/50 via-gray-900/70 to-gray-800/50 rounded-3xl blur-3xl"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/30 via-purple-500/20 to-orange-500/30 rounded-3xl blur-2xl"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-blue-400/10 via-transparent to-purple-400/10 rounded-3xl"></div>
              
              {}
              <div className="relative bg-gradient-to-br from-gray-900/90 via-gray-800/95 to-gray-900/90 backdrop-blur-2xl border border-white/30 rounded-3xl p-16 shadow-2xl">
                {}
                <div className="flex flex-col items-center mb-12">
                  <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mb-6">
                    <Mail className="w-10 h-10 text-blue-400" />
                  </div>
                  <h1 className="text-6xl font-bold text-white mb-2" style={{ fontFamily: 'serif' }}>CORE</h1>
                  <p className="text-white/70 text-xl font-medium">Financial Management</p>
                </div>
                
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-white mb-4">Loading...</h2>
                  <p className="text-xl text-white/70">
                    Please wait while we load the confirmation page
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (verificationStatus === 'success') {
    return (
      <div className="min-h-screen w-screen bg-black text-white relative overflow-hidden flex flex-col">
        {}
        <div className="fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-green-500/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-1/2 right-1/4 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-2000"></div>
        </div>

        <div className="relative flex-1 flex items-center justify-center px-6">
          <div className="relative z-10 w-full max-w-7xl mx-auto">
            {}
            <div className="relative max-w-2xl mx-auto">
              {}
              <div className="absolute inset-0 bg-gradient-to-br from-gray-800/50 via-gray-900/70 to-gray-800/50 rounded-3xl blur-3xl"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/30 via-blue-500/20 to-purple-500/30 rounded-3xl blur-2xl"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-green-400/10 via-transparent to-blue-400/10 rounded-3xl"></div>
              
              {}
              <div className="relative bg-gradient-to-br from-gray-900/90 via-gray-800/95 to-gray-900/90 backdrop-blur-2xl border border-white/30 rounded-3xl p-16 shadow-2xl">
                {}
                <div className="flex flex-col items-center mb-12">
                  <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mb-6 animate-pulse">
                    <CheckCircle className="w-12 h-12 text-green-400" />
                  </div>
                  <h1 className="text-6xl font-bold text-white mb-2" style={{ fontFamily: 'serif' }}>CORE</h1>
                  <p className="text-white/70 text-xl font-medium">Financial Management</p>
                </div>
                
                <div className="text-center mb-10">
                  <h2 className="text-4xl font-bold text-white mb-4">✅ Confirmed!</h2>
                  <p className="text-xl text-white/70">
                    Your email has been successfully verified
                  </p>
                </div>

                <div className="mb-8 p-6 bg-green-500/10 border border-green-500/30 rounded-2xl">
                  <p className="text-green-300 text-lg font-medium text-center">
                    🎉 Welcome to Core Finance! Your account is now active and ready to use.
                  </p>
                </div>

                <div className="text-center">
                  <Link href="/">
                    <Button className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold py-6 px-12 rounded-2xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 text-xl">
                      Go to Dashboard
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (verificationStatus === 'error') {
    return (
      <div className="min-h-screen w-screen bg-black text-white relative overflow-hidden flex flex-col">
        {}
        <div className="fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-500/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-1/2 right-1/4 w-80 h-80 bg-orange-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-yellow-500/20 rounded-full blur-3xl animate-pulse delay-2000"></div>
        </div>

        <div className="relative flex-1 flex items-center justify-center px-6">
          <div className="relative z-10 w-full max-w-7xl mx-auto">
            {}
            <div className="relative max-w-2xl mx-auto">
              {}
              <div className="absolute inset-0 bg-gradient-to-br from-gray-800/50 via-gray-900/70 to-gray-800/50 rounded-3xl blur-3xl"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/30 via-orange-500/20 to-yellow-500/30 rounded-3xl blur-2xl"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-red-400/10 via-transparent to-orange-400/10 rounded-3xl"></div>
              
              {}
              <div className="relative bg-gradient-to-br from-gray-900/90 via-gray-800/95 to-gray-900/90 backdrop-blur-2xl border border-white/30 rounded-3xl p-16 shadow-2xl">
                {}
                <div className="flex flex-col items-center mb-12">
                  <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
                    <XCircle className="w-10 h-10 text-red-400" />
                  </div>
                  <h1 className="text-6xl font-bold text-white mb-2" style={{ fontFamily: 'serif' }}>CORE</h1>
                  <p className="text-white/70 text-xl font-medium">Financial Management</p>
                </div>
                
                <div className="text-center mb-10">
                  <h2 className="text-3xl font-bold text-white mb-4">Verification Failed</h2>
                  <p className="text-xl text-white/70">
                    There was an issue verifying your email address
                  </p>
                </div>

                {error && (
                  <div className="mb-8 p-6 bg-red-500/10 border border-red-500/30 rounded-2xl">
                    <p className="text-red-300 text-lg font-medium">{error}</p>
                  </div>
                )}

                <div className="space-y-4">
                  <Button
                    onClick={() => router.push('/auth')}
                    className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold py-6 rounded-2xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 text-xl"
                  >
                    Try Again
                  </Button>
                  <Link href="/auth">
                    <Button className="w-full bg-white/10 hover:bg-white/20 text-white font-semibold py-4 rounded-2xl border border-white/20 transition-all duration-300 text-lg">
                      Back to Sign In
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen w-screen bg-black text-white relative overflow-hidden flex flex-col">
        {}
        <div className="fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-1/2 right-1/4 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-orange-500/20 rounded-full blur-3xl animate-pulse delay-2000"></div>
        </div>

        <div className="relative flex-1 flex items-center justify-center px-6">
          <div className="relative z-10 w-full max-w-7xl mx-auto">
            {}
            <div className="relative max-w-2xl mx-auto">
              {}
              <div className="absolute inset-0 bg-gradient-to-br from-gray-800/50 via-gray-900/70 to-gray-800/50 rounded-3xl blur-3xl"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/30 via-purple-500/20 to-orange-500/30 rounded-3xl blur-2xl"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-blue-400/10 via-transparent to-purple-400/10 rounded-3xl"></div>
              
              {}
              <div className="relative bg-gradient-to-br from-gray-900/90 via-gray-800/95 to-gray-900/90 backdrop-blur-2xl border border-white/30 rounded-3xl p-16 shadow-2xl">
                {}
                <div className="flex flex-col items-center mb-12">
                  <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mb-6">
                    <RefreshCw className="w-10 h-10 text-blue-400 animate-spin" />
                  </div>
                  <h1 className="text-6xl font-bold text-white mb-2" style={{ fontFamily: 'serif' }}>CORE</h1>
                  <p className="text-white/70 text-xl font-medium">Financial Management</p>
                </div>
                
                <div className="text-center mb-10">
                  <h2 className="text-3xl font-bold text-white mb-4">Verifying Email...</h2>
                  <p className="text-xl text-white/70">
                    Please wait while we verify your email address
                  </p>
                </div>

                <div className="mb-8 p-6 bg-blue-500/10 border border-blue-500/30 rounded-2xl">
                  <p className="text-blue-300 text-lg font-medium text-center">
                    🔄 Processing your email verification...
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-screen bg-black text-white relative overflow-hidden flex flex-col">
      {}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-1/2 right-1/4 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-orange-500/20 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      <div className="relative flex-1 flex items-center justify-center px-6">
        <div className="relative z-10 w-full max-w-7xl mx-auto">
          {}
          <div className="relative max-w-2xl mx-auto">
            {}
            <div className="absolute inset-0 bg-gradient-to-br from-gray-800/50 via-gray-900/70 to-gray-800/50 rounded-3xl blur-3xl"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/30 via-purple-500/20 to-orange-500/30 rounded-3xl blur-2xl"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-400/10 via-transparent to-purple-400/10 rounded-3xl"></div>
            
            {}
            <div className="relative bg-gradient-to-br from-gray-900/90 via-gray-800/95 to-gray-900/90 backdrop-blur-2xl border border-white/30 rounded-3xl p-16 shadow-2xl">
              {}
              <div className="flex flex-col items-center mb-12">
                <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mb-6">
                  <Mail className="w-10 h-10 text-blue-400" />
                </div>
                <h1 className="text-6xl font-bold text-white mb-2" style={{ fontFamily: 'serif' }}>CORE</h1>
                <p className="text-white/70 text-xl font-medium">Financial Management</p>
              </div>
              
              <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-white mb-4">Email Verification Required</h2>
                <p className="text-xl text-white/70">
                  We need to verify your email address before you can access your account
                </p>
              </div>

              {email ? (
                <div className="mb-8 p-6 bg-blue-500/10 border border-blue-500/30 rounded-2xl">
                  <p className="text-blue-300 text-lg font-medium">
                    <strong>Email sent to:</strong> {email}
                  </p>
                </div>
              ) : (
                <div className="mb-8 p-6 bg-yellow-500/10 border border-yellow-500/30 rounded-2xl">
                  <p className="text-yellow-300 text-lg font-medium">
                    <strong>Loading email address...</strong>
                  </p>
                </div>
              )}

              <div className="space-y-6 mb-8">
                <div className="flex items-start gap-4">
                  <CheckCircle className="w-6 h-6 text-green-400 mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-white font-semibold text-lg">Check your inbox</p>
                    <p className="text-white/70 text-base">
                      Look for an email from Core Finance with the subject "Confirm your email address"
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <CheckCircle className="w-6 h-6 text-green-400 mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-white font-semibold text-lg">Click the confirmation link</p>
                    <p className="text-white/70 text-base">
                      This will verify your email and activate your account
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <CheckCircle className="w-6 h-6 text-green-400 mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-white font-semibold text-lg">Check spam folder</p>
                    <p className="text-white/70 text-base">
                      If you don't see the email, check your spam or junk folder
                    </p>
                  </div>
                </div>
              </div>

              {error && (
                <div className="mb-6 bg-red-500/20 border border-red-500/30 rounded-2xl p-6">
                  <p className="text-red-300 text-lg font-medium">{error}</p>
                </div>
              )}

              {success && (
                <div className="mb-6 bg-green-500/20 border border-green-500/30 rounded-2xl p-6">
                  <p className="text-green-300 text-lg font-medium">Confirmation email sent!</p>
                </div>
              )}

              <div className="space-y-4">
                <Button
                  onClick={handleResendConfirmation}
                  disabled={loading || !email}
                  className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold py-6 rounded-2xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-xl"
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-3">
                      <RefreshCw className="w-6 h-6 animate-spin" />
                      <span>Sending...</span>
                    </div>
                  ) : (
                    "Resend Confirmation Email"
                  )}
                </Button>

                <Link href="/auth">
                  <Button className="w-full bg-white/10 hover:bg-white/20 text-white font-semibold py-4 rounded-2xl border border-white/20 transition-all duration-300 text-lg">
                    Back to Sign In
                  </Button>
                </Link>
              </div>

              <div className="text-center mt-8">
                <p className="text-sm text-white/50">
                  Confirmation links expire after 24 hours
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function EmailConfirmationPage() {
  console.log('EmailConfirmationPage component rendering');
  
  return (
    <Suspense fallback={
      <div className="min-h-screen w-screen bg-black text-white relative overflow-hidden flex flex-col">
        <div className="fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-1/2 right-1/4 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-orange-500/20 rounded-full blur-3xl animate-pulse delay-2000"></div>
        </div>
        <div className="relative flex-1 flex items-center justify-center px-6">
          <div className="relative z-10 w-full max-w-7xl mx-auto">
            <div className="relative max-w-2xl mx-auto">
              <div className="absolute inset-0 bg-gradient-to-br from-gray-800/50 via-gray-900/70 to-gray-800/50 rounded-3xl blur-3xl"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/30 via-purple-500/20 to-orange-500/30 rounded-3xl blur-2xl"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-blue-400/10 via-transparent to-purple-400/10 rounded-3xl"></div>
              <div className="relative bg-gradient-to-br from-gray-900/90 via-gray-800/95 to-gray-900/90 backdrop-blur-2xl border border-white/30 rounded-3xl p-16 shadow-2xl">
                <div className="flex flex-col items-center mb-12">
                  <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mb-6">
                    <Mail className="w-10 h-10 text-blue-400" />
                  </div>
                  <h1 className="text-6xl font-bold text-white mb-2" style={{ fontFamily: 'serif' }}>CORE</h1>
                  <p className="text-white/70 text-xl font-medium">Financial Management</p>
                </div>
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-white mb-4">Loading...</h2>
                  <p className="text-xl text-white/70">Please wait while we load the confirmation page</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    }>
      <EmailConfirmationContent />
    </Suspense>
  );
}
