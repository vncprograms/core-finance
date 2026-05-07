

import type { SupabaseClient } from '@supabase/supabase-js';
import { coerceTransactionCategory, inferCategoryFromName } from '@/lib/plaid-storage';
import { calendarMonthToHalfOpenRange } from '@/lib/calendar-month';
import { supabaseAdmin } from '@/lib/supabase';

const categoryMapping: Record<string, string> = {
  'Food and Drink': 'Food and Drink',
  Restaurants: 'Food and Drink',
  Groceries: 'Food and Drink',
  'Fast Food': 'Food and Drink',
  'Coffee Shop': 'Food and Drink',
  Bakeries: 'Food and Drink',
  Food: 'Food and Drink',
  Dining: 'Food and Drink',
  Bars: 'Food and Drink',
  Nightlife: 'Food and Drink',
  FOOD_AND_DRINK: 'Food and Drink',
  RESTAURANTS: 'Food and Drink',
  FAST_FOOD: 'Food and Drink',
  COFFEE: 'Food and Drink',
  GROCERIES: 'Food and Drink',
  FOOD_AND_DRINK_RESTAURANTS: 'Food and Drink',
  FOOD_AND_DRINK_FAST_FOOD: 'Food and Drink',
  FOOD_AND_DRINK_GROCERIES: 'Food and Drink',

  Transportation: 'Transportation',
  Gas: 'Transportation',
  'Gas Stations': 'Transportation',
  'Public Transportation': 'Transportation',
  Taxi: 'Transportation',
  Parking: 'Transportation',
  'Car Service': 'Transportation',
  'Ride Share': 'Transportation',
  Tolls: 'Transportation',
  Auto: 'Transportation',
  'Car Rental': 'Transportation',
  TRANSPORTATION: 'Transportation',
  TAXIS_AND_RIDE_SHARING: 'Transportation',
  GAS_STATIONS: 'Transportation',
  PUBLIC_TRANSIT: 'Transportation',
  PARKING: 'Transportation',
  TRANSPORTATION_TAXIS_AND_RIDE_SHARING: 'Transportation',
  TRANSPORTATION_GAS_STATIONS: 'Transportation',
  TRANSPORTATION_PUBLIC_TRANSIT: 'Transportation',

  Healthcare: 'Healthcare',
  Medical: 'Healthcare',
  Pharmacy: 'Healthcare',
  Doctor: 'Healthcare',
  Dentist: 'Healthcare',
  Hospital: 'Healthcare',
  Optometrist: 'Healthcare',
  'Gyms and Fitness Centers': 'Healthcare',
  Fitness: 'Healthcare',
  HEALTHCARE: 'Healthcare',
  MEDICAL: 'Healthcare',
  PHARMACIES: 'Healthcare',
  GYMS_AND_FITNESS_CENTERS: 'Healthcare',
  HEALTHCARE_PHARMACIES: 'Healthcare',
  HEALTHCARE_GYMS_AND_FITNESS_CENTERS: 'Healthcare',

  Entertainment: 'Entertainment',
  Recreation: 'Entertainment',
  Arts: 'Entertainment',
  Music: 'Entertainment',
  'Movies & DVDs': 'Entertainment',
  Movies: 'Entertainment',
  'Sporting Events': 'Entertainment',
  Amusement: 'Entertainment',
  Games: 'Entertainment',
  Hobbies: 'Entertainment',
  Streaming: 'Entertainment',
  ENTERTAINMENT: 'Entertainment',
  MUSIC: 'Entertainment',
  MOVIES_AND_DVDS: 'Entertainment',
  SPORTING_EVENTS: 'Entertainment',
  ENTERTAINMENT_MUSIC: 'Entertainment',
  ENTERTAINMENT_MOVIES_AND_DVDS: 'Entertainment',

  Shops: 'Shopping',
  Shopping: 'Shopping',
  Clothing: 'Shopping',
  Electronics: 'Shopping',
  'Sporting Goods': 'Shopping',
  Bookstores: 'Shopping',
  'General Merchandise': 'Shopping',
  'Department Stores': 'Shopping',
  'Online Shopping': 'Shopping',
  SHOPPING: 'Shopping',
  CLOTHING_AND_ACCESSORIES: 'Shopping',
  ELECTRONICS: 'Shopping',
  SPORTING_GOODS: 'Shopping',
  GENERAL_MERCHANDISE: 'Shopping',
  SHOPPING_CLOTHING_AND_ACCESSORIES: 'Shopping',
  SHOPPING_ELECTRONICS: 'Shopping',

  Rent: 'Bills and Utilities',
  Mortgage: 'Bills and Utilities',
  'Home Improvement': 'Bills and Utilities',
  Utilities: 'Bills and Utilities',
  'Bills and Utilities': 'Bills and Utilities',
  Internet: 'Bills and Utilities',
  Phone: 'Bills and Utilities',
  Cable: 'Bills and Utilities',
  Insurance: 'Bills and Utilities',
  RENT: 'Bills and Utilities',
  UTILITIES: 'Bills and Utilities',
  INSURANCE: 'Bills and Utilities',
  HOME_IMPROVEMENT: 'Bills and Utilities',
  BILLS_AND_UTILITIES: 'Bills and Utilities',
  BILLS_AND_UTILITIES_RENT: 'Bills and Utilities',
  BILLS_AND_UTILITIES_UTILITIES: 'Bills and Utilities',

  Travel: 'Travel',
  'Airlines and Aviation Services': 'Travel',
  Hotels: 'Travel',
  Lodging: 'Travel',
  Vacation: 'Travel',
  TRAVEL: 'Travel',
  AIRLINES: 'Travel',
  HOTELS: 'Travel',
  LODGING: 'Travel',
  TRAVEL_AIRLINES: 'Travel',
  TRAVEL_HOTELS: 'Travel',

  Financial: 'Financial',
  'Credit Card Payment': 'Financial',
  'Loan Payment': 'Financial',
  'Credit Card': 'Financial',
  'Bank Fees': 'Financial',
  Transfer: 'Financial',
  Investment: 'Financial',
  Taxes: 'Financial',
  FINANCIAL: 'Financial',
  BANK_FEES: 'Financial',
  CREDIT_CARD_PAYMENT: 'Financial',
  INVESTMENT: 'Financial',
  FINANCIAL_BANK_FEES: 'Financial',

  Income: 'Income',
  Deposit: 'Income',
  Payroll: 'Income',
  INCOME: 'Income',
  PAYROLL: 'Income',

  Education: 'Other',
  Tuition: 'Other',
  'Student Loan': 'Other',
  EDUCATION: 'Other',

  Other: 'Other',
  General: 'Other',
  Uncategorized: 'Other',
};

