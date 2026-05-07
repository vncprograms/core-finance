"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { SubscriptionService } from '@/lib/subscription-service';

interface Subscription {
  id: string;
  planName: string;
  status: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  stripeCustomerId: string;
  stripeSubscriptionId: string;
  createdAt: string;
  updatedAt: string;
}

interface SubscriptionContextType {
  subscription: Subscription | null;
  hasSubscription: boolean;
  isLoading: boolean;
  error: string | null;
  refreshSubscription: () => Promise<void>;
  isActive: boolean;
  planDisplayName: string;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const hasSubscription = !!subscription;
  const isActive = subscription?.status === 'active' && 
    new Date(subscription.currentPeriodEnd) > new Date();
  
  const planDisplayName = subscription?.planName === 'premium' ? 'Premium' : 'Free';

  const refreshSubscription = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setSubscription(null);
        return;
      }

      const subscriptionData = await SubscriptionService.getUserSubscription(user.id);
      if (subscriptionData) {
        const subscription: Subscription = {
          id: subscriptionData.id,
          planName: subscriptionData.planName,
          status: subscriptionData.status,
          currentPeriodStart: subscriptionData.currentPeriodStart.toISOString(),
          currentPeriodEnd: subscriptionData.currentPeriodEnd.toISOString(),
          stripeCustomerId: subscriptionData.stripeCustomerId,
          stripeSubscriptionId: subscriptionData.stripeSubscriptionId,
          createdAt: subscriptionData.createdAt.toISOString(),
          updatedAt: subscriptionData.updatedAt.toISOString(),
        };
        setSubscription(subscription);
      } else {
        setSubscription(null);
      }
    } catch (err) {
      console.error('Error fetching subscription:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshSubscription();
  }, []);

  const value: SubscriptionContextType = {
    subscription,
    hasSubscription,
    isLoading,
    error,
    refreshSubscription,
    isActive,
    planDisplayName,
  };

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  const context = useContext(SubscriptionContext);
  if (context === undefined) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
}
