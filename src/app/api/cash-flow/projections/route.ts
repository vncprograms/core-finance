import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";


export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const dayOfMonth = now.getDate();
    const remainingDays = daysInMonth - dayOfMonth;

    const { data: accounts } = await (supabase as any)
      .from('accounts')
      .select('*')
      .eq('user_id', user.id);

    const accts = accounts || [];
    const currentBalance = accts.reduce((sum: number, a: any) => {
      const bal = a.current_balance ?? a.available_balance ?? 0;
      const isDebt = a.type === 'credit' || a.type === 'loan';
      return sum + (isDebt ? 0 : bal); // Only count liquid assets for cash flow
    }, 0);

    const totalDebt = accts.reduce((sum: number, a: any) => {
      const bal = a.current_balance ?? a.available_balance ?? 0;
      const isDebt = a.type === 'credit' || a.type === 'loan';
      return sum + (isDebt ? Math.abs(bal) : 0);
    }, 0);

    const startDate90 = new Date();
    startDate90.setDate(startDate90.getDate() - 90);
    const { data: transactions } = await (supabase as any)
      .from('transactions')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', startDate90.toISOString().split('T')[0])
      .order('date', { ascending: false });

    const txns = transactions || [];

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthTxns = txns.filter((t: any) => new Date(t.date) >= monthStart);

    const monthExpenses = currentMonthTxns.filter((t: any) => t.amount > 0).reduce((s: number, t: any) => s + t.amount, 0);
    const monthIncome = currentMonthTxns.filter((t: any) => t.amount < 0).reduce((s: number, t: any) => s + Math.abs(t.amount), 0);

    const dailyExpenseRate = dayOfMonth > 0 ? monthExpenses / dayOfMonth : 0;
    const projectedMonthExpenses = dailyExpenseRate * daysInMonth;
    const projectedRemainingExpenses = dailyExpenseRate * remainingDays;

    const incomeByMonth: Record<string, number> = {};
    txns.filter((t: any) => t.amount < 0).forEach((t: any) => {
      const month = t.date.slice(0, 7);
      incomeByMonth[month] = (incomeByMonth[month] || 0) + Math.abs(t.amount);
    });
    const monthlyIncomeValues = Object.values(incomeByMonth);
    const avgMonthlyIncome = monthlyIncomeValues.length > 0
      ? monthlyIncomeValues.reduce((a, b) => a + b, 0) / monthlyIncomeValues.length
      : 0;

    const expectedRemainingIncome = avgMonthlyIncome > 0
      ? (avgMonthlyIncome / daysInMonth) * remainingDays
      : 0;

    const merchantHistory: Record<string, { amounts: number[]; months: Set<string> }> = {};
    txns.filter((t: any) => t.amount > 0).forEach((t: any) => {
      const key = (t.merchant_name || t.name || '').toLowerCase().trim();
      if (!key) return;
      if (!merchantHistory[key]) merchantHistory[key] = { amounts: [], months: new Set() };
      merchantHistory[key].amounts.push(t.amount);
      merchantHistory[key].months.add(t.date.slice(0, 7));
    });

    const recurringExpenses = Object.entries(merchantHistory)
      .filter(([, v]) => {
        if (v.months.size < 2) return false;
        const mean = v.amounts.reduce((a, b) => a + b, 0) / v.amounts.length;
        return v.amounts.every(a => Math.abs(a - mean) / mean < 0.25);
      })
      .map(([name, v]) => ({
        name,
        avgAmount: v.amounts.reduce((a, b) => a + b, 0) / v.amounts.length,
        monthsPresent: v.months.size,
        annualizedCost: (v.amounts.reduce((a, b) => a + b, 0) / v.amounts.length) * 12,
      }))
      .sort((a, b) => b.avgAmount - a.avgAmount);

    const totalRecurringMonthly = recurringExpenses.reduce((s, r) => s + r.avgAmount, 0);
    const variableSpend = projectedMonthExpenses - totalRecurringMonthly;

    const projectedEndBalance = currentBalance + expectedRemainingIncome - projectedRemainingExpenses;

    const runway30 = dailyExpenseRate > 0 ? currentBalance / dailyExpenseRate : Infinity;

    let overdraftRisk: 'low' | 'medium' | 'high' | 'critical' = 'low';
    if (projectedEndBalance < 0) overdraftRisk = 'critical';
    else if (projectedEndBalance < currentBalance * 0.1) overdraftRisk = 'high';
    else if (runway30 < 21) overdraftRisk = 'medium';

    return NextResponse.json({
      currentBalance: Math.round(currentBalance * 100) / 100,
      totalDebt: Math.round(totalDebt * 100) / 100,
      netWorth: Math.round((currentBalance - totalDebt) * 100) / 100,

      monthExpenses: Math.round(monthExpenses * 100) / 100,
      monthIncome: Math.round(monthIncome * 100) / 100,
      avgMonthlyIncome: Math.round(avgMonthlyIncome * 100) / 100,
      dailyExpenseRate: Math.round(dailyExpenseRate * 100) / 100,

      projectedMonthExpenses: Math.round(projectedMonthExpenses * 100) / 100,
      projectedEndBalance: Math.round(projectedEndBalance * 100) / 100,
      expectedRemainingIncome: Math.round(expectedRemainingIncome * 100) / 100,
      projectedRemainingExpenses: Math.round(projectedRemainingExpenses * 100) / 100,

      runway30Days: Math.round(runway30 * 10) / 10,
      overdraftRisk,
      daysRemaining: remainingDays,
      dayOfMonth,
      daysInMonth,

      recurringExpenses: recurringExpenses.slice(0, 20),
      totalRecurringMonthly: Math.round(totalRecurringMonthly * 100) / 100,
      variableSpend: Math.round(Math.max(0, variableSpend) * 100) / 100,

      accountCount: accts.length,
      accountTypes: accts.reduce((acc: Record<string, number>, a: any) => {
        acc[a.type] = (acc[a.type] || 0) + 1;
        return acc;
      }, {}),
    });
  } catch (error) {
    console.error('Cash flow projection error:', error);
    return NextResponse.json({
      error: 'Failed to generate cash flow projections',
      details: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}
