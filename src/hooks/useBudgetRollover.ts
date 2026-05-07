import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export type RolloverMode = 'off' | 'on' | 'recovery';

export interface RolloverSetting {
  id: string;
  user_id: string;
  category_id: string;
  rollover_mode: RolloverMode;
}

export function useBudgetRollover() {
  const { session } = useAuth();
  const [settings, setSettings] = useState<RolloverSetting[]>([]);
  const [loading, setLoading] = useState(false);

  const getAuthHeaders = (): Record<string, string> => {
    if (!session?.access_token) return {};
    return { Authorization: `Bearer ${session.access_token}` };
  };

  const fetchSettings = useCallback(async () => {
    if (!session?.access_token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/budgets/rollover', {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setSettings(data.settings || []);
      }
    } catch (err) {
      console.error('Failed to fetch rollover settings:', err);
    } finally {
      setLoading(false);
    }
  }, [session?.access_token]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const getMode = useCallback((categoryId: string): RolloverMode => {
    const setting = settings.find(s => s.category_id === categoryId);
    return (setting?.rollover_mode as RolloverMode) || 'off';
  }, [settings]);

  const setMode = useCallback(async (categoryId: string, mode: RolloverMode) => {
    if (!session?.access_token) return;

    setSettings(prev => {
      const existing = prev.find(s => s.category_id === categoryId);
      if (existing) {
        return prev.map(s => s.category_id === categoryId ? { ...s, rollover_mode: mode } : s);
      }
      return [...prev, { id: '', user_id: '', category_id: categoryId, rollover_mode: mode }];
    });

    try {
      const res = await fetch('/api/budgets/rollover', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ categoryId, rolloverMode: mode }),
      });

      if (!res.ok) {
        await fetchSettings();
        throw new Error('Failed to update rollover mode');
      }
    } catch (err) {
      console.error('Error setting rollover mode:', err);
      throw err;
    }
  }, [session?.access_token, fetchSettings]);

  const applyRollover = useCallback(async (fromMonth: string, toMonth: string) => {
    if (!session?.access_token) return;

    try {
      const res = await fetch('/api/budgets/rollover', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ fromMonth, toMonth }),
      });

      if (!res.ok) throw new Error('Failed to apply rollover');
      return await res.json();
    } catch (err) {
      console.error('Error applying rollover:', err);
      throw err;
    }
  }, [session?.access_token]);

  return {
    settings,
    loading,
    getMode,
    setMode,
    applyRollover,
    refreshSettings: fetchSettings,
  };
}
