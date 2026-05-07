import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useBudget } from './useBudget';

export interface BudgetAlert {
  id: string;
  budgetId: string;
  alertType: 'overspend' | 'approaching_limit' | 'goal_milestone' | 'budget_created' | 'budget_updated';
  message: string;
  thresholdPercentage: number;
  isRead: boolean;
  createdAt: string;
}

export function useBudgetAlerts() {
  const { user } = useAuth();
  const { budgets } = useBudget();
  const [alerts, setAlerts] = useState<BudgetAlert[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const generateAlerts = useCallback(() => {
    if (!budgets.length) return [];

    const newAlerts: BudgetAlert[] = [];

    budgets.forEach((budget) => {
      const percentage = budget.percentage;
      
      if (percentage > 100) {
        newAlerts.push({
          id: `overspend-${budget.id}-${Date.now()}`,
          budgetId: budget.id,
          alertType: 'overspend',
          message: `You've exceeded your ${budget.name} budget by $${Math.abs(budget.remaining).toFixed(2)} (${percentage.toFixed(0)}%)`,
          thresholdPercentage: 100,
          isRead: false,
          createdAt: new Date().toISOString()
        });
      }
      else if (percentage >= 80 && percentage <= 100) {
        newAlerts.push({
          id: `approaching-${budget.id}-${Date.now()}`,
          budgetId: budget.id,
          alertType: 'approaching_limit',
          message: `You're approaching your ${budget.name} budget limit (${percentage.toFixed(0)}% used)`,
          thresholdPercentage: 80,
          isRead: false,
          createdAt: new Date().toISOString()
        });
      }
    });

    return newAlerts;
  }, [budgets]);

  useEffect(() => {
    if (budgets.length > 0) {
      const newAlerts = generateAlerts();
      if (newAlerts.length > 0) {
        setAlerts(prev => {
          const existingIds = prev.map(alert => alert.id);
          const uniqueNewAlerts = newAlerts.filter(alert => !existingIds.includes(alert.id));
          return [...prev, ...uniqueNewAlerts];
        });
      }
    }
  }, [budgets, generateAlerts]);

  useEffect(() => {
    const unread = alerts.filter(alert => !alert.isRead).length;
    setUnreadCount(unread);
  }, [alerts]);

  const markAsRead = useCallback((alertId: string) => {
    setAlerts(prev => 
      prev.map(alert => 
        alert.id === alertId ? { ...alert, isRead: true } : alert
      )
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setAlerts(prev => 
      prev.map(alert => ({ ...alert, isRead: true }))
    );
  }, []);

  const deleteAlert = useCallback((alertId: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId));
  }, []);

  const clearAllAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  const getAlertsByType = useCallback((type: BudgetAlert['alertType']) => {
    return alerts.filter(alert => alert.alertType === type);
  }, [alerts]);

  const getRecentAlerts = useCallback(() => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    return alerts.filter(alert => 
      new Date(alert.createdAt) > sevenDaysAgo
    );
  }, [alerts]);

  return {
    alerts,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    deleteAlert,
    clearAllAlerts,
    getAlertsByType,
    getRecentAlerts
  };
}
