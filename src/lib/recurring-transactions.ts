import { Transaction } from './storage';

export interface RecurringTransaction {
  id: string;
  name: string;
  amount: number;
  frequency: 'weekly' | 'bi-weekly' | 'monthly' | 'quarterly' | 'yearly';
  nextDueDate: string;
  category: string;
  merchant?: string;
  isActive: boolean;
  lastProcessed?: string;
  averageAmount?: number;
  confidence: number; // 0-100, how confident we are this is recurring
}

export interface UpcomingPayment {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  category: string;
  merchant?: string;
  isOverdue: boolean;
  daysUntilDue: number;
  recurringTransactionId?: string;
}

const BILL_PATTERNS = {
  subscriptions: [
    'netflix', 'spotify', 'hulu', 'disney', 'amazon prime', 'youtube premium',
    'adobe', 'microsoft', 'apple', 'google', 'dropbox', 'slack', 'zoom',
    'gym', 'fitness', 'peloton', 'classpass', 'subscription'
  ],
  utilities: [
    'electric', 'gas', 'water', 'internet', 'phone', 'cable', 'trash',
    'sewer', 'heating', 'cooling', 'power', 'utility', 'coned', 'pseg',
    'verizon', 'att', 'comcast', 'spectrum', 'xfinity'
  ],
  insurance: [
    'insurance', 'auto insurance', 'home insurance', 'health insurance',
    'life insurance', 'renters insurance', 'geico', 'state farm', 'progressive',
    'allstate', 'farmers', 'liberty mutual', 'usaa'
  ],
  loans: [
    'mortgage', 'rent', 'loan', 'credit card payment', 'car payment', 'student loan',
    'personal loan', 'home equity', 'refinance', 'chase', 'bank of america',
    'wells fargo', 'citibank', 'capital one'
  ],
  other: [
    'membership', 'maintenance', 'storage', 'parking permit', 'toll pass',
    'ezpass', 'sunpass', 'fastrak', 'hoa', 'condo fee', 'association'
  ]
};

const NON_BILL_PATTERNS = [
  'uber', 'lyft', 'taxi', 'mcdonald', 'starbucks', 'dunkin', 'subway',
  'pizza', 'restaurant', 'food', 'grocery', 'gas station', 'fuel',
  'coffee', 'lunch', 'dinner', 'breakfast', 'snack', 'drink',
  'shopping', 'store', 'retail', 'amazon', 'ebay', 'walmart', 'target',
  'entertainment', 'movie', 'theater', 'concert', 'bar', 'club',
  'travel', 'hotel', 'airline', 'booking', 'expedia', 'airbnb'
];


