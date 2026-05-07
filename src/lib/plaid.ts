
export interface PlaidConfig {
  clientId: string;
  secret: string;
  environment: 'sandbox' | 'development' | 'production';
}

export interface PlaidAccount {
  account_id: string;
  name: string;
  type: string;
  subtype: string;
  balance: {
    available: number;
    current: number;
  };
}

export interface PlaidTransaction {
  transaction_id: string;
  account_id: string;
  amount: number;
  date: string;
  name: string;
  merchant_name?: string;
  category: string[];
  account_owner?: string;
}

export class PlaidService {
  private config: PlaidConfig;

  constructor(config: PlaidConfig) {
    this.config = config;
  }

  async createLinkToken(_userId: string): Promise<string> {
    throw new Error('Plaid integration not yet implemented');
  }

  async exchangePublicToken(_publicToken: string): Promise<string> {
    throw new Error('Plaid integration not yet implemented');
  }

  async getAccounts(_accessToken: string): Promise<PlaidAccount[]> {
    throw new Error('Plaid integration not yet implemented');
  }

  async getTransactions(
    _accessToken: string,
    _startDate: string,
    _endDate: string
  ): Promise<PlaidTransaction[]> {
    throw new Error('Plaid integration not yet implemented');
  }
}

