import { Configuration, PlaidApi, PlaidEnvironments } from 'plaid';

const rawEnv = (process.env.PLAID_ENV || 'production').trim().toLowerCase();
export const PLAID_ENV =
  rawEnv === 'production' ? 'production' : rawEnv === 'development' ? 'development' : 'sandbox';

export const PLAID_CLIENT_ID = process.env.PLAID_CLIENT_ID || '';
export const PLAID_SECRET = process.env.PLAID_SECRET || '';
export const PLAID_REDIRECT_URI = process.env.PLAID_REDIRECT_URI || '';


export function getPlaidProductsFromEnv(): string[] {
  const raw = (process.env.PLAID_PRODUCTS || 'transactions,auth').toLowerCase();
  return raw.split(/[\s,]+/).filter(Boolean);
}

export function plaidEnvIncludesTransactions(): boolean {
  return getPlaidProductsFromEnv().includes('transactions');
}

const PLAID_BASE_PATH =
  PLAID_ENV === 'production'
    ? PlaidEnvironments.production
    : PLAID_ENV === 'development'
      ? PlaidEnvironments.development
      : PlaidEnvironments.sandbox;

if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'test') {
  console.log('Plaid Configuration:', {
    env: PLAID_ENV,
    basePath: PLAID_BASE_PATH ? '(set)' : 'MISSING',
    clientId: PLAID_CLIENT_ID ? `${String(PLAID_CLIENT_ID).slice(0, 8)}...` : 'MISSING - Set PLAID_CLIENT_ID',
    hasSecret: !!PLAID_SECRET,
    redirectUri: PLAID_REDIRECT_URI || '(none)',
  });
}

const configuration = new Configuration({
  basePath: PLAID_BASE_PATH,
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': PLAID_CLIENT_ID,
      'PLAID-SECRET': PLAID_SECRET,
    },
  },
});

export const plaidClient = new PlaidApi(configuration);

export const PLAID_LINK_CONFIG = {
  env: PLAID_ENV as 'sandbox' | 'development' | 'production',
  clientName: 'Core Finance',
  product: ['transactions'] as const,
  countryCodes: ['US'] as const,
  language: 'en',
  webhook: `${process.env.NEXT_PUBLIC_APP_URL}/api/plaid/webhook`,
  redirectUri: PLAID_REDIRECT_URI,
};

export interface PlaidAccount {
  account_id: string;
  name: string;
  official_name?: string;
  type: string;
  subtype?: string;
  mask?: string;
  balances: {
    available: number | null;
    current: number | null;
    iso_currency_code: string | null;
  };
}

export interface PlaidTransaction {
  transaction_id: string;
  account_id: string;
  amount: number;
  date: string;
  name: string;
  merchant_name?: string;
  category?: string[];
  category_id?: string;
  account_owner?: string;
  pending: boolean;
  iso_currency_code?: string;
}
