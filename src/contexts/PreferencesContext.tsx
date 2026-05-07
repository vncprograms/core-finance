"use client";
import { createContext, useContext, useEffect, useState } from 'react';

interface Preferences {
  theme: 'dark' | 'light';
  notifications: {
    email: boolean;
    push: boolean;
    budgetAlerts: boolean;
    billReminders: boolean;
    securityAlerts: boolean;
  };
  privacy: {
    dataSharing: boolean;
    analytics: boolean;
    marketing: boolean;
  };
  display: {
    currency: string;
    dateFormat: string;
    timeFormat: '12h' | '24h';
    compactMode: boolean;
  };
  security: {
    twoFactor: boolean;
    sessionTimeout: number; // minutes
    loginNotifications: boolean;
  };
}

interface PreferencesContextType {
  preferences: Preferences;
  updatePreference: <K extends keyof Preferences>(
    category: K,
    key: keyof Preferences[K],
    value: unknown
  ) => void;
  updatePreferences: (updates: Partial<Preferences>) => void;
  resetPreferences: () => void;
}

const defaultPreferences: Preferences = {
  theme: 'dark',
  notifications: {
    email: true,
    push: true,
    budgetAlerts: true,
    billReminders: true,
    securityAlerts: true,
  },
  privacy: {
    dataSharing: false,
    analytics: true,
    marketing: false,
  },
  display: {
    currency: 'USD',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    compactMode: false,
  },
  security: {
    twoFactor: false,
    sessionTimeout: 30,
    loginNotifications: true,
  },
};

const PreferencesContext = createContext<PreferencesContextType | undefined>(undefined);

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const saved = localStorage.getItem('core-preferences');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPreferences({ ...defaultPreferences, ...parsed });
      } catch (error) {
        console.error('Error loading preferences:', error);
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('core-preferences', JSON.stringify(preferences));
  }, [preferences]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    document.documentElement.setAttribute('data-theme', preferences.theme);
  }, [preferences.theme]);

  const updatePreference = <K extends keyof Preferences>(
    category: K,
    key: keyof Preferences[K],
    value: unknown
  ) => {
    setPreferences(prev => ({
      ...prev,
      [category]: {
        ...(prev[category] as object),
        [key]: value,
      },
    }));
  };

  const updatePreferences = (updates: Partial<Preferences>) => {
    setPreferences(prev => ({
      ...prev,
      ...updates,
    }));
  };

  const resetPreferences = () => {
    setPreferences(defaultPreferences);
  };

  const value = {
    preferences,
    updatePreference,
    updatePreferences,
    resetPreferences,
  };

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (context === undefined) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }
  return context;
}