const TRANSFER_CATEGORY_KEYS = new Set([
  'transfer',
  'transfers',
  'internal account transfer',
  'account transfer',
  'debit',
  'credit card payment',
  'loan payment',
  'payment',
  'TRANSFER',
  'TRANSFERS',
  'DEBIT',
  'CREDIT_CARD_PAYMENT',
  'LOAN_PAYMENT',
]);

const TRANSFER_NAME_KEYWORDS = [
  'transfer',
  'xfer',
  'zelle',
  'venmo',
  'paypal',
  'cash app',
  'cashapp',
  'wire transfer',
  'ach transfer',
  'balance transfer',
];

export function mapTransactionCategory(plaidCategory: string[]): string {
  if (!plaidCategory || plaidCategory.length === 0) return 'Other';

  for (const raw of plaidCategory) {
    if (!raw) continue;
    if (categoryMapping[raw]) return categoryMapping[raw];
    const upper = raw.toUpperCase().replace(/ /g, '_');
    if (categoryMapping[upper]) return categoryMapping[upper];
    const title = raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
    if (categoryMapping[title]) return categoryMapping[title];
    for (const key of Object.keys(categoryMapping)) {
      if (
        raw.toLowerCase().includes(key.toLowerCase()) ||
        key.toLowerCase().includes(raw.toLowerCase())
      ) {
        return categoryMapping[key];
      }
    }
  }
  return 'Other';
}

function isTransferTransaction(categoryRaw: unknown, name: string): boolean {
  const cats = coerceTransactionCategory(categoryRaw);
  for (const c of cats) {
    const lower = c.toLowerCase();
    if (lower.includes('transfer') || TRANSFER_CATEGORY_KEYS.has(c)) return true;
  }
  const n = name.toLowerCase();
  return TRANSFER_NAME_KEYWORDS.some((k) => n.includes(k));
}

export type UnmatchedTxSample = {
  name: string;
  merchant_name: string | null;
  category: string;
  amount: number;
};

export type BudgetSyncComputationResult = {
  success: true;
  month: string;
  totalTransactions: number;
  expenseTransactions: number;
  totalExpenseDollars: number;
  matchedByCategory: Record<string, { count: number; total: number }>;
  unmatchedTotal: number;
  unmatchedSample: UnmatchedTxSample[];
  spendingByCategory: Record<string, number>;
  updates: Array<{ budgetId: string; category: string; oldSpent: number; newSpent: number }>;
  updatedCount: number;
};

function num(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}


