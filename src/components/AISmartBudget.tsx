"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Progress';
import { 
  Target, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  Lightbulb
} from 'lucide-react';
import { useFinancialData } from '@/hooks/useFinancialData';
import { aiAnalyzer } from '@/lib/ai-financial-analysis';

interface SmartBudget {
  totalBudget: number;
  categories: {
    category: string;
    budget: number;
    spent: number;
    remaining: number;
    percentage: number;
    status: 'on-track' | 'warning' | 'over-budget';
  }[];
  savingsTarget: number;
  emergencyFund: number;
  recommendations: string[];
}

export function AISmartBudget() {
  const { transactions, monthlyIncome, monthlySpending, loading } = useFinancialData();
  const [smartBudget, setSmartBudget] = useState<SmartBudget | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastGenerated, setLastGenerated] = useState<Date | null>(null);

  const generateSmartBudget = useCallback(async () => {
    if (transactions.length === 0) return;
    
    setIsGenerating(true);
    try {
      const financialData = {
        transactions,
        accounts: [],
        totalBalance: 0,
        monthlyIncome,
        monthlySpending
      };

      const recommendations = await aiAnalyzer.generateBudgetRecommendations(financialData);
      
      const spendingByCategory: Record<string, number> = {};
      transactions
        .filter(t => t.amount < 0)
        .forEach(t => {
          const category = t.category[0] || 'Other';
          spendingByCategory[category] = (spendingByCategory[category] || 0) + Math.abs(t.amount);
        });

      const totalBudget = monthlyIncome * 0.8; // Use 80% of income for expenses
      const savingsTarget = monthlyIncome * 0.2; // 20% for savings
      const emergencyFund = monthlyIncome * 3; // 3 months emergency fund

      const categories = recommendations.map(rec => {
        const spent = spendingByCategory[rec.category] || 0;
        const budget = rec.recommendedBudget;
        const remaining = Math.max(0, budget - spent);
        const percentage = budget > 0 ? (spent / budget) * 100 : 0;
        
        let status: 'on-track' | 'warning' | 'over-budget' = 'on-track';
        if (percentage > 100) status = 'over-budget';
        else if (percentage > 80) status = 'warning';

        return {
          category: rec.category,
          budget,
          spent,
          remaining,
          percentage: Math.min(percentage, 100),
          status
        };
      });

      const budgetRecommendations = [
        `Based on your spending patterns, we recommend allocating ${Math.round((totalBudget / monthlyIncome) * 100)}% of your income to expenses`,
        `Your current savings rate is ${Math.round(((monthlyIncome - monthlySpending) / monthlyIncome) * 100)}%. Consider increasing to 20%`,
        `Focus on reducing ${recommendations.find(r => r.priority === 'high')?.category || 'high-priority'} spending first`
      ];

      setSmartBudget({
        totalBudget,
        categories,
        savingsTarget,
        emergencyFund,
        recommendations: budgetRecommendations
      });
      
      setLastGenerated(new Date());
    } catch (error) {
      console.error('Budget generation failed:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [transactions, monthlyIncome, monthlySpending]);

  useEffect(() => {
    if (transactions.length > 0 && !smartBudget) {
      generateSmartBudget();
    }
  }, [transactions.length, smartBudget, generateSmartBudget]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on-track': return 'text-green-400';
      case 'warning': return 'text-yellow-400';
      case 'over-budget': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'on-track': return <CheckCircle className="w-4 h-4" />;
      case 'warning': return <AlertTriangle className="w-4 h-4" />;
      case 'over-budget': return <TrendingDown className="w-4 h-4" />;
      default: return <Target className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <Card className="neon-glass">
        <CardContent className="p-6">
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-4" />
              <p className="text-gray-400">Loading financial data...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (transactions.length === 0) {
    return (
      <Card className="neon-glass">
        <CardContent className="p-6">
          <div className="text-center py-12">
            <Target className="w-12 h-12 text-blue-400 mx-auto mb-4" />
            <h3 className="text-white text-lg font-semibold mb-2">AI Smart Budget</h3>
            <p className="text-gray-400 mb-4">
              Connect your bank accounts to get AI-generated personalized budgets.
            </p>
            <a 
              href="/accounts"
              className="inline-block bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors"
            >
              Connect Bank Account
            </a>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!smartBudget) {
    return (
      <Card className="neon-glass">
        <CardContent className="p-6">
          <div className="text-center py-12">
            <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-4" />
            <p className="text-gray-400">Generating your smart budget...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Target className="w-8 h-8 text-green-400" />
            AI Smart Budget
          </h2>
          <p className="text-gray-400">
            Personalized budget based on your spending patterns
          </p>
        </div>
        <Button
          onClick={generateSmartBudget}
          disabled={isGenerating}
          className="bg-green-500 hover:bg-green-600 text-white"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4 mr-2" />
              Regenerate
            </>
          )}
        </Button>
      </div>

      {}
      <Card className="neon-glass">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-400" />
            Budget Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-gray-800/50 rounded-lg">
              <p className="text-gray-400 text-sm mb-1">Monthly Budget</p>
              <p className="text-2xl font-bold text-white">${smartBudget.totalBudget.toLocaleString()}</p>
              <p className="text-green-400 text-sm">80% of income</p>
            </div>
            <div className="text-center p-4 bg-gray-800/50 rounded-lg">
              <p className="text-gray-400 text-sm mb-1">Savings Target</p>
              <p className="text-2xl font-bold text-white">${smartBudget.savingsTarget.toLocaleString()}</p>
              <p className="text-blue-400 text-sm">20% of income</p>
            </div>
            <div className="text-center p-4 bg-gray-800/50 rounded-lg">
              <p className="text-gray-400 text-sm mb-1">Emergency Fund</p>
              <p className="text-2xl font-bold text-white">${smartBudget.emergencyFund.toLocaleString()}</p>
              <p className="text-purple-400 text-sm">3 months expenses</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {}
      <Card className="neon-glass">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-400" />
            Category Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {smartBudget.categories.map((category, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="p-4 bg-gray-800/50 rounded-lg border border-white/10"
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-white font-semibold">{category.category}</h4>
                <div className="flex items-center gap-2">
                  {getStatusIcon(category.status)}
                  <span className={`text-sm font-medium ${getStatusColor(category.status)}`}>
                    {category.status.replace('-', ' ')}
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 mb-3">
                <div>
                  <p className="text-gray-400 text-sm">Budget</p>
                  <p className="text-white font-semibold">${category.budget.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Spent</p>
                  <p className="text-white font-semibold">${category.spent.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Remaining</p>
                  <p className={`font-semibold ${category.remaining > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    ${category.remaining.toLocaleString()}
                  </p>
                </div>
              </div>
              
              <Progress 
                value={category.percentage} 
                className="h-3 mb-2"
              />
              <p className="text-sm text-gray-400">
                {category.percentage.toFixed(1)}% of budget used
              </p>
            </motion.div>
          ))}
        </CardContent>
      </Card>

      {}
      <Card className="neon-glass">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-400" />
            AI Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {smartBudget.recommendations.map((rec, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-start gap-3 p-3 bg-gray-800/50 rounded-lg"
              >
                <Lightbulb className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                <p className="text-gray-300 text-sm">{rec}</p>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {lastGenerated && (
        <div className="text-sm text-gray-400 text-center">
          Last generated: {lastGenerated.toLocaleTimeString()}
        </div>
      )}
    </div>
  );
}
