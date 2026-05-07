import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";

interface TransactionRow {
  amount: number;
  date: string;
  name: string;
  category: string[];
  merchant_name: string | null;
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
  'Entertainment': 'Entertainment',
  'Recreation': 'Entertainment',
  'Shopping': 'Shopping',
  'Shops': 'Shopping',
  'Clothing': 'Shopping',
  'Electronics': 'Shopping',
  'General Merchandise': 'Shopping',
  'Healthcare': 'Healthcare',
  'Medical': 'Healthcare',
  'Bills and Utilities': 'Bills and Utilities',
  'Rent': 'Bills and Utilities',
  'Mortgage': 'Bills and Utilities',
  'Utilities': 'Bills and Utilities',
  'Travel': 'Travel',
  'Airlines and Aviation Services': 'Travel',
  'Hotels': 'Travel',
  'Financial': 'Financial',
  'Credit Card': 'Financial',
  'Transfer': 'Financial',
};

function mapCategory(cats: string[]): string {
  if (!cats || cats.length === 0) return 'Other';
  return CATEGORY_MAP[cats[0]] || 'Other';
}

function detectSeasonalPatterns(transactions: TransactionRow[]) {
  const monthCatSpend: Record<string, Record<string, number>> = {};

  transactions.forEach(t => {
    if (t.amount <= 0) return; // only expenses
    const month = t.date.slice(0, 7);
    const cat = mapCategory(t.category);
    if (cat === 'Financial' || cat === 'Other') return;
    if (!monthCatSpend[month]) monthCatSpend[month] = {};
    monthCatSpend[month][cat] = (monthCatSpend[month][cat] || 0) + t.amount;
  });

  const months = Object.keys(monthCatSpend).sort();
  if (months.length < 3) return { patterns: [], insufficient: true };

  const allCategories = new Set<string>();
  Object.values(monthCatSpend).forEach(cats => Object.keys(cats).forEach(c => allCategories.add(c)));

  const patterns: Array<{
    category: string;
    peakMonths: string[];
    lowMonths: string[];
    averageMonthly: number;
    peakAverage: number;
    lowAverage: number;
    variabilityScore: number;
    insight: string;
  }> = [];

  allCategories.forEach(category => {
    const monthlyAmounts = months.map(m => monthCatSpend[m][category] || 0);
    const avg = monthlyAmounts.reduce((a, b) => a + b, 0) / monthlyAmounts.length;
    if (avg < 10) return; // skip trivial categories

    const stddev = Math.sqrt(
      monthlyAmounts.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / monthlyAmounts.length
    );
    const cv = avg > 0 ? stddev / avg : 0;

    if (cv < 0.3) return;

    const threshold = avg + stddev;
    const lowThreshold = Math.max(0, avg - stddev);

    const peakMonths = months.filter((m, i) => monthlyAmounts[i] > threshold);
    const lowMonths = months.filter((m, i) => monthlyAmounts[i] < lowThreshold && monthlyAmounts[i] > 0);

    const peakAvg = peakMonths.length > 0
      ? peakMonths.reduce((s, m, i) => s + (monthCatSpend[m][category] || 0), 0) / peakMonths.length
      : avg;
    const lowAvg = lowMonths.length > 0
      ? lowMonths.reduce((s, m) => s + (monthCatSpend[m][category] || 0), 0) / lowMonths.length
      : avg;

    let insight = '';
    if (peakMonths.length > 0) {
      const peakLabels = peakMonths.map(m => {
        const d = new Date(m + '-01');
        return d.toLocaleString('default', { month: 'short' });
      });
      insight = `${category} spikes in ${peakLabels.join(', ')} (avg $${Math.round(peakAvg)} vs normal $${Math.round(avg)})`;
    }

    patterns.push({
      category,
      peakMonths,
      lowMonths,
      averageMonthly: Math.round(avg),
      peakAverage: Math.round(peakAvg),
      lowAverage: Math.round(lowAvg),
      variabilityScore: Math.round(cv * 100) / 100,
      insight,
    });
  });

  return {
    patterns: patterns.sort((a, b) => b.variabilityScore - a.variabilityScore),
    monthsAnalyzed: months.length,
    insufficient: false,
  };
}

