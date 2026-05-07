import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export interface BudgetCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  isEssential: boolean;
  isCustom?: boolean;
}

export interface Budget {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  isEssential: boolean;
  limit: number;
  spent: number;
  remaining: number;
  percentage: number;
  month: string;
  isActive: boolean;
}


export interface BudgetSyncApiResponse {
  success: boolean;
  month?: string;
  totalTransactions?: number;
  expenseTransactions?: number;
  totalExpenseDollars?: number;
  matchedByCategory?: Record<string, { count: number; total: number }>;
  unmatchedTotal?: number;
  unmatchedSample?: Array<{
    name: string;
    merchant_name: string | null;
    category: string;
    amount: number;
  }>;
  updatedCount?: number;
  updates?: Array<{ budgetId: string; category: string; oldSpent: number; newSpent: number }>;
  spendingByCategory?: Record<string, number>;
  emailAlertsSent?: number;
  emailAlerts?: unknown[];
  error?: string;
}


export function useBudget() {
  const { user, session } = useAuth();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [budgetCategories, setBudgetCategories] = useState<BudgetCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const getAuthHeaders = (): Record<string, string> => {
    if (!session?.access_token) return {};
    return {
      'Authorization': `Bearer ${session.access_token}`
    };
  };

  const createBudgetCategory = useCallback(async (categoryData: {
    name: string;
    description?: string;
    icon?: string;
    color?: string;
    isEssential?: boolean;
  }) => {
    if (!user) throw new Error('User not authenticated');
    
    try {
      console.log(`Creating budget category: ${categoryData.name}`);
      
      const response = await fetch('/api/budget-categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({
          name: categoryData.name.trim(),
          description: categoryData.description?.trim() || '',
          icon: categoryData.icon || 'DollarSign',
          color: categoryData.color || '#6B7280',
          isEssential: categoryData.isEssential || false
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Budget category creation failed:', errorData);
        throw new Error(errorData.error || 'Failed to create budget category');
      }

      const newCategory = await response.json();
      console.log('Budget category created successfully:', newCategory);
      
      await fetchBudgetCategories();
      
      return newCategory;
    } catch (err) {
      console.error('Error creating budget category:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to create budget category';
      setError(errorMessage);
      throw err;
    }
  }, [user, session]);

  const fetchBudgetCategories = useCallback(async () => {
    try {
      console.log('🔍 Fetching budget categories...');
      const response = await fetch('/api/budget-categories', {
        headers: getAuthHeaders()
      });
      
      console.log('🔍 Budget categories response status:', response.status);
      
      if (!response.ok) {
        let message = 'Failed to fetch budget categories';
        try {
          const errData = await response.json();
          message = errData?.error || errData?.message || message;
          console.error('🔍 Budget categories error:', errData);
        } catch {
          console.error('🔍 Budget categories error: Could not parse error response');
        }
        throw new Error(message);
      }
      
      const data = await response.json();
      console.log('🔍 Budget categories raw data:', data);
      console.log('🔍 Budget categories array:', data.categories);
      
      const categories = data.categories || [];
      console.log('🔍 Setting budget categories:', categories);
      setBudgetCategories(categories);
    } catch (err) {
      console.error('🔍 Error fetching budget categories:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch budget categories');
    }
  }, [session]);

  const fetchBudgets = useCallback(async (month?: string) => {
    if (!user) return;
    
    try {
      setLoading(true);
      const monthParam = month || new Date().toISOString().slice(0, 7);
      const response = await fetch(`/api/budgets?month=${monthParam}`, {
        headers: getAuthHeaders()
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          setError('Please log in to view your budgets');
          return;
        }
        let message = 'Failed to fetch budgets';
        try {
          const errData = await response.json();
          message = errData?.error || errData?.message || message;
        } catch {
        }
        throw new Error(message);
      }
      
      const data = await response.json();
      setBudgets(data.items || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching budgets:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch budgets');
    } finally {
      setLoading(false);
    }
  }, [user, session]);


  const createBudget = useCallback(async (categoryId: string, limit: number, month?: string) => {
    if (!user) throw new Error('User not authenticated');
    
    if (!categoryId || categoryId.trim() === '') {
      throw new Error('Category is required');
    }
    
    if (!limit || limit <= 0) {
      throw new Error('Budget limit must be greater than 0');
    }
    
    if (limit > 999999999) {
      throw new Error('Budget limit is too high');
    }
    
    try {
      const monthParam = month || new Date().toISOString().slice(0, 7);
      console.log(`Creating budget: categoryId=${categoryId}, limit=${limit}, month=${monthParam}`);
      
      const response = await fetch('/api/budgets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({
          categoryId: categoryId.trim(),
          limit,
          month: monthParam,
          spentAmount: 0,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Budget creation failed:', errorData);
        throw new Error(errorData.error || 'Failed to create budget');
      }

      const newBudget = await response.json();
      console.log('Budget created successfully:', newBudget);
      
      setBudgets(prev => [...prev, newBudget]);
      setError(null); // Clear any previous errors
      return newBudget;
    } catch (err) {
      console.error('Error creating budget:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to create budget';
      setError(errorMessage);
      throw err;
    }
  }, [user, session]);


  const updateBudget = useCallback(async (id: string, limit: number, spentAmount?: number) => {
    if (!user) throw new Error('User not authenticated');
    
    try {
      const response = await fetch('/api/budgets', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({
          id,
          limit,
          spentAmount: spentAmount || 0
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update budget');
      }

      const updatedBudget = await response.json();
      setBudgets(prev => 
        prev.map(budget => budget.id === id ? updatedBudget : budget)
      );
      return updatedBudget;
    } catch (err) {
      console.error('Error updating budget:', err);
      setError(err instanceof Error ? err.message : 'Failed to update budget');
      throw err;
    }
  }, [user, session]);


  const deleteBudgetCategory = useCallback(async (id: string) => {
    if (!user) throw new Error('User not authenticated');
    const response = await fetch(`/api/budget-categories?id=${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Failed to delete category');
    }
    setBudgetCategories(prev => prev.filter(c => c.id !== id));
  }, [user, session]);

  const deleteBudget = useCallback(async (id: string) => {
    if (!user) throw new Error('User not authenticated');
    
    try {
      const response = await fetch(`/api/budgets?id=${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete budget');
      }

      setBudgets(prev => prev.filter(budget => budget.id !== id));
    } catch (err) {
      console.error('Error deleting budget:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete budget');
      throw err;
    }
  }, [user, session]);


  const totalBudgeted = budgets.reduce((sum, budget) => sum + budget.limit, 0);
  
  const totalSpent = budgets.reduce((sum, budget) => sum + budget.spent, 0);
  
  const totalRemaining = totalBudgeted - totalSpent;
  
  const overallPercentage = totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0;

  const syncBudgetSpending = useCallback(async (month?: string): Promise<BudgetSyncApiResponse | undefined> => {
    if (!user) return undefined;

    const monthParam = month || new Date().toISOString().slice(0, 7);
    const response = await fetch('/api/budgets/sync-spending', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ month: monthParam }),
    });

    const result = (await response.json()) as BudgetSyncApiResponse;
    if (!response.ok) {
      console.error('Budget sync failed:', result);
      throw new Error(result.error || 'Failed to sync budget spending');
    }

    console.log('Budget spending synced:', result);

    await fetchBudgets(monthParam);

    return result;
  }, [user, session, fetchBudgets]);

  useEffect(() => {
    if (user) {
      fetchBudgetCategories();
      fetchBudgets();
    }
  }, [user, fetchBudgetCategories, fetchBudgets]);

  return {
    budgets,
    budgetCategories,
    loading,
    error,
    totalBudgeted,
    totalSpent,
    totalRemaining,
    overallPercentage,
    fetchBudgetCategories,
    fetchBudgets,
    syncBudgetSpending,
    createBudget,
    createBudgetCategory,
    deleteBudgetCategory,
    updateBudget,
    deleteBudget,
    setError
  };
}
