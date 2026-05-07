"use client";
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from '@/contexts/NotificationContext';
import { Mail, CheckCircle } from 'lucide-react';

export function EmailVerificationPrompt() {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const [email, setEmail] = useState(user?.email || '');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleResendVerification = async () => {
    if (!email) {
      addNotification({
        type: 'error',
        title: 'Email Required',
        message: 'Please enter your email address'
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (data.success) {
        setSent(true);
        addNotification({
          type: 'success',
          title: 'Verification Email Sent',
          message: 'Please check your email and click the verification link'
        });
      } else {
        addNotification({
          type: 'error',
          title: 'Failed to Send Email',
          message: data.error || 'Please try again'
        });
      }
    } catch (error) {
      console.error('Error sending verification email:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to send verification email. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="neon-glass max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Mail className="w-8 h-8 text-blue-400" />
        </div>
        <CardTitle className="text-xl text-white">Email Verification Required</CardTitle>
        <p className="text-white/70 text-sm">
          We need to verify your email address before you can access your account.
        </p>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-white/80 mb-2">
            Email Address
          </label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="bg-white/10 border-white/20 text-white placeholder-white/50"
            disabled={loading}
          />
        </div>

        {sent ? (
          <div className="flex items-center gap-3 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
            <CheckCircle className="w-5 h-5 text-green-400" />
            <div>
              <p className="text-green-300 font-medium">Email Sent!</p>
              <p className="text-green-200 text-sm">
                Check your inbox and click the verification link.
              </p>
            </div>
          </div>
        ) : (
          <Button
            onClick={handleResendVerification}
            disabled={loading || !email}
            className="w-full gradient-core-accent text-white font-semibold py-3 rounded-lg"
          >
            {loading ? 'Sending...' : 'Send Verification Email'}
          </Button>
        )}

        <div className="text-center">
          <p className="text-white/60 text-xs">
            Didn&apos;t receive the email? Check your spam folder or try again.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
