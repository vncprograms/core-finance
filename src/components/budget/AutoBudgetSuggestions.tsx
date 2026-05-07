"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { 
  Brain, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp,
  TrendingDown,
  DollarSign,
  Target,
  Zap
} from 'lucide-react';

interface BudgetSuggestion {
  category: string;
  currentSpending: number;
  suggestedAmount: number;
  reasoning: string;
  confidence: number;
  impact: 'high' | 'medium' | 'low';
}

interface AutoBudgetSuggestionsProps {
  transactions: any[];
  onApplySuggestions: (suggestions: BudgetSuggestion[]) => void;
}

export function AutoBudgetSuggestions({ transactions, onApplySuggestions }: AutoBudgetSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<BudgetSuggestion[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedSuggestions, setSelectedSuggestions] = useState<Set<string>>(new Set());

  const calculateSpendingByCategory = () => {
    const spendingByCategory: Record<string, number> = {};
    
    transactions
      .filter(t => t.amount < 0) // Only expenses
      .forEach(transaction => {
        const category = transaction.category[0] || 'Other';
        const amount = Math.abs(transaction.amount);
        
        if (spendingByCategory[category]) {
          spendingByCategory[category] += amount;
        } else {
          spendingByCategory[category] = amount;
        }
      });
    
    return spendingByCategory;
  };

  const generateSuggestions = async () => {
    setIsGenerating(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const spendingByCategory = calculateSpendingByCategory();
      const totalSpending = Object.values(spendingByCategory).reduce((sum, amount) => sum + amount, 0);
      
      const generatedSuggestions: BudgetSuggestion[] = [];
      
      Object.entries(spendingByCategory).forEach(([category, amount]) => {
        const percentage = (amount / totalSpending) * 100;
        
        let suggestedAmount = amount;
        let reasoning = '';
        let confidence = 0.8;
        let impact: 'high' | 'medium' | 'low' = 'medium';
        
        if (category === 'Food and Drink') {
          if (percentage > 25) {
            suggestedAmount = amount * 0.8; // Reduce by 20%
            reasoning = 'High food spending detected. Consider meal planning and cooking at home more often.';
            confidence = 0.9;
            impact = 'high';
          } else {
            suggestedAmount = amount * 1.1; // Increase by 10%
            reasoning = 'Food spending is reasonable. Slight increase to account for inflation.';
            confidence = 0.7;
            impact = 'low';
          }
        } else if (category === 'Entertainment') {
          if (percentage > 15) {
            suggestedAmount = amount * 0.7; // Reduce by 30%
            reasoning = 'Entertainment spending is high. Consider free or low-cost activities.';
            confidence = 0.85;
            impact = 'high';
          } else {
            suggestedAmount = amount;
            reasoning = 'Entertainment spending is within reasonable limits.';
            confidence = 0.6;
            impact = 'low';
          }
        } else if (category === 'Shopping') {
          if (percentage > 20) {
            suggestedAmount = amount * 0.6; // Reduce by 40%
            reasoning = 'Shopping expenses are high. Focus on needs vs wants.';
            confidence = 0.9;
            impact = 'high';
          } else {
            suggestedAmount = amount * 1.05; // Slight increase
            reasoning = 'Shopping spending is controlled. Minor adjustment for seasonal needs.';
            confidence = 0.7;
            impact = 'low';
          }
        } else if (category === 'Transportation') {
          suggestedAmount = amount * 1.05; // Slight increase for fuel costs
          reasoning = 'Transportation costs are stable. Small increase for fuel price fluctuations.';
          confidence = 0.8;
          impact = 'medium';
        } else {
          if (percentage > 10) {
            suggestedAmount = amount * 0.9;
            reasoning = 'Category spending is above average. Consider optimization.';
            confidence = 0.7;
            impact = 'medium';
          } else {
            suggestedAmount = amount;
            reasoning = 'Category spending is reasonable.';
            confidence = 0.6;
            impact = 'low';
          }
        }
        
        generatedSuggestions.push({
          category,
          currentSpending: amount,
          suggestedAmount: Math.round(suggestedAmount),
          reasoning,
          confidence,
          impact
        });
      });
      
      generatedSuggestions.sort((a, b) => {
        const impactOrder = { high: 3, medium: 2, low: 1 };
        if (impactOrder[a.impact] !== impactOrder[b.impact]) {
          return impactOrder[b.impact] - impactOrder[a.impact];
        }
        return b.confidence - a.confidence;
      });
      
      setSuggestions(generatedSuggestions);
    } catch (error) {
      console.error('Error generating suggestions:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (transactions.length > 0) {
      generateSuggestions();
    }
  }, [transactions]);

  const toggleSuggestion = (category: string) => {
    const newSelected = new Set(selectedSuggestions);
    if (newSelected.has(category)) {
      newSelected.delete(category);
    } else {
      newSelected.add(category);
    }
    setSelectedSuggestions(newSelected);
  };

  const applySelectedSuggestions = () => {
    const selectedSuggestionsList = suggestions.filter(s => selectedSuggestions.has(s.category));
    onApplySuggestions(selectedSuggestionsList);
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-400 bg-red-500/20';
      case 'medium': return 'text-yellow-400 bg-yellow-500/20';
      case 'low': return 'text-green-400 bg-green-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getImpactIcon = (impact: string) => {
    switch (impact) {
      case 'high': return <AlertCircle className="w-4 h-4" />;
      case 'medium': return <Target className="w-4 h-4" />;
      case 'low': return <CheckCircle className="w-4 h-4" />;
      default: return <DollarSign className="w-4 h-4" />;
    }
  };

  if (isGenerating) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="neon-glass p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
            <h3 className="text-xl font-semibold text-white mb-2">Analyzing Your Spending</h3>
            <p className="text-white/70">Our AI is analyzing your transaction patterns to suggest optimal budgets...</p>
          </div>
        </Card>
      </motion.div>
    );
  }

  if (suggestions.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="neon-glass p-8">
          <div className="text-center">
            <Brain className="w-16 h-16 text-white/30 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No Suggestions Available</h3>
            <p className="text-white/70 mb-6">Connect your accounts and start spending to get AI budget suggestions.</p>
            <Button
              onClick={generateSuggestions}
              className="gradient-core-accent text-white font-semibold px-6 py-3 rounded-lg"
            >
              <Brain className="w-5 h-5 mr-2" />
              Generate Suggestions
            </Button>
          </div>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <Card className="neon-glass p-8 hover:shadow-2xl transition-all duration-300">
        <CardHeader className="!p-0 mb-6">
          <CardTitle className="text-white text-2xl font-bold flex items-center gap-3">
            <Brain className="w-7 h-7 text-blue-400" />
            AI Budget Suggestions
          </CardTitle>
          <p className="text-white/90 text-lg mt-2">
            Personalized budget recommendations based on your spending patterns
          </p>
        </CardHeader>
        
        <CardContent className="!p-0">
          <div className="space-y-4 mb-6">
            {suggestions.map((suggestion, index) => {
              const isSelected = selectedSuggestions.has(suggestion.category);
              const savings = suggestion.currentSpending - suggestion.suggestedAmount;
              const savingsPercentage = ((savings / suggestion.currentSpending) * 100).toFixed(1);
              
              return (
                <motion.div
                  key={suggestion.category}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-4 rounded-lg border transition-all duration-200 cursor-pointer ${
                    isSelected 
                      ? 'border-blue-500/50 bg-blue-500/10' 
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                  onClick={() => toggleSuggestion(suggestion.category)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-white font-semibold text-lg">{suggestion.category}</h4>
                        <div className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getImpactColor(suggestion.impact)}`}>
                          {getImpactIcon(suggestion.impact)}
                          {suggestion.impact.toUpperCase()}
                        </div>
                        <div className="text-white/60 text-sm">
                          {Math.round(suggestion.confidence * 100)}% confidence
                        </div>
                      </div>
                      
                      <p className="text-white/70 text-sm mb-3">{suggestion.reasoning}</p>
                      
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-white/60">Current:</span>
                          <span className="text-white font-semibold ml-2">${suggestion.currentSpending.toFixed(2)}</span>
                        </div>
                        <div>
                          <span className="text-white/60">Suggested:</span>
                          <span className="text-blue-400 font-semibold ml-2">${suggestion.suggestedAmount.toFixed(2)}</span>
                        </div>
                        <div>
                          <span className="text-white/60">Savings:</span>
                          <span className={`font-semibold ml-2 ${savings > 0 ? 'text-green-400' : 'text-red-400'}`}>
                            ${Math.abs(savings).toFixed(2)} ({savingsPercentage}%)
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="ml-4">
                      {isSelected ? (
                        <CheckCircle className="w-6 h-6 text-blue-400" />
                      ) : (
                        <div className="w-6 h-6 border-2 border-white/30 rounded-full" />
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
          
          <div className="flex items-center justify-between pt-4 border-t border-white/10">
            <div className="text-sm text-white/70">
              {selectedSuggestions.size} of {suggestions.length} suggestions selected
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => setSelectedSuggestions(new Set(suggestions.map(s => s.category)))}
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10"
              >
                Select All
              </Button>
              <Button
                onClick={applySelectedSuggestions}
                disabled={selectedSuggestions.size === 0}
                className="gradient-core-accent text-white font-semibold px-6 py-3 rounded-lg"
              >
                <Zap className="w-5 h-5 mr-2" />
                Apply Selected ({selectedSuggestions.size})
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

