import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";

interface TransactionRow {
  transaction_id: string;
  amount: number;
  date: string;
  name: string;
  category: string[];
  merchant_name: string | null;
  account_id: string;
}

const CATEGORY_MAP: Record<string, string> = {
  'Food and Drink': 'Food and Drink',
  'Restaurants': 'Food and Drink',
  'Groceries': 'Food and Drink',
  'Fast Food': 'Food and Drink',
  'Coffee Shop': 'Food and Drink',
  'Transportation': 'Transportation',
  'Gas': 'Transportation',
  'Public Transportation': 'Transportation',
  'Taxi': 'Transportation',
  'Parking': 'Transportation',
  'Car Service': 'Transportation',
  'Entertainment': 'Entertainment',
  'Recreation': 'Entertainment',
  'Arts': 'Entertainment',
  'Music': 'Entertainment',
  'Movies & DVDs': 'Entertainment',
  'Gyms and Fitness Centers': 'Entertainment',
  'Healthcare': 'Healthcare',
  'Medical': 'Healthcare',
  'Pharmacy': 'Healthcare',
  'Shopping': 'Shopping',
  'Shops': 'Shopping',
  'Clothing': 'Shopping',
  'Electronics': 'Shopping',
  'General Merchandise': 'Shopping',
  'Bills and Utilities': 'Bills and Utilities',
  'Rent': 'Bills and Utilities',
  'Mortgage': 'Bills and Utilities',
  'Utilities': 'Bills and Utilities',
  'Home Improvement': 'Bills and Utilities',
  'Travel': 'Travel',
  'Airlines and Aviation Services': 'Travel',
  'Hotels': 'Travel',
  'Income': 'Income',
  'Financial': 'Financial',
  'Credit Card': 'Financial',
  'Transfer': 'Financial',
  'Other': 'Other',
};

function mapCategory(plaidCats: string[]): string {
  if (!plaidCats || plaidCats.length === 0) return 'Other';
  return CATEGORY_MAP[plaidCats[0]] || 'Other';
}

function analyzeIncome(transactions: TransactionRow[]) {
  const incomeTransactions = transactions.filter(t => t.amount < 0);

  const incomeByMonth: Record<string, number> = {};
  incomeTransactions.forEach(t => {
    const month = t.date.slice(0, 7); // YYYY-MM
    incomeByMonth[month] = (incomeByMonth[month] || 0) + Math.abs(t.amount);
  });

  const months = Object.keys(incomeByMonth).sort();
  const monthlyAmounts = months.map(m => incomeByMonth[m]);

  const averageMonthlyIncome = monthlyAmounts.length > 0
    ? monthlyAmounts.reduce((a, b) => a + b, 0) / monthlyAmounts.length
    : 0;

  const lowestMonth = monthlyAmounts.length > 0 ? Math.min(...monthlyAmounts) : 0;
  const highestMonth = monthlyAmounts.length > 0 ? Math.max(...monthlyAmounts) : 0;

  const mean = averageMonthlyIncome;
  const variance = monthlyAmounts.length > 1
    ? monthlyAmounts.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / monthlyAmounts.length
    : 0;
  const stddev = Math.sqrt(variance);
  const variability = mean > 0 ? stddev / mean : 0;

  const merchantCounts: Record<string, { count: number; totalAmount: number; amounts: number[] }> = {};
  incomeTransactions.forEach(t => {
    const key = (t.merchant_name || t.name).toLowerCase().trim();
    if (!merchantCounts[key]) merchantCounts[key] = { count: 0, totalAmount: 0, amounts: [] };
    merchantCounts[key].count++;
    merchantCounts[key].totalAmount += Math.abs(t.amount);
    merchantCounts[key].amounts.push(Math.abs(t.amount));
  });

  const recurringIncome = Object.entries(merchantCounts)
    .filter(([, v]) => v.count >= 2)
    .map(([name, v]) => ({
      name,
      frequency: v.count,
      averageAmount: v.totalAmount / v.count,
      totalAmount: v.totalAmount,
    }))
    .sort((a, b) => b.averageAmount - a.averageAmount);

  const isUnstable = variability > 0.25;
  const recommendedBudgetBase = isUnstable ? lowestMonth : averageMonthlyIncome;

  return {
    averageMonthlyIncome: Math.round(averageMonthlyIncome * 100) / 100,
    lowestMonth: Math.round(lowestMonth * 100) / 100,
    highestMonth: Math.round(highestMonth * 100) / 100,
    variability: Math.round(variability * 100) / 100,
    isUnstable,
    recommendedBudgetBase: Math.round(recommendedBudgetBase * 100) / 100,
    monthlyBreakdown: months.map(m => ({ month: m, amount: Math.round(incomeByMonth[m] * 100) / 100 })),
    recurringIncome,
    totalMonthsAnalyzed: months.length,
  };
}

