"use client";
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import { Badge } from "@/components/ui/Badge";
import { Brain, TrendingUp, Target, AlertTriangle, Lightbulb, RefreshCw, Calendar, DollarSign, Sparkles } from "lucide-react";

type SupabaseLike = { auth: { getSession: () => Promise<{ data: { session?: { access_token: string } } }> }, supabaseUrl: string };

export function AILearningDashboard({ supabase }: { user?: unknown; supabase?: SupabaseLike }) {
  const [insights, setInsights] = useState<unknown>(null);
  const [budget, setBudget] = useState<unknown>(null);
  const [profile, setProfile] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingBudget, setIsGeneratingBudget] = useState(false);
  const [daysLearning, setDaysLearning] = useState(0);

  useEffect(() => {
    fetchAIInsights();
  }, []);

  async function fetchAIInsights() {
    if (!supabase) return;
    setIsLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const host = supabase.supabaseUrl.split("//")[1];
      const response = await fetch(`https://${host}/functions/v1/make-server-e73d69bf/ai-insights`, {
        headers: { Authorization: `Bearer ${session?.access_token}` },
      });
      const data = await response.json();
      if (response.ok) {
        setInsights(data.insights);
        setBudget(data.budget);
        setProfile(data.profile);
        
        if (data.insights?.generated_at) {
          const days = Math.floor((Date.now() - new Date(data.insights.generated_at).getTime()) / (1000 * 60 * 60 * 24));
          setDaysLearning(days);
        }
      }
    } catch (e) {
      console.error("Error fetching AI insights", e);
    } finally {
      setIsLoading(false);
    }
  }

  async function generateNewBudget() {
    if (!supabase) return;
    setIsGeneratingBudget(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const host = supabase.supabaseUrl.split("//")[1];
      const response = await fetch(`https://${host}/functions/v1/make-server-e73d69bf/generate-quarterly-budget`, {
        method: "POST",
        headers: { Authorization: `Bearer ${session?.access_token}` },
      });
      if (response.ok) await fetchAIInsights();
    } catch (e) {
      console.error("Error generating budget", e);
    } finally {
      setIsGeneratingBudget(false);
    }
  }

  function getConfidenceColor(score: number) {
    if (score >= 80) return "text-green-400 bg-green-500/20";
    if (score >= 60) return "text-yellow-400 bg-yellow-500/20";
    return "text-red-400 bg-red-500/20";
  }
  function getConfidenceLabel(score: number) {
    if (score >= 80) return "High Confidence";
    if (score >= 60) return "Learning";
    return "Gathering Data";
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-orange-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Analyzing your financial patterns...</p>
        </div>
      </div>
    );
  }

  const confidenceScore = (profile && typeof profile === 'object' && 'ai_confidence_score' in profile ? profile.ai_confidence_score : 0) as number;
  const analysis = (insights && typeof insights === 'object' && 'analysis' in insights ? insights.analysis : {}) as Record<string, unknown>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl text-fg mb-2">AI Learning Dashboard</h1>
          <p className="text-muted">See how CORE&apos;s AI is adapting to your financial habits</p>
        </div>
        <Button onClick={generateNewBudget} disabled={isGeneratingBudget} className="gradient-core-accent">
          {isGeneratingBudget ? (
            <>
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Generate New Budget
            </>
          )}
        </Button>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="neon-glass">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 gradient-orange rounded-xl flex items-center justify-center glow-blue">
                <Brain className="w-6 h-6 text-fg" />
              </div>
              <div>
                <CardTitle className="text-fg">AI Confidence Score</CardTitle>
                <p className="text-muted">How well CORE understands your spending</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-2xl text-fg">{confidenceScore}%</span>
                <Badge className={getConfidenceColor(confidenceScore)}>{getConfidenceLabel(confidenceScore)}</Badge>
              </div>
              <Progress value={confidenceScore} className="h-3" />
              <p className="text-sm text-muted">
                {confidenceScore < 50 && "Connect more accounts and sync transactions to improve AI accuracy."}
                {confidenceScore >= 50 && confidenceScore < 80 && "Good progress! The AI is learning your patterns."}
                {confidenceScore >= 80 && "Excellent! The AI has high confidence in its recommendations."}
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="neon-glass">
            <CardHeader>
              <CardTitle className="text-fg flex items-center gap-2">
                <Target className="w-5 h-5 text-orange-500" />
                Spending Personality
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-fg/80 mb-4">{(analysis && 'spending_personality' in analysis ? String(analysis.spending_personality) : null) || "Still learning your spending habits..."}</p>
              {(analysis && 'patterns' in analysis && Array.isArray(analysis.patterns) && analysis.patterns.length) ? (
                <div className="space-y-2">
                  <h4 className="text-sm text-muted uppercase tracking-wider">Detected Patterns</h4>
                  {(analysis.patterns as string[]).map((p: string, idx: number) => (
                    <div key={idx} className="flex items-center gap-2 text-sm">
                      <TrendingUp className="w-4 h-4 text-orange-500" />
                      <span className="text-fg/80">{p}</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="neon-glass">
            <CardHeader>
              <CardTitle className="text-fg flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-orange-500" />
                AI Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(analysis && 'recommendations' in analysis && Array.isArray(analysis.recommendations) && analysis.recommendations.length) ? (
                <div className="space-y-3">
                  {(analysis.recommendations as string[]).map((rec: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-3 p-3 surface/50 rounded-lg">
                      <div className="w-6 h-6 bg-orange-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs text-orange-400">{idx + 1}</span>
                      </div>
                      <p className="text-sm text-fg/80">{rec}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted">Keep using CORE to get personalized recommendations based on your spending patterns.</p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {(analysis && 'top_categories' in analysis && Array.isArray(analysis.top_categories) && analysis.top_categories.length) ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="neon-glass">
            <CardHeader>
              <CardTitle className="text-fg">Top Spending Categories</CardTitle>
              <p className="text-muted">AI‑analyzed spending breakdown with insights</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(analysis.top_categories as unknown[]).map((c: unknown, idx: number) => {
                  const category = c as { category?: string; amount?: number; insight?: string };
                  const maxAmount = Math.max(...(analysis.top_categories as { amount?: number }[]).map((x) => x.amount || 0));
                  return (
                  <div key={idx} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-fg">{category.category || 'Unknown'}</span>
                      <span className="text-orange-400">${category.amount?.toFixed(2) || '0.00'}</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2">
                      <div className="gradient-core-accent h-2 rounded-full" style={{ width: `${((category.amount || 0) / maxAmount) * 100}%` }} />
                    </div>
                    {category.insight && <p className="text-sm text-muted">{String(category.insight)}</p>}
                  </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ) : null}

      {budget ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          {(() => {
            const budgetData = budget as {
              generated_at?: string;
              next_generation?: string;
              total_budget?: number;
              savings_target?: number;
              emergency_fund_target?: number;
              categories?: Record<string, number>;
              location_adjustments?: { reason?: string };
            };
            return (
          <Card className="neon-glass">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-fg">Current AI Budget</CardTitle>
                  <p className="text-muted">Generated on {budgetData.generated_at ? new Date(budgetData.generated_at).toLocaleDateString() : 'N/A'}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted">Next update due</p>
                  <p className="text-fg">{budgetData.next_generation ? new Date(budgetData.next_generation).toLocaleDateString() : 'N/A'}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 surface rounded-lg">
                  <DollarSign className="w-6 h-6 text-green-500 mx-auto mb-2" />
                  <p className="text-lg text-fg">${budgetData.total_budget?.toLocaleString() || '0'}</p>
                  <p className="text-sm text-muted">Monthly Budget</p>
                </div>
                <div className="text-center p-4 surface rounded-lg">
                  <Target className="w-6 h-6 text-orange-500 mx-auto mb-2" />
                  <p className="text-lg text-fg">${budgetData.savings_target?.toLocaleString() || '0'}</p>
                  <p className="text-sm text-muted">Savings Target</p>
                </div>
                <div className="text-center p-4 surface rounded-lg">
                  <Calendar className="w-6 h-6 text-blue-500 mx-auto mb-2" />
                  <p className="text-lg text-fg">${budgetData.emergency_fund_target?.toLocaleString() || '0'}</p>
                  <p className="text-sm text-muted">Emergency Fund</p>
                </div>
              </div>
              {budgetData.categories ? (
                <div className="space-y-3">
                  <h4 className="text-fg">Category Breakdown</h4>
                  {Object.entries(budgetData.categories).map(([cat, amt]) => (
                    <div key={cat as string} className="flex justify-between items-center p-3 surface rounded-lg">
                      <span className="text-fg/80">{cat}</span>
                      <span className="text-fg">${(amt as number)?.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              ) : null}
              {budgetData.location_adjustments ? (
                <div className="mt-4 p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-orange-400 mb-1">Location‑Based Adjustments</p>
                      <p className="text-sm text-fg/80">{budgetData.location_adjustments.reason || String(budgetData.location_adjustments)}</p>
                    </div>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
            );
          })()}
        </motion.div>
      ) : null}

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <Card className="neon-glass">
          <CardHeader>
            <CardTitle className="text-fg">Learning Progress</CardTitle>
            <p className="text-muted">Data points helping AI understand your finances</p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-2xl text-fg">{(insights && typeof insights === 'object' && 'data_points' in insights ? insights.data_points : 0) as number}</p>
                <p className="text-sm text-muted">Transactions</p>
              </div>
              <div className="text-center">
                <p className="text-2xl text-fg">{daysLearning}</p>
                <p className="text-sm text-muted">Days Learning</p>
              </div>
              <div className="text-center">
                <p className="text-2xl text-fg">{(analysis && 'top_categories' in analysis && Array.isArray(analysis.top_categories) ? analysis.top_categories.length : 0)}</p>
                <p className="text-sm text-muted">Categories</p>
              </div>
              <div className="text-center">
                <p className="text-2xl text-fg">{(analysis && 'patterns' in analysis && Array.isArray(analysis.patterns) ? analysis.patterns.length : 0)}</p>
                <p className="text-sm text-muted">Patterns</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}




