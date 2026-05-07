
interface Account {
  id: string;
  name: string;
  official_name?: string;
  type: string;
  subtype: string;
  mask?: string;
  balances: {
    available: number | null;
    current: number | null;
    iso_currency_code: string | null;
  };
}

export interface Transaction {
  id: string;
  amount: number;
  date: string;
  name: string;
  category: string[];
  merchant_name?: string;
  account_id: string;
}

const userAccounts: { [userId: string]: Account[] } = {};
const userTransactions: { [userId: string]: Transaction[] } = {};

export const storage = {
  getAccounts: (userId: string): Account[] => {
    return userAccounts[userId] || [];
  },
  
  setAccounts: (userId: string, accounts: Account[]): void => {
    userAccounts[userId] = accounts;
    console.log(`Stored ${accounts.length} accounts for user:`, userId);
  },
  
  getTransactions: (userId: string): Transaction[] => {
    return userTransactions[userId] || [];
  },
  
  setTransactions: (userId: string, transactions: Transaction[]): void => {
    userTransactions[userId] = transactions;
    console.log(`Stored ${transactions.length} transactions for user:`, userId);
  },
  
  clear: (): void => {
    Object.keys(userAccounts).forEach(key => delete userAccounts[key]);
    Object.keys(userTransactions).forEach(key => delete userTransactions[key]);
  }
};