function collapseToUniqueCalendarDays(sorted: Transaction[]): { date: Date; amount: number; sample: Transaction }[] {
  const byDay = new Map<string, { date: Date; amount: number; sample: Transaction }>();
  for (const t of sorted) {
    const d = new Date(t.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const abs = Math.abs(t.amount);
    const cur = byDay.get(key);
    if (!cur) byDay.set(key, { date: d, amount: abs, sample: t });
    else cur.amount += abs;
  }
  return [...byDay.values()].sort((a, b) => a.date.getTime() - b.date.getTime());
}

export function detectRecurringTransactions(transactions: Transaction[]): RecurringTransaction[] {
  const recurring: RecurringTransaction[] = [];
  const transactionGroups: { [key: string]: Transaction[] } = {};
  
  console.log(`Analyzing ${transactions.length} transactions for recurring patterns`);

  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
  const recentTransactions = transactions.filter(
    t => new Date(t.date) >= ninetyDaysAgo && t.amount > 0
  );
  
  console.log(`Using ${recentTransactions.length} transactions from last 90 days`);

  recentTransactions.forEach(transaction => {
    const key = (transaction.merchant_name || transaction.name || '').toLowerCase();
    if (!transactionGroups[key]) {
      transactionGroups[key] = [];
    }
    transactionGroups[key].push(transaction);
  });

  console.log(`Found ${Object.keys(transactionGroups).length} unique merchants`);

  Object.entries(transactionGroups).forEach(([merchant, group]) => {
    if (group.length < 2) {
      console.log(`Skipping ${merchant}: only ${group.length} transactions`);
      return;
    }

    const merchantLower = merchant.toLowerCase();
    
    const isNonBill = NON_BILL_PATTERNS.some(pattern => 
      merchantLower.includes(pattern)
    );
    
    if (isNonBill) {
      console.log(`Skipping ${merchant}: matches non-bill patterns`);
      return;
    }

    const sortedGroup = group.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const byDay = collapseToUniqueCalendarDays(sortedGroup);
    if (byDay.length < 2) {
      console.log(`Skipping ${merchant}: fewer than 2 distinct calendar days after deduping same-day charges`);
      return;
    }

    const amounts = byDay.map((d) => d.amount);
    const dates = byDay.map((d) => d.date);

    const avgAmount = amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length;
    const amountVariance = amounts.every(amount => {
      if (avgAmount === 0) return false;
      const variance = Math.abs(amount - avgAmount) / avgAmount;
      return variance < 0.20; // Relaxed from 15% to 20%
    });

    if (!amountVariance) {
      console.log(`Skipping ${merchant}: amount variance too high (avg: $${avgAmount.toFixed(2)})`);
      return;
    }

    const timeIntervals: number[] = [];
    for (let i = 1; i < dates.length; i++) {
      const diff = dates[i].getTime() - dates[i - 1].getTime();
      if (diff > 0) timeIntervals.push(diff);
    }

    if (timeIntervals.length === 0) {
      console.log(`Skipping ${merchant}: no positive day gaps after dedupe`);
      return;
    }

    const avgInterval = timeIntervals.reduce((sum, interval) => sum + interval, 0) / timeIntervals.length;
    const intervalVariance = timeIntervals.every(interval => {
      if (avgInterval === 0) return false;
      const variance = Math.abs(interval - avgInterval) / avgInterval;
      return variance < 0.30; // Relaxed from 25% to 30%
    });

    if (!intervalVariance) {
      console.log(`Skipping ${merchant}: time variance too high`);
      return;
    }

    const daysBetween = avgInterval / (1000 * 60 * 60 * 24);
    let frequency: RecurringTransaction['frequency'];
    
    if (daysBetween >= 20 && daysBetween <= 40) { // 25-35 -> 20-40
      frequency = 'monthly';
    } else if (daysBetween >= 5 && daysBetween <= 10) { // 6-8 -> 5-10
      frequency = 'weekly';
    } else if (daysBetween >= 10 && daysBetween <= 18) { // 13-15 -> 10-18
      frequency = 'bi-weekly';
    } else if (daysBetween >= 75 && daysBetween <= 105) { // 85-95 -> 75-105
      frequency = 'quarterly';
    } else if (daysBetween >= 350 && daysBetween <= 380) { // 360-370 -> 350-380
      frequency = 'yearly';
    } else {
      console.log(`Skipping ${merchant}: unrecognized frequency (${daysBetween.toFixed(1)} days)`);
      return;
    }

    let confidence = 30; // Lower base confidence
    
    const isKnownBill = Object.values(BILL_PATTERNS).some(patterns =>
      patterns.some(pattern => merchantLower.includes(pattern))
    );
    
    if (isKnownBill) confidence += 35; // Higher boost for known bills
    if (group.length >= 3) confidence += 20; // More transactions = higher confidence
    if (amountVariance && intervalVariance) confidence += 15;
    
    if (confidence < 55) {
      console.log(`Skipping ${merchant}: confidence too low (${confidence}%)`);
      return;
    }

    const lastDate = new Date(dates[dates.length - 1]);
    const nextDueDate = calculateNextDueDate(lastDate, frequency);

    console.log(`Detected recurring: ${merchant} ($${avgAmount.toFixed(2)}, ${frequency}, ${confidence}% confidence)`);

    const stableId = `recurring-${merchant.replace(/[^a-z0-9]+/gi, '-').slice(0, 48)}`;
    const sample = byDay[byDay.length - 1].sample;
    recurring.push({
      id: stableId,
      name: sample.merchant_name || sample.name,
      amount: avgAmount,
      frequency,
      nextDueDate: nextDueDate.toISOString().split('T')[0],
      category: Array.isArray(sample.category) ? (sample.category[0] || 'Other') : 'Other',
      merchant: sample.merchant_name,
      isActive: true,
      lastProcessed: sample.date,
      averageAmount: avgAmount,
      confidence: Math.min(confidence, 100)
    });
  });

  console.log(`Found ${recurring.length} recurring transactions`);
  return recurring.sort((a, b) => b.confidence - a.confidence);
}

export function calculateNextDueDate(lastDate: Date, frequency: RecurringTransaction['frequency']): Date {
  const nextDate = new Date(lastDate);
  
  switch (frequency) {
    case 'weekly':
      nextDate.setDate(nextDate.getDate() + 7);
      break;
    case 'bi-weekly':
      nextDate.setDate(nextDate.getDate() + 14);
      break;
    case 'monthly':
      nextDate.setMonth(nextDate.getMonth() + 1);
      break;
    case 'quarterly':
      nextDate.setMonth(nextDate.getMonth() + 3);
      break;
    case 'yearly':
      nextDate.setFullYear(nextDate.getFullYear() + 1);
      break;
  }
  
  return nextDate;
}

export function generateUpcomingPayments(
  recurringTransactions: RecurringTransaction[],
  daysAhead: number = 30
): UpcomingPayment[] {
  const upcoming: UpcomingPayment[] = [];
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + daysAhead);

  recurringTransactions.forEach(transaction => {
    if (!transaction.isActive) return;

    let currentDate = new Date(transaction.nextDueDate);
    
    while (currentDate <= endDate) {
      const daysUntilDue = Math.ceil((currentDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
      
      upcoming.push({
        id: `${transaction.id}-${currentDate.toISOString().split('T')[0]}`,
        name: transaction.name,
        amount: transaction.amount,
        dueDate: currentDate.toISOString().split('T')[0],
        category: transaction.category,
        merchant: transaction.merchant,
        isOverdue: daysUntilDue < 0,
        daysUntilDue,
        recurringTransactionId: transaction.id
      });

      currentDate = calculateNextDueDate(currentDate, transaction.frequency);
    }
  });

  return upcoming.sort((a, b) => a.daysUntilDue - b.daysUntilDue);
}

export function getRecurringTransactionSummary(recurringTransactions: RecurringTransaction[]) {
  const totalMonthly = recurringTransactions
    .filter(rt => rt.isActive)
    .reduce((sum, rt) => {
      let monthlyAmount = rt.amount;
      switch (rt.frequency) {
        case 'weekly':
          monthlyAmount = rt.amount * 4.33; // Average weeks per month
          break;
        case 'bi-weekly':
          monthlyAmount = rt.amount * 2.17; // Average bi-weeks per month
          break;
        case 'quarterly':
          monthlyAmount = rt.amount / 3;
          break;
        case 'yearly':
          monthlyAmount = rt.amount / 12;
          break;
      }
      return sum + monthlyAmount;
    }, 0);

  return {
    totalMonthly,
    count: recurringTransactions.filter(rt => rt.isActive).length,
    byCategory: recurringTransactions
      .filter(rt => rt.isActive)
      .reduce((acc, rt) => {
        acc[rt.category] = (acc[rt.category] || 0) + rt.amount;
        return acc;
      }, {} as Record<string, number>)
  };
}

export function generateSampleBills(): RecurringTransaction[] {
  const today = new Date();
  const nextMonth = new Date(today);
  nextMonth.setMonth(nextMonth.getMonth() + 1);
  
  return [
    {
      id: 'sample-rent',
      name: 'Rent Payment',
      amount: 1200,
      frequency: 'monthly',
      nextDueDate: nextMonth.toISOString().split('T')[0],
      category: 'Housing',
      merchant: 'Property Management',
      isActive: true,
      lastProcessed: today.toISOString().split('T')[0],
      averageAmount: 1200,
      confidence: 95
    },
    {
      id: 'sample-electric',
      name: 'Electric Bill',
      amount: 85,
      frequency: 'monthly',
      nextDueDate: nextMonth.toISOString().split('T')[0],
      category: 'Utilities',
      merchant: 'ConEd',
      isActive: true,
      lastProcessed: today.toISOString().split('T')[0],
      averageAmount: 85,
      confidence: 90
    },
    {
      id: 'sample-internet',
      name: 'Internet Service',
      amount: 65,
      frequency: 'monthly',
      nextDueDate: nextMonth.toISOString().split('T')[0],
      category: 'Utilities',
      merchant: 'Verizon',
      isActive: true,
      lastProcessed: today.toISOString().split('T')[0],
      averageAmount: 65,
      confidence: 90
    },
    {
      id: 'sample-insurance',
      name: 'Auto Insurance',
      amount: 120,
      frequency: 'monthly',
      nextDueDate: nextMonth.toISOString().split('T')[0],
      category: 'Insurance',
      merchant: 'Geico',
      isActive: true,
      lastProcessed: today.toISOString().split('T')[0],
      averageAmount: 120,
      confidence: 95
    },
    {
      id: 'sample-netflix',
      name: 'Netflix Subscription',
      amount: 15.99,
      frequency: 'monthly',
      nextDueDate: nextMonth.toISOString().split('T')[0],
      category: 'Entertainment',
      merchant: 'Netflix',
      isActive: true,
      lastProcessed: today.toISOString().split('T')[0],
      averageAmount: 15.99,
      confidence: 95
    }
  ];
}