export async function computeAndSyncBudgetSpending(
  supabase: SupabaseClient,
  userId: string,
  targetMonth: string
): Promise<BudgetSyncComputationResult> {
  const { startDate, nextMonthStart } = calendarMonthToHalfOpenRange(targetMonth);

  const { data: transactions, error: transError } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .gte('date', startDate)
    .lt('date', nextMonthStart);

  if (transError) {
    throw new Error(transError.message || 'Failed to fetch transactions');
  }

  const txList = transactions || [];

  const { data: budgets, error: budgetError } = (await (supabase as any)
    .from('budgets')
    .select('*')
    .eq('user_id', userId)
    .eq('month', targetMonth)
    .eq('is_active', true)) as { data: any[] | null; error: any };

  if (budgetError) {
    throw new Error(budgetError.message || 'Failed to fetch budgets');
  }

  const budgetRows = budgets || [];
  const categoryIds = [...new Set(budgetRows.map((b: any) => b.category_id).filter(Boolean))];
  const categoryNameById = new Map<string, string>();
  const readCategoriesClient = supabaseAdmin || supabase;
  if (categoryIds.length > 0) {
    const { data: cats, error: catErr } = await (readCategoriesClient as any)
      .from('budget_categories')
      .select('id, name')
      .in('id', categoryIds);
    if (catErr) {
      console.error('[budget-sync] failed to fetch budget_categories:', catErr);
    }
    for (const c of cats || []) {
      if (c?.id && c?.name) categoryNameById.set(String(c.id), String(c.name));
    }
  }

  const budgetCategoryNames = new Set<string>();
  for (const b of budgetRows) {
    const nm = b.category_id ? categoryNameById.get(String(b.category_id)) : undefined;
    if (nm) budgetCategoryNames.add(nm);
  }

  console.log('[budget-sync] budgetCategoryNames=', Array.from(budgetCategoryNames));

  const spendingByCategory: Record<string, number> = {};
  const matchedByCategory: Record<string, { count: number; total: number }> = {};

  let expenseTransactions = 0;
  let totalExpenseDollars = 0;
  const unmatchedSamples: UnmatchedTxSample[] = [];
  let unmatchedTotal = 0;

  for (const transaction of txList) {
    const amt = num(transaction.amount);
    if (!(amt > 0)) continue;

    const displayName = String(transaction.name || '');
    if (isTransferTransaction(transaction.category, displayName)) continue;

    expenseTransactions += 1;
    totalExpenseDollars += amt;

    const cats = coerceTransactionCategory(transaction.category);
    let mapped = mapTransactionCategory(cats);
    if (mapped === 'Other') {
      const inferred = inferCategoryFromName(
        transaction.merchant_name || displayName || '',
        amt
      );
      mapped = mapTransactionCategory(inferred);
    }

    spendingByCategory[mapped] = (spendingByCategory[mapped] || 0) + amt;

    if (!matchedByCategory[mapped]) {
      matchedByCategory[mapped] = { count: 0, total: 0 };
    }
    matchedByCategory[mapped].count += 1;
    matchedByCategory[mapped].total += amt;

    if (!budgetCategoryNames.has(mapped)) {
      unmatchedTotal += 1;
      if (unmatchedSamples.length < 5) {
        unmatchedSamples.push({
          name: displayName,
          merchant_name: transaction.merchant_name ?? null,
          category: mapped,
          amount: amt,
        });
      }
    }
  }

  console.log(
    `[budget-sync] user=${userId} month=${targetMonth} txCount=${txList.length} expenses=${expenseTransactions} spentTotal=$${totalExpenseDollars.toFixed(2)} budgetRows=${budgetRows.length}`
  );

  const updates: BudgetSyncComputationResult['updates'] = [];

  for (const budget of budgetRows) {
    const categoryName =
      (budget.category_id ? categoryNameById.get(String(budget.category_id)) : undefined) || 'Other';
    const spentAmount = spendingByCategory[categoryName] || 0;
    const prevSpent = num(budget.spent_amount);

    if (Math.abs(prevSpent - spentAmount) > 0.01) {
      const { error: updateError } = await supabase
        .from('budgets')
        .update({
          spent_amount: spentAmount,
          updated_at: new Date().toISOString(),
        })
        .eq('id', budget.id)
        .eq('user_id', userId);

      if (!updateError) {
        updates.push({
          budgetId: budget.id,
          category: categoryName,
          oldSpent: prevSpent,
          newSpent: spentAmount,
        });
      } else {
        console.error(`[budget-sync] update failed budget=${budget.id}`, updateError);
      }
    }
  }

  return {
    success: true,
    month: targetMonth,
    totalTransactions: txList.length,
    expenseTransactions,
    totalExpenseDollars,
    matchedByCategory,
    unmatchedTotal,
    unmatchedSample: unmatchedSamples,
    spendingByCategory,
    updates,
    updatedCount: updates.length,
  };
}
