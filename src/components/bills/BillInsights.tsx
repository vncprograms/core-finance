"use client";
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { motion } from "framer-motion";
import { AlertTriangle, Lightbulb, TrendingUp, DollarSign, Calendar, Target } from "lucide-react";

interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  category: string;
  isPaid: boolean;
  isRecurring: boolean;
  frequency: 'monthly' | 'quarterly' | 'yearly' | 'weekly' | 'biweekly';
}

interface BillInsightsProps {
  bills: Bill[];
}

export function BillInsights({ bills }: BillInsightsProps) {
  const totalBills = bills.length;
  const paidBills = bills.filter(bill => bill.isPaid).length;
  const unpaidBills = totalBills - paidBills;
  const totalAmount = bills.reduce((sum, bill) => sum + bill.amount, 0);
  const paidAmount = bills.filter(bill => bill.isPaid).reduce((sum, bill) => sum + bill.amount, 0);
  const unpaidAmount = totalAmount - paidAmount;

  const getUpcomingBills = () => {
    const today = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    return bills.filter(bill => {
      const dueDate = new Date(bill.dueDate);
      return dueDate >= today && dueDate <= nextWeek && !bill.isPaid;
    });
  };

  const getOverdueBills = () => {
    const today = new Date();
    return bills.filter(bill => {
      const dueDate = new Date(bill.dueDate);
      return dueDate < today && !bill.isPaid;
    });
  };

  const getCategoryBreakdown = () => {
    const categoryTotals: { [key: string]: { count: number; amount: number } } = {};
    
    bills.forEach(bill => {
      if (!categoryTotals[bill.category]) {
        categoryTotals[bill.category] = { count: 0, amount: 0 };
      }
      categoryTotals[bill.category].count++;
      categoryTotals[bill.category].amount += bill.amount;
    });

    return Object.entries(categoryTotals)
      .map(([category, data]) => ({
        category,
        count: data.count,
        amount: data.amount,
        percentage: (data.amount / totalAmount) * 100
      }))
      .sort((a, b) => b.amount - a.amount);
  };

  const getMonthlyRecurringTotal = () => {
    return bills
      .filter(bill => bill.isRecurring && bill.frequency === 'monthly')
      .reduce((sum, bill) => sum + bill.amount, 0);
  };

  const upcomingBills = getUpcomingBills();
  const overdueBills = getOverdueBills();
  const categoryBreakdown = getCategoryBreakdown();
  const monthlyRecurringTotal = getMonthlyRecurringTotal();

  const insights = [
    {
      id: 'i1',
      title: 'Upcoming Bills Alert',
      message: `You have ${upcomingBills.length} bills due in the next 7 days totaling $${upcomingBills.reduce((sum, bill) => sum + bill.amount, 0).toFixed(2)}.`,
      type: upcomingBills.length > 0 ? 'warning' : 'success',
      icon: AlertTriangle,
      impact: 'High'
    },
    {
      id: 'i2',
      title: 'Overdue Bills',
      message: overdueBills.length > 0 
        ? `You have ${overdueBills.length} overdue bills totaling $${overdueBills.reduce((sum, bill) => sum + bill.amount, 0).toFixed(2)}. Consider paying these immediately to avoid late fees.`
        : 'Great! You have no overdue bills.',
      type: overdueBills.length > 0 ? 'warning' : 'success',
      icon: overdueBills.length > 0 ? AlertTriangle : Target,
      impact: overdueBills.length > 0 ? 'High' : 'Low'
    },
    {
      id: 'i3',
      title: 'Monthly Recurring Total',
      message: `Your monthly recurring bills total $${monthlyRecurringTotal.toFixed(2)}. This represents ${((monthlyRecurringTotal / totalAmount) * 100).toFixed(1)}% of your total bill amount.`,
      type: 'info',
      icon: TrendingUp,
      impact: 'Medium'
    },
    {
      id: 'i4',
      title: 'Top Spending Category',
      message: categoryBreakdown.length > 0 
        ? `Your highest bill category is ${categoryBreakdown[0].category} at $${categoryBreakdown[0].amount.toFixed(2)} (${categoryBreakdown[0].percentage.toFixed(1)}% of total).`
        : 'No bill categories to analyze.',
      type: 'info',
      icon: Lightbulb,
      impact: 'Medium'
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <Card className="neon-glass p-6">
        <CardHeader className="!p-0 mb-6">
          <CardTitle className="text-white text-xl font-bold flex items-center gap-3">
            <Lightbulb className="w-6 h-6 text-yellow-400" />
            Bill Insights & Analytics
          </CardTitle>
          <p className="text-white/70 text-sm">Smart analysis of your bill patterns and spending</p>
        </CardHeader>
        <CardContent className="!p-0">
          <div className="space-y-6">
            {}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/5 p-4 rounded-lg text-center">
                <p className="text-white/70 text-sm">Total Bills</p>
                <p className="text-white text-2xl font-bold">{totalBills}</p>
              </div>
              <div className="bg-white/5 p-4 rounded-lg text-center">
                <p className="text-white/70 text-sm">Paid</p>
                <p className="text-green-400 text-2xl font-bold">{paidBills}</p>
              </div>
              <div className="bg-white/5 p-4 rounded-lg text-center">
                <p className="text-white/70 text-sm">Unpaid</p>
                <p className="text-red-400 text-2xl font-bold">{unpaidBills}</p>
              </div>
              <div className="bg-white/5 p-4 rounded-lg text-center">
                <p className="text-white/70 text-sm">Total Amount</p>
                <p className="text-white text-2xl font-bold">${totalAmount.toFixed(0)}</p>
              </div>
            </div>

            {}
            <div className="space-y-4">
              {insights.map((insight, index) => {
                const IconComponent = insight.icon;
                return (
                  <motion.div
                    key={insight.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`p-4 rounded-lg border ${
                      insight.type === 'warning' ? 'bg-yellow-500/10 border-yellow-500/30' :
                      insight.type === 'info' ? 'bg-blue-500/10 border-blue-500/30' :
                      'bg-green-500/10 border-green-500/30'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        insight.type === 'warning' ? 'bg-yellow-500/20 text-yellow-400' :
                        insight.type === 'info' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-green-500/20 text-green-400'
                      }`}>
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-white font-semibold mb-1">{insight.title}</h4>
                        <p className="text-white/80 text-sm">{insight.message}</p>
                        <Badge className={`mt-2 text-xs ${
                          insight.impact === 'High' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                          insight.impact === 'Medium' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                          'bg-green-500/20 text-green-400 border-green-500/30'
                        }`}>
                          {insight.impact} Impact
                        </Badge>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {}
            {categoryBreakdown.length > 0 && (
              <div>
                <h4 className="text-white font-semibold mb-4">Category Breakdown</h4>
                <div className="space-y-2">
                  {categoryBreakdown.map((category, index) => (
                    <div key={category.category} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full bg-blue-400"></div>
                        <span className="text-white font-medium">{category.category}</span>
                        <span className="text-white/60 text-sm">({category.count} bills)</span>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-semibold">${category.amount.toFixed(2)}</p>
                        <p className="text-white/60 text-sm">{category.percentage.toFixed(1)}%</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

