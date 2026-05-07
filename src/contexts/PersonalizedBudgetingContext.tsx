"use client";
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { UserProfile, PersonalizedBudget, PersonalizedBudgetingEngine } from '@/lib/personalized-budgeting';

interface PersonalizedBudgetingContextType {
  userProfile: UserProfile | null;
  personalizedBudget: PersonalizedBudget[];
  budgetInsights: string[];
  optimalSavingsRate: number;
  locationData: {
    state: string;
    costOfLivingIndex: number;
    housingCost: number;
    transportationCost: number;
    healthcareCost: number;
    groceriesCost: number;
    utilitiesCost: number;
  } | null;
  updateUserProfile: (profile: Partial<UserProfile> | UserProfile) => void;
  generateBudgetRecommendations: () => void;
  loading: boolean;
  error: string | null;
}

const PersonalizedBudgetingContext = createContext<PersonalizedBudgetingContextType | undefined>(undefined);

export function PersonalizedBudgetingProvider({ children }: { children: React.ReactNode }) {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [personalizedBudget, setPersonalizedBudget] = useState<PersonalizedBudget[]>([]);
  const [budgetInsights, setBudgetInsights] = useState<string[]>([]);
  const [optimalSavingsRate, setOptimalSavingsRate] = useState<number>(0.2);
  const [locationData, setLocationData] = useState<{
    state: string;
    costOfLivingIndex: number;
    housingCost: number;
    transportationCost: number;
    healthcareCost: number;
    groceriesCost: number;
    utilitiesCost: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const savedProfile = localStorage.getItem('core-user-profile');
    if (savedProfile) {
      try {
        const parsed = JSON.parse(savedProfile);
        setUserProfile(parsed);
      } catch (error) {
        console.error('Error loading user profile:', error);
      }
    }
  }, []);

  const generateBudgetRecommendations = useCallback(() => {
    if (!userProfile) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const engine = new PersonalizedBudgetingEngine(userProfile);
      
      const budget = engine.generatePersonalizedBudget();
      setPersonalizedBudget(budget);
      
      const location = engine.getLocationData(userProfile.location.state);
      setLocationData(location);
      
      const savingsRate = engine.calculateOptimalSavingsRate();
      setOptimalSavingsRate(savingsRate);
      
      const insights = engine.generateBudgetInsights({});
      setBudgetInsights(insights);
      
    } catch (err) {
      console.error('Error generating budget recommendations:', err);
      setError('Failed to generate budget recommendations');
    } finally {
      setLoading(false);
    }
  }, [userProfile]);

  useEffect(() => {
    if (typeof window === 'undefined' || !userProfile) return;
    localStorage.setItem('core-user-profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    if (userProfile) {
      generateBudgetRecommendations();
    }
  }, [userProfile, generateBudgetRecommendations]);

  const updateUserProfile = (updates: Partial<UserProfile> | UserProfile) => {
    setUserProfile(prev => {
      if (updates && typeof updates === 'object' && 'id' in updates) {
        return updates as UserProfile;
      }
      
      if (!prev) return null;
      
      const updated = { ...prev, ...updates };
      
      if (updates.income || updates.location) {
        const engine = new PersonalizedBudgetingEngine(updated);
        const taxes = engine.calculateTaxes(
          updated.income.annual,
          updated.location.state
        );
        updated.taxes = taxes;
        updated.income.net = updated.income.gross * (1 - taxes.totalRate);
      }
      
      return updated;
    });
  };

  const value = {
    userProfile,
    personalizedBudget,
    budgetInsights,
    optimalSavingsRate,
    locationData,
    updateUserProfile,
    generateBudgetRecommendations,
    loading,
    error
  };

  return (
    <PersonalizedBudgetingContext.Provider value={value}>
      {children}
    </PersonalizedBudgetingContext.Provider>
  );
}

export function usePersonalizedBudgeting() {
  const context = useContext(PersonalizedBudgetingContext);
  if (context === undefined) {
    throw new Error('usePersonalizedBudgeting must be used within a PersonalizedBudgetingProvider');
  }
  return context;
}
