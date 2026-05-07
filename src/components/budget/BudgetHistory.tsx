"use client";
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { TrendingUp, TrendingDown, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

interface BudgetHistoryData {
  month: string;
  totalBudgeted: number;
  totalSpent: number;
  totalRemaining: number;
}

export function BudgetHistory() {
  const { session } = useAuth();
  const [history, setHistory] = useState<BudgetHistoryData[]>([]);
  const [loading, setLoading] = useState(false);
  const [monthsToShow, setMonthsToShow] = useState(6);

  useEffect(() => {
    fetchHistory();
  }, [monthsToShow, session]);

  const fetchHistory = async () => {
    if (!session?.access_token) return;
    
    setLoading(true);
    try {
      const months: BudgetHistoryData[] = [];
      const today = new Date();
      
      for (let i = 0; i < monthsToShow; i++) {
        const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const month = date.toISOString().slice(0, 7);
        
        const response = await fetch(`/api/budgets?month=${month}`, {
          headers: {
            'Authorization': `Bearer ${session.access_token}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          const budgets = data.budgets || [];
          const totalBudgeted = budgets.reduce((sum: number, b: any) => sum + b.limit, 0);
          const totalSpent = budgets.reduce((sum: number, b: any) => sum + b.spent, 0);
          
          months.push({
            month,
            totalBudgeted,
            totalSpent,
            totalRemaining: totalBudgeted - totalSpent
          });
        }
      }
      
      setHistory(months.reverse());
    } catch (error) {
      console.error('Error fetching budget history:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatMonth = (month: string) => {
    const date = new Date(month + '-01');
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const getTrend = (index: number) => {
    if (index === 0) return null;
    const current = history[index];
    const previous = history[index - 1];
    const diff = current.totalSpent - previous.totalSpent;
    return diff;
  };

  if (loading && history.length === 0) {
    return (
      <Card className="neon-glass">
        <CardContent className="p-6">
          <div className="text-center text-white/70">Loading budget history...</div>
        </CardContent>
      </Card>
    );
  }

  if (history.length === 0) return null;

  return (
    <Card className="neon-glass">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-white flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Budget History
          </CardTitle>
          <div className="flex gap-2">
            <Button
              onClick={() => setMonthsToShow(Math.max(3, monthsToShow - 3))}
              variant="secondary"
              className="px-2 py-1 bg-white/5 border-white/20 text-white hover:bg-white/10"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              onClick={() => setMonthsToShow(Math.min(12, monthsToShow + 3))}
              variant="secondary"
              className="px-2 py-1 bg-white/5 border-white/20 text-white hover:bg-white/10"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {history.map((monthData, index) => {
            const trend = getTrend(index);
            const percentage = monthData.totalBudgeted > 0 
              ? (monthData.totalSpent / monthData.totalBudgeted) * 100 
              : 0;
            
            return (
              <motion.div
                key={monthData.month}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="neon-glass p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <h4 className="text-white font-semibold">{formatMonth(monthData.month)}</h4>
                    {trend !== null && (
                      <div className={`flex items-center gap-1 text-xs ${
                        trend > 0 ? 'text-red-400' : 'text-green-400'
                      }`}>
                        {trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {Math.abs(trend).toFixed(0)}
                      </div>
                    )}
                  </div>
                  <span className={`text-sm font-semibold ${
                    percentage > 100 ? 'text-red-400' : percentage > 80 ? 'text-yellow-400' : 'text-green-400'
                  }`}>
                    {percentage.toFixed(0)}%
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <div className="text-white/70">Budgeted</div>
                    <div className="text-white font-semibold">${monthData.totalBudgeted.toFixed(2)}</div>
                  </div>
                  <div>
                    <div className="text-white/70">Spent</div>
                    <div className="text-white font-semibold">${monthData.totalSpent.toFixed(2)}</div>
                  </div>
                  <div>
                    <div className="text-white/70">Remaining</div>
                    <div className={`font-semibold ${
                      monthData.totalRemaining >= 0 ? 'text-green-400' : 'text-red-400'
                    }`}>
                      ${monthData.totalRemaining.toFixed(2)}
                    </div>
                  </div>
                </div>
                <div className="mt-2 w-full bg-white/10 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      percentage > 100 ? 'bg-red-400' : 
                      percentage > 80 ? 'bg-yellow-400' : 'bg-green-400'
                    }`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

