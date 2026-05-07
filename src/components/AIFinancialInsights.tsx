"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { 
  Brain, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Lightbulb, 
  Target,
  DollarSign,
  RefreshCw,
  CheckCircle,
  Clock
} from 'lucide-react';
import { useFinancialData } from '@/hooks/useFinancialData';
import { aiAnalyzer, AIInsight, BudgetRecommendation, SavingsOpportunity } from '@/lib/ai-financial-analysis';

export function AIFinancialInsights() {
  const { transactions, accounts, totalBalance, monthlyIncome, monthlySpending, loading } = useFinancialData();
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [budgetRecommendations, setBudgetRecommendations] = useState<BudgetRecommendation[]>([]);
  const [savingsOpportunities, setSavingsOpportunities] = useState<SavingsOpportunity[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastAnalyzed, setLastAnalyzed] = useState<Date | null>(null);

  const analyzeFinancialData = useCallback(async () => {
    if (transactions.length === 0) return;
    
    setIsAnalyzing(true);
    try {
      const financialData = {
        transactions,
        accounts,
        totalBalance,
        monthlyIncome,
        monthlySpending
      };

      const [insightsData, budgetData, savingsData] = await Promise.all([
        aiAnalyzer.analyzeFinancialData(financialData),
        aiAnalyzer.generateBudgetRecommendations(financialData),
        aiAnalyzer.findSavingsOpportunities(financialData)
      ]);

      setInsights(insightsData);
      setBudgetRecommendations(budgetData);
      setSavingsOpportunities(savingsData);
      setLastAnalyzed(new Date());
    } catch (error) {
      console.error('Financial analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [transactions, accounts, totalBalance, monthlyIncome, monthlySpending]);

  useEffect(() => {
    if (transactions.length > 0 && !lastAnalyzed) {
      analyzeFinancialData();
    }
  }, [transactions.length, lastAnalyzed, analyzeFinancialData]);

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'spending_pattern': return <TrendingDown className="w-5 h-5" />;
      case 'savings_opportunity': return <DollarSign className="w-5 h-5" />;
      case 'anomaly': return <AlertTriangle className="w-5 h-5" />;
      case 'trend': return <TrendingUp className="w-5 h-5" />;
      case 'recommendation': return <Lightbulb className="w-5 h-5" />;
      default: return <Brain className="w-5 h-5" />;
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-400 bg-red-500/20';
      case 'medium': return 'text-yellow-400 bg-yellow-500/20';
      case 'low': return 'text-blue-400 bg-blue-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-400 bg-green-500/20';
      case 'medium': return 'text-yellow-400 bg-yellow-500/20';
      case 'hard': return 'text-red-400 bg-red-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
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
            <Brain className="w-12 h-12 text-blue-400 mx-auto mb-4" />
            <h3 className="text-white text-lg font-semibold mb-2">AI Financial Analysis</h3>
            <p className="text-gray-400 mb-4">
              Connect your bank accounts to get personalized AI-powered financial insights and recommendations.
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

  return (
    <div className="space-y-6">
      {}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Brain className="w-8 h-8 text-blue-400" />
            AI Financial Insights
          </h2>
          <p className="text-gray-400">
            Personalized analysis powered by artificial intelligence
          </p>
        </div>
        <Button
          onClick={analyzeFinancialData}
          disabled={isAnalyzing}
          className="bg-blue-500 hover:bg-blue-600 text-white"
        >
          {isAnalyzing ? (
            <>
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh Analysis
            </>
          )}
        </Button>
      </div>

      {lastAnalyzed && (
        <div className="text-sm text-gray-400 flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Last analyzed: {lastAnalyzed.toLocaleTimeString()}
        </div>
      )}

      {}
      {insights.length > 0 && (
        <Card className="neon-glass">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-yellow-400" />
              Key Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {insights.map((insight, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-gray-800/50 rounded-lg border border-white/10"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    {getInsightIcon(insight.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="text-white font-semibold">{insight.title}</h4>
                      <Badge className={getImpactColor(insight.impact)}>
                        {insight.impact}
                      </Badge>
                      <span className="text-xs text-gray-400">
                        {Math.round(insight.confidence * 100)}% confidence
                      </span>
                    </div>
                    <p className="text-gray-300 text-sm mb-2">{insight.description}</p>
                    {insight.actionable && insight.action && (
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span className="text-green-400 text-sm font-medium">
                          Action: {insight.action}
                        </span>
                      </div>
                    )}
                    {insight.amount && (
                      <div className="text-sm text-gray-400 mt-1">
                        Impact: ${insight.amount.toLocaleString()}/{insight.timeframe}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>
      )}

      {}
      {budgetRecommendations.length > 0 && (
        <Card className="neon-glass">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-green-400" />
              Budget Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {budgetRecommendations.map((rec, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-gray-800/50 rounded-lg border border-white/10"
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-white font-semibold">{rec.category}</h4>
                  <Badge className={getImpactColor(rec.priority)}>
                    {rec.priority} priority
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <p className="text-gray-400 text-sm">Current Spending</p>
                    <p className="text-white font-semibold">${rec.currentSpending.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Recommended Budget</p>
                    <p className="text-green-400 font-semibold">${rec.recommendedBudget.toLocaleString()}</p>
                  </div>
                </div>
                <p className="text-gray-300 text-sm">{rec.reasoning}</p>
                <div className="mt-2 text-sm text-blue-400">
                  Potential savings: ${(rec.currentSpending - rec.recommendedBudget).toLocaleString()}/month
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>
      )}

      {}
      {savingsOpportunities.length > 0 && (
        <Card className="neon-glass">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-400" />
              Savings Opportunities
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {savingsOpportunities.map((opportunity, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-gray-800/50 rounded-lg border border-white/10"
              >
                <div className="flex items-start justify-between mb-3">
                  <h4 className="text-white font-semibold">{opportunity.title}</h4>
                  <div className="flex items-center gap-2">
                    <Badge className={getDifficultyColor(opportunity.difficulty)}>
                      {opportunity.difficulty}
                    </Badge>
                    <span className="text-green-400 font-semibold">
                      ${opportunity.potentialSavings.toLocaleString()}/{opportunity.timeframe}
                    </span>
                  </div>
                </div>
                <p className="text-gray-300 text-sm mb-3">{opportunity.description}</p>
                <div>
                  <p className="text-gray-400 text-sm mb-2">Steps to achieve:</p>
                  <ul className="space-y-1">
                    {opportunity.steps.map((step, stepIndex) => (
                      <li key={stepIndex} className="text-gray-300 text-sm flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-400 rounded-full flex-shrink-0"></span>
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
