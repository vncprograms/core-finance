"use client";
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import {
  Brain,
  TrendingUp,
  AlertTriangle,
  Calendar,
  CreditCard,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Lightbulb,
  BarChart3,
  Sparkles,
  X,
} from "lucide-react";
import { CompactChatInput } from "@/components/ui/bolt-style-chat";

interface SeasonalPattern {
  category: string;
  peakMonths: string[];
  lowMonths: string[];
  averageMonthly: number;
  peakAverage: number;
  lowAverage: number;
  variabilityScore: number;
  insight: string;
}

interface ChronicIssue {
  category: string;
  monthsOverBudget: number;
  totalMonths: number;
  averageOverage: number;
  streak: number;
  recommendation: string;
  severity: 'mild' | 'moderate' | 'severe';
}

interface Recommendation {
  type: string;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionable: boolean;
}

interface IntelligenceData {
  seasonal: {
    patterns: SeasonalPattern[];
    monthsAnalyzed: number;
    insufficient: boolean;
  };
  chronicOverspend: ChronicIssue[];
  recommendations: Recommendation[];
  dataPoints: {
    transactionsAnalyzed: number;
    budgetMonthsAnalyzed: number;
    categoriesTracked: number;
  };
}

export function BudgetIntelligencePanel() {
  const { session } = useAuth();
  const [data, setData] = useState<IntelligenceData | null>(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAIChat, setShowAIChat] = useState(false);

  const fetchIntelligence = useCallback(async () => {
    if (!session?.access_token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/budgets/intelligence', {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (!res.ok) throw new Error('Failed to fetch intelligence data');
      const result: IntelligenceData = await res.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [session?.access_token]);

  const handleAISend = useCallback(async (message: string) => {
    if (!session?.access_token) return;
    
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}` 
        },
        body: JSON.stringify({ 
          message,
          context: 'budget_intelligence',
          data: {
            recommendations: data?.recommendations || [],
            seasonalPatterns: data?.seasonal.patterns || [],
            chronicOverspend: data?.chronicOverspend || [],
            dataPoints: data?.dataPoints
          }
        })
      });
      
      if (!res.ok) throw new Error('Failed to send message');
      const result = await res.json();
      console.log('AI Response:', result);
    } catch (err) {
      console.error('AI Chat Error:', err);
    }
  }, [session?.access_token, data]);

  useEffect(() => {
    fetchIntelligence();
  }, [fetchIntelligence]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
        <div className="flex items-center gap-3">
          <RefreshCw className="w-5 h-5 text-violet-400 animate-spin" />
          <span className="text-white/50 text-sm">Analyzing spending patterns...</span>
        </div>
      </div>
    );
  }

  if (error || !data) return null;

  const hasContent = data.recommendations.length > 0 || data.seasonal.patterns.length > 0 || data.chronicOverspend.length > 0;
  if (!hasContent) return null;

  const highPriorityCount = data.recommendations.filter(r => r.priority === 'high').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-violet-500/20 bg-violet-500/[0.03] overflow-hidden"
    >
      {}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-5 hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-violet-500/10 flex items-center justify-center">
            <Brain className="w-5 h-5 text-violet-400" />
          </div>
          <div className="text-left">
            <h3 className="text-white font-medium text-sm">Budget Intelligence</h3>
            <p className="text-white/40 text-xs">
              {data.recommendations.length} recommendation{data.recommendations.length !== 1 ? 's' : ''}
              {highPriorityCount > 0 && (
                <span className="text-amber-400 ml-1">• {highPriorityCount} high priority</span>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAIChat(true)}
            className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium bg-violet-500/10 hover:bg-violet-500/20 text-violet-400 hover:text-violet-300 transition-all duration-200"
          >
            <Sparkles className="w-3 h-3" />
            <span>Ask Core AI</span>
          </button>
          <span className="text-white/20 text-xs">{data.dataPoints.transactionsAnalyzed} txns analyzed</span>
          {expanded ? <ChevronUp className="w-4 h-4 text-white/30" /> : <ChevronDown className="w-4 h-4 text-white/30" />}
        </div>
      </button>

      {}
      {expanded && (
        <div className="px-5 pb-5 space-y-5 border-t border-white/[0.04]">
          {}
          {data.recommendations.length > 0 && (
            <div className="pt-4">
              <p className="text-white/50 text-xs uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Lightbulb className="w-3 h-3" />
                Recommendations
              </p>
              <div className="space-y-2">
                {data.recommendations.map((rec, i) => (
                  <div key={i} className={`p-3 rounded-xl border ${
                    rec.priority === 'high'
                      ? 'bg-amber-500/[0.04] border-amber-500/15'
                      : rec.priority === 'medium'
                      ? 'bg-blue-500/[0.04] border-blue-500/15'
                      : 'bg-white/[0.02] border-white/[0.06]'
                  }`}>
                    <div className="flex items-start gap-2">
                      <span className={`text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded mt-0.5 ${
                        rec.priority === 'high' ? 'bg-amber-500/15 text-amber-400' :
                        rec.priority === 'medium' ? 'bg-blue-500/15 text-blue-400' :
                        'bg-white/[0.06] text-white/40'
                      }`}>
                        {rec.priority}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium">{rec.title}</p>
                        <p className="text-white/40 text-xs mt-1">{rec.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {}
          {data.seasonal.patterns.length > 0 && (
            <div>
              <p className="text-white/50 text-xs uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Calendar className="w-3 h-3" />
                Seasonal Patterns
              </p>
              <div className="space-y-2">
                {data.seasonal.patterns.slice(0, 4).map((p, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                    <BarChart3 className="w-4 h-4 text-violet-400 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm">{p.category}</p>
                      <p className="text-white/35 text-xs truncate">{p.insight}</p>
                    </div>
                    <span className="text-white/30 text-xs shrink-0">
                      ±{Math.round(p.variabilityScore * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {}
          {data.chronicOverspend.length > 0 && (
            <div>
              <p className="text-white/50 text-xs uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <AlertTriangle className="w-3 h-3" />
                Chronic Overspend
              </p>
              <div className="space-y-2">
                {data.chronicOverspend.map((issue, i) => (
                  <div key={i} className={`p-3 rounded-xl border ${
                    issue.severity === 'severe' ? 'bg-red-500/[0.04] border-red-500/15' :
                    issue.severity === 'moderate' ? 'bg-amber-500/[0.04] border-amber-500/15' :
                    'bg-white/[0.02] border-white/[0.06]'
                  }`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white text-sm font-medium">{issue.category}</span>
                      <span className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${
                        issue.severity === 'severe' ? 'bg-red-500/15 text-red-400' :
                        issue.severity === 'moderate' ? 'bg-amber-500/15 text-amber-400' :
                        'bg-white/[0.06] text-white/40'
                      }`}>
                        {issue.severity}
                      </span>
                    </div>
                    <p className="text-white/35 text-xs">
                      Over budget {issue.monthsOverBudget}/{issue.totalMonths} months
                      {issue.streak > 0 && ` • ${issue.streak} month streak`}
                      {` • avg $${issue.averageOverage} over`}
                    </p>
                    <p className="text-white/50 text-xs mt-1.5 italic">{issue.recommendation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {}
      {showAIChat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowAIChat(false)}>
          <div className="w-full max-w-2xl bg-[#0a0a0f] rounded-2xl border border-white/[0.06] shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            {}
            <div className="flex items-center justify-between p-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-violet-600 to-blue-600 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">Core AI</h2>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[10px] text-white/40">Online</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowAIChat(false)}
                className="p-2 hover:bg-white/[0.06] rounded-lg transition-colors"
              >
                <X className="w-4 h-4 text-white/40 hover:text-white/70" />
              </button>
            </div>
            
            {}
            <div className="p-6">
              <div className="mb-4">
                <h3 className="text-white font-medium mb-2">Budget Intelligence Assistant</h3>
                <p className="text-white/60 text-sm">
                  Ask me anything about your budget recommendations, spending patterns, and financial insights.
                </p>
              </div>
              
              {}
              {(data?.recommendations.length > 0 || data?.seasonal.patterns.length > 0 || data?.chronicOverspend.length > 0) && (
                <div className="mb-4 p-3 rounded-lg bg-white/[0.02] border border-white/[0.06]">
                  <p className="text-white/50 text-xs mb-2">Available Context:</p>
                  <div className="flex flex-wrap gap-2">
                    {data?.recommendations.length > 0 && (
                      <span className="px-2 py-1 bg-violet-500/10 text-violet-400 text-xs rounded-full">
                        {data.recommendations.length} Recommendations
                      </span>
                    )}
                    {data?.seasonal.patterns.length > 0 && (
                      <span className="px-2 py-1 bg-blue-500/10 text-blue-400 text-xs rounded-full">
                        {data.seasonal.patterns.length} Seasonal Patterns
                      </span>
                    )}
                    {data?.chronicOverspend.length > 0 && (
                      <span className="px-2 py-1 bg-amber-500/10 text-amber-400 text-xs rounded-full">
                        {data.chronicOverspend.length} Chronic Issues
                      </span>
                    )}
                  </div>
                </div>
              )}
              
              {}
              <CompactChatInput 
                onSend={handleAISend}
                placeholder="Ask Core AI about your budget recommendations..."
              />
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
