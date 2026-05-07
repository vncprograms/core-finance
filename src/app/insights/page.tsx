"use client";

import { AuthGuard } from "@/components/AuthGuard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AIChat } from "@/components/insights/AIChat";
import { ActionableInsights } from "@/components/insights/ActionableInsights";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { GradientButton } from "@/components/ui/gradient-button";
import { useFinancialData } from "@/hooks/useFinancialData";
import { useBudget } from "@/hooks/useBudget";
import { 
  Sparkles, 
  TrendingUp, 
  Target, 
  DollarSign,
  BarChart3,
  Lightbulb,
  RefreshCw
} from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

export default function InsightsPage() {
  const { transactions, accounts, totalBalance, monthlySpending, monthlyIncome, netWorth, loading: financialLoading } = useFinancialData();
  const { budgets, loading: budgetLoading } = useBudget();
  const [activeTab, setActiveTab] = useState<'insights' | 'chat'>('chat');

  const handleInsightAction = (action: string, insight: any) => {
    console.log('Insight action clicked:', action, insight);
    
    switch (action) {
      case 'review-budget':
        window.location.href = '/budget';
        break;
      case 'create-budgets':
        window.location.href = '/budget';
        break;
      case 'adjust-budgets':
        window.location.href = '/budget';
        break;
      case 'set-savings-goal':
        window.location.href = '/goals';
        break;
      case 'optimize-category':
        window.location.href = '/budget';
        break;
      case 'reallocate-funds':
        window.location.href = '/budget';
        break;
      case 'view-details':
        window.location.href = '/accounts';
        break;
      default:
        console.log('Unknown action:', action);
    }
  };

  const handleChatAction = (action: string) => {
    console.log('Chat action clicked:', action);
  };

  if (financialLoading || budgetLoading) {
    return (
      <AuthGuard>
        <div className="min-h-screen flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-500/30 border-t-blue-500" />
            <p className="text-white/50 text-sm">Loading insights...</p>
          </div>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <div className="min-h-screen p-4 sm:p-6">
        <div className="mx-auto max-w-5xl">
          <div className="space-y-6">
            {}
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
            >
              <div>
                <h1 className="text-xl sm:text-2xl font-semibold text-white tracking-tight mb-1">AI Insights</h1>
                <p className="text-white/40 text-xs sm:text-sm">Personalized recommendations and analysis</p>
              </div>
              
              <div className="flex items-center gap-3">
                <GradientButton
                  variant="secondary"
                  onClick={() => window.location.reload()}
                  className="!min-w-0 px-4 py-2 bg-white/10 hover:bg-white/20 text-white border-white/20"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </GradientButton>
              </div>
            </motion.div>

            {}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex gap-2 mb-6"
            >
              <Button
                onClick={() => setActiveTab('chat')}
                className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                  activeTab === 'chat'
                    ? 'gradient-core-accent text-white'
                    : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
                }`}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                AI Chat
              </Button>
              <Button
                onClick={() => setActiveTab('insights')}
                className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                  activeTab === 'insights'
                    ? 'gradient-core-accent text-white'
                    : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
                }`}
              >
                <Lightbulb className="w-4 h-4 mr-2" />
                Insights
              </Button>
            </motion.div>

            {}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
            >
              <Card className="relative rounded-2xl bg-white/[0.03] border border-white/[0.06] p-5">
                <GlowingEffect spread={40} glow={true} disabled={false} proximity={64} inactiveZone={0.01} borderWidth={2} />
                <CardContent className="!p-0 relative z-10">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white/50 text-xs uppercase tracking-wide">Net Worth</p>
                      <p className="text-xl font-bold text-white mt-1">
                        ${netWorth >= 0 ? '' : '-'}${Math.abs(netWorth).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                      </p>
                      <p className="text-white/30 text-xs mt-0.5">{accounts.length} account{accounts.length !== 1 ? 's' : ''}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                      <BarChart3 className="w-5 h-5 text-blue-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="relative rounded-2xl bg-white/[0.03] border border-white/[0.06] p-5">
                <GlowingEffect spread={40} glow={true} disabled={false} proximity={64} inactiveZone={0.01} borderWidth={2} />
                <CardContent className="!p-0 relative z-10">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white/50 text-xs uppercase tracking-wide">Income</p>
                      <p className="text-xl font-bold text-white mt-1">
                        ${monthlyIncome.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                      </p>
                      <p className="text-white/30 text-xs mt-0.5">this month</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-green-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="relative rounded-2xl bg-white/[0.03] border border-white/[0.06] p-5">
                <GlowingEffect spread={40} glow={true} disabled={false} proximity={64} inactiveZone={0.01} borderWidth={2} />
                <CardContent className="!p-0 relative z-10">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white/50 text-xs uppercase tracking-wide">Expenses</p>
                      <p className="text-xl font-bold text-white mt-1">
                        ${monthlySpending.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                      </p>
                      <p className="text-white/30 text-xs mt-0.5">{transactions.filter(t => t.amount > 0).length} transactions</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                      <DollarSign className="w-5 h-5 text-red-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="relative rounded-2xl bg-white/[0.03] border border-white/[0.06] p-5">
                <GlowingEffect spread={40} glow={true} disabled={false} proximity={64} inactiveZone={0.01} borderWidth={2} />
                <CardContent className="!p-0 relative z-10">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white/50 text-xs uppercase tracking-wide">Savings Rate</p>
                      <p className="text-xl font-bold text-white mt-1">
                        {monthlyIncome > 0 ? `${Math.max(0, ((monthlyIncome - monthlySpending) / monthlyIncome) * 100).toFixed(0)}%` : '—'}
                      </p>
                      <p className="text-white/30 text-xs mt-0.5">
                        {budgets.filter(b => b.percentage > 100).length > 0 
                          ? `${budgets.filter(b => b.percentage > 100).length} over budget` 
                          : `${budgets.length} budget${budgets.length !== 1 ? 's' : ''}`}
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center">
                      <Target className="w-5 h-5 text-yellow-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              {activeTab === 'chat' ? (
                <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] p-8 flex flex-col items-center justify-center min-h-[280px] text-center">
                  <p className="text-white/70 text-sm mb-4 max-w-md">
                    Get personalized insights, budget tips, and spending analysis from Core AI.
                  </p>
                  <GradientButton
                    onClick={() => window.dispatchEvent(new CustomEvent('openAIAssistant'))}
                    className="!min-w-0 px-6 py-3"
                  >
                    Open AI Chat
                  </GradientButton>
                </div>
              ) : (
                <ActionableInsights
                  transactions={transactions}
                  budgets={budgets}
                  onInsightAction={handleInsightAction}
                />
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}