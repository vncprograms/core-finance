"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { redirectToCustomerPortal } from '@/lib/stripe-client';
import { CreditCard, Calendar, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';

export default function SubscriptionManagement() {
  const { subscription, isActive, planDisplayName, isLoading } = useSubscription();
  const [isLoadingPortal, setIsLoadingPortal] = useState(false);

  const handleManageSubscription = async () => {
    try {
      setIsLoadingPortal(true);
      await redirectToCustomerPortal(window.location.origin + '/settings');
    } catch (error) {
      console.error('Error opening customer portal:', error);
      alert('Failed to open subscription management. Please try again.');
    } finally {
      setIsLoadingPortal(false);
    }
  };

  const getStatusBadge = () => {
    if (!subscription) return null;

    const statusConfig = {
      active: { color: 'bg-green-500/20 text-green-400 border-green-500/50', text: 'Active' },
      canceled: { color: 'bg-red-500/20 text-red-400 border-red-500/50', text: 'Canceled' },
      past_due: { color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50', text: 'Past Due' },
      unpaid: { color: 'bg-red-500/20 text-red-400 border-red-500/50', text: 'Unpaid' },
      trialing: { color: 'bg-blue-500/20 text-blue-400 border-blue-500/50', text: 'Trial' },
    };

    const config = statusConfig[subscription.status as keyof typeof statusConfig] || statusConfig.active;
    
    return (
      <Badge className={`${config.color} border`}>
        {config.text}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <Card className="neon-glass">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
            <span>Loading subscription...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!subscription) {
    return (
      <Card className="neon-glass">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Subscription
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CreditCard className="w-8 h-8 text-blue-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">No Active Subscription</h3>
            <p className="text-white/70 mb-6">
              You're currently on the Free plan. Upgrade to unlock advanced features.
            </p>
            <Button 
              onClick={() => window.location.href = '/pricing'}
              className="gradient-core-accent text-white"
            >
              View Plans
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="neon-glass">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <CreditCard className="w-5 h-5" />
          Subscription Management
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">{planDisplayName} Plan</h3>
            <p className="text-white/70 text-sm">
              {subscription.planName === 'premium' ? '$9.99/month' : 'Free'}
            </p>
          </div>
          {getStatusBadge()}
        </div>

        {}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            {isActive ? (
              <CheckCircle className="w-5 h-5 text-green-400" />
            ) : (
              <AlertCircle className="w-5 h-5 text-yellow-400" />
            )}
            <span className="text-white/90">
              {isActive ? 'Your subscription is active' : 'Your subscription needs attention'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-blue-400" />
            <span className="text-white/90">
              Next billing date: {formatDate(subscription.currentPeriodEnd)}
            </span>
          </div>
        </div>

        {}
        <div className="pt-4 border-t border-white/10">
          <Button
            onClick={handleManageSubscription}
            disabled={isLoadingPortal}
            className="w-full bg-white/10 border border-white/20 text-white hover:bg-white/20"
          >
            {isLoadingPortal ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Opening...
              </>
            ) : (
              'Manage Subscription'
            )}
          </Button>
          <p className="text-white/60 text-xs text-center mt-2">
            Update payment method, view invoices, or cancel subscription
          </p>
        </div>

        {}
        <div className="bg-white/5 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-white mb-2">What you get with {planDisplayName}:</h4>
          <ul className="text-white/70 text-sm space-y-1">
            {subscription.planName === 'premium' ? (
              <>
                <li>• Everything in Free</li>
                <li>• Unlimited bank accounts</li>
                <li>• Unlimited budgets</li>
                <li>• Unlimited goals</li>
                <li>• Unlimited transaction history</li>
                <li>• AI-powered budget generation</li>
                <li>• Advanced AI insights & recommendations</li>
                <li>• AI financial advisor chat</li>
                <li>• Custom budget categories</li>
                <li>• Bill tracking & reminders</li>
                <li>• Advanced analytics & reports</li>
                <li>• Export data to CSV/PDF</li>
                <li>• Advanced investment tracking</li>
                <li>• Tax optimization insights</li>
                <li>• Family account sharing</li>
                <li>• Priority customer support</li>
              </>
            ) : (
              <>
                <li>• Up to 2 bank accounts</li>
                <li>• Up to 3 budgets</li>
                <li>• Up to 2 goals</li>
                <li>• Transaction categorization</li>
                <li>• 30-day transaction history</li>
                <li>• Basic insights</li>
              </>
            )}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