function analyzeSpending(transactions: TransactionRow[]) {
  const expenses = transactions.filter(t => t.amount > 0);

  const categorySpend: Record<string, { total: number; count: number; months: Record<string, number> }> = {};
  expenses.forEach(t => {
    const cat = mapCategory(t.category);
    if (cat === 'Income' || cat === 'Financial') return; // skip
    if (!categorySpend[cat]) categorySpend[cat] = { total: 0, count: 0, months: {} };
    categorySpend[cat].total += t.amount;
    categorySpend[cat].count++;
    const month = t.date.slice(0, 7);
    categorySpend[cat].months[month] = (categorySpend[cat].months[month] || 0) + t.amount;
  });

  const merchantHistory: Record<string, { amounts: number[]; months: Set<string>; category: string }> = {};
  expenses.forEach(t => {
    const key = (t.merchant_name || t.name).toLowerCase().trim();
    if (!merchantHistory[key]) merchantHistory[key] = { amounts: [], months: new Set(), category: mapCategory(t.category) };
    merchantHistory[key].amounts.push(t.amount);
    merchantHistory[key].months.add(t.date.slice(0, 7));
  });

  const subscriptions = Object.entries(merchantHistory)
    .filter(([, v]) => {
      if (v.months.size < 2) return false;
      const mean = v.amounts.reduce((a, b) => a + b, 0) / v.amounts.length;
      return v.amounts.every(a => Math.abs(a - mean) / mean < 0.2);
    })
    .map(([name, v]) => ({
      name,
      averageAmount: Math.round((v.amounts.reduce((a, b) => a + b, 0) / v.amounts.length) * 100) / 100,
      monthsPresent: v.months.size,
      category: v.category,
      isFixed: true,
    }))
    .sort((a, b) => b.averageAmount - a.averageAmount);

  const allMonths = new Set<string>();
  expenses.forEach(t => allMonths.add(t.date.slice(0, 7)));
  const numMonths = Math.max(allMonths.size, 1);

  const categories = Object.entries(categorySpend)
    .map(([name, data]) => {
      const monthlyAmounts = Object.values(data.months);
      const monthlyAverage = data.total / numMonths;
      const isFixed = subscriptions.some(s => s.category === name);

      const suggestedBudget = Math.ceil(monthlyAverage * 1.10);

      return {
        name,
        totalSpent: Math.round(data.total * 100) / 100,
        monthlyAverage: Math.round(monthlyAverage * 100) / 100,
        transactionCount: data.count,
        suggestedBudget,
        isFixed,
        monthlyBreakdown: Object.entries(data.months).map(([month, amount]) => ({
          month,
          amount: Math.round(amount * 100) / 100,
        })),
      };
    })
    .sort((a, b) => b.monthlyAverage - a.monthlyAverage);

  const totalMonthlyExpenses = categories.reduce((s, c) => s + c.monthlyAverage, 0);
  const fixedExpenses = subscriptions.reduce((s, sub) => s + sub.averageAmount, 0);
  const flexibleExpenses = totalMonthlyExpenses - fixedExpenses;

  return {
    categories,
    subscriptions,
    totalMonthlyExpenses: Math.round(totalMonthlyExpenses * 100) / 100,
    fixedExpenses: Math.round(fixedExpenses * 100) / 100,
    flexibleExpenses: Math.round(flexibleExpenses * 100) / 100,
    monthsAnalyzed: numMonths,
  };
}

