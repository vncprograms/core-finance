"use client";
import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useFinancialData } from "@/hooks/useFinancialData";
import { usePersonalizedBudgeting } from "@/contexts/PersonalizedBudgetingContext";
import { calculateCategoryData } from "@/lib/category-calculations";
import { 
  Brain, 
  Target, 
  Lightbulb, 
  RefreshCw, 
  DollarSign, 
  Wallet,
  CreditCard,
  PiggyBank,
  BarChart3,
  PieChart,
  Activity,
  MapPin,
  Settings
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell } from "recharts";



export function EnhancedDashboard() {
  const { 
    accounts, 
    transactions, 
    loading, 
    totalBalance, 
    monthlySpending, 
    monthlyIncome, 
    refreshData 
  } = useFinancialData();

  const { 
    userProfile, 
    personalizedBudget, 
    budgetInsights, 
    optimalSavingsRate,
    locationData 
  } = usePersonalizedBudgeting();



  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const savingsRate = monthlyIncome > 0 ? Math.max(0, Math.min(100, ((monthlyIncome - monthlySpending) / monthlyIncome) * 100)) : 0;


  const kpiData = [
    { 
      title: "Total Balance", 
      value: formatCurrency(totalBalance), 
      change: totalBalance > 0 ? "+0.0%" : "N/A",
      trend: "up",
      icon: Wallet,
      color: "text-green-400"
    },
    { 
      title: "Monthly Income", 
      value: formatCurrency(monthlyIncome), 
      change: monthlyIncome > 0 ? "+0.0%" : "N/A",
      trend: "up",
      icon: DollarSign,
      color: "text-blue-400"
    },
    { 
      title: "Monthly Expenses", 
      value: formatCurrency(monthlySpending), 
      change: monthlySpending > 0 ? "+0.0%" : "N/A",
      trend: "down",
      icon: CreditCard,
      color: "text-red-400"
    },
    { 
      title: "Savings Rate", 
      value: formatPercentage(savingsRate), 
      change: savingsRate > 0 ? "+0.0%" : "N/A",
      trend: "up",
      icon: PiggyBank,
      color: "text-purple-400"
    },
  ];

  const generateSpendingData = () => {
    const now = new Date();
    const spendingData = [];
    
    const baseSpending = 2500;
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = date.toLocaleDateString('en-US', { month: 'short' });
      
      let variation = 0;
      const month = date.getMonth();
      
      if (month === 11) variation = 0.3; // December (holidays)
      else if (month === 0) variation = 0.15; // January (post-holiday)
      else if (month === 6) variation = 0.1; // July (summer)
      else if (month === 7) variation = 0.05; // August (vacation)
      else variation = (Math.random() - 0.5) * 0.4; // Random variation
      
      const randomFactor = 0.8 + Math.random() * 0.4; // 80% to 120% of base
      const amount = Math.round(baseSpending * (1 + variation) * randomFactor);
      
      spendingData.push({
        name: monthName,
        amount: amount
      });
    }
    
    return spendingData;
  };

  const spendingData = generateSpendingData();

  const { categoryData: categoryDataRaw, totalSpending } = calculateCategoryData(transactions);
  
  console.log('Dashboard - Category data from shared function:', categoryDataRaw);
  console.log('Dashboard - Total spending:', totalSpending);

  const categoryDataWithPercentages = categoryDataRaw
    .map(item => ({
      name: item.name,
      value: item.percentage, // Use percentage from shared function (for pie chart)
      originalValue: item.originalValue, // Keep dollar amount for display
      color: getCategoryColor(item.name)
    }))
    .slice(0, 6); // Show top 6 categories to avoid clutter

  function getCategoryColor(category: string): string {
    const categoryColors: Record<string, string> = {
      'Food and Drink': '#ff6b35',
      'Transportation': '#3b82f6',
      'Shopping': '#8b5cf6',
      'Entertainment': '#f59e0b',
      'Healthcare': '#ef4444',
      'Travel': '#10b981',
      'Income': '#22c55e',
      'Other': '#6b7280'
    };
    
    return categoryColors[category] || '#ff6b35';
  }

  console.log('Dashboard state:', { loading, accountsCount: accounts.length, transactionsCount: transactions.length });
  console.log('Sample transactions:', transactions.slice(0, 5).map(t => ({ 
    name: t.name, 
    category: t.category, 
    amount: t.amount 
  })));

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
          <p className="text-white/70">Loading your financial data...</p>
        </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!loading && accounts.length === 0) {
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
            <div className="space-y-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-start mb-8"
        >
          <div>
            <h1 className="text-4xl font-bold text-white mb-3">Welcome back!</h1>
            <p className="text-white/90 text-lg">Connect your bank accounts to see your financial overview</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {}
          <div className="neon-glass p-6">
            <div className="mb-4">
              <h3 className="text-white/60 text-sm font-medium uppercase tracking-wide mb-2">NET WORTH</h3>
              <div className="text-3xl font-normal text-white">$0</div>
              <div className="text-green-400 text-sm">+0.0%</div>
            </div>
            <div className="h-32 bg-white/5 rounded-lg flex items-center justify-center">
              <div className="text-white/30 text-sm">No data available</div>
            </div>
          </div>

          {}
          <div className="neon-glass p-6">
            <div className="mb-4">
              <h3 className="text-white/60 text-sm font-medium uppercase tracking-wide mb-2">SPEND LAST 7D</h3>
              <div className="text-3xl font-normal text-white">$0</div>
            </div>
            <div className="h-32 bg-white/5 rounded-lg flex items-center justify-center">
              <div className="text-white/30 text-sm">No data available</div>
            </div>
          </div>
        </div>

        <div className="text-center py-8">
          <a 
            href="/accounts" 
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-lg transition-all duration-200 border border-white/20"
          >
            <CreditCard className="w-4 h-4" />
            Connect Bank Account
          </a>
        </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const netWorth = totalBalance;

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
  
  const sevenDaySpending = transactions
    .filter(t => t.amount > 0 && new Date(t.date) >= sevenDaysAgo)
    .reduce((sum, t) => sum + t.amount, 0);
  
  const prevPeriodIncome = transactions
    .filter(t => t.amount < 0 && new Date(t.date) >= fourteenDaysAgo && new Date(t.date) < sevenDaysAgo)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const prevPeriodExpenses = transactions
    .filter(t => t.amount > 0 && new Date(t.date) >= fourteenDaysAgo && new Date(t.date) < sevenDaysAgo)
    .reduce((sum, t) => sum + t.amount, 0);
  const currPeriodIncome = transactions
    .filter(t => t.amount < 0 && new Date(t.date) >= sevenDaysAgo)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const currPeriodExpenses = transactions
    .filter(t => t.amount > 0 && new Date(t.date) >= sevenDaysAgo)
    .reduce((sum, t) => sum + t.amount, 0);
  
  const prevNetFlow = prevPeriodIncome - prevPeriodExpenses;
  const currNetFlow = currPeriodIncome - currPeriodExpenses;
  const netWorthChange = prevNetFlow !== 0 ? ((currNetFlow - prevNetFlow) / Math.abs(prevNetFlow)) * 100 : 0;

  return (
    <div className="min-h-screen p-6">
      <div className="mx-auto max-w-7xl">
        <div className="space-y-6">
          {}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }}
            className="neon-glass p-8" style={{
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
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-white mb-3">Welcome back!</h1>
              <p className="text-white/90 text-lg">
                {accounts.length > 0 
                  ? "Here's your financial overview" 
                  : "Connect your bank accounts to see your financial overview"
                }
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {}
              <div className="neon-glass p-6" style={{
                background: `
                  radial-gradient(120% 120% at 10% 10%, rgba(59,130,246,0.1), transparent 60%),
                  linear-gradient(135deg, rgba(10,10,10,0.7) 0%, rgba(26,26,26,0.5) 50%, rgba(15,15,15,0.8) 100%)
                `,
                backdropFilter: 'blur(15px)',
                WebkitBackdropFilter: 'blur(15px)',
                border: '1px solid rgba(59, 130, 246, 0.2)',
                borderRadius: '16px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)'
              }}>
                <div className="mb-4">
                  <h3 className="text-white/60 text-sm font-medium uppercase tracking-wide mb-2">NET WORTH</h3>
                  <div className="text-3xl font-normal text-white">{formatCurrency(netWorth)}</div>
                  <div className="text-green-400 text-sm">+{netWorthChange.toFixed(1)}%</div>
                </div>
                <div className="bg-white/5 rounded-lg p-4 text-center">
                  {accounts.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-white/70 text-sm">Total Accounts: {accounts.length}</p>
                      <p className="text-white/70 text-sm">Last Updated: {new Date().toLocaleDateString()}</p>
                    </div>
                  ) : (
                    <p className="text-white/50 text-sm">No data available</p>
                  )}
                </div>
              </div>

              {}
              <div className="neon-glass p-6" style={{
                background: `
                  radial-gradient(120% 120% at 10% 10%, rgba(59,130,246,0.1), transparent 60%),
                  linear-gradient(135deg, rgba(10,10,10,0.7) 0%, rgba(26,26,26,0.5) 50%, rgba(15,15,15,0.8) 100%)
                `,
                backdropFilter: 'blur(15px)',
                WebkitBackdropFilter: 'blur(15px)',
                border: '1px solid rgba(59, 130, 246, 0.2)',
                borderRadius: '16px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)'
              }}>
                <div className="mb-4">
                  <h3 className="text-white/60 text-sm font-medium uppercase tracking-wide mb-2">SPEND LAST 7D</h3>
                  <div className="text-3xl font-normal text-white">${sevenDaySpending.toFixed(2)}</div>
                </div>
                <div className="bg-white/5 rounded-lg p-4 text-center">
                  {transactions.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-white/70 text-sm">Transactions: {transactions.length}</p>
                      <p className="text-white/70 text-sm">Avg per day: ${(sevenDaySpending / 7).toFixed(2)}</p>
                    </div>
                  ) : (
                    <p className="text-white/50 text-sm">No data available</p>
                  )}
                </div>
              </div>
            </div>

            {accounts.length === 0 && (
              <div className="text-center mt-8">
                <a 
                  href="/accounts" 
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-lg transition-all duration-200 border border-white/20"
                >
                  <CreditCard className="w-4 h-4" />
                  Connect Bank Account
                </a>
              </div>
            )}
          </motion.div>

          <div className="space-y-8">
      {}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-start mb-8"
      >
        <div>
          <h1 className="text-3xl font-normal text-white mb-2">Hello, Vince</h1>
          <p className="text-white/60 text-sm">Here&apos;s your financial overview for today</p>
        </div>
              <div className="flex gap-3">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button 
                    onClick={refreshData}
                    className="gradient-core-accent text-white font-semibold px-6 py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh Data
                  </Button>
                </motion.div>
              </div>
      </motion.div>

      {}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {kpiData.map((kpi, index) => {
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
                    <Badge 
                      className={`text-xs font-semibold px-3 py-1 ${
                        kpi.trend === 'up' 
                          ? 'bg-green-500/20 text-green-400 border-green-500/30' 
                          : 'bg-red-500/20 text-red-400 border-red-500/30'
                      }`}
                    >
                      {kpi.change}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-white mb-2">{kpi.value}</p>
                    <p className="text-sm text-white/90 font-medium">{kpi.title}</p>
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
                Spending Trend
              </CardTitle>
              <p className="text-white/90 text-base mt-2">Monthly spending over the last 6 months</p>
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
                      formatter={(value) => [formatCurrency(Number(value)), 'Spending']}
                      labelFormatter={(label) => `${label} 2025`}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="amount" 
                      stroke="#3b82f6" 
                      strokeWidth={4}
                      dot={{ fill: '#3b82f6', strokeWidth: 3, r: 6 }}
                      activeDot={{ r: 8, stroke: '#3b82f6', strokeWidth: 3 }}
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
                Financial Categories
              </CardTitle>
              <p className="text-white/90 text-base mt-2">Income and spending breakdown by category</p>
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
                    <p className="text-white/70 text-sm">No financial categories found</p>
                    <p className="text-white/50 text-xs mt-1">Connect bank accounts to see categorized transactions</p>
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
        <Card className="neon-glass p-8 border-gradient-to-r from-blue-500/30 to-purple-500/30 hover:shadow-2xl transition-all duration-300">
          <CardHeader className="!p-0 mb-8">
            <CardTitle className="text-white text-2xl font-bold flex items-center gap-3">
              <Brain className="w-7 h-7 text-blue-400" />
              AI Financial Advisor
            </CardTitle>
            <p className="text-white/90 text-lg mt-2">Personalized insights powered by artificial intelligence</p>
          </CardHeader>
          <CardContent className="!p-0">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                    <Target className="w-6 h-6 text-green-400" />
                  </div>
                  <span className="text-white font-bold text-lg">Goal Tracking</span>
                </div>
                <p className="text-white/90 text-base leading-relaxed">You&apos;re 78% on track to reach your emergency fund goal by December.</p>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                    <Lightbulb className="w-6 h-6 text-blue-400" />
                  </div>
                  <span className="text-white font-bold text-lg">Smart Savings</span>
                </div>
                <p className="text-white/90 text-base leading-relaxed">Consider reducing dining expenses by $150/month to boost savings.</p>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                    <Activity className="w-6 h-6 text-purple-400" />
                  </div>
                  <span className="text-white font-bold text-lg">Risk Analysis</span>
                </div>
                <p className="text-white/90 text-base leading-relaxed">Your spending patterns show healthy financial habits with low risk.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {}
      {userProfile && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mb-12"
        >
          <Card className="neon-glass p-8 border-gradient-to-r from-blue-500/30 to-purple-500/30 hover:shadow-2xl transition-all duration-300">
            <CardHeader className="!p-0 mb-8">
              <CardTitle className="text-white text-2xl font-bold flex items-center gap-3">
                <MapPin className="w-7 h-7 text-blue-400" />
                Personalized Budgeting
              </CardTitle>
              <p className="text-white/90 text-lg mt-2">
                Customized for {userProfile.location.city}, {userProfile.location.state}
              </p>
            </CardHeader>
            <CardContent className="!p-0">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-blue-400" />
                    </div>
                    <span className="text-white font-bold text-lg">Location-Based</span>
                  </div>
                  <p className="text-white/90 text-base leading-relaxed">
                    Budget recommendations adjusted for {locationData?.state} cost of living 
                    ({(locationData?.costOfLivingIndex || 100).toFixed(1)}% of national average).
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                      <Target className="w-6 h-6 text-green-400" />
                    </div>
                    <span className="text-white font-bold text-lg">Tax Optimized</span>
                  </div>
                  <p className="text-white/90 text-base leading-relaxed">
                    Effective tax rate: {(userProfile.taxes.totalRate * 100).toFixed(1)}%. 
                    Budget includes tax-advantaged savings recommendations.
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                      <PiggyBank className="w-6 h-6 text-blue-400" />
                    </div>
                    <span className="text-white font-bold text-lg">Smart Savings</span>
                  </div>
                  <p className="text-white/90 text-base leading-relaxed">
                    Optimal savings rate: {(optimalSavingsRate * 100).toFixed(1)}% 
                    based on your income and location.
                  </p>
                </div>
              </div>
              
              {}
              {budgetInsights.length > 0 && (
                <div className="mt-8 pt-6 border-t border-gray-700">
                  <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-yellow-400" />
                    AI Budget Insights
                  </h3>
                  <div className="space-y-3">
                    {budgetInsights.slice(0, 3).map((insight, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                        <div className="w-2 h-2 bg-yellow-400 rounded-full mt-2 flex-shrink-0" />
                        <p className="text-white/90 text-sm">{insight}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="mt-6 flex justify-between items-center">
                <div className="text-sm text-white/70">
                  {personalizedBudget.length > 0 && (
                    <span>
                      {personalizedBudget.length} personalized budget categories ready
                    </span>
                  )}
                </div>
                <a 
                  href="/budget" 
                  className="gradient-core-accent text-white font-semibold px-6 py-2 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  View Full Budget
                </a>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

            {}
            {!userProfile && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="mb-12"
              >
                <div className="neon-glass p-12 border-dashed border-2 border-blue-500/30 hover:border-blue-500/50 transition-all duration-300 rounded-3xl">
                  <div className="text-center max-w-4xl mx-auto">
                    <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-8">
                      <Settings className="w-10 h-10 text-blue-400" />
                    </div>
                    <h3 className="text-4xl font-bold text-white mb-6">Unlock Personalized Budgeting</h3>
                    <p className="text-white/70 text-xl mb-10 max-w-3xl mx-auto leading-relaxed">
                      Get customized budget recommendations based on your location, income, and financial goals. 
                      Our AI analyzes cost of living, tax rates, and your spending patterns to create the perfect budget for you.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                      <div className="text-center p-6 bg-gray-800/30 rounded-2xl border border-gray-700/50">
                        <MapPin className="w-12 h-12 text-blue-400 mx-auto mb-4" />
                        <h4 className="text-white font-semibold text-lg mb-2">Location-Based</h4>
                        <p className="text-white/70 text-base">Cost of living adjustments</p>
                      </div>
                      <div className="text-center p-6 bg-gray-800/30 rounded-2xl border border-gray-700/50">
                        <DollarSign className="w-12 h-12 text-green-400 mx-auto mb-4" />
                        <h4 className="text-white font-semibold text-lg mb-2">Tax Optimized</h4>
                        <p className="text-white/70 text-base">State and federal tax calculations</p>
                      </div>
                      <div className="text-center p-6 bg-gray-800/30 rounded-2xl border border-gray-700/50">
                        <Brain className="w-12 h-12 text-blue-400 mx-auto mb-4" />
                        <h4 className="text-white font-semibold text-lg mb-2">AI Powered</h4>
                        <p className="text-white/70 text-base">Personalized recommendations</p>
                      </div>
                    </div>
                    <a 
                      href="/budget" 
                      className="inline-flex items-center justify-center gap-4 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-bold text-xl px-12 py-5 rounded-2xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 border border-blue-400/30"
                    >
                      <Settings className="w-7 h-7" />
                      Set Up Profile
                    </a>
                  </div>
                </div>
              </motion.div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
