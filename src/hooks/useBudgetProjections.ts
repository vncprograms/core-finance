import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export interface CategoryProjection {
  category: string;
  spent: number;
  dailyRate: number;
  projectedTotal: number;
  remainingDays: number;
  dayOfMonth: number;
  daysInMonth: number;
}

export interface BudgetProjections {
  currentMonth: string;
  dayOfMonth: number;
  daysInMonth: number;
  remainingDays: number;
  percentMonthElapsed: number;
  categoryProjections: CategoryProjection[];
}

export interface BudgetRisk {
  budgetId: string;
  category: string;
  limit: number;
  spent: number;
  projectedTotal: number;
  dailyRate: number;
  remainingDays: number;
  percentUsed: number;
  percentMonthElapsed: number;
  projectedOverage: number;
  riskLevel: 'safe' | 'watch' | 'warning' | 'danger' | 'exceeded';
  riskMessage: string;
}

export function useBudgetProjections(budgets: any[], month?: string) {
  const { session } = useAuth();
  const [projections, setProjections] = useState<BudgetProjections | null>(null);
  const [risks, setRisks] = useState<BudgetRisk[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchProjections = useCallback(async () => {
    if (!session?.access_token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/budgets/analyze', {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      setProjections(data.projections);
    } catch (err) {
      console.error('Failed to fetch projections:', err);
    } finally {
      setLoading(false);
    }
  }, [session?.access_token]);

  useEffect(() => {
    if (!projections || budgets.length === 0) {
      setRisks([]);
      return;
    }

    const { dayOfMonth, daysInMonth, remainingDays, percentMonthElapsed, categoryProjections } = projections;

    const newRisks: BudgetRisk[] = budgets.map(budget => {
      const projection = categoryProjections.find(p => p.category === budget.name);
      const spent = budget.spent || 0;
      const limit = budget.limit || 0;
      const percentUsed = limit > 0 ? (spent / limit) * 100 : 0;

      const dailyRate = projection
        ? projection.dailyRate
        : dayOfMonth > 0 ? spent / dayOfMonth : 0;
      const projectedTotal = projection
        ? projection.projectedTotal
        : spent + (dailyRate * remainingDays);
      const projectedOverage = Math.max(0, projectedTotal - limit);

      let riskLevel: BudgetRisk['riskLevel'] = 'safe';
      let riskMessage = '';

      if (percentUsed >= 100) {
        riskLevel = 'exceeded';
        const overage = spent - limit;
        riskMessage = `Exceeded by $${overage.toFixed(0)}`;
      } else if (projectedTotal > limit * 1.1) {
        riskLevel = 'danger';
        riskMessage = `Projected to exceed by $${projectedOverage.toFixed(0)}`;
      } else if (projectedTotal > limit) {
        riskLevel = 'warning';
        riskMessage = `May exceed by $${projectedOverage.toFixed(0)}`;
      } else if (percentUsed > percentMonthElapsed * 1.2) {
        riskLevel = 'watch';
        riskMessage = `Spending faster than pace`;
      } else {
        riskMessage = `$${(limit - spent).toFixed(0)} remaining`;
      }

      return {
        budgetId: budget.id,
        category: budget.name,
        limit,
        spent,
        projectedTotal: Math.round(projectedTotal * 100) / 100,
        dailyRate: Math.round(dailyRate * 100) / 100,
        remainingDays,
        percentUsed: Math.round(percentUsed * 10) / 10,
        percentMonthElapsed,
        projectedOverage: Math.round(projectedOverage * 100) / 100,
        riskLevel,
        riskMessage,
      };
    });

    setRisks(newRisks);
  }, [projections, budgets]);

  useEffect(() => {
    if (budgets.length > 0) {
      fetchProjections();
    }
  }, [budgets.length, fetchProjections]);

  return {
    projections,
    risks,
    loading,
    getRisk: (budgetId: string) => risks.find(r => r.budgetId === budgetId),
    atRiskCount: risks.filter(r => r.riskLevel === 'warning' || r.riskLevel === 'danger' || r.riskLevel === 'exceeded').length,
    refreshProjections: fetchProjections,
  };
}
