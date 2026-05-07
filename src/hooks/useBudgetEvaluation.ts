import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { BudgetEvaluation } from '@/lib/services/budget-evaluation';

export function useBudgetEvaluation() {
  const { user, session } = useAuth();
  const [evaluations, setEvaluations] = useState<BudgetEvaluation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAuthHeaders = (): Record<string, string> => {
    if (!session?.access_token) return {};
    return {
      'Authorization': `Bearer ${session.access_token}`
    };
  };

  const fetchEvaluations = useCallback(async (month?: string) => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);
      const monthParam = month || new Date().toISOString().slice(0, 7);
      const response = await fetch(`/api/budgets/evaluation?month=${monthParam}`, {
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        if (response.status === 401) {
          setError('Please log in to view budget evaluations');
          return;
        }
        throw new Error('Failed to fetch budget evaluations');
      }

      const data = await response.json();
      setEvaluations(data.evaluations || []);
    } catch (err) {
      console.error('Error fetching budget evaluations:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch budget evaluations');
    } finally {
      setLoading(false);
    }
  }, [user, session]);

  const evaluateBudget = useCallback(async (budgetId: string, month?: string) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const monthParam = month || new Date().toISOString().slice(0, 7);
      const response = await fetch('/api/budgets/evaluation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({
          budgetId,
          month: monthParam
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to evaluate budget');
      }

      const data = await response.json();
      setEvaluations(prev => {
        const index = prev.findIndex(e => e.budgetId === budgetId && e.month === monthParam);
        if (index >= 0) {
          const updated = [...prev];
          updated[index] = data.evaluation;
          return updated;
        } else {
          return [...prev, data.evaluation];
        }
      });

      return data.evaluation;
    } catch (err) {
      console.error('Error evaluating budget:', err);
      setError(err instanceof Error ? err.message : 'Failed to evaluate budget');
      throw err;
    }
  }, [user, session]);

  const getEvaluation = useCallback((budgetId: string, month?: string): BudgetEvaluation | null => {
    const monthParam = month || new Date().toISOString().slice(0, 7);
    return evaluations.find(e => e.budgetId === budgetId && e.month === monthParam) || null;
  }, [evaluations]);

  useEffect(() => {
    if (user) {
      fetchEvaluations();
    }
  }, [user, fetchEvaluations]);

  return {
    evaluations,
    loading,
    error,
    fetchEvaluations,
    evaluateBudget,
    getEvaluation
  };
}
