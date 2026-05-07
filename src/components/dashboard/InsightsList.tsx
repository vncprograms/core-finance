"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { 
  Lightbulb, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle,
  CheckCircle,
  Info
} from 'lucide-react';

interface Insight {
  id: string;
  title: string;
  description: string;
  type: 'positive' | 'negative' | 'neutral' | 'warning';
  action?: string;
  onAction?: () => void;
}

interface InsightsListProps {
  insights: Insight[];
  onViewAll?: () => void;
}

export function InsightsList({ insights, onViewAll }: InsightsListProps) {
  const getInsightIcon = (type: Insight['type']) => {
    switch (type) {
      case 'positive':
        return CheckCircle;
      case 'negative':
        return TrendingDown;
      case 'warning':
        return AlertTriangle;
      default:
        return Info;
    }
  };

  const getInsightColor = (type: Insight['type']) => {
    switch (type) {
      case 'positive':
        return 'text-emerald-400 bg-emerald-500/10';
      case 'negative':
        return 'text-red-400 bg-red-500/10';
      case 'warning':
        return 'text-amber-400 bg-amber-500/10';
      default:
        return 'text-blue-400 bg-blue-500/10';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      className="mb-8"
    >
      <Card className="!p-5 sm:!p-6">
        <CardHeader className="!p-0 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <Lightbulb className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <CardTitle className="!text-white !text-base !font-semibold">AI Insights</CardTitle>
              <p className="text-white/30 text-xs mt-0.5">Based on your spending patterns</p>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="!p-0">
          <div className="space-y-2.5">
            {insights.length > 0 ? (
              insights.slice(0, 3).map((insight, index) => {
                const IconComponent = getInsightIcon(insight.type);
                return (
                  <motion.div
                    key={insight.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.08 }}
                    className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:border-white/[0.08] transition-all duration-200"
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${getInsightColor(insight.type)}`}>
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white text-sm font-medium mb-0.5">{insight.title}</h3>
                      <p className="text-white/40 text-xs leading-relaxed">{insight.description}</p>
                      {insight.action && (
                        <button
                          onClick={insight.onAction}
                          className="mt-1.5 text-blue-400 hover:text-blue-300 text-xs font-medium transition-colors"
                        >
                          {insight.action} →
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <div className="text-center py-8">
                <div className="w-10 h-10 bg-white/[0.04] rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Lightbulb className="w-5 h-5 text-white/25" />
                </div>
                <p className="text-white/50 text-sm mb-1">No insights yet</p>
                <p className="text-white/25 text-xs">
                  Connect accounts to get personalized insights
                </p>
              </div>
            )}
          </div>
          
          {insights.length > 3 && (
            <div className="mt-4 text-center">
              <button
                onClick={onViewAll}
                className="text-blue-400 hover:text-blue-300 text-xs font-medium transition-colors"
              >
                View all ({insights.length - 3} more)
              </button>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

