"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { SubscriptionService, SubscriptionStatus } from '@/lib/subscription-service';
import { useAuth } from '@/contexts/AuthContext';
import { 
  CreditCard, 
  Calendar, 
  TrendingUp, 
  Users, 
  Target, 
  BarChart3,
  Crown,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';

export default function SubscriptionAnalytics() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadAnalytics();
    }
  }, [user]);

  const loadAnalytics = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const data = await SubscriptionService.getSubscriptionAnalytics(user.id);
      setAnalytics(data);
    } catch (err) {
      console.error('Error loading analytics:', err);
      setError('Failed to load subscription analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="neon-glass">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !analytics) {
    return (
      <Card className="neon-glass border-red-500/50">
        <CardContent className="p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">Error Loading Analytics</h3>
          <p className="text-white/70 mb-4">{error || 'No subscription data available'}</p>
          <Button onClick={loadAnalytics} className="gradient-core-accent text-white">
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  const { subscription, limits, usage, utilization } = analytics;

  return (
    <div className="space-y-6">
      {}
      <Card className="neon-glass">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Subscription Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-white mb-1">
                {subscription.planName.charAt(0).toUpperCase() + subscription.planName.slice(1)}
              </div>
              <div className="text-white/70 text-sm">Current Plan</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white mb-1">
                {subscription.daysUntilRenewal}
              </div>
              <div className="text-white/70 text-sm">Days Until Renewal</div>
            </div>
            <div className="text-center">
              <Badge className={
                subscription.isActive 
                  ? 'bg-green-500/20 text-green-400 border-green-500/50' 
                  : 'bg-red-500/20 text-red-400 border-red-500/50'
              }>
                {subscription.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-white/70 text-sm">Next Billing Date</span>
              <span className="text-white text-sm">
                {subscription.currentPeriodEnd.toLocaleDateString()}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {}
      <Card className="neon-glass">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Usage Statistics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-white/70 text-sm">Bank Accounts</span>
                <span className="text-white text-sm">
                  {limits.maxAccounts === -1 ? 'Unlimited' : `${usage.accounts}/${limits.maxAccounts}`}
                </span>
              </div>
              {limits.maxAccounts !== -1 && (
                <div className="w-full bg-white/10 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(utilization.accounts, 100)}%` }}
                  ></div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-white/70 text-sm">Budgets</span>
                <span className="text-white text-sm">
                  {limits.maxBudgets === -1 ? 'Unlimited' : `${usage.budgets}/${limits.maxBudgets}`}
                </span>
              </div>
              {limits.maxBudgets !== -1 && (
                <div className="w-full bg-white/10 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(utilization.budgets, 100)}%` }}
                  ></div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-white/70 text-sm">Goals</span>
                <span className="text-white text-sm">
                  {limits.maxGoals === -1 ? 'Unlimited' : `${usage.goals}/${limits.maxGoals}`}
                </span>
              </div>
              {limits.maxGoals !== -1 && (
                <div className="w-full bg-white/10 rounded-full h-2">
                  <div
                    className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(utilization.goals, 100)}%` }}
                  ></div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {}
      <Card className="neon-glass">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Target className="w-5 h-5" />
            Feature Access
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(limits).map(([feature, hasAccess]) => {
              if (typeof hasAccess !== 'boolean') return null;
              
              return (
                <div key={feature} className="flex items-center gap-3">
                  {hasAccess ? (
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                  )}
                  <span className="text-white/90 text-sm capitalize">
                    {feature.replace(/([A-Z])/g, ' $1').toLowerCase()}
                  </span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {}
      <Card className="neon-glass">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Crown className="w-5 h-5" />
            Subscription Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              onClick={() => window.location.href = '/settings?tab=subscription'}
              className="w-full bg-white/10 border border-white/20 text-white hover:bg-white/20"
            >
              <CreditCard className="w-4 h-4 mr-2" />
              Manage Subscription
            </Button>
            
            {subscription.canUpgrade && (
              <Button
                onClick={() => window.location.href = '/pricing'}
                className="w-full gradient-core-accent text-white"
              >
                <Crown className="w-4 h-4 mr-2" />
                Upgrade Plan
              </Button>
            )}
          </div>

          <div className="pt-4 border-t border-white/10">
            <div className="flex items-center gap-2 text-white/70 text-sm">
              <Clock className="w-4 h-4" />
              <span>Subscription created on {subscription.createdAt.toLocaleDateString()}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
