import { Transaction } from './storage';
import { parsePlaidDate, isSameCalendarMonth } from './plaid-dates';


export function calculateCategoryData(transactions: Transaction[]) {
  const now = new Date();

  const currentMonthTransactions = transactions.filter(t => {
    const transactionDate = parsePlaidDate(t.date);
    return transactionDate != null && isSameCalendarMonth(transactionDate, now);
  });

  const expenses = currentMonthTransactions.filter(t => t.amount > 0);
  const income = currentMonthTransactions.filter(t => t.amount < 0);
  
  const expenseCategoryData = expenses.reduce((acc, transaction) => {
    let category = 'Other';
    
    if (transaction.category && transaction.category.length > 0) {
      const rawCategory = transaction.category[0];
      category = normalizeCategory(rawCategory);
    }
    
    const amount = Math.abs(transaction.amount);

    const existing = acc.find(item => item.name === category);
    if (existing) {
      existing.value += amount;
    } else {
      acc.push({ name: category, value: amount });
    }
    return acc;
  }, [] as { name: string; value: number }[]);
  
  const incomeCategoryData = income.reduce((acc, transaction) => {
    const category = transaction.category && transaction.category.length > 0 
      ? transaction.category[0] 
      : 'Income';
    const amount = Math.abs(transaction.amount);

    const existing = acc.find(item => item.name === category);
    if (existing) {
      existing.value += amount;
    } else {
      acc.push({ name: category, value: amount });
    }
    return acc;
  }, [] as { name: string; value: number }[]);
  
  const categoryData = expenseCategoryData;

  const totalSpending = categoryData.reduce((sum, item) => sum + item.value, 0);

  const categoryDataWithPercentages = categoryData
    .filter(item => item.value > 0)
    .map(item => ({
      ...item,
      percentage: totalSpending > 0 ? (item.value / totalSpending) * 100 : 0,
      originalValue: item.value,
    }))
    .sort((a, b) => b.percentage - a.percentage);

  return {
    categoryData: categoryDataWithPercentages,
    totalSpending,
    expenseCategoryData,
    incomeCategoryData,
  };
}


function normalizeCategory(plaidCategory: string): string {
  const categoryMapping: Record<string, string> = {
    'Food and Drink': 'Food and Drink',
    'Restaurants': 'Food and Drink',
    'Fast Food': 'Food and Drink',
    'Coffee Shops': 'Food and Drink',
    'Bars': 'Food and Drink',
    'Groceries': 'Food and Drink',
    'Food': 'Food and Drink',
    'Dining': 'Food and Drink',
    'Restaurant': 'Food and Drink',
    'Cafe': 'Food and Drink',
    'Bakery': 'Food and Drink',
    'Deli': 'Food and Drink',
    'Pizza': 'Food and Drink',
    'Sandwich': 'Food and Drink',
    'Burgers': 'Food and Drink',
    
    'Transportation': 'Transportation',
    'Taxi': 'Transportation',
    'Ride Share': 'Transportation',
    'Rideshare': 'Transportation',
    'Gas': 'Transportation',
    'Gas Stations': 'Transportation',
    'Parking': 'Transportation',
    'Tolls': 'Transportation',
    'Public Transportation': 'Transportation',
    'Airlines': 'Transportation',
    'Air Travel': 'Transportation',
    'Train': 'Transportation',
    'Bus': 'Transportation',
    'Subway': 'Transportation',
    'Metro': 'Transportation',
    'Uber': 'Transportation',
    'Lyft': 'Transportation',
    'Taxicabs': 'Transportation',
    
    'Shopping': 'Shopping',
    'Clothing': 'Shopping',
    'Electronics': 'Shopping',
    'Department Stores': 'Shopping',
    'Online Shopping': 'Shopping',
    'Retail': 'Shopping',
    'Supermarkets': 'Shopping',
    'Convenience Stores': 'Shopping',
    'Pharmacy': 'Shopping',
    'Drugstores': 'Shopping',
    'Books': 'Shopping',
    'Sporting Goods': 'Shopping',
    'Home Improvement': 'Shopping',
    'Furniture': 'Shopping',
    'Hardware': 'Shopping',
    
    'Entertainment': 'Entertainment',
    'Movies': 'Entertainment',
    'Music': 'Entertainment',
    'Games': 'Entertainment',
    'Sports': 'Entertainment',
    'Amusement': 'Entertainment',
    'Theaters': 'Entertainment',
    'Concerts': 'Entertainment',
    'Streaming': 'Entertainment',
    'Gaming': 'Entertainment',
    'Hobbies': 'Entertainment',
    'Recreation': 'Entertainment',
    
    'Healthcare': 'Healthcare',
    'Medical': 'Healthcare',
    'Doctor': 'Healthcare',
    'Dental': 'Healthcare',
    'Insurance': 'Healthcare',
    'Fitness': 'Healthcare',
    'Gym': 'Healthcare',
    'Wellness': 'Healthcare',
    'Hospital': 'Healthcare',
    'Clinic': 'Healthcare',
    
    'Travel': 'Travel',
    'Hotels': 'Travel',
    'Vacation': 'Travel',
    'Lodging': 'Travel',
    'Accommodation': 'Travel',
    'Motel': 'Travel',
    'Resort': 'Travel',
    'Travel Agency': 'Travel',
    
    'Bills and Utilities': 'Bills and Utilities',
    'Utilities': 'Bills and Utilities',
    'Rent': 'Bills and Utilities',
    'Mortgage': 'Bills and Utilities',
    'Internet': 'Bills and Utilities',
    'Phone': 'Bills and Utilities',
    'Electric': 'Bills and Utilities',
    'Water': 'Bills and Utilities',
    'Cable': 'Bills and Utilities',
    'Electricity': 'Bills and Utilities',
    'Gas Utilities': 'Bills and Utilities',
    'Sewer': 'Bills and Utilities',
    'Trash': 'Bills and Utilities',
    'Heating': 'Bills and Utilities',
    'Cooling': 'Bills and Utilities',
    
    'Payroll': 'Income',
    'Salary': 'Income',
    'Deposit': 'Income',
    'Transfer': 'Income',
    'Credit': 'Income',
    'Paycheck': 'Income',
    'Direct Deposit': 'Income',
    'ATM': 'Income',
    
    'Bank Fees': 'Financial',
    'Service Fees': 'Financial',
    'Financial': 'Financial',
    'Investments': 'Financial',
    'Loans': 'Financial',
    'Credit Card': 'Financial',
    'Bank': 'Financial',
    
    'Other': 'Other',
    'General': 'Other',
    'Miscellaneous': 'Other'
  };
  
  return categoryMapping[plaidCategory] || plaidCategory;
}


export function getFoodAndDrinkSpending(categoryData: Array<{ name: string; originalValue: number; percentage: number }>) {
  const foodAndDrink = categoryData.find(item => item.name === 'Food and Drink');
  
  if (foodAndDrink) {
    return {
      category: 'Food and Drink',
      amount: foodAndDrink.originalValue,
      percentage: foodAndDrink.percentage
    };
  }
  
  const foodRelated = categoryData.find(item => {
    const name = item.name.toLowerCase();
    return name.includes('food') || 
           name.includes('dining') || 
           name.includes('restaurant') || 
           name.includes('drink') ||
           name.includes('grocery');
  });
  
  return foodRelated ? {
    category: foodRelated.name,
    amount: foodRelated.originalValue,
    percentage: foodRelated.percentage
  } : null;
}

