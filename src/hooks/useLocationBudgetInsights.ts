import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export interface LocationProfile {
  state: string;
  city: string;
  zipCode?: string;
  metroClassification: 'metro' | 'suburban' | 'rural';
  groceryIndex: number;
  diningIndex: number;
  gasIndex: number;
  salesTaxRate: number;
  incomeTaxRate: number;
  rentMedian: number;
  utilityAverage: number;
  overallCostIndex: number;
}

export interface NormalizedBudget {
  category: string;
  userBudget: number;
  nationalEquivalent: number;
  localIndex: number;
  tightnessScore: number;
  tightnessLabel: 'very_tight' | 'tight' | 'moderate' | 'comfortable' | 'generous';
  insight: string;
}

export interface PostTaxSpending {
  category: string;
  preTaxAmount: number;
  applicableTaxRate: number;
  taxAmount: number;
  effectiveAmount: number;
  isTaxExempt: boolean;
  exemptionNote?: string;
}

export interface BudgetAlert {
  budgetId: string;
  category: string;
  limit: number;
  spent: number;
  percentage: number;
  alertLevel: 'safe' | 'warning' | 'danger' | 'exceeded';
  message: string;
  shouldNotify: boolean;
}

export interface LocationBudgetInsights {
  hasLocation: boolean;
  locationProfile: LocationProfile | null;
  normalizedBudgets: NormalizedBudget[];
  postTaxSpending: PostTaxSpending[];
  alerts: BudgetAlert[];
  summaryInsights: string[];
  month: string;
  message?: string;
}

export function useLocationBudgetInsights(month?: string) {
  const { user, session } = useAuth();
  const [data, setData] = useState<LocationBudgetInsights | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAuthHeaders = (): Record<string, string> => {
    if (!session?.access_token) return {};
    return { 'Authorization': `Bearer ${session.access_token}` };
  };

  const fetchInsights = useCallback(async (targetMonth?: string) => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);
      const m = targetMonth || month || new Date().toISOString().slice(0, 7);
      const response = await fetch(`/api/budgets/location-insights?month=${m}`, {
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        if (response.status === 401) {
          setError('Please log in to view location insights');
          return;
        }
        throw new Error('Failed to fetch location insights');
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      console.error('Error fetching location insights:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch insights');
    } finally {
      setLoading(false);
    }
  }, [user, session, month]);

  const checkAlerts = useCallback(async (targetMonth?: string) => {
    if (!user) return;

    try {
      const m = targetMonth || month || new Date().toISOString().slice(0, 7);
      const response = await fetch('/api/budgets/check-alerts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ month: m }),
      });

      if (!response.ok) return;

      const result = await response.json();
      return result;
    } catch (err) {
      console.error('Error checking budget alerts:', err);
    }
  }, [user, session, month]);

  useEffect(() => {
    if (user) {
      fetchInsights();
    }
  }, [user, fetchInsights]);

  return {
    data,
    loading,
    error,
    fetchInsights,
    checkAlerts,
    hasLocation: data?.hasLocation ?? false,
    locationProfile: data?.locationProfile ?? null,
    normalizedBudgets: data?.normalizedBudgets ?? [],
    postTaxSpending: data?.postTaxSpending ?? [],
    alerts: data?.alerts ?? [],
    summaryInsights: data?.summaryInsights ?? [],
  };
}
