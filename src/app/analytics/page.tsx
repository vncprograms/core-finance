"use client";
import { AuthGuard } from "@/components/AuthGuard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { useFinancialData } from "@/hooks/useFinancialData";
import { calculateCategoryData } from "@/lib/category-calculations";
import { motion } from "framer-motion";
import Link from "next/link";
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  PieChart,
  Target,
  Activity,
  CreditCard
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell, BarChart, Bar } from "recharts";

export default function AnalyticsPage() {
  const { 
    accounts, 
    transactions, 
    loading, 
    totalBalance, 
    monthlySpending, 
    monthlyIncome 
  } = useFinancialData();

  const hasAccounts = accounts.length > 0;
  const spendingData = (() => {
    const now = new Date();
    const byKey: Record<string, { name: string; spending: number; income: number }> = {};
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      byKey[key] = {
        name: d.toLocaleDateString('en-US', { month: 'short' }),
        spending: 0,
        income: 0,
      };
    }
    const order = Object.keys(byKey).sort();
    transactions.forEach((t) => {
      const dt = new Date(t.date);
      const key = `${dt.getFullYear()}-${dt.getMonth()}`;
      if (byKey[key]) {
        if (t.amount > 0) byKey[key].spending += t.amount;
        else byKey[key].income += Math.abs(t.amount);
      }
    });
    return order.map((k) => byKey[k]);
  })();

  const { categoryData: rawCategoryData, totalSpending } = calculateCategoryData(transactions);

  function getCategoryColor(category: string): string {
    const colors: Record<string, string> = {
      'Food and Drink': '#ff6b35',
      'Transportation': '#3b82f6',
      'Shopping': '#8b5cf6',
      'Entertainment': '#f59e0b',
      'Healthcare': '#ef4444',
      'Travel': '#10b981',
      'Bills and Utilities': '#06b6d4',
      'Financial': '#a78bfa',
      'Income': '#22c55e',
      'Other': '#6b7280'
    };
    return colors[category] || '#6b7280';
  }

  const categoryDataWithPercentages = rawCategoryData
    .map(item => ({
      name: item.name,
      value: item.percentage,
      originalValue: item.originalValue,
      color: getCategoryColor(item.name)
    }))
    .slice(0, 6);

  const savingsRate = monthlyIncome > 0 ? Math.max(0, ((monthlyIncome - monthlySpending) / monthlyIncome) * 100) : 0;

  if (loading) {
    return (
      <div className="min-h-screen p-6">
        <div className="mx-auto max-w-7xl">
          <div className="neon-glass p-8" style={{
            background: `
              radial-gradient(120% 120% at 10% 10%, rgba(59,130,246,0.2), transparent 60%),
              radial-gradient(120% 120% at 90% 10%, rgba(96,165,250,0.15), transparent 60%),
              radial-gradient(120% 120% at 50% 90%, rgba(0,0,0,0.3), transparent 70%),
              linear-gradient(135deg, rgba(10,10,10,0.7) 0%, rgba(26,26,26,0.5) 50%, rgba(15,15,15,0.8) 100%)
            `,
            backdropFilter: 'blur(25px)',
            WebkitBackdropFilter: 'blur(25px)',
            border: '1px solid rgba(59, 130, 246, 0.4)',
            borderRadius: '20px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(59,130,246,0.2), inset 0 1px 0 rgba(255,255,255,0.15), 0 0 40px rgba(59,130,246,0.2)'
          }}>
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-white/70">Loading analytics...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AuthGuard>
      <div className="min-h-screen p-6">
        <div className="mx-auto max-w-7xl">
          <div className="neon-glass p-8" style={{
            background: `
              radial-gradient(120% 120% at 10% 10%, rgba(59,130,246,0.2), transparent 60%),
              radial-gradient(120% 120% at 90% 10%, rgba(96,165,250,0.15), transparent 60%),
              radial-gradient(120% 120% at 50% 90%, rgba(0,0,0,0.3), transparent 70%),
              linear-gradient(135deg, rgba(10,10,10,0.7) 0%, rgba(26,26,26,0.5) 50%, rgba(15,15,15,0.8) 100%)
            `,
            backdropFilter: 'blur(25px)',
            WebkitBackdropFilter: 'blur(25px)',
            border: '1px solid rgba(59, 130, 246, 0.4)',
            borderRadius: '20px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(59,130,246,0.2), inset 0 1px 0 rgba(255,255,255,0.15), 0 0 40px rgba(59,130,246,0.2)'
          }}>
            <div className="space-y-8">
              {}
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-between items-start mb-8"
              >
                <div>
                  <h1 className="text-4xl font-bold text-white mb-3">Analytics</h1>
                  <p className="text-white/90 text-lg">Detailed insights into your financial patterns</p>
                </div>
              </motion.div>

              {}
              {!hasAccounts && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-8 p-6 rounded-xl border border-blue-500/30 bg-blue-500/10"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                      <CreditCard className="w-6 h-6 text-blue-400" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-white font-semibold mb-1">No accounts connected</h3>
                      <p className="text-white/70 text-sm">Connect a bank account to see spending trends, category breakdowns, and insights based on your transactions.</p>
                    </div>
                    <Link
                      href="/accounts"
                      className="flex-shrink-0 px-5 py-2.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium text-sm transition-colors"
                    >
                      Connect account
                    </Link>
                  </div>
                </motion.div>
              )}

              {}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {[
                  { 
                    title: "Total Balance", 
                    value: `$${totalBalance.toLocaleString()}`, 
                    change: hasAccounts ? null : "—",
                    trend: "up" as const,
                    icon: DollarSign,
                    color: "text-green-400"
                  },
                  { 
                    title: "Monthly Income", 
                    value: `$${monthlyIncome.toLocaleString()}`, 
                    change: hasAccounts ? null : "—",
                    trend: "up" as const,
                    icon: TrendingUp,
                    color: "text-blue-400"
                  },
                  { 
                    title: "Monthly Expenses", 
                    value: `$${monthlySpending.toLocaleString()}`, 
                    change: hasAccounts ? null : "—",
                    trend: "down" as const,
                    icon: TrendingDown,
                    color: "text-red-400"
                  },
                  { 
                    title: "Savings Rate", 
                    value: `${savingsRate.toFixed(1)}%`, 
                    change: hasAccounts ? null : "—",
                    trend: "up" as const,
                    icon: Target,
                    color: "text-purple-400"
                  },
                ].map((kpi, index) => {
                  const IconComponent = kpi.icon;
                  return (
                    <motion.div
                      key={kpi.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ y: -5, transition: { duration: 0.2 } }}
                    >
                      <Card className="neon-glass p-6 hover:shadow-2xl transition-all duration-300">
                        <CardContent className="!p-0">
                          <div className="flex items-center justify-between mb-6">
                            <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                              kpi.color.includes('green') ? 'bg-green-500/20' :
                              kpi.color.includes('blue') ? 'bg-blue-500/20' :
                              kpi.color.includes('red') ? 'bg-red-500/20' : 'bg-purple-500/20'
                            }`}>
                              <IconComponent className={`w-7 h-7 ${kpi.color}`} />
                            </div>
                            {kpi.change != null && (
                              <div className={`text-xs font-semibold px-3 py-1 rounded-full ${
                                kpi.trend === 'up' 
                                  ? 'bg-green-500/20 text-green-400' 
                                  : 'bg-red-500/20 text-red-400'
                              }`}>
                                {kpi.change}
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="text-xl font-semibold text-white mb-0.5">{kpi.value}</p>
                            <p className="text-xs text-white/35">{kpi.title}</p>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>

              {}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                {}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <Card className="neon-glass p-8 hover:shadow-2xl transition-all duration-300">
                    <CardHeader className="!p-0 mb-8">
                      <CardTitle className="text-white text-xl font-bold flex items-center gap-3">
                        <BarChart3 className="w-6 h-6 text-blue-400" />
                        Spending vs Income Trend
                      </CardTitle>
                      <p className="text-white/90 text-base mt-2">Monthly comparison over the last 12 months</p>
                    </CardHeader>
                    <CardContent className="!p-0">
                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={spendingData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.15)" />
                            <XAxis 
                              dataKey="name" 
                              stroke="rgba(255,255,255,0.8)"
                              fontSize={14}
                              fontWeight={500}
                            />
                            <YAxis 
                              stroke="rgba(255,255,255,0.8)"
                              fontSize={14}
                              fontWeight={500}
                              tickFormatter={(value) => `$${(value / 1000).toFixed(1)}k`}
                            />
                            <Tooltip 
                              contentStyle={{
                                backgroundColor: 'rgba(20,24,31,0.98)',
                                border: '1px solid rgba(59,130,246,0.4)',
                                borderRadius: '12px',
                                color: 'white',
                                fontSize: '14px',
                                fontWeight: '500'
                              }}
                              formatter={(value, name) => [
                                `$${Number(value).toLocaleString()}`, 
                                name === 'spending' ? 'Spending' : 'Income'
                              ]}
                              labelFormatter={(label) => `${label} 2025`}
                            />
                            <Line 
                              type="monotone" 
                              dataKey="spending" 
                              stroke="#ef4444" 
                              strokeWidth={4}
                              dot={{ fill: '#ef4444', strokeWidth: 3, r: 6 }}
                              activeDot={{ r: 8, stroke: '#ef4444', strokeWidth: 3 }}
                            />
                            <Line 
                              type="monotone" 
                              dataKey="income" 
                              stroke="#10b981" 
                              strokeWidth={4}
                              dot={{ fill: '#10b981', strokeWidth: 3, r: 6 }}
                              activeDot={{ r: 8, stroke: '#10b981', strokeWidth: 3 }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                {}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <Card className="neon-glass p-8 hover:shadow-2xl transition-all duration-300">
                    <CardHeader className="!p-0 mb-8">
                      <CardTitle className="text-white text-xl font-bold flex items-center gap-3">
                        <PieChart className="w-6 h-6 text-blue-400" />
                        Spending Categories
                      </CardTitle>
                      <p className="text-white/90 text-base mt-2">Breakdown by category</p>
                    </CardHeader>
                    <CardContent className="!p-0">
                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <RechartsPieChart>
                            <Pie
                              data={categoryDataWithPercentages}
                              cx="50%"
                              cy="50%"
                              innerRadius={70}
                              outerRadius={120}
                              paddingAngle={3}
                              dataKey="value"
                            >
                              {categoryDataWithPercentages.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip 
                              contentStyle={{
                                backgroundColor: 'rgba(20,24,31,0.98)',
                                border: '1px solid rgba(59,130,246,0.4)',
                                borderRadius: '12px',
                                color: 'white',
                                fontSize: '14px',
                                fontWeight: '500'
                              }}
                            />
                          </RechartsPieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="mt-6 space-y-3">
                        {categoryDataWithPercentages.length > 0 ? (
                          categoryDataWithPercentages.map((category, index) => (
                            <div key={index} className="flex items-center justify-between text-sm">
                              <div className="flex items-center gap-3">
                                <div 
                                  className="w-4 h-4 rounded-full" 
                                  style={{ backgroundColor: category.color }}
                                />
                                <span className="text-white font-medium">{category.name}</span>
                              </div>
                              <span className="text-white/90 font-semibold">{category.value.toFixed(1)}%</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-4">
                            <p className="text-white/70 text-sm">No spending data available</p>
                            <p className="text-white/50 text-xs mt-1">Connect bank accounts to see categorized spending</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="mb-12"
              >
                <Card className="neon-glass p-8 hover:shadow-2xl transition-all duration-300">
                  <CardHeader className="!p-0 mb-8">
                    <CardTitle className="text-white text-2xl font-bold flex items-center gap-3">
                      <Activity className="w-7 h-7 text-blue-400" />
                      Financial Insights
                    </CardTitle>
                    <p className="text-white/90 text-lg mt-2">AI-powered analysis of your financial patterns</p>
                  </CardHeader>
                  <CardContent className="!p-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <h3 className="text-white font-semibold text-lg">Spending Analysis</h3>
                        <div className="space-y-3">
                          <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                            <p className="text-green-300 text-sm font-medium">✓ Good News</p>
                            <p className="text-white/90 text-sm mt-1">
                              {monthlyIncome > 0
                                ? (savingsRate >= 20
                                  ? `Your savings rate of ${savingsRate.toFixed(1)}% is above the recommended 20% threshold.`
                                  : `Your savings rate is ${savingsRate.toFixed(1)}%. Aim for 20% or more.`)
                                : 'Connect accounts to see your savings rate.'}
                            </p>
                          </div>
                          <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                            <p className="text-blue-300 text-sm font-medium">💡 Insight</p>
                            <p className="text-white/90 text-sm mt-1">
                              {monthlyIncome > 0
                                ? `Your monthly expenses are ${((monthlySpending / monthlyIncome) * 100).toFixed(1)}% of your income.`
                                : 'Connect accounts and add transactions to see your expense-to-income ratio.'}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-white font-semibold text-lg">Recommendations</h3>
                        <div className="space-y-3">
                          <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                            <p className="text-yellow-300 text-sm font-medium">🎯 Goal</p>
                            <p className="text-white/90 text-sm mt-1">
                              Consider increasing your emergency fund to cover 6 months of expenses.
                            </p>
                          </div>
                          <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                            <p className="text-purple-300 text-sm font-medium">📈 Growth</p>
                            <p className="text-white/90 text-sm mt-1">
                              Your financial health score is improving month over month.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}