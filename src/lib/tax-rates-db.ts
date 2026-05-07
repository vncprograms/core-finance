
export interface StateTaxRates {
  state: string;
  stateCode: string;
  incomeTaxRate: number;        // Top marginal rate (or 0 for no income tax)
  salesTaxRate: number;          // State + avg local
  propertyTaxRate: number;       // Effective rate as % of home value
  hasLocalIncomeTax: boolean;    // Some cities have income tax
  taxFriendlinessScore: number;  // 1-10 (10 = most tax friendly)
}

export interface CityTaxRates {
  city: string;
  state: string;
  localIncomeTax: number;
  totalSalesTax: number;
  propertyTaxRate: number;
  additionalFees: number;        // Transit taxes, etc.
}

export interface FederalTaxBracket {
  filingStatus: 'single' | 'married' | 'head_of_household';
  brackets: {
    min: number;
    max: number;
    rate: number;
  }[];
}

export const STATE_TAX_RATES: StateTaxRates[] = [
  { state: 'Alabama', stateCode: 'AL', incomeTaxRate: 5.0, salesTaxRate: 9.24, propertyTaxRate: 0.41, hasLocalIncomeTax: false, taxFriendlinessScore: 7 },
  { state: 'Alaska', stateCode: 'AK', incomeTaxRate: 0.0, salesTaxRate: 1.76, propertyTaxRate: 1.19, hasLocalIncomeTax: false, taxFriendlinessScore: 9 },
  { state: 'Arizona', stateCode: 'AZ', incomeTaxRate: 4.5, salesTaxRate: 8.40, propertyTaxRate: 0.62, hasLocalIncomeTax: false, taxFriendlinessScore: 7 },
  { state: 'Arkansas', stateCode: 'AR', incomeTaxRate: 5.5, salesTaxRate: 9.51, propertyTaxRate: 0.62, hasLocalIncomeTax: false, taxFriendlinessScore: 6 },
  { state: 'California', stateCode: 'CA', incomeTaxRate: 13.3, salesTaxRate: 8.68, propertyTaxRate: 0.73, hasLocalIncomeTax: false, taxFriendlinessScore: 2 },
  { state: 'Colorado', stateCode: 'CO', incomeTaxRate: 4.4, salesTaxRate: 7.77, propertyTaxRate: 0.51, hasLocalIncomeTax: false, taxFriendlinessScore: 7 },
  { state: 'Connecticut', stateCode: 'CT', incomeTaxRate: 6.99, salesTaxRate: 6.35, propertyTaxRate: 2.14, hasLocalIncomeTax: false, taxFriendlinessScore: 4 },
  { state: 'Delaware', stateCode: 'DE', incomeTaxRate: 6.6, salesTaxRate: 0.0, propertyTaxRate: 0.57, hasLocalIncomeTax: false, taxFriendlinessScore: 7 },
  { state: 'Florida', stateCode: 'FL', incomeTaxRate: 0.0, salesTaxRate: 7.08, propertyTaxRate: 0.86, hasLocalIncomeTax: false, taxFriendlinessScore: 9 },
  { state: 'Georgia', stateCode: 'GA', incomeTaxRate: 5.75, salesTaxRate: 7.40, propertyTaxRate: 0.87, hasLocalIncomeTax: false, taxFriendlinessScore: 6 },
  { state: 'Hawaii', stateCode: 'HI', incomeTaxRate: 11.0, salesTaxRate: 4.44, propertyTaxRate: 0.28, hasLocalIncomeTax: false, taxFriendlinessScore: 5 },
  { state: 'Idaho', stateCode: 'ID', incomeTaxRate: 5.8, salesTaxRate: 6.02, propertyTaxRate: 0.63, hasLocalIncomeTax: false, taxFriendlinessScore: 6 },
  { state: 'Illinois', stateCode: 'IL', incomeTaxRate: 4.95, salesTaxRate: 8.85, propertyTaxRate: 2.27, hasLocalIncomeTax: false, taxFriendlinessScore: 4 },
  { state: 'Indiana', stateCode: 'IN', incomeTaxRate: 3.15, salesTaxRate: 7.0, propertyTaxRate: 0.84, hasLocalIncomeTax: true, taxFriendlinessScore: 7 },
  { state: 'Iowa', stateCode: 'IA', incomeTaxRate: 6.0, salesTaxRate: 6.94, propertyTaxRate: 1.57, hasLocalIncomeTax: false, taxFriendlinessScore: 5 },
  { state: 'Kansas', stateCode: 'KS', incomeTaxRate: 5.7, salesTaxRate: 8.68, propertyTaxRate: 1.41, hasLocalIncomeTax: false, taxFriendlinessScore: 5 },
  { state: 'Kentucky', stateCode: 'KY', incomeTaxRate: 4.5, salesTaxRate: 6.0, propertyTaxRate: 0.86, hasLocalIncomeTax: true, taxFriendlinessScore: 7 },
  { state: 'Louisiana', stateCode: 'LA', incomeTaxRate: 4.25, salesTaxRate: 9.56, propertyTaxRate: 0.55, hasLocalIncomeTax: false, taxFriendlinessScore: 6 },
  { state: 'Maine', stateCode: 'ME', incomeTaxRate: 7.15, salesTaxRate: 5.5, propertyTaxRate: 1.36, hasLocalIncomeTax: false, taxFriendlinessScore: 5 },
  { state: 'Maryland', stateCode: 'MD', incomeTaxRate: 5.75, salesTaxRate: 6.0, propertyTaxRate: 1.09, hasLocalIncomeTax: true, taxFriendlinessScore: 5 },
  { state: 'Massachusetts', stateCode: 'MA', incomeTaxRate: 5.0, salesTaxRate: 6.25, propertyTaxRate: 1.23, hasLocalIncomeTax: false, taxFriendlinessScore: 6 },
  { state: 'Michigan', stateCode: 'MI', incomeTaxRate: 4.25, salesTaxRate: 6.0, propertyTaxRate: 1.54, hasLocalIncomeTax: true, taxFriendlinessScore: 6 },
  { state: 'Minnesota', stateCode: 'MN', incomeTaxRate: 9.85, salesTaxRate: 7.49, propertyTaxRate: 1.12, hasLocalIncomeTax: false, taxFriendlinessScore: 4 },
  { state: 'Mississippi', stateCode: 'MS', incomeTaxRate: 5.0, salesTaxRate: 7.07, propertyTaxRate: 0.79, hasLocalIncomeTax: false, taxFriendlinessScore: 7 },
  { state: 'Missouri', stateCode: 'MO', incomeTaxRate: 4.95, salesTaxRate: 8.35, propertyTaxRate: 0.97, hasLocalIncomeTax: true, taxFriendlinessScore: 6 },
  { state: 'Montana', stateCode: 'MT', incomeTaxRate: 6.75, salesTaxRate: 0.0, propertyTaxRate: 0.84, hasLocalIncomeTax: false, taxFriendlinessScore: 7 },
  { state: 'Nebraska', stateCode: 'NE', incomeTaxRate: 6.64, salesTaxRate: 6.94, propertyTaxRate: 1.73, hasLocalIncomeTax: false, taxFriendlinessScore: 5 },
  { state: 'Nevada', stateCode: 'NV', incomeTaxRate: 0.0, salesTaxRate: 8.25, propertyTaxRate: 0.60, hasLocalIncomeTax: false, taxFriendlinessScore: 9 },
  { state: 'New Hampshire', stateCode: 'NH', incomeTaxRate: 0.0, salesTaxRate: 0.0, propertyTaxRate: 2.18, hasLocalIncomeTax: false, taxFriendlinessScore: 8 },
  { state: 'New Jersey', stateCode: 'NJ', incomeTaxRate: 10.75, salesTaxRate: 6.60, propertyTaxRate: 2.49, hasLocalIncomeTax: false, taxFriendlinessScore: 2 },
  { state: 'New Mexico', stateCode: 'NM', incomeTaxRate: 5.9, salesTaxRate: 7.83, propertyTaxRate: 0.80, hasLocalIncomeTax: false, taxFriendlinessScore: 6 },
  { state: 'New York', stateCode: 'NY', incomeTaxRate: 10.9, salesTaxRate: 8.52, propertyTaxRate: 1.72, hasLocalIncomeTax: true, taxFriendlinessScore: 2 },
  { state: 'North Carolina', stateCode: 'NC', incomeTaxRate: 4.75, salesTaxRate: 6.98, propertyTaxRate: 0.84, hasLocalIncomeTax: false, taxFriendlinessScore: 7 },
  { state: 'North Dakota', stateCode: 'ND', incomeTaxRate: 2.9, salesTaxRate: 7.00, propertyTaxRate: 0.98, hasLocalIncomeTax: false, taxFriendlinessScore: 8 },
  { state: 'Ohio', stateCode: 'OH', incomeTaxRate: 3.75, salesTaxRate: 7.25, propertyTaxRate: 1.56, hasLocalIncomeTax: true, taxFriendlinessScore: 6 },
  { state: 'Oklahoma', stateCode: 'OK', incomeTaxRate: 4.75, salesTaxRate: 8.98, propertyTaxRate: 0.90, hasLocalIncomeTax: false, taxFriendlinessScore: 6 },
  { state: 'Oregon', stateCode: 'OR', incomeTaxRate: 9.9, salesTaxRate: 0.0, propertyTaxRate: 0.97, hasLocalIncomeTax: false, taxFriendlinessScore: 6 },
  { state: 'Pennsylvania', stateCode: 'PA', incomeTaxRate: 3.07, salesTaxRate: 6.34, propertyTaxRate: 1.58, hasLocalIncomeTax: true, taxFriendlinessScore: 6 },
  { state: 'Rhode Island', stateCode: 'RI', incomeTaxRate: 5.99, salesTaxRate: 7.0, propertyTaxRate: 1.63, hasLocalIncomeTax: false, taxFriendlinessScore: 5 },
  { state: 'South Carolina', stateCode: 'SC', incomeTaxRate: 6.5, salesTaxRate: 7.50, propertyTaxRate: 0.57, hasLocalIncomeTax: false, taxFriendlinessScore: 6 },
  { state: 'South Dakota', stateCode: 'SD', incomeTaxRate: 0.0, salesTaxRate: 6.40, propertyTaxRate: 1.31, hasLocalIncomeTax: false, taxFriendlinessScore: 9 },
  { state: 'Tennessee', stateCode: 'TN', incomeTaxRate: 0.0, salesTaxRate: 9.55, propertyTaxRate: 0.71, hasLocalIncomeTax: false, taxFriendlinessScore: 8 },
  { state: 'Texas', stateCode: 'TX', incomeTaxRate: 0.0, salesTaxRate: 8.20, propertyTaxRate: 1.80, hasLocalIncomeTax: false, taxFriendlinessScore: 8 },
  { state: 'Utah', stateCode: 'UT', incomeTaxRate: 4.85, salesTaxRate: 7.19, propertyTaxRate: 0.60, hasLocalIncomeTax: false, taxFriendlinessScore: 7 },
  { state: 'Vermont', stateCode: 'VT', incomeTaxRate: 8.75, salesTaxRate: 6.24, propertyTaxRate: 1.90, hasLocalIncomeTax: false, taxFriendlinessScore: 4 },
  { state: 'Virginia', stateCode: 'VA', incomeTaxRate: 5.75, salesTaxRate: 5.75, propertyTaxRate: 0.82, hasLocalIncomeTax: false, taxFriendlinessScore: 6 },
  { state: 'Washington', stateCode: 'WA', incomeTaxRate: 0.0, salesTaxRate: 9.38, propertyTaxRate: 0.98, hasLocalIncomeTax: false, taxFriendlinessScore: 8 },
  { state: 'West Virginia', stateCode: 'WV', incomeTaxRate: 6.5, salesTaxRate: 6.50, propertyTaxRate: 0.59, hasLocalIncomeTax: false, taxFriendlinessScore: 6 },
  { state: 'Wisconsin', stateCode: 'WI', incomeTaxRate: 7.65, salesTaxRate: 5.43, propertyTaxRate: 1.85, hasLocalIncomeTax: false, taxFriendlinessScore: 5 },
  { state: 'Wyoming', stateCode: 'WY', incomeTaxRate: 0.0, salesTaxRate: 5.36, propertyTaxRate: 0.61, hasLocalIncomeTax: false, taxFriendlinessScore: 10 }
];

