"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { Loader2, CreditCard } from 'lucide-react';

export default function StripeTestButton() {
  const { user } = useAuth();
  const { subscription, isActive, planDisplayName } = useSubscription();
  const [isLoading, setIsLoading] = useState(false);

  const handleTestCheckout = async () => {
    if (!user) {
      alert('Please log in first');
      return;
    }

    try {
      setIsLoading(true);
      
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          planName: 'premium',
          userId: user.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout session');
      }

      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (error) {
      console.error('Error creating checkout session:', error);
      alert('Failed to start checkout. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white/5 border border-white/10 rounded-lg">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <CreditCard className="w-5 h-5" />
        Stripe Integration Test
      </h3>
      
      <div className="space-y-4">
        <div className="text-sm text-white/70">
          <p><strong>User:</strong> {user ? user.email : 'Not logged in'}</p>
          <p><strong>Current Plan:</strong> {planDisplayName}</p>
          <p><strong>Status:</strong> {isActive ? 'Active' : 'Inactive'}</p>
        </div>

        <Button
          onClick={handleTestCheckout}
          disabled={isLoading || !user}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Creating Checkout...
            </>
          ) : (
            'Test Premium Plan Checkout'
          )}
        </Button>

        <p className="text-xs text-white/50 text-center">
          This will redirect to Stripe Checkout for testing
        </p>
      </div>
    </div>
  );
}
