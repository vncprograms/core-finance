"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { GradientButton } from '@/components/ui/gradient-button';
import { 
  Brain, 
  AlertTriangle, 
  Lightbulb, 
  CheckCircle, 
  TrendingUp,
  TrendingDown,
  X
} from 'lucide-react';

interface Insight {
  id: string;
  title: string;
  description: string;
  type: 'positive' | 'negative' | 'neutral' | 'warning';
  impact: 'high' | 'medium' | 'low';
  action: string;
  onAction: () => void;
  value?: string;
  trend?: 'up' | 'down' | 'stable';
  category: string;
}

interface ActionableInsightsProps {
  transactions: any[];
  budgets: any[];
  onInsightAction?: (action: string, insight: Insight) => void;
}

export function ActionableInsights({ 
  transactions, 
  budgets, 
  onInsightAction 
}: ActionableInsightsProps) {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [dismissedInsights, setDismissedInsights] = useState<Set<string>>(new Set());

  const generateInsights = async () => {
    setIsGenerating(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const generatedInsights: Insight[] = [];
      
      const totalSpending = transactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
      const monthlySpending = totalSpending;
      const totalIncome = transactions.filter(t => t.amount < 0).reduce((sum, t) => sum + Math.abs(t.amount), 0);
      
      const categorySpending = transactions
        .filter(t => t.amount > 0)
        .reduce((acc, t) => {
          const category = Array.isArray(t.category) ? (t.category[0] || 'Other') : (t.category || 'Other');
          acc[category] = (acc[category] || 0) + t.amount;
          return acc;
        }, {} as Record<string, number>);

      const sortedCategories = Object.entries(categorySpending)
        .sort(([,a], [,b]) => (b as number) - (a as number));

      if (sortedCategories.length > 0 && monthlySpending > 0) {
        const [topCategory, topAmount] = sortedCategories[0];
        const percentage = ((topAmount as number) / monthlySpending) * 100;
        
        if (percentage >= 40) {
          generatedInsights.push({
            id: 'concentration',
            title: `${topCategory} = ${percentage.toFixed(0)}% of Spending`,
            description: `Your spending on ${topCategory} represents ${percentage.toFixed(1)}% of your total expenses ($${(topAmount as number).toFixed(2)} of $${monthlySpending.toFixed(2)}). High concentration in one category increases financial risk.`,
            type: 'warning',
            impact: 'high',
            action: 'Optimize Category',
            value: `${percentage.toFixed(0)}%`,
            trend: 'up',
            category: 'Spending',
            onAction: () => onInsightAction?.('optimize-category', generatedInsights[generatedInsights.length - 1])
          });
        } else if (percentage >= 25) {
          generatedInsights.push({
            id: 'top-category',
            title: `Top Category: ${topCategory}`,
            description: `${topCategory} is your biggest expense at $${(topAmount as number).toFixed(2)} (${percentage.toFixed(1)}% of total). ${sortedCategories.length > 1 ? `Followed by ${sortedCategories[1][0]} at $${(sortedCategories[1][1] as number).toFixed(2)}.` : ''}`,
            type: 'neutral',
            impact: 'medium',
            action: 'View Details',
            value: `$${(topAmount as number).toFixed(2)}`,
            trend: 'stable',
            category: 'Spending',
            onAction: () => onInsightAction?.('view-details', generatedInsights[generatedInsights.length - 1])
          });
        }
      }

      if (monthlySpending > 0) {
        if (monthlySpending > 5000) {
          generatedInsights.push({
            id: 'high-spending',
            title: 'High Monthly Spending',
            description: `You've spent $${monthlySpending.toFixed(2)} this month across ${transactions.filter(t => t.amount > 0).length} transactions. Review your largest expenses for potential savings.`,
            type: 'warning',
            impact: 'high',
            action: 'Review Budget',
            value: `$${monthlySpending.toFixed(0)}`,
            trend: 'up',
            category: 'Spending',
            onAction: () => onInsightAction?.('review-budget', generatedInsights[generatedInsights.length - 1])
          });
        } else if (monthlySpending > 2000) {
          generatedInsights.push({
            id: 'moderate-spending',
            title: 'Monthly Spending Summary',
            description: `You've spent $${monthlySpending.toFixed(2)} across ${sortedCategories.length} categories this month.${totalIncome > 0 ? ` That's ${((monthlySpending / totalIncome) * 100).toFixed(0)}% of your income.` : ''}`,
            type: 'neutral',
            impact: 'medium',
            action: 'View Details',
            value: `$${monthlySpending.toFixed(0)}`,
            trend: 'stable',
            category: 'Spending',
            onAction: () => onInsightAction?.('view-details', generatedInsights[generatedInsights.length - 1])
          });
        }
      }

      if (totalIncome > 0 && monthlySpending > 0) {
        const savingsRate = ((totalIncome - monthlySpending) / totalIncome) * 100;
        if (savingsRate > 20) {
          generatedInsights.push({
            id: 'savings-rate',
            title: `Strong Savings Rate: ${savingsRate.toFixed(0)}%`,
            description: `You're saving $${(totalIncome - monthlySpending).toFixed(2)} per month (${savingsRate.toFixed(1)}% of income). This puts you ahead of the average American savings rate of ~5%.`,
            type: 'positive',
            impact: 'high',
            action: 'Set Savings Goal',
            value: `${savingsRate.toFixed(0)}%`,
            trend: 'up',
            category: 'Savings',
            onAction: () => onInsightAction?.('set-savings-goal', generatedInsights[generatedInsights.length - 1])
          });
        } else if (savingsRate > 0) {
          generatedInsights.push({
            id: 'savings-rate',
            title: `Savings Rate: ${savingsRate.toFixed(0)}%`,
            description: `You're saving $${(totalIncome - monthlySpending).toFixed(2)}/month. Aim for 20%+ to build a 6-month emergency fund faster.`,
            type: 'neutral',
            impact: 'medium',
            action: 'Set Savings Goal',
            value: `${savingsRate.toFixed(0)}%`,
            trend: 'stable',
            category: 'Savings',
            onAction: () => onInsightAction?.('set-savings-goal', generatedInsights[generatedInsights.length - 1])
          });
        } else {
          generatedInsights.push({
            id: 'negative-savings',
            title: 'Spending Exceeds Income',
            description: `You're spending $${Math.abs(totalIncome - monthlySpending).toFixed(2)} more than you earn. This is unsustainable — review expenses immediately.`,
            type: 'negative',
            impact: 'high',
            action: 'Review Budget',
            value: `-$${Math.abs(totalIncome - monthlySpending).toFixed(0)}`,
            trend: 'down',
            category: 'Spending',
            onAction: () => onInsightAction?.('review-budget', generatedInsights[generatedInsights.length - 1])
          });
        }
      } else if (totalIncome === 0 && monthlySpending > 0) {
        generatedInsights.push({
          id: 'no-income-detected',
          title: 'No Income Detected This Month',
          description: `$${monthlySpending.toFixed(2)} in expenses recorded but no income deposits found. If you receive income through another account, connect it for a complete picture.`,
          type: 'warning',
          impact: 'medium',
          action: 'View Details',
          value: '$0',
          trend: 'stable',
          category: 'Income',
          onAction: () => onInsightAction?.('view-details', generatedInsights[generatedInsights.length - 1])
        });
      }

      const merchantCounts: Record<string, { count: number; total: number; amounts: number[] }> = {};
      transactions.filter(t => t.amount > 0).forEach(t => {
        const key = (t.merchant_name || t.name || '').toLowerCase().trim();
        if (!key) return;
        if (!merchantCounts[key]) merchantCounts[key] = { count: 0, total: 0, amounts: [] };
        merchantCounts[key].count++;
        merchantCounts[key].total += t.amount;
        merchantCounts[key].amounts.push(t.amount);
      });

      const recurringMerchants = Object.entries(merchantCounts)
        .filter(([, v]) => v.count >= 2)
        .sort(([,a], [,b]) => b.total - a.total);

      if (recurringMerchants.length > 0) {
        const topRecurring = recurringMerchants.slice(0, 3);
        const totalRecurring = recurringMerchants.reduce((sum, [, v]) => sum + v.total, 0);
        generatedInsights.push({
          id: 'recurring-detected',
          title: `${recurringMerchants.length} Recurring Charges Detected`,
          description: `Found repeat charges: ${topRecurring.map(([name, v]) => `${name} (${v.count}x, $${v.total.toFixed(2)})`).join(', ')}. Total: $${totalRecurring.toFixed(2)}.`,
          type: 'neutral',
          impact: recurringMerchants.length > 3 ? 'high' : 'medium',
          action: 'Review Budget',
          value: `$${totalRecurring.toFixed(0)}`,
          trend: 'stable',
          category: 'Subscriptions',
          onAction: () => onInsightAction?.('review-budget', generatedInsights[generatedInsights.length - 1])
        });
      }

      const overBudgetCategories = budgets.filter(b => b.percentage > 100);
      if (overBudgetCategories.length > 0) {
        const totalOverage = overBudgetCategories.reduce((sum, b) => sum + (b.spent - b.limit), 0);
        generatedInsights.push({
          id: 'over-budget',
          title: `${overBudgetCategories.length} Budget${overBudgetCategories.length > 1 ? 's' : ''} Exceeded`,
          description: `Over budget: ${overBudgetCategories.map(b => `${b.name} ($${(b.spent - b.limit).toFixed(0)} over)`).join(', ')}. Total overage: $${totalOverage.toFixed(2)}.`,
          type: 'negative',
          impact: 'high',
          action: 'Adjust Budgets',
          value: `$${totalOverage.toFixed(0)}`,
          trend: 'down',
          category: 'Budget',
          onAction: () => onInsightAction?.('adjust-budgets', generatedInsights[generatedInsights.length - 1])
        });
      }

      const warningBudgets = budgets.filter(b => b.percentage >= 75 && b.percentage < 100);
      if (warningBudgets.length > 0) {
        generatedInsights.push({
          id: 'budget-warning',
          title: `${warningBudgets.length} Budget${warningBudgets.length > 1 ? 's' : ''} Approaching Limit`,
          description: `Nearing limits: ${warningBudgets.map(b => `${b.name} (${b.percentage.toFixed(0)}%)`).join(', ')}. Monitor closely.`,
          type: 'warning',
          impact: 'medium',
          action: 'Review Budget',
          value: `${warningBudgets.length}`,
          trend: 'up',
          category: 'Budget',
          onAction: () => onInsightAction?.('review-budget', generatedInsights[generatedInsights.length - 1])
        });
      }

      if (budgets.length > 0 && overBudgetCategories.length === 0) {
        const underBudgetCategories = budgets.filter(b => b.percentage < 50);
        if (underBudgetCategories.length >= 2) {
          const totalUnused = underBudgetCategories.reduce((sum, b) => sum + b.remaining, 0);
          generatedInsights.push({
            id: 'under-budget',
            title: 'Budget Optimization Opportunity',
            description: `${underBudgetCategories.length} categories are under 50% spent with $${totalUnused.toFixed(0)} unused. Consider reallocating to savings or debt payoff.`,
            type: 'positive',
            impact: 'medium',
            action: 'Reallocate Funds',
            value: `$${totalUnused.toFixed(0)}`,
            trend: 'stable',
            category: 'Budget',
            onAction: () => onInsightAction?.('reallocate-funds', generatedInsights[generatedInsights.length - 1])
          });
        }
      }

      if (budgets.length === 0 && monthlySpending > 0) {
        generatedInsights.push({
          id: 'no-budgets',
          title: 'Set Up Budgets to Track Spending',
          description: `You have $${monthlySpending.toFixed(2)} in spending across ${sortedCategories.length} categories but no budgets. Create budgets to control spending and reach goals faster.`,
          type: 'warning',
          impact: 'high',
          action: 'Create Budgets',
          value: `${sortedCategories.length} categories`,
          trend: 'stable',
          category: 'Budget',
          onAction: () => onInsightAction?.('create-budgets', generatedInsights[generatedInsights.length - 1])
        });
      }

      const expenseTransactions = transactions.filter(t => t.amount > 0);
      if (expenseTransactions.length > 0) {
        const largest = expenseTransactions.reduce((max, t) => t.amount > max.amount ? t : max, expenseTransactions[0]);
        if (largest.amount > monthlySpending * 0.2 && monthlySpending > 50) {
          generatedInsights.push({
            id: 'largest-transaction',
            title: 'Large Transaction Alert',
            description: `Your largest expense is $${largest.amount.toFixed(2)} at ${largest.merchant_name || largest.name} — that's ${((largest.amount / monthlySpending) * 100).toFixed(0)}% of total spending.`,
            type: 'neutral',
            impact: 'medium',
            action: 'View Details',
            value: `$${largest.amount.toFixed(0)}`,
            trend: 'stable',
            category: 'Spending',
            onAction: () => onInsightAction?.('view-details', generatedInsights[generatedInsights.length - 1])
          });
        }
      }

      if (generatedInsights.length === 0) {
        if (transactions.length === 0) {
          generatedInsights.push({
            id: 'connect-accounts',
            title: 'Connect Your Bank Accounts',
            description: 'Link your bank accounts to unlock personalized spending insights, budget tracking, and AI-powered recommendations.',
            type: 'neutral',
            impact: 'high',
            action: 'View Details',
            value: '0 accounts',
            trend: 'stable',
            category: 'Getting Started',
            onAction: () => onInsightAction?.('view-details', generatedInsights[generatedInsights.length - 1])
          });
        } else {
          generatedInsights.push({
            id: 'spending-summary',
            title: 'Spending Summary',
            description: `You have ${transactions.length} transactions totaling $${monthlySpending.toFixed(2)} in expenses${totalIncome > 0 ? ` and $${totalIncome.toFixed(2)} in income` : ''}. Create budgets to start optimizing.`,
            type: 'neutral',
            impact: 'medium',
            action: 'Create Budgets',
            value: `$${monthlySpending.toFixed(0)}`,
            trend: 'stable',
            category: 'Spending',
            onAction: () => onInsightAction?.('create-budgets', generatedInsights[generatedInsights.length - 1])
          });
        }
      }

      setInsights(generatedInsights);
    } catch (error) {
      console.error('Error generating insights:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (transactions.length > 0 || budgets.length > 0) {
      generateInsights();
    }
  }, [transactions, budgets]);

  const dismissInsight = (insightId: string) => {
    setDismissedInsights(prev => new Set([...prev, insightId]));
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'positive': return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'negative': return <AlertTriangle className="w-5 h-5 text-red-400" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-yellow-400" />;
      default: return <Lightbulb className="w-5 h-5 text-blue-400" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'positive': return 'border-green-500/30 bg-green-500/10';
      case 'negative': return 'border-red-500/30 bg-red-500/10';
      case 'warning': return 'border-yellow-500/30 bg-yellow-500/10';
      default: return 'border-blue-500/30 bg-blue-500/10';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-400 bg-red-500/20';
      case 'medium': return 'text-yellow-400 bg-yellow-500/20';
      case 'low': return 'text-green-400 bg-green-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-red-400" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-green-400" />;
      default: return <div className="w-4 h-4 bg-gray-400 rounded-full" />;
    }
  };

  const visibleInsights = insights
    .filter(insight => !dismissedInsights.has(insight.id))
    .slice(0, 6);

  if (isGenerating) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-500/30 border-t-blue-500 mx-auto mb-4"></div>
            <h3 className="text-lg font-semibold text-white mb-2">Analyzing Your Finances</h3>
            <p className="text-white/50 text-sm">Examining spending patterns, budgets, and recurring charges...</p>
          </div>
        </Card>
      </motion.div>
    );
  }

  if (visibleInsights.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-8">
          <div className="text-center">
            <Brain className="w-12 h-12 text-white/20 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">Get Started with Insights</h3>
            <p className="text-white/50 text-sm mb-6">
              Connect your bank accounts and add transactions to unlock personalized AI-powered financial insights.
            </p>
            <GradientButton onClick={generateInsights} className="!min-w-0 px-6 py-3">
              <Brain className="w-5 h-5 mr-2" />
              Generate Insights
            </GradientButton>
          </div>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="space-y-4"
    >
      {visibleInsights.map((insight, index) => (
        <motion.div
          key={insight.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className="relative"
        >
          <Card className={`rounded-2xl bg-white/[0.03] border p-6 ${getInsightColor(insight.type)} hover:bg-white/[0.05] transition-all duration-300`}>
            <CardContent className="!p-0">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    insight.type === 'positive' ? 'bg-green-500/20 text-green-400' :
                    insight.type === 'negative' ? 'bg-red-500/20 text-red-400' :
                    insight.type === 'warning' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-blue-500/20 text-blue-400'
                  }`}>
                    {getInsightIcon(insight.type)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-white font-semibold">{insight.title}</h3>
                      {insight.value && (
                        <span className="text-white/50 text-sm">{insight.value}</span>
                      )}
                    </div>
                    <p className="text-white/70 text-sm leading-relaxed mb-4">{insight.description}</p>
                    <GradientButton
                      onClick={insight.onAction}
                      className="!min-w-0 px-4 py-2.5 text-sm"
                    >
                      {insight.action}
                    </GradientButton>
                  </div>
                </div>
                
                <Button
                  variant="ghost"
                  onClick={() => dismissInsight(insight.id)}
                  className="hover:bg-white/10 text-white/60 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
}