export const CITY_TAX_RATES: CityTaxRates[] = [
  { city: 'New York', state: 'NY', localIncomeTax: 3.876, totalSalesTax: 8.875, propertyTaxRate: 0.88, additionalFees: 0.34 },
  { city: 'San Francisco', state: 'CA', localIncomeTax: 0.38, totalSalesTax: 8.625, propertyTaxRate: 0.73, additionalFees: 0.0 },
  { city: 'Los Angeles', state: 'CA', localIncomeTax: 0.0, totalSalesTax: 9.5, propertyTaxRate: 0.72, additionalFees: 0.0 },
  { city: 'Philadelphia', state: 'PA', localIncomeTax: 3.8398, totalSalesTax: 8.0, propertyTaxRate: 0.98, additionalFees: 0.0 },
  { city: 'Detroit', state: 'MI', localIncomeTax: 2.4, totalSalesTax: 6.0, propertyTaxRate: 3.05, additionalFees: 0.0 },
  { city: 'Columbus', state: 'OH', localIncomeTax: 2.5, totalSalesTax: 7.5, propertyTaxRate: 1.62, additionalFees: 0.0 },
  { city: 'Kansas City', state: 'MO', localIncomeTax: 1.0, totalSalesTax: 9.125, propertyTaxRate: 1.45, additionalFees: 0.0 },
  { city: 'Louisville', state: 'KY', localIncomeTax: 2.2, totalSalesTax: 6.0, propertyTaxRate: 1.02, additionalFees: 0.0 },
  { city: 'Baltimore', state: 'MD', localIncomeTax: 3.2, totalSalesTax: 6.0, propertyTaxRate: 2.27, additionalFees: 0.0 },
  { city: 'Denver', state: 'CO', localIncomeTax: 0.0, totalSalesTax: 8.81, propertyTaxRate: 0.52, additionalFees: 0.0 },
  { city: 'Seattle', state: 'WA', localIncomeTax: 0.0, totalSalesTax: 10.25, propertyTaxRate: 1.0, additionalFees: 0.0 },
  { city: 'Portland', state: 'OR', localIncomeTax: 0.0, totalSalesTax: 0.0, propertyTaxRate: 1.13, additionalFees: 1.0 },
  { city: 'Austin', state: 'TX', localIncomeTax: 0.0, totalSalesTax: 8.25, propertyTaxRate: 1.81, additionalFees: 0.0 },
  { city: 'Miami', state: 'FL', localIncomeTax: 0.0, totalSalesTax: 7.0, propertyTaxRate: 0.98, additionalFees: 0.0 },
  { city: 'Chicago', state: 'IL', localIncomeTax: 0.0, totalSalesTax: 10.25, propertyTaxRate: 2.19, additionalFees: 0.0 },
];

