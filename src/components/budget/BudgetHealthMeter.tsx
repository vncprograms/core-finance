"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { 
  Heart, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  TrendingDown,
  Target,
  Brain,
  Loader2
} from 'lucide-react';
import { useFinancialData } from '@/hooks/useFinancialData';
import { useBudget } from '@/hooks/useBudget';

interface BudgetHealthMeterProps {
  totalBudgeted: number;
  totalSpent: number;
  totalRemaining: number;
  overallPercentage: number;
  overBudgetCategories: number;
  underBudgetCategories: number;
  totalCategories: number;
}

export function BudgetHealthMeter({
  totalBudgeted,
  totalSpent,
  totalRemaining,
  overallPercentage,
  overBudgetCategories,
  underBudgetCategories,
  totalCategories
}: BudgetHealthMeterProps) {
  const { transactions, monthlyIncome } = useFinancialData();
  const { budgets } = useBudget();
  const [aiScore, setAiScore] = useState<{ score: number; grade: string; feedback: string } | null>(null);
  const [loadingScore, setLoadingScore] = useState(false);

  useEffect(() => {
    const fetchAIScore = async () => {
      if (budgets.length === 0) return;
      
      setLoadingScore(true);
      try {
        const res = await fetch('/api/ai/budget-score', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            budgets: budgets.map(b => ({
              name: b.name,
              limit: b.limit,
              spent: b.spent,
              percentage: b.percentage
            })),
            transactions: transactions.slice(0, 100), // Limit for API
            monthlyIncome
          })
        });

        if (res.ok) {
          const data = await res.json();
          setAiScore(data);
        }
      } catch (error) {
        console.error('Failed to fetch AI score:', error);
      } finally {
        setLoadingScore(false);
      }
    };

    fetchAIScore();
  }, [budgets, transactions, monthlyIncome]);

  const getHealthScore = () => {
    if (aiScore) {
      const score = aiScore.score;
      if (score >= 90) return { score, status: 'excellent', color: 'text-green-400', grade: aiScore.grade };
      if (score >= 75) return { score, status: 'good', color: 'text-blue-400', grade: aiScore.grade };
      if (score >= 60) return { score, status: 'fair', color: 'text-yellow-400', grade: aiScore.grade };
      if (score >= 40) return { score, status: 'poor', color: 'text-orange-400', grade: aiScore.grade };
      return { score, status: 'critical', color: 'text-red-400', grade: aiScore.grade };
    }

    if (overallPercentage <= 75) return { score: 90, status: 'excellent', color: 'text-green-400', grade: 'A' };
    if (overallPercentage <= 85) return { score: 75, status: 'good', color: 'text-blue-400', grade: 'B' };
    if (overallPercentage <= 95) return { score: 60, status: 'fair', color: 'text-yellow-400', grade: 'C' };
    if (overallPercentage <= 100) return { score: 40, status: 'poor', color: 'text-orange-400', grade: 'D' };
    return { score: 20, status: 'critical', color: 'text-red-400', grade: 'F' };
  };

  const getHealthIcon = (status: string) => {
    switch (status) {
      case 'excellent':
        return <CheckCircle className="w-6 h-6 text-green-400" />;
      case 'good':
        return <TrendingUp className="w-6 h-6 text-blue-400" />;
      case 'fair':
        return <Target className="w-6 h-6 text-yellow-400" />;
      case 'poor':
        return <AlertTriangle className="w-6 h-6 text-orange-400" />;
      case 'critical':
        return <AlertTriangle className="w-6 h-6 text-red-400" />;
      default:
        return <Heart className="w-6 h-6 text-gray-400" />;
    }
  };

  const health = getHealthScore();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <Card className="neon-glass p-6 hover:shadow-2xl transition-all duration-300">
        <CardHeader className="!p-0 mb-6">
          <CardTitle className="text-white text-xl font-bold flex items-center gap-3">
            <Heart className="w-6 h-6 text-red-400" />
            Budget Health Score
          </CardTitle>
          <p className="text-white/70 text-sm mt-2">
            Overall health of your budget based on spending patterns
          </p>
        </CardHeader>
        
        <CardContent className="!p-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {}
              <div className="text-center">
                <div className="relative w-24 h-24 mx-auto mb-4">
                  {loadingScore && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
                    </div>
                  )}
                  {!loadingScore && (
                    <>
                      <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          stroke="rgba(255,255,255,0.1)"
                          strokeWidth="8"
                          fill="none"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="none"
                          strokeDasharray={`${2 * Math.PI * 40}`}
                          strokeDashoffset={`${2 * Math.PI * 40 * (1 - health.score / 100)}`}
                          className={health.color}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className={`text-2xl font-bold ${health.color}`}>
                          {health.score}
                        </span>
                      </div>
                    </>
                  )}
                </div>
                <h3 className={`text-lg font-semibold ${health.color} mb-1 flex items-center justify-center gap-2`}>
                  {aiScore && <Brain className="w-4 h-4" />}
                  {health.status.charAt(0).toUpperCase() + health.status.slice(1)}
                  {health.grade && ` (${health.grade})`}
                </h3>
                <p className="text-white/60 text-sm">
                  {health.score}/100 {aiScore ? 'AI-powered' : ''} health score
                </p>
              </div>

            {}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-white/70 text-sm">Total Budgeted</span>
                <span className="text-white font-semibold">${totalBudgeted.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/70 text-sm">Total Spent</span>
                <span className="text-white font-semibold">${totalSpent.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/70 text-sm">Remaining</span>
                <span className={`font-semibold ${totalRemaining >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  ${totalRemaining.toFixed(2)}
                </span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${
                    overallPercentage > 100 ? 'bg-red-400' : 
                    overallPercentage > 80 ? 'bg-yellow-400' : 'bg-green-400'
                  }`}
                  style={{ width: `${Math.min(overallPercentage, 100)}%` }}
                />
              </div>
            </div>

            {}
            <div className="space-y-4">
              <h4 className="text-white font-semibold text-sm mb-3">Category Status</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span className="text-white/70 text-sm">Under Budget</span>
                  </div>
                  <span className="text-green-400 font-semibold">{underBudgetCategories}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-400" />
                    <span className="text-white/70 text-sm">Over Budget</span>
                  </div>
                  <span className="text-red-400 font-semibold">{overBudgetCategories}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-blue-400" />
                    <span className="text-white/70 text-sm">Total Categories</span>
                  </div>
                  <span className="text-white font-semibold">{totalCategories}</span>
                </div>
              </div>
            </div>
          </div>

          {}
          <div className="mt-6 pt-4 border-t border-white/10">
            <h4 className="text-white font-semibold text-sm mb-3 flex items-center gap-2">
              {aiScore && <Brain className="w-4 h-4 text-blue-400" />}
              {aiScore ? 'AI Recommendations' : 'Recommendations'}
            </h4>
            <div className="space-y-2">
              {aiScore?.feedback && (
                <div className="flex items-start gap-2 p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                  <Brain className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                  <p className="text-blue-300 text-sm">{aiScore.feedback}</p>
                </div>
              )}
              {overallPercentage > 100 && (
                <div className="flex items-start gap-2 p-2 bg-red-500/10 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                  <p className="text-red-300 text-sm">
                    You're over budget by ${Math.abs(totalRemaining).toFixed(2)}. Consider reducing discretionary spending.
                  </p>
                </div>
              )}
              {overBudgetCategories > 0 && (
                <div className="flex items-start gap-2 p-2 bg-yellow-500/10 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                  <p className="text-yellow-300 text-sm">
                    {overBudgetCategories} categories are over budget. Review and adjust spending.
                  </p>
                </div>
              )}
              {overallPercentage <= 75 && !aiScore && (
                <div className="flex items-start gap-2 p-2 bg-green-500/10 rounded-lg">
                  <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                  <p className="text-green-300 text-sm">
                    Great job! You're well within budget. Consider increasing savings goals.
                  </p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

