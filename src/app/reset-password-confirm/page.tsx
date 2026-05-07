"use client";
import { useState, useEffect, Suspense } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Lock, CheckCircle, RefreshCw, XCircle } from "lucide-react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export const dynamic = 'force-dynamic';

function PasswordResetContent() {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://usecorefinance.com';
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [email, setEmail] = useState("");
  const [verificationStatus, setVerificationStatus] = useState<'pending' | 'success' | 'error'>('pending');

  const { user } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const token = searchParams.get('token');
    const type = searchParams.get('type');
    
    if (token && type === 'recovery') {
      handlePasswordReset(token);
    } else {
      const emailParam = searchParams.get('email');
      if (emailParam) {
        setEmail(emailParam);
      } else if (user?.email) {
        setEmail(user.email);
      }
    }
  }, [searchParams, user]);

  const handlePasswordReset = async (token: string) => {
    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        token_hash: token,
        type: 'recovery'
      });

      if (error) {
        console.error('Password reset error:', error);
        setError(error.message);
        setVerificationStatus('error');
      } else {
        setSuccess(true);
        setVerificationStatus('success');
        setTimeout(() => {
          router.push('/auth?mode=reset-password');
        }, 2000);
      }
    } catch (err) {
      console.error('Unexpected error during password reset:', err);
      setError('An unexpected error occurred during password reset');
      setVerificationStatus('error');
    } finally {
      setLoading(false);
    }
  };

  const handleResendReset = async () => {
    if (!email) return;
    
    setLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${appUrl}/reset-password-confirm`
      });

      if (error) {
        setError(error.message);
      } else {
        setSuccess(true);
      }
    } catch (err) {
      setError("Failed to resend password reset email");
    } finally {
      setLoading(false);
    }
  };

  if (verificationStatus === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <Card className="w-full max-w-md neon-glass">
          <CardHeader className="text-center pb-6">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-400" />
            </div>
            <CardTitle className="text-2xl font-bold text-white">Reset Link Verified!</CardTitle>
            <p className="text-white/70">
              Your password reset link has been verified. Redirecting to reset form...
            </p>
          </CardHeader>
          <CardContent className="text-center">
            <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg mb-6">
              <p className="text-green-400 text-sm">
                ✅ You can now set a new password for your account!
              </p>
            </div>
            <Link href="/auth?mode=reset-password">
              <Button className="w-full bg-primary hover:bg-primary/90">
                Set New Password
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (verificationStatus === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <Card className="w-full max-w-md neon-glass">
          <CardHeader className="text-center pb-6">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-8 h-8 text-red-400" />
            </div>
            <CardTitle className="text-2xl font-bold text-white">Reset Link Invalid</CardTitle>
            <p className="text-white/70">
              This password reset link is invalid or has expired
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}
            <div className="space-y-3">
              <Button
                onClick={() => router.push('/auth')}
                className="w-full bg-primary hover:bg-primary/90"
              >
                Request New Reset Link
              </Button>
              <Link href="/auth">
                <Button variant="ghost" className="w-full text-white/70 hover:text-white">
                  Back to Sign In
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Card className="w-full max-w-md neon-glass">
        <CardHeader className="text-center pb-6">
          <div className="w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-orange-400" />
          </div>
          <CardTitle className="text-2xl font-bold text-white">Reset Your Password</CardTitle>
          <p className="text-white/70">
            We&apos;ve sent a password reset link to your email address
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {email && (
            <div className="p-4 bg-orange-500/10 border border-orange-500/30 rounded-lg">
              <p className="text-orange-400 text-sm">
                <strong>Reset link sent to:</strong> {email}
              </p>
            </div>
          )}

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-white font-medium">Check your inbox</p>
                <p className="text-white/70 text-sm">
                  Look for an email from Core Finance with the subject &quot;Reset your password&quot;
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-white font-medium">Click the reset link</p>
                <p className="text-white/70 text-sm">
                  This will take you to a secure page to set your new password
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-white font-medium">Check spam folder</p>
                <p className="text-white/70 text-sm">
                  If you don&apos;t see the email, check your spam or junk folder
                </p>
              </div>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {success && (
            <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
              <p className="text-green-400 text-sm">Password reset email sent!</p>
            </div>
          )}

          <div className="space-y-3">
            <Button
              onClick={handleResendReset}
              disabled={loading || !email}
              className="w-full bg-primary hover:bg-primary/90"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                "Resend Reset Email"
              )}
            </Button>

            <Link href="/auth">
              <Button variant="ghost" className="w-full text-white/70 hover:text-white">
                Back to Sign In
              </Button>
            </Link>
          </div>

          <div className="text-center">
            <p className="text-xs text-white/50">
              Reset links expire after 1 hour for security
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PasswordResetPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <Card className="w-full max-w-md neon-glass">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Lock className="w-8 h-8 text-orange-400" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-4">Loading...</h1>
            <p className="text-white/70">Please wait while we load the reset page</p>
          </CardContent>
        </Card>
      </div>
    }>
      <PasswordResetContent />
    </Suspense>
  );
}