"use client";
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { usePersonalizedBudgeting } from '@/contexts/PersonalizedBudgetingContext';
import { useFinancialData } from '@/hooks/useFinancialData';
import { formatCurrency } from '@/lib/personalized-budgeting';
import { 
  MapPin, 
  DollarSign, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Lightbulb,
  Target,
  PiggyBank,
  BarChart3,
  Brain,
  RefreshCw,
  Settings
} from 'lucide-react';

export function PersonalizedBudgetDashboard() {
  const { 
    userProfile, 
    personalizedBudget, 
    budgetInsights, 
    optimalSavingsRate,
    locationData,
    generateBudgetRecommendations,
    loading 
  } = usePersonalizedBudgeting();
  
  const { transactions, monthlySpending, monthlyIncome } = useFinancialData();
  const [showInsights, setShowInsights] = useState(false);
  const [aiInsights, setAiInsights] = useState<unknown>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  const currentSpending = transactions
    .filter(t => t.amount < 0)
    .reduce((acc, transaction) => {
      const category = transaction.category[0] || 'Other';
      const amount = Math.abs(transaction.amount);
      
      if (acc[category]) {
        acc[category] += amount;
      } else {
        acc[category] = amount;
      }
      
      return acc;
    }, {} as Record<string, number>);

  const generateAIInsights = async () => {
    if (!userProfile) return;
    
    setLoadingInsights(true);
    try {
      const response = await fetch('/api/personalized-budget', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userProfile,
          currentSpending,
          budgetCategory: null
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        setAiInsights(data);
      }
    } catch (error) {
      console.error('Error generating AI insights:', error);
    } finally {
      setLoadingInsights(false);
    }
  };

  const budgetPerformance = personalizedBudget.map(budget => {
    const current = currentSpending[budget.category] || 0;
    const percentage = budget.recommended > 0 ? (current / budget.recommended) * 100 : 0;
    const isOverBudget = current > budget.recommended;
    const remaining = Math.max(budget.recommended - current, 0);
    
    return {
      ...budget,
      current,
      percentage,
      isOverBudget,
      remaining
    };
  });

  const getStatusIcon = (isOverBudget: boolean, percentage: number) => {
    if (isOverBudget) return <AlertTriangle className="w-5 h-5 text-red-400" />;
    if (percentage > 80) return <AlertTriangle className="w-5 h-5 text-yellow-400" />;
    return <CheckCircle className="w-5 h-5 text-green-400" />;
  };

  const getStatusColor = (isOverBudget: boolean, percentage: number) => {
    if (isOverBudget) return "from-red-500 to-red-600";
    if (percentage > 80) return "from-yellow-500 to-yellow-600";
    return "from-green-500 to-green-600";
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'essential': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'important': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'optional': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  if (!userProfile) {
    return (
      <div className="text-center py-12">
        <div className="w-24 h-24 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <Settings className="w-12 h-12 text-orange-400" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-4">Complete Your Profile</h2>
        <p className="text-white/70 mb-8 max-w-md mx-auto">
          Set up your personalized profile to get customized budget recommendations based on your location, income, and financial goals.
        </p>
        <Button className="inline-flex items-center justify-center gap-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold text-lg px-10 py-4 rounded-xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 border border-orange-400/30">
          <Settings className="w-6 h-6" />
          Set Up Profile
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16">
      {}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-start"
      >
        <div>
          <h1 className="text-4xl font-bold text-white mb-3">Your Personalized Budget</h1>
          <p className="text-white/90 text-lg">
            Customized for <span className="text-orange-400 font-semibold">{userProfile.location.city}, {userProfile.location.state}</span> with your income of <span className="text-green-400 font-semibold">{formatCurrency(userProfile.income.annual)}</span>
          </p>
          <div className="mt-4 flex gap-4">
            <div className="px-3 py-1 bg-orange-500/10 border border-orange-500/30 rounded-lg">
              <span className="text-orange-400 text-sm font-medium">Tax Rate: {(userProfile.taxes.totalRate * 100).toFixed(1)}%</span>
            </div>
            <div className="px-3 py-1 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <span className="text-blue-400 text-sm font-medium">COL: {(locationData?.costOfLivingIndex || 100).toFixed(1)}%</span>
            </div>
            <div className="px-3 py-1 bg-green-500/10 border border-green-500/30 rounded-lg">
              <span className="text-green-400 text-sm font-medium">Savings: {(optimalSavingsRate * 100).toFixed(1)}%</span>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={generateAIInsights}
            disabled={loadingInsights}
            className="gradient-core-accent text-white"
          >
            <Brain className={`w-4 h-4 mr-2 ${loadingInsights ? 'animate-spin' : ''}`} />
            {loadingInsights ? 'Generating...' : 'Generate AI Insights'}
          </Button>
          <Button
            onClick={generateBudgetRecommendations}
            disabled={loading}
            className="gradient-core-accent text-white"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh Budget
          </Button>
          <Button
            onClick={() => setShowInsights(!showInsights)}
            variant="secondary"
            className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 border-blue-500/30"
          >
            <Lightbulb className="w-4 h-4 mr-2" />
            {showInsights ? 'Hide Insights' : 'View Insights'}
          </Button>
        </div>
      </motion.div>

      {}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <Card className="neon-glass p-6">
          <CardContent className="!p-0">
            <div className="flex items-center gap-3 mb-4">
              <MapPin className="w-6 h-6 text-orange-400" />
              <h3 className="text-lg font-semibold text-white">Location</h3>
            </div>
            <p className="text-white/90 text-sm mb-2">{userProfile.location.city}, {userProfile.location.state}</p>
            <p className="text-white/70 text-xs">
              Cost of Living: {locationData?.costOfLivingIndex?.toFixed(1) || 'N/A'}%
            </p>
          </CardContent>
        </Card>

        <Card className="neon-glass p-6">
          <CardContent className="!p-0">
            <div className="flex items-center gap-3 mb-4">
              <DollarSign className="w-6 h-6 text-green-400" />
              <h3 className="text-lg font-semibold text-white">Monthly Income</h3>
            </div>
            <p className="text-white/90 text-sm mb-2">{formatCurrency(userProfile.income.net / 12)}</p>
            <p className="text-white/70 text-xs">
              Effective Tax Rate: {(userProfile.taxes.totalRate * 100).toFixed(1)}%
            </p>
          </CardContent>
        </Card>

        <Card className="neon-glass p-6">
          <CardContent className="!p-0">
            <div className="flex items-center gap-3 mb-4">
              <Target className="w-6 h-6 text-blue-400" />
              <h3 className="text-lg font-semibold text-white">Savings Goal</h3>
            </div>
            <p className="text-white/90 text-sm mb-2">
              {formatCurrency(userProfile.preferences.savingsGoal / 12)}/month
            </p>
            <p className="text-white/70 text-xs">
              Target Rate: {(optimalSavingsRate * 100).toFixed(1)}%
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {}
      {showInsights && budgetInsights.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="neon-glass border-blue-500/30">
            <CardHeader className="!p-0 mb-6">
              <CardTitle className="text-white text-xl font-bold flex items-center gap-3">
                <Brain className="w-6 h-6 text-blue-400" />
                AI-Powered Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="!p-0">
              <div className="space-y-4">
                {budgetInsights.map((insight, index) => (
                  <div key={index} className="flex items-start gap-3 p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
                    <Lightbulb className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                    <p className="text-white/90 text-sm">{insight}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {}
      {showInsights && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="neon-glass p-8 border-gradient-to-r from-yellow-500/30 to-orange-500/30">
            <CardHeader className="!p-0 mb-6">
              <CardTitle className="text-white text-xl font-bold flex items-center gap-3">
                <Brain className="w-6 h-6 text-blue-400" />
                AI Financial Insights
              </CardTitle>
              <p className="text-white/90 text-base mt-2">Personalized recommendations based on your spending patterns</p>
            </CardHeader>
            <CardContent className="!p-0">
              {aiInsights ? (
                <div className="space-y-6">
                  {}
                  <div className="text-center p-6 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl border border-blue-500/20">
                    <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <BarChart3 className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-white font-bold text-lg mb-2">Financial Health Score</h3>
                    <div className="text-3xl font-bold text-white mb-2">{(aiInsights && typeof aiInsights === 'object' && 'financialHealth' in aiInsights && aiInsights.financialHealth && typeof aiInsights.financialHealth === 'object' && 'healthScore' in aiInsights.financialHealth ? Number(aiInsights.financialHealth.healthScore).toFixed(0) : '85')}/100</div>
                    <p className="text-white/70 text-sm">
                      Savings Rate: {(aiInsights && typeof aiInsights === 'object' && 'financialHealth' in aiInsights && aiInsights.financialHealth && typeof aiInsights.financialHealth === 'object' && 'savingsRate' in aiInsights.financialHealth ? (Number(aiInsights.financialHealth.savingsRate) * 100).toFixed(1) : '20.0')}%
                    </p>
                  </div>

                  {}
                  {(aiInsights && typeof aiInsights === 'object' && 'healthInsights' in aiInsights && Array.isArray(aiInsights.healthInsights) && aiInsights.healthInsights.length > 0) && (
                    <div>
                      <h4 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <Target className="w-5 h-5 text-green-400" />
                        Financial Health Recommendations
                      </h4>
                      <div className="space-y-3">
                        {(aiInsights.healthInsights as unknown[]).map((insight: unknown, index: number) => {
                          const insightObj = insight as { type?: string; message?: string };
                          return (
                          <div key={index} className={`p-4 rounded-lg border ${
                            insightObj.type === 'warning' ? 'bg-red-500/10 border-red-500/30' :
                            insightObj.type === 'success' ? 'bg-green-500/10 border-green-500/30' :
                            'bg-blue-500/10 border-blue-500/30'
                          }`}>
                            <div className="flex items-start gap-3">
                              <div className={`w-2 h-2 rounded-full mt-2 ${
                                insightObj.type === 'warning' ? 'bg-red-400' :
                                insightObj.type === 'success' ? 'bg-green-400' :
                                'bg-blue-400'
                              }`} />
                              <div>
                                <p className="text-white font-medium mb-1">{insightObj.message || 'No message'}</p>
                                <p className="text-white/70 text-sm">{(insightObj as { recommendation?: string }).recommendation || 'No recommendation'}</p>
                              </div>
                            </div>
                          </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {}
                  {(aiInsights && typeof aiInsights === 'object' && 'budgetInsights' in aiInsights && Array.isArray(aiInsights.budgetInsights) && aiInsights.budgetInsights.length > 0) && (
                    <div>
                      <h4 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <PiggyBank className="w-5 h-5 text-blue-400" />
                        Budget Optimization Tips
                      </h4>
                      <div className="space-y-3">
                        {aiInsights.budgetInsights.slice(0, 5).map((insight: string, index: number) => (
                          <div key={index} className="flex items-start gap-3 p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                            <div className="w-2 h-2 bg-yellow-400 rounded-full mt-2 flex-shrink-0" />
                            <p className="text-white/90 text-sm">{insight}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Brain className="w-8 h-8 text-blue-400" />
                  </div>
                  <h3 className="text-white font-semibold mb-2">Generate AI Insights</h3>
                  <p className="text-white/70 text-sm mb-4">
                    Click &quot;AI Insights&quot; above to get personalized financial recommendations based on your spending patterns.
                  </p>
                  <Button
                    onClick={generateAIInsights}
                    disabled={loadingInsights}
                    className="gradient-core-accent text-white"
                  >
                    <Brain className={`w-4 h-4 mr-2 ${loadingInsights ? 'animate-spin' : ''}`} />
                    {loadingInsights ? 'Generating...' : 'Generate Insights'}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="space-y-6"
      >
        <h2 className="text-2xl font-bold text-white">Your Personalized Budget Categories</h2>
        
        {budgetPerformance.length === 0 ? (
          <Card className="neon-glass p-8 text-center">
            <CardContent className="!p-0">
              <div className="w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-8 h-8 text-orange-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No Budget Data</h3>
              <p className="text-white/70">
                Generate personalized budget recommendations to get started.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {budgetPerformance.map((budget, index) => (
              <motion.div
                key={budget.category}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="neon-glass p-6 hover:shadow-2xl transition-all duration-300">
                  <CardContent className="!p-0">
                    <div className="flex justify-between items-center mb-6">
                      <div className="flex items-center gap-3">
                        {getStatusIcon(budget.isOverBudget, budget.percentage)}
                        <h3 className="text-xl font-bold text-white">{budget.category}</h3>
                        <Badge className={getPriorityColor(budget.priority)}>
                          {budget.priority}
                        </Badge>
                        {budget.taxOptimized && (
                          <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                            Tax Optimized
                          </Badge>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold text-white">
                          {formatCurrency(budget.current)} / {formatCurrency(budget.recommended)}
                        </div>
                        <div className="text-sm text-white/70">
                          {budget.isOverBudget ? 'Over budget' : `${budget.percentage.toFixed(1)}% used`}
                        </div>
                      </div>
                    </div>
                    
                    <div className="w-full bg-gray-700 rounded-full h-3 mb-4">
                      <div 
                        className={`bg-gradient-to-r ${getStatusColor(budget.isOverBudget, budget.percentage)} h-3 rounded-full transition-all duration-300`}
                        style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                      />
                    </div>
                    
                    <div className="flex justify-between text-sm mb-4">
                      <span className="text-white/70">
                        {budget.isOverBudget 
                          ? `Over by ${formatCurrency(budget.current - budget.recommended)}`
                          : `${formatCurrency(budget.remaining)} remaining`
                        }
                      </span>
                      <span className="text-white/70">
                        {budget.percentage.toFixed(1)}% of budget
                      </span>
                    </div>

                    <div className="p-4 bg-gray-800/50 rounded-lg">
                      <p className="text-white/80 text-sm mb-2">
                        <strong>Reasoning:</strong> {budget.reasoning}
                      </p>
                      <div className="flex justify-between text-xs text-white/60">
                        <span>Min: {formatCurrency(budget.minimum)}</span>
                        <span>Max: {formatCurrency(budget.maximum)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <Card className="neon-glass p-6">
          <CardContent className="!p-0">
            <div className="flex items-center gap-3 mb-4">
              <PiggyBank className="w-6 h-6 text-green-400" />
              <h3 className="text-lg font-semibold text-white">Total Recommended</h3>
            </div>
            <p className="text-2xl font-bold text-white mb-2">
              {formatCurrency(budgetPerformance.reduce((sum, b) => sum + b.recommended, 0))}
            </p>
            <p className="text-white/70 text-sm">Monthly budget allocation</p>
          </CardContent>
        </Card>

        <Card className="neon-glass p-6">
          <CardContent className="!p-0">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-6 h-6 text-blue-400" />
              <h3 className="text-lg font-semibold text-white">Current Spending</h3>
            </div>
            <p className="text-2xl font-bold text-white mb-2">
              {formatCurrency(monthlySpending)}
            </p>
            <p className="text-white/70 text-sm">This month&apos;s expenses</p>
          </CardContent>
        </Card>

        <Card className="neon-glass p-6">
          <CardContent className="!p-0">
            <div className="flex items-center gap-3 mb-4">
              <Target className="w-6 h-6 text-purple-400" />
              <h3 className="text-lg font-semibold text-white">Savings Rate</h3>
            </div>
            <p className="text-2xl font-bold text-white mb-2">
              {monthlyIncome > 0 ? ((monthlyIncome - monthlySpending) / monthlyIncome * 100).toFixed(1) : 0}%
            </p>
            <p className="text-white/70 text-sm">Current vs {optimalSavingsRate * 100}% target</p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
