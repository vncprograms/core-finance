"use client";

import React from 'react';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { SubscriptionService } from '@/lib/subscription-service';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Lock, Crown, Star } from 'lucide-react';
import Link from 'next/link';

interface FeatureGateProps {
  children: React.ReactNode;
  feature: keyof import('@/lib/subscription-service').SubscriptionLimits;
  requiredPlan?: 'premium';
  fallback?: React.ReactNode;
  showUpgradePrompt?: boolean;
}

export function FeatureGate({ 
  children, 
  feature, 
  requiredPlan, 
  fallback,
  showUpgradePrompt = true 
}: FeatureGateProps) {
  const { subscription, isActive, planDisplayName } = useSubscription();
  const [hasAccess, setHasAccess] = React.useState<boolean | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const checkAccess = async () => {
      if (!subscription) {
        setHasAccess(false);
        setLoading(false);
        return;
      }

      try {
        const canAccess = await SubscriptionService.canAccessFeature((subscription as any).userId, feature);
        setHasAccess(canAccess);
      } catch (error) {
        console.error('Error checking feature access:', error);
        setHasAccess(false);
      } finally {
        setLoading(false);
      }
    };

    checkAccess();
  }, [subscription, feature]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (hasAccess) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  if (!showUpgradePrompt) {
    return null;
  }

  return (
    <Card className="neon-glass border-orange-500/50">
      <CardContent className="p-6 text-center">
        <div className="w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Lock className="w-8 h-8 text-orange-400" />
        </div>
        
        <h3 className="text-xl font-semibold text-white mb-2">
          Premium Feature
        </h3>
        
        <p className="text-white/70 mb-4">
          This feature is not available in your current {planDisplayName} plan.
        </p>

        <div className="space-y-3">
          <Button
            onClick={() => window.location.href = '/pricing'}
            className="gradient-core-accent text-white w-full"
          >
            <Crown className="w-4 h-4 mr-2" />
            Upgrade to Premium
          </Button>
          
          <p className="text-white/50 text-sm">
            Unlock advanced features and unlimited access
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

interface PlanComparisonProps {
  currentPlan: string;
  targetPlan: 'premium';
}

export function PlanComparison({ currentPlan, targetPlan }: PlanComparisonProps) {
  const planFeatures = {
    premium: [
      'Everything in Free',
      'Unlimited bank accounts',
      'Unlimited budgets',
      'Unlimited goals',
      'Unlimited transaction history',
      'Advanced AI insights & recommendations',
      'AI financial advisor chat',
      'Custom budget categories',
      'Bill tracking & reminders',
      'Goal setting & tracking',
      'Export data to CSV/PDF',
      'Advanced investment tracking',
      'Tax optimization insights',
      'Family account sharing',
      'Priority customer support',
      'Advanced analytics & reports',
      'Custom integrations',
      'Advanced security features',
    ],
  };

  const features = planFeatures[targetPlan];

  return (
    <Card className="neon-glass">
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <Star className="w-6 h-6 text-yellow-400" />
          <h3 className="text-xl font-semibold text-white">
            Upgrade to Premium
          </h3>
        </div>

        <div className="space-y-3 mb-6">
          {features.map((feature, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="w-2 h-2 bg-green-400 rounded-full flex-shrink-0"></div>
              <span className="text-white/90 text-sm">{feature}</span>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <Button
            onClick={() => window.location.href = '/pricing'}
            className="gradient-core-accent text-white flex-1"
          >
            View Plans
          </Button>
          <Button
            onClick={() => window.location.href = '/settings?tab=subscription'}
            variant="secondary"
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
          >
            Manage
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

interface UsageLimitProps {
  current: number;
  limit: number;
  label: string;
  onUpgrade?: () => void;
}

export function UsageLimit({ current, limit, label, onUpgrade }: UsageLimitProps) {
  const percentage = limit === -1 ? 0 : (current / limit) * 100;
  const isNearLimit = percentage > 80;
  const isAtLimit = percentage >= 100;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-white/90 text-sm">{label}</span>
        <span className="text-white/70 text-sm">
          {limit === -1 ? 'Unlimited' : `${current}/${limit}`}
        </span>
      </div>
      
      {limit !== -1 && (
        <div className="w-full bg-white/10 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${
              isAtLimit
                ? 'bg-red-500'
                : isNearLimit
                ? 'bg-yellow-500'
                : 'bg-blue-500'
            }`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          ></div>
        </div>
      )}

      {isAtLimit && onUpgrade && (
        <Button
          onClick={onUpgrade}
          className="w-full bg-orange-500 hover:bg-orange-600 text-white text-sm"
        >
          Upgrade to increase limit
        </Button>
      )}
    </div>
  );
}
