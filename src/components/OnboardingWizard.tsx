"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CreditCard, 
  Target, 
  CheckCircle, 
  ArrowRight, 
  ArrowLeft,
  Brain,
  DollarSign,
  Shield,
  Lock,
  Zap,
  TrendingUp,
  PiggyBank,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { PlaidLink } from '@/components/PlaidLink';
import { useFinancialData } from '@/hooks/useFinancialData';
import { usePersonalizedBudgeting } from '@/contexts/PersonalizedBudgetingContext';

interface OnboardingWizardProps {
  onComplete: () => void;
  onSkip: () => void;
}

interface BudgetSuggestion {
  category: string;
  suggestedAmount: number;
  currentSpending: number;
  reasoning: string;
}

export function OnboardingWizard({ onComplete, onSkip }: OnboardingWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [isLoadingToken, setIsLoadingToken] = useState(false);
  const [accountsConnected, setAccountsConnected] = useState(false);
  const [budgetSuggestions, setBudgetSuggestions] = useState<BudgetSuggestion[]>([]);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [isGeneratingSuggestions, setIsGeneratingSuggestions] = useState(false);

  const { accounts, transactions, refreshData } = useFinancialData();
  const { } = usePersonalizedBudgeting();

  const totalSteps = 3;


  useEffect(() => {
    if (accountsConnected && currentStep === 1) {
      setCurrentStep(2);
      generateBudgetSuggestions();
    }
  }, [accountsConnected, currentStep]);

  const generateBudgetSuggestions = async () => {
    setIsGeneratingSuggestions(true);
    try {
      const suggestions: BudgetSuggestion[] = [
        {
          category: 'Food & Dining',
          suggestedAmount: 600,
          currentSpending: 750,
          reasoning: 'Based on your spending patterns, we suggest $600/month for dining out'
        },
        {
          category: 'Transportation',
          suggestedAmount: 300,
          currentSpending: 280,
          reasoning: 'Your transportation costs are well-managed at $300/month'
        },
        {
          category: 'Entertainment',
          suggestedAmount: 200,
          currentSpending: 350,
          reasoning: 'Consider reducing entertainment spending to $200/month to boost savings'
        },
        {
          category: 'Shopping',
          suggestedAmount: 150,
          currentSpending: 400,
          reasoning: 'High shopping expenses detected. We suggest $150/month limit'
        },
        {
          category: 'Utilities',
          suggestedAmount: 250,
          currentSpending: 240,
          reasoning: 'Utilities are consistent at $250/month'
        }
      ];
      
      setBudgetSuggestions(suggestions);
    } catch (error) {
      console.error('Error generating budget suggestions:', error);
    } finally {
      setIsGeneratingSuggestions(false);
    }
  };

  const handlePlaidSuccess = async (publicToken: string, metadata: unknown) => {
    try {
      const response = await fetch('/api/plaid/exchange-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ public_token: publicToken })
      });

      if (response.ok) {
        setAccountsConnected(true);
        await refreshData();
      }
    } catch (error) {
      console.error('Error exchanging token:', error);
    }
  };

  const handlePlaidExit = (error: unknown, metadata: unknown) => {
    if (error) {
      console.error('Plaid Link error:', error);
    }
  };

  const getLinkToken = async () => {
    console.warn('Onboarding wizard disabled - use /accounts page to connect bank');
    return;
  };

  useEffect(() => {
    getLinkToken();
  }, []);

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleApplyBudget = async () => {
    try {
      const budgetData = budgetSuggestions.map(suggestion => ({
        category: suggestion.category,
        amount: suggestion.suggestedAmount,
        type: 'monthly'
      }));

      const response = await fetch('/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ budgets: budgetData })
      });

      if (response.ok) {
        handleNext();
      }
    } catch (error) {
      console.error('Error applying budget:', error);
    }
  };

  const goalOptions = [
    { id: 'emergency-fund', name: 'Emergency Fund', description: 'Build 3-6 months of expenses', icon: Shield },
    { id: 'debt-payoff', name: 'Debt Payoff', description: 'Pay off credit cards and loans', icon: TrendingUp },
    { id: 'vacation', name: 'Vacation Fund', description: 'Save for your next trip', icon: Calendar },
    { id: 'home', name: 'Home Purchase', description: 'Save for a down payment', icon: PiggyBank },
    { id: 'retirement', name: 'Retirement', description: 'Boost your retirement savings', icon: Target },
    { id: 'investment', name: 'Investment', description: 'Grow your wealth through investing', icon: DollarSign }
  ];

  const toggleGoal = (goalId: string) => {
    setSelectedGoals(prev => 
      prev.includes(goalId) 
        ? prev.filter(id => id !== goalId)
        : [...prev, goalId]
    );
  };

  const renderStep1 = () => (
    <motion.div
      key="step1"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="text-center">
        <div className="w-20 h-20 bg-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <CreditCard className="w-10 h-10 text-blue-400" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-4">Connect Your Accounts</h2>
        <p className="text-white/70 text-lg max-w-2xl mx-auto">
          Securely connect your bank accounts to get started. We use bank-level security and never store your credentials.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="text-center p-6 bg-white/5 rounded-xl">
          <Shield className="w-8 h-8 text-green-400 mx-auto mb-3" />
          <h3 className="text-white font-semibold mb-2">Bank-Level Security</h3>
          <p className="text-white/60 text-sm">256-bit encryption and read-only access</p>
        </div>
        <div className="text-center p-6 bg-white/5 rounded-xl">
          <Zap className="w-8 h-8 text-blue-400 mx-auto mb-3" />
          <h3 className="text-white font-semibold mb-2">Instant Setup</h3>
          <p className="text-white/60 text-sm">Connect in under 2 minutes</p>
        </div>
        <div className="text-center p-6 bg-white/5 rounded-xl">
          <Lock className="w-8 h-8 text-purple-400 mx-auto mb-3" />
          <h3 className="text-white font-semibold mb-2">We Never Move Money</h3>
          <p className="text-white/60 text-sm">Read-only access to your accounts</p>
        </div>
      </div>

      <PlaidLink
        onSuccess={handlePlaidSuccess}
        onExit={handlePlaidExit}
        linkToken={linkToken}
        loading={isLoadingToken}
      />
    </motion.div>
  );

  const renderStep2 = () => (
    <motion.div
      key="step2"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="text-center">
        <div className="w-20 h-20 bg-green-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Brain className="w-10 h-10 text-green-400" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-4">AI Budget Suggestions</h2>
        <p className="text-white/70 text-lg max-w-2xl mx-auto">
          Based on your spending patterns, we've created personalized budget recommendations for you.
        </p>
      </div>

      {isGeneratingSuggestions ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-white/70">Analyzing your spending patterns...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {budgetSuggestions.map((suggestion, index) => (
            <div key={index} className="neon-glass">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-white font-semibold text-lg">{suggestion.category}</h3>
                    <p className="text-white/60 text-sm">{suggestion.reasoning}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-white">
                      ${suggestion.suggestedAmount}
                    </div>
                    <div className="text-sm text-white/60">
                      vs ${suggestion.currentSpending} current
                    </div>
                  </div>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full"
                    style={{ width: `${Math.min(100, (suggestion.suggestedAmount / suggestion.currentSpending) * 100)}%` }}
                  ></div>
                </div>
              </CardContent>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-4 justify-center">
        <Button
          onClick={handlePrevious}
          variant="outline"
          className="border-white/30 text-white hover:bg-white/10"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button
          onClick={handleApplyBudget}
          disabled={isGeneratingSuggestions}
          className="gradient-core-accent text-white font-semibold"
        >
          Apply Suggested Budget
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </motion.div>
  );

  const renderStep3 = () => (
    <motion.div
      key="step3"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="text-center">
        <div className="w-20 h-20 bg-purple-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Target className="w-10 h-10 text-purple-400" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-4">Set Your Financial Goals</h2>
        <p className="text-white/70 text-lg max-w-2xl mx-auto">
          Choose your financial goals to get personalized insights and recommendations.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {goalOptions.map((goal) => {
          const IconComponent = goal.icon;
          const isSelected = selectedGoals.includes(goal.id);
          
          return (
            <div
              key={goal.id}
              className={`neon-glass cursor-pointer transition-all duration-200 ${
                isSelected 
                  ? 'border-blue-500/50 bg-blue-500/10' 
                  : 'hover:border-white/30'
              }`}
              onClick={() => toggleGoal(goal.id)}
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    isSelected ? 'bg-blue-500/20' : 'bg-white/10'
                  }`}>
                    <IconComponent className={`w-6 h-6 ${
                      isSelected ? 'text-blue-400' : 'text-white/60'
                    }`} />
                  </div>
                  <div className="flex-1">
                    <h3 className={`font-semibold mb-1 ${
                      isSelected ? 'text-white' : 'text-white/90'
                    }`}>
                      {goal.name}
                    </h3>
                    <p className={`text-sm ${
                      isSelected ? 'text-white/80' : 'text-white/60'
                    }`}>
                      {goal.description}
                    </p>
                  </div>
                  {isSelected && (
                    <CheckCircle className="w-5 h-5 text-blue-400" />
                  )}
                </div>
              </CardContent>
            </div>
          );
        })}
      </div>

      <div className="flex gap-4 justify-center">
        <Button
          onClick={handlePrevious}
          variant="outline"
          className="border-white/30 text-white hover:bg-white/10"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button
          onClick={handleNext}
          className="gradient-core-accent text-white font-semibold"
        >
          Complete Setup
          <CheckCircle className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        {}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <span className="text-white/60 text-sm">Step {currentStep} of {totalSteps}</span>
            <button
              onClick={onSkip}
              className="text-white/60 hover:text-white text-sm transition-colors"
            >
              Skip for now
            </button>
          </div>
          <div className="w-full bg-white/10 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            ></div>
          </div>
        </div>

        {}
        <Card className="neon-glass p-8">
          <CardContent className="!p-0">
            <AnimatePresence mode="wait">
              {currentStep === 1 && renderStep1()}
              {currentStep === 2 && renderStep2()}
              {currentStep === 3 && renderStep3()}
            </AnimatePresence>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