export const FEDERAL_TAX_BRACKETS: FederalTaxBracket[] = [
  {
    filingStatus: 'single',
    brackets: [
      { min: 0, max: 11600, rate: 10 },
      { min: 11600, max: 47150, rate: 12 },
      { min: 47150, max: 100525, rate: 22 },
      { min: 100525, max: 191950, rate: 24 },
      { min: 191950, max: 243725, rate: 32 },
      { min: 243725, max: 609350, rate: 35 },
      { min: 609350, max: Infinity, rate: 37 }
    ]
  },
  {
    filingStatus: 'married',
    brackets: [
      { min: 0, max: 23200, rate: 10 },
      { min: 23200, max: 94300, rate: 12 },
      { min: 94300, max: 201050, rate: 22 },
      { min: 201050, max: 383900, rate: 24 },
      { min: 383900, max: 487450, rate: 32 },
      { min: 487450, max: 731200, rate: 35 },
      { min: 731200, max: Infinity, rate: 37 }
    ]
  },
  {
    filingStatus: 'head_of_household',
    brackets: [
      { min: 0, max: 16550, rate: 10 },
      { min: 16550, max: 63100, rate: 12 },
      { min: 63100, max: 100500, rate: 22 },
      { min: 100500, max: 191950, rate: 24 },
      { min: 191950, max: 243700, rate: 32 },
      { min: 243700, max: 609350, rate: 35 },
      { min: 609350, max: Infinity, rate: 37 }
    ]
  }
];