function buildProjections(transactions: TransactionRow[], currentMonth: string) {
  const [year, month] = currentMonth.split('-').map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  const today = new Date();
  const dayOfMonth = today.getFullYear() === year && today.getMonth() + 1 === month
    ? today.getDate()
    : daysInMonth;
  const remainingDays = Math.max(0, daysInMonth - dayOfMonth);

  const monthExpenses = transactions.filter(t =>
    t.amount > 0 && t.date.startsWith(currentMonth)
  );

  const catSpend: Record<string, number> = {};
  monthExpenses.forEach(t => {
    const cat = mapCategory(t.category);
    if (cat === 'Income' || cat === 'Financial') return;
    catSpend[cat] = (catSpend[cat] || 0) + t.amount;
  });

  const categoryProjections = Object.entries(catSpend).map(([category, spent]) => {
    const dailyRate = dayOfMonth > 0 ? spent / dayOfMonth : 0;
    const projectedTotal = spent + (dailyRate * remainingDays);
    return {
      category,
      spent: Math.round(spent * 100) / 100,
      dailyRate: Math.round(dailyRate * 100) / 100,
      projectedTotal: Math.round(projectedTotal * 100) / 100,
      remainingDays,
      dayOfMonth,
      daysInMonth,
    };
  });

  return {
    currentMonth,
    dayOfMonth,
    daysInMonth,
    remainingDays,
    percentMonthElapsed: Math.round((dayOfMonth / daysInMonth) * 100),
    categoryProjections,
  };
}

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 90);
    const startDateStr = startDate.toISOString().split('T')[0];

    const { data: transactions, error: txError } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', startDateStr)
      .order('date', { ascending: false });

    if (txError) {
      console.error('Error fetching transactions for analysis:', txError);
      return NextResponse.json({ error: 'Failed to fetch transactions' }, { status: 500 });
    }

    const txns = (transactions || []) as TransactionRow[];
    console.log(`Budget analysis: ${txns.length} transactions for user ${user.id}`);

    const currentMonth = new Date().toISOString().slice(0, 7);
    const income = analyzeIncome(txns);
    const spending = analyzeSpending(txns);
    const projections = buildProjections(txns, currentMonth);

    const suggestedBudgets = spending.categories.map(cat => ({
      category: cat.name,
      suggestedLimit: cat.suggestedBudget,
      monthlyAverage: cat.monthlyAverage,
      isFixed: cat.isFixed,
      confidence: cat.transactionCount >= 5 ? 'high' : cat.transactionCount >= 2 ? 'medium' : 'low',
    }));

    const savingsCapacity = income.recommendedBudgetBase - spending.totalMonthlyExpenses;
    const savingsRate = income.recommendedBudgetBase > 0
      ? Math.round((savingsCapacity / income.recommendedBudgetBase) * 100)
      : 0;

    return NextResponse.json({
      income,
      spending,
      projections,
      suggestedBudgets,
      summary: {
        estimatedMonthlyIncome: income.recommendedBudgetBase,
        totalMonthlyExpenses: spending.totalMonthlyExpenses,
        fixedExpenses: spending.fixedExpenses,
        flexibleExpenses: spending.flexibleExpenses,
        savingsCapacity: Math.round(savingsCapacity * 100) / 100,
        savingsRate,
        subscriptionCount: spending.subscriptions.length,
        isConservativeMode: income.isUnstable,
      },
    });
  } catch (error) {
    console.error('Budget analysis error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
