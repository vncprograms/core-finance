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

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 90);
    const { data: transactions } = await (supabase as any)
      .from('transactions')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', startDate.toISOString().split('T')[0])
      .order('date', { ascending: false });

    const { data: accounts } = await (supabase as any)
      .from('accounts')
      .select('*')
      .eq('user_id', user.id);

    const currentMonth = new Date().toISOString().slice(0, 7);
    const { data: budgets } = await (supabase as any)
      .from('budgets')
      .select('*, budget_categories(name, icon, color)')
      .eq('user_id', user.id)
      .eq('month', currentMonth)
      .eq('is_active', true);

    const txns = transactions || [];
    const accts = accounts || [];
    const budgetItems = budgets || [];

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthTxns = txns.filter((t: any) => new Date(t.date) >= monthStart);

    const monthlySpending = currentMonthTxns.filter((t: any) => t.amount > 0).reduce((s: number, t: any) => s + t.amount, 0);
    const monthlyIncome = currentMonthTxns.filter((t: any) => t.amount < 0).reduce((s: number, t: any) => s + Math.abs(t.amount), 0);

    const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevEnd = new Date(now.getFullYear(), now.getMonth(), 0);
    const prevMonthTxns = txns.filter((t: any) => {
      const d = new Date(t.date);
      return d >= prevStart && d <= prevEnd;
    });
    const prevSpending = prevMonthTxns.filter((t: any) => t.amount > 0).reduce((s: number, t: any) => s + t.amount, 0);

    const categorySpending: Record<string, number> = {};
    currentMonthTxns.filter((t: any) => t.amount > 0).forEach((t: any) => {
      const cat = Array.isArray(t.category) ? t.category[0] : (t.category || 'Other');
      categorySpending[cat] = (categorySpending[cat] || 0) + t.amount;
    });

    const netWorth = accts.reduce((sum: number, a: any) => {
      const balance = a.current_balance ?? a.available_balance ?? 0;
      const isDebt = a.type === 'credit' || a.type === 'loan';
      return sum + (isDebt ? -Math.abs(balance) : balance);
    }, 0);

    const insights: { id: string; title: string; body: string; type: string; impact: string }[] = [];

    if (prevSpending > 0 && monthlySpending > 0) {
      const change = ((monthlySpending - prevSpending) / prevSpending) * 100;
      if (Math.abs(change) > 10) {
        insights.push({
          id: 'spending-change',
          title: change > 0 ? `Spending up ${change.toFixed(0)}% vs last month` : `Spending down ${Math.abs(change).toFixed(0)}% vs last month`,
          body: change > 0
            ? `You've spent $${monthlySpending.toFixed(0)} so far this month vs $${prevSpending.toFixed(0)} last month. Review your top categories for areas to cut.`
            : `Great progress! You've reduced spending by $${(prevSpending - monthlySpending).toFixed(0)} compared to last month.`,
          type: change > 0 ? 'warning' : 'positive',
          impact: 'high'
        });
      }
    }

    const sortedCats = Object.entries(categorySpending).sort(([,a], [,b]) => b - a);
    if (sortedCats.length > 0 && monthlySpending > 0) {
      const [topCat, topAmt] = sortedCats[0];
      const pct = (topAmt / monthlySpending) * 100;
      if (pct >= 40) {
        insights.push({
          id: 'concentration',
          title: `${topCat} = ${pct.toFixed(0)}% of spending`,
          body: `$${topAmt.toFixed(0)} on ${topCat} this month. High concentration in one category increases financial risk.`,
          type: 'warning',
          impact: 'high'
        });
      }
    }

    if (monthlyIncome > 0) {
      const savingsRate = ((monthlyIncome - monthlySpending) / monthlyIncome) * 100;
      insights.push({
        id: 'savings-rate',
        title: savingsRate > 0 ? `Savings rate: ${savingsRate.toFixed(0)}%` : 'Spending exceeds income',
        body: savingsRate > 20
          ? `You're saving $${(monthlyIncome - monthlySpending).toFixed(0)}/month — well above the average 5%. Consider investing the surplus.`
          : savingsRate > 0
          ? `Saving $${(monthlyIncome - monthlySpending).toFixed(0)}/month (${savingsRate.toFixed(0)}%). Aim for 20%+ for a healthy emergency fund.`
          : `You're spending $${(monthlySpending - monthlyIncome).toFixed(0)} more than you earn. Reduce expenses or increase income immediately.`,
        type: savingsRate > 15 ? 'positive' : savingsRate > 0 ? 'neutral' : 'negative',
        impact: 'high'
      });
    }

    const overBudget = budgetItems.filter((b: any) => b.spent_amount > b.limit_amount);
    if (overBudget.length > 0) {
      insights.push({
        id: 'over-budget',
        title: `${overBudget.length} budget${overBudget.length > 1 ? 's' : ''} exceeded`,
        body: overBudget.map((b: any) => `${b.budget_categories?.name || 'Unknown'}: $${(b.spent_amount - b.limit_amount).toFixed(0)} over`).join('. '),
        type: 'negative',
        impact: 'high'
      });
    }

    const merchantCounts: Record<string, { count: number; total: number }> = {};
    currentMonthTxns.filter((t: any) => t.amount > 0).forEach((t: any) => {
      const key = (t.merchant_name || t.name || '').toLowerCase().trim();
      if (!key) return;
      if (!merchantCounts[key]) merchantCounts[key] = { count: 0, total: 0 };
      merchantCounts[key].count++;
      merchantCounts[key].total += t.amount;
    });
    const recurring = Object.entries(merchantCounts).filter(([, v]) => v.count >= 2);
    if (recurring.length > 0) {
      const totalRecurring = recurring.reduce((s, [, v]) => s + v.total, 0);
      insights.push({
        id: 'recurring',
        title: `${recurring.length} recurring charges ($${totalRecurring.toFixed(0)})`,
        body: `Repeat charges detected: ${recurring.slice(0, 3).map(([name, v]) => `${name} ($${v.total.toFixed(0)})`).join(', ')}. Review for unused subscriptions.`,
        type: 'neutral',
        impact: 'medium'
      });
    }

    if (monthlySpending > 0) {
      const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      const dayOfMonth = now.getDate();
      const dailyRate = monthlySpending / dayOfMonth;
      const projectedTotal = dailyRate * daysInMonth;
      insights.push({
        id: 'projection',
        title: `Projected end-of-month spend: $${projectedTotal.toFixed(0)}`,
        body: `At $${dailyRate.toFixed(0)}/day, you'll spend ~$${projectedTotal.toFixed(0)} this month. ${monthlyIncome > 0 ? `That leaves ~$${(monthlyIncome - projectedTotal).toFixed(0)} for savings.` : ''}`,
        type: projectedTotal > monthlyIncome && monthlyIncome > 0 ? 'warning' : 'neutral',
        impact: 'medium'
      });
    }

    if (accts.length > 0) {
      insights.push({
        id: 'net-worth',
        title: `Net worth: $${netWorth.toLocaleString()}`,
        body: `Across ${accts.length} account${accts.length > 1 ? 's' : ''}. ${netWorth > 0 ? 'Keep growing your assets.' : 'Focus on paying down debt to turn this positive.'}`,
        type: netWorth > 0 ? 'positive' : 'warning',
        impact: 'medium'
      });
    }

    if (insights.length === 0) {
      insights.push({
        id: 'get-started',
        title: 'Connect accounts for insights',
        body: 'Link your bank accounts and add transactions to unlock personalized AI-powered financial analysis.',
        type: 'neutral',
        impact: 'high'
      });
    }

    return NextResponse.json({ insights });
  } catch (error) {
    console.error('Insights API error:', error);
    return NextResponse.json({ 
      insights: [{
        id: 'error',
        title: 'Insights temporarily unavailable',
        body: 'We encountered an issue generating your insights. Please try again.',
        type: 'neutral',
        impact: 'low'
      }]
    });
  }
}
