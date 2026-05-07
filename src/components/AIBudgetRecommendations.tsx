"use client";
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useFinancialData } from '@/hooks/useFinancialData';
import { useBudget } from '@/hooks/useBudget';
import { 
  Brain, 
  Lightbulb, 
  TrendingUp, 
  TrendingDown,
  Target,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Sparkles
} from 'lucide-react';

interface BudgetRecommendation {
  id: string;
  type: 'savings' | 'spending' | 'optimization' | 'warning';
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  potentialSavings?: number;
  category?: string;
  action?: string;
}

export function AIBudgetRecommendations() {
  const { transactions, monthlyIncome, monthlySpending } = useFinancialData();
  const { budgets, totalBudgeted, totalSpent } = useBudget();
  const [recommendations, setRecommendations] = useState<BudgetRecommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateRecommendations = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const spendingByCategory: Record<string, number> = {};
      transactions
        .filter(t => t.amount < 0)
        .forEach(transaction => {
          const category = transaction.category[0] || 'Other';
          const amount = Math.abs(transaction.amount);
          spendingByCategory[category] = (spendingByCategory[category] || 0) + amount;
        });

      const newRecommendations: BudgetRecommendation[] = [];

      if (totalBudgeted > 0) {
        const budgetUtilization = (totalSpent / totalBudgeted) * 100;
        
        if (budgetUtilization > 100) {
          newRecommendations.push({
            id: 'budget-exceeded',
            type: 'warning',
            title: 'Budget Exceeded',
            description: `You've spent ${budgetUtilization.toFixed(1)}% of your total budget. Consider reviewing your spending patterns.`,
            impact: 'high',
            potentialSavings: totalSpent - totalBudgeted,
            action: 'Review and adjust your budget categories'
          });
        } else if (budgetUtilization < 50) {
          newRecommendations.push({
            id: 'budget-underutilized',
            type: 'optimization',
            title: 'Budget Underutilized',
            description: `You've only used ${budgetUtilization.toFixed(1)}% of your budget. Consider reallocating funds to savings or other goals.`,
            impact: 'medium',
            action: 'Consider increasing savings or investment goals'
          });
        }
      }

      Object.entries(spendingByCategory).forEach(([category, amount]) => {
        const monthlyAmount = amount;
        const percentage = monthlyIncome > 0 ? (monthlyAmount / monthlyIncome) * 100 : 0;
        
        if (percentage > 30) {
          newRecommendations.push({
            id: `high-spending-${category}`,
            type: 'warning',
            title: `High Spending on ${category}`,
            description: `You're spending ${percentage.toFixed(1)}% of your income on ${category}. This might be excessive.`,
            impact: 'high',
            potentialSavings: monthlyAmount * 0.2, // Suggest 20% reduction
            category,
            action: `Consider reducing ${category} spending by 20%`
          });
        }
        
        if (percentage < 5 && ['Food & Dining', 'Entertainment', 'Shopping'].includes(category)) {
          newRecommendations.push({
            id: `low-spending-${category}`,
            type: 'optimization',
            title: `Low Spending on ${category}`,
            description: `You're spending only ${percentage.toFixed(1)}% on ${category}. This is well-controlled spending.`,
            impact: 'low',
            category,
            action: 'Maintain current spending levels'
          });
        }
      });

      const savingsRate = monthlyIncome > 0 ? ((monthlyIncome - monthlySpending) / monthlyIncome) * 100 : 0;
      
      if (savingsRate < 10) {
        newRecommendations.push({
          id: 'low-savings-rate',
          type: 'savings',
          title: 'Low Savings Rate',
          description: `Your savings rate is ${savingsRate.toFixed(1)}%. Financial experts recommend saving at least 20% of income.`,
          impact: 'high',
          potentialSavings: monthlyIncome * 0.1, // Potential to save 10% more
          action: 'Increase savings rate to at least 20%'
        });
      } else if (savingsRate > 30) {
        newRecommendations.push({
          id: 'excellent-savings-rate',
          type: 'savings',
          title: 'Excellent Savings Rate',
          description: `Your savings rate is ${savingsRate.toFixed(1)}%. This is excellent! Consider investing excess savings.`,
          impact: 'low',
          action: 'Consider investing in retirement accounts or other investments'
        });
      }

      if (budgets.length === 0) {
        newRecommendations.push({
          id: 'no-budget',
          type: 'optimization',
          title: 'No Budget Set',
          description: 'You haven\'t set up any budgets yet. Creating a budget can help you track and control your spending.',
          impact: 'high',
          action: 'Create your first budget to start tracking spending'
        });
      } else {
        const budgetedCategories = budgets.map(b => b.name);
        const spendingCategories = Object.keys(spendingByCategory);
        const unbudgetedCategories = spendingCategories.filter(cat => !budgetedCategories.includes(cat));
        
        if (unbudgetedCategories.length > 0) {
          newRecommendations.push({
            id: 'unbudgeted-categories',
            type: 'optimization',
            title: 'Unbudgeted Spending Categories',
            description: `You're spending on ${unbudgetedCategories.join(', ')} but don't have budgets set for them.`,
            impact: 'medium',
            action: 'Create budgets for all spending categories'
          });
        }
      }

      const recentTransactions = transactions.slice(0, 10);
      const avgTransactionAmount = recentTransactions.reduce((sum, t) => sum + Math.abs(t.amount), 0) / recentTransactions.length;
      
      if (avgTransactionAmount > 200) {
        newRecommendations.push({
          id: 'high-transaction-amounts',
          type: 'spending',
          title: 'High Transaction Amounts',
          description: `Your average transaction is $${avgTransactionAmount.toFixed(2)}. Consider if these are necessary expenses.`,
          impact: 'medium',
          action: 'Review large transactions for potential savings'
        });
      }

      setRecommendations(newRecommendations);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate recommendations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (transactions.length > 0) {
      generateRecommendations();
    }
  }, [transactions, budgets, monthlyIncome, monthlySpending]);

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case 'savings': return <Target className="w-5 h-5" />;
      case 'spending': return <TrendingDown className="w-5 h-5" />;
      case 'optimization': return <TrendingUp className="w-5 h-5" />;
      case 'warning': return <AlertTriangle className="w-5 h-5" />;
      default: return <Lightbulb className="w-5 h-5" />;
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-400 bg-red-400/20';
      case 'medium': return 'text-yellow-400 bg-yellow-400/20';
      case 'low': return 'text-green-400 bg-green-400/20';
      default: return 'text-gray-400 bg-gray-400/20';
    }
  };

  return (
    <div className="neon-glass p-6 core-shadow hover:underglow-blue transition-all duration-300" style={{
      background: `
        radial-gradient(120% 120% at 10% 10%, rgba(59,130,246,0.1), transparent 60%),
        linear-gradient(135deg, rgba(10,10,10,0.7) 0%, rgba(26,26,26,0.5) 50%, rgba(15,15,15,0.8) 100%)
      `,
      backdropFilter: 'blur(25px)',
      WebkitBackdropFilter: 'blur(25px)',
      border: '1px solid rgba(59, 130, 246, 0.4)',
      borderRadius: '16px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(59,130,246,0.2), inset 0 1px 0 rgba(255,255,255,0.15)'
    }}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-white flex items-center gap-2">
            <Brain className="w-6 h-6" />
            Core Finance Budget Recommendations
          </CardTitle>
          <Button
            onClick={generateRecommendations}
            disabled={loading}
            className="gradient-core-accent text-white font-semibold px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            {loading ? 'Analyzing...' : 'Refresh'}
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        {error && (
          <div className="neon-glass p-4 mb-6" style={{
            background: `
              radial-gradient(120% 120% at 10% 10%, rgba(239,68,68,0.1), transparent 60%),
              linear-gradient(135deg, rgba(10,10,10,0.7) 0%, rgba(26,26,26,0.5) 50%, rgba(15,15,15,0.8) 100%)
            `,
            backdropFilter: 'blur(25px)',
            WebkitBackdropFilter: 'blur(25px)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            borderRadius: '12px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)'
          }}>
            <div className="flex items-center gap-2 text-red-400">
              <AlertTriangle className="w-5 h-5" />
              <span className="font-medium">Error: {error}</span>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
            <p className="text-white/70">Analyzing your financial data...</p>
          </div>
        ) : recommendations.length === 0 ? (
          <div className="text-center py-12">
            <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">All Good!</h3>
            <p className="text-white/70">No specific recommendations at this time. Keep up the good work!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {recommendations.map((recommendation, index) => (
              <motion.div
                key={recommendation.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="neon-glass p-4" style={{
                  background: `
                    radial-gradient(120% 120% at 10% 10%, rgba(59,130,246,0.05), transparent 60%),
                    linear-gradient(135deg, rgba(10,10,10,0.5) 0%, rgba(26,26,26,0.3) 50%, rgba(15,15,15,0.6) 100%)
                  `,
                  backdropFilter: 'blur(15px)',
                  WebkitBackdropFilter: 'blur(15px)',
                  border: '1px solid rgba(59, 130, 246, 0.2)',
                  borderRadius: '12px',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)'
                }}>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                    {getRecommendationIcon(recommendation.type)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-lg font-semibold text-white">{recommendation.title}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getImpactColor(recommendation.impact)}`}>
                        {recommendation.impact.toUpperCase()}
                      </span>
                    </div>
                    
                    <p className="text-white/70 mb-3">{recommendation.description}</p>
                    
                    {recommendation.potentialSavings && (
                      <div className="flex items-center gap-2 mb-3">
                        <DollarSign className="w-4 h-4 text-green-400" />
                        <span className="text-green-400 font-medium">
                          Potential Savings: ${recommendation.potentialSavings.toFixed(2)}
                        </span>
                      </div>
                    )}
                    
                    {recommendation.action && (
                      <div className="flex items-center gap-2">
                        <Lightbulb className="w-4 h-4 text-yellow-400" />
                        <span className="text-yellow-400 text-sm font-medium">
                          Action: {recommendation.action}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </div>
  );
}