export function getStateTaxRate(state: string): StateTaxRates | undefined {
  return STATE_TAX_RATES.find(s => 
    s.state.toLowerCase() === state.toLowerCase() || 
    s.stateCode.toLowerCase() === state.toLowerCase()
  );
}

export function getCityTaxRate(city: string, state: string): CityTaxRates | undefined {
  return CITY_TAX_RATES.find(c => 
    c.city.toLowerCase() === city.toLowerCase() && 
    c.state.toLowerCase() === state.toLowerCase()
  );
}

export function calculateFederalTax(income: number, filingStatus: 'single' | 'married' | 'head_of_household'): number {
  const brackets = FEDERAL_TAX_BRACKETS.find(b => b.filingStatus === filingStatus)?.brackets || [];
  let tax = 0;
  
  for (const bracket of brackets) {
    if (income > bracket.min) {
      const taxableInThisBracket = Math.min(income, bracket.max) - bracket.min;
      tax += (taxableInThisBracket * bracket.rate) / 100;
    }
  }
  
  return tax;
}

export function getNoIncomeTaxStates(): string[] {
  return STATE_TAX_RATES
    .filter(s => s.incomeTaxRate === 0)
    .map(s => s.state);
}

export function getMostTaxFriendlyStates(limit: number = 10): StateTaxRates[] {
  return STATE_TAX_RATES
    .sort((a, b) => b.taxFriendlinessScore - a.taxFriendlinessScore)
    .slice(0, limit);
}

export function getLeastTaxFriendlyStates(limit: number = 10): StateTaxRates[] {
  return STATE_TAX_RATES
    .sort((a, b) => a.taxFriendlinessScore - b.taxFriendlinessScore)
    .slice(0, limit);
}