function detectChronicOverspend(
  transactions: TransactionRow[],
  budgets: Array<{ category_name: string; limit_amount: number; spent_amount: number; month: string }>
) {
  const categoryHistory: Record<string, Array<{ month: string; limit: number; spent: number; percentage: number }>> = {};

  budgets.forEach(b => {
    const cat = b.category_name;
    if (!categoryHistory[cat]) categoryHistory[cat] = [];
    const pct = b.limit_amount > 0 ? (b.spent_amount / b.limit_amount) * 100 : 0;
    categoryHistory[cat].push({
      month: b.month,
      limit: b.limit_amount,
      spent: b.spent_amount,
      percentage: pct,
    });
  });

  const chronicIssues: Array<{
    category: string;
    monthsOverBudget: number;
    totalMonths: number;
    averageOverage: number;
    streak: number;
    recommendation: string;
    severity: 'mild' | 'moderate' | 'severe';
  }> = [];

  Object.entries(categoryHistory).forEach(([category, history]) => {
    if (history.length < 2) return;

    const sorted = [...history].sort((a, b) => a.month.localeCompare(b.month));
    const overMonths = sorted.filter(h => h.percentage > 100);

    if (overMonths.length < 2) return; // need at least 2 months over budget

    const avgOverage = overMonths.reduce((s, h) => s + (h.spent - h.limit), 0) / overMonths.length;

    let streak = 0;
    for (let i = sorted.length - 1; i >= 0; i--) {
      if (sorted[i].percentage > 100) streak++;
      else break;
    }

    const overRatio = overMonths.length / sorted.length;
    const severity: 'mild' | 'moderate' | 'severe' =
      overRatio >= 0.75 ? 'severe' : overRatio >= 0.5 ? 'moderate' : 'mild';

    let recommendation = '';
    if (severity === 'severe') {
      recommendation = `Consider increasing your ${category} budget by $${Math.round(avgOverage)} — you've exceeded it ${overMonths.length} of the last ${sorted.length} months.`;
    } else if (severity === 'moderate') {
      recommendation = `Your ${category} spending regularly exceeds your budget. A $${Math.round(avgOverage * 0.7)} increase could help.`;
    } else {
      recommendation = `${category} occasionally goes over budget. Monitor your spending pace mid-month.`;
    }

    chronicIssues.push({
      category,
      monthsOverBudget: overMonths.length,
      totalMonths: sorted.length,
      averageOverage: Math.round(avgOverage),
      streak,
      recommendation,
      severity,
    });
  });

  return chronicIssues.sort((a, b) => {
    const severityOrder = { severe: 0, moderate: 1, mild: 2 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });
}

function generateRecommendations(
  seasonal: ReturnType<typeof detectSeasonalPatterns>,
  chronic: ReturnType<typeof detectChronicOverspend>,
  transactions: TransactionRow[]
) {
  const recommendations: Array<{
    type: 'seasonal_prep' | 'budget_adjustment' | 'savings_opportunity' | 'subscription_review';
    priority: 'high' | 'medium' | 'low';
    title: string;
    description: string;
    actionable: boolean;
    suggestedChange?: { category: string; currentLimit?: number; suggestedLimit: number };
  }> = [];

  if (!seasonal.insufficient) {
    const currentMonth = new Date().getMonth(); // 0-indexed
    const nextMonth = (currentMonth + 1) % 12;
    const nextMonthStr = String(nextMonth + 1).padStart(2, '0');

    seasonal.patterns.forEach(p => {
      const isUpcomingPeak = p.peakMonths.some(m => m.endsWith(`-${nextMonthStr}`));
      if (isUpcomingPeak) {
        recommendations.push({
          type: 'seasonal_prep',
          priority: 'high',
          title: `${p.category} spike expected next month`,
          description: `Historically, your ${p.category} spending jumps to ~$${p.peakAverage}/mo (vs $${p.averageMonthly} average). Consider temporarily increasing your budget.`,
          actionable: true,
          suggestedChange: { category: p.category, suggestedLimit: p.peakAverage },
        });
      }
    });
  }

  chronic.forEach(issue => {
    if (issue.severity === 'severe' || issue.streak >= 3) {
      recommendations.push({
        type: 'budget_adjustment',
        priority: 'high',
        title: `${issue.category}: chronically over budget`,
        description: issue.recommendation,
        actionable: true,
      });
    } else if (issue.severity === 'moderate') {
      recommendations.push({
        type: 'budget_adjustment',
        priority: 'medium',
        title: `${issue.category}: frequently over budget`,
        description: issue.recommendation,
        actionable: true,
      });
    }
  });

  const merchantCounts: Record<string, { count: number; total: number }> = {};
  const recentTxns = transactions.filter(t => {
    const d = new Date(t.date);
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
    return t.amount > 0 && d >= threeMonthsAgo;
  });

  recentTxns.forEach(t => {
    const key = (t.merchant_name || t.name).toLowerCase().trim();
    if (!merchantCounts[key]) merchantCounts[key] = { count: 0, total: 0 };
    merchantCounts[key].count++;
    merchantCounts[key].total += t.amount;
  });

  const possibleNewSubs = Object.entries(merchantCounts)
    .filter(([, v]) => v.count >= 2 && v.total / v.count < 100) // recurring, <$100
    .filter(([, v]) => {
      const avg = v.total / v.count;
      return v.count >= 2;
    });

  if (possibleNewSubs.length > 5) {
    const monthlySubCost = possibleNewSubs.reduce((s, [, v]) => s + (v.total / v.count), 0);
    recommendations.push({
      type: 'subscription_review',
      priority: 'medium',
      title: `${possibleNewSubs.length} recurring charges detected`,
      description: `You have approximately $${Math.round(monthlySubCost)}/month in recurring charges. Consider reviewing for unused subscriptions.`,
      actionable: false,
    });
  }

  return recommendations.sort((a, b) => {
    const pOrder = { high: 0, medium: 1, low: 2 };
    return pOrder[a.priority] - pOrder[b.priority];
  });
}

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const startDate = sixMonthsAgo.toISOString().split('T')[0];

    const { data: transactions, error: txErr } = await supabase
      .from('transactions')
      .select('amount, date, name, category, merchant_name')
      .eq('user_id', user.id)
      .gte('date', startDate)
      .order('date', { ascending: false });

    if (txErr) {
      console.error('Intelligence: transaction fetch error:', txErr);
      return NextResponse.json({ error: 'Failed to fetch transactions' }, { status: 500 });
    }

    const { data: budgetHistory, error: budgetErr } = await (supabase as any)
      .from('budgets')
      .select(`
        limit_amount,
        spent_amount,
        month,
        budget_categories(name)
      `)
      .eq('user_id', user.id)
      .eq('is_active', true)
      .order('month', { ascending: true });

    const budgetRows = (budgetHistory || []).map((b: any) => ({
      category_name: b.budget_categories?.name || 'Unknown',
      limit_amount: b.limit_amount,
      spent_amount: b.spent_amount || 0,
      month: b.month,
    }));

    const txns = (transactions || []) as TransactionRow[];

    const seasonal = detectSeasonalPatterns(txns);
    const chronic = detectChronicOverspend(txns, budgetRows);
    const recommendations = generateRecommendations(seasonal, chronic, txns);

    return NextResponse.json({
      seasonal,
      chronicOverspend: chronic,
      recommendations,
      dataPoints: {
        transactionsAnalyzed: txns.length,
        budgetMonthsAnalyzed: budgetRows.length,
        categoriesTracked: new Set(budgetRows.map((b: any) => b.category_name)).size,
      },
    });
  } catch (error) {
    console.error('Budget intelligence error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
