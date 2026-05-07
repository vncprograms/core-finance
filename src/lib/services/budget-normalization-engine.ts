

import { CostOfLivingData, getCostOfLiving } from '../cost-of-living-db';
import { StateTaxRates, getStateTaxRate, getCityTaxRate, CityTaxRates } from '../tax-rates-db';


export interface LocationEconomicProfile {
  state: string;
  city: string;
  zipCode?: string;
  metroClassification: 'metro' | 'suburban' | 'rural';
  groceryIndex: number;       // 1.00 = national average
  diningIndex: number;
  gasIndex: number;
  salesTaxRate: number;       // effective rate as decimal (e.g. 0.0635)
  incomeTaxRate: number;      // state + local combined
  rentMedian: number;         // estimated monthly
  utilityAverage: number;     // estimated monthly
  overallCostIndex: number;   // composite
}

export interface NormalizedBudget {
  category: string;
  userBudget: number;              // what the user set
  nationalEquivalent: number;      // what it equals at national average
  localIndex: number;              // the COL index for this category
  tightnessScore: number;          // 0-100, higher = tighter budget relative to location
  tightnessLabel: 'very_tight' | 'tight' | 'moderate' | 'comfortable' | 'generous';
  insight: string;                 // human-readable insight
}

export interface PostTaxSpending {
  category: string;
  preTaxAmount: number;
  applicableTaxRate: number;       // decimal
  taxAmount: number;
  effectiveAmount: number;         // what you actually pay
  isTaxExempt: boolean;
  exemptionNote?: string;
}

export interface BudgetAlertThreshold {
  budgetId: string;
  category: string;
  limit: number;
  spent: number;
  percentage: number;
  alertLevel: 'safe' | 'warning' | 'danger' | 'exceeded';
  message: string;
  shouldNotify: boolean;
}


interface CategoryTaxRule {
  category: string;
  taxExempt: boolean;
  partialExemption: boolean;
  exemptionRate: number;  // 0 = fully taxed, 1 = fully exempt
  note: string;
}


const STATE_CATEGORY_TAX_RULES: Record<string, CategoryTaxRule[]> = {
  DEFAULT: [
    { category: 'Groceries', taxExempt: true, partialExemption: false, exemptionRate: 1.0, note: 'Groceries exempt in most states' },
    { category: 'Food & Dining', taxExempt: false, partialExemption: false, exemptionRate: 0, note: 'Restaurant meals fully taxed' },
    { category: 'Housing', taxExempt: true, partialExemption: false, exemptionRate: 1.0, note: 'Rent not subject to sales tax' },
    { category: 'Healthcare', taxExempt: true, partialExemption: false, exemptionRate: 1.0, note: 'Medical services exempt' },
    { category: 'Transportation', taxExempt: false, partialExemption: true, exemptionRate: 0.5, note: 'Gas taxed separately; transit exempt' },
    { category: 'Entertainment', taxExempt: false, partialExemption: false, exemptionRate: 0, note: 'Fully taxed' },
    { category: 'Shopping', taxExempt: false, partialExemption: false, exemptionRate: 0, note: 'Fully taxed' },
    { category: 'Utilities', taxExempt: true, partialExemption: true, exemptionRate: 0.7, note: 'Residential utilities partially exempt' },
    { category: 'Travel', taxExempt: false, partialExemption: false, exemptionRate: 0, note: 'Hotels and travel fully taxed' },
  ],
  MA: [
    { category: 'Shopping', taxExempt: false, partialExemption: true, exemptionRate: 0.4, note: 'Clothing under $175 exempt in MA' },
  ],
  CT: [
    { category: 'Shopping', taxExempt: false, partialExemption: true, exemptionRate: 0.2, note: 'Clothing under $50 exempt in CT' },
  ],
  PA: [
    { category: 'Shopping', taxExempt: true, partialExemption: false, exemptionRate: 1.0, note: 'Clothing exempt in PA' },
  ],
  AL: [{ category: 'Groceries', taxExempt: false, partialExemption: false, exemptionRate: 0, note: 'AL taxes groceries at full rate' }],
  MS: [{ category: 'Groceries', taxExempt: false, partialExemption: false, exemptionRate: 0, note: 'MS taxes groceries at full rate' }],
  SD: [{ category: 'Groceries', taxExempt: false, partialExemption: false, exemptionRate: 0, note: 'SD taxes groceries at full rate' }],
};


export class BudgetNormalizationEngine {
  private colData: CostOfLivingData | undefined;
  private stateTaxData: StateTaxRates | undefined;
  private cityTaxData: CityTaxRates | undefined;
  private stateCode: string;

  constructor(
    private city: string,
    private state: string,
    private zipCode?: string
  ) {
    this.colData = getCostOfLiving(city, state);
    this.stateTaxData = getStateTaxRate(state);
    this.cityTaxData = getCityTaxRate(city, state);
    this.stateCode = this.stateTaxData?.stateCode || state.substring(0, 2).toUpperCase();
  }


  buildLocationProfile(): LocationEconomicProfile {
    const salesTax = this.cityTaxData?.totalSalesTax ?? this.stateTaxData?.salesTaxRate ?? 0;
    const incomeTax = (this.stateTaxData?.incomeTaxRate ?? 0) + (this.cityTaxData?.localIncomeTax ?? 0);

    return {
      state: this.state,
      city: this.city,
      zipCode: this.zipCode,
      metroClassification: this.inferMetroClassification(),
      groceryIndex: (this.colData?.groceriesIndex ?? 100) / 100,
      diningIndex: (this.colData?.miscIndex ?? 100) / 100,  // dining approximated by misc
      gasIndex: (this.colData?.transportationIndex ?? 100) / 100,
      salesTaxRate: salesTax / 100,
      incomeTaxRate: incomeTax / 100,
      rentMedian: this.estimateRentMedian(),
      utilityAverage: this.estimateUtilityAverage(),
      overallCostIndex: (this.colData?.overallIndex ?? 100) / 100,
    };
  }


  
  normalizeBudget(category: string, userBudget: number): NormalizedBudget {
    const localIndex = this.getCategoryIndex(category);
    const nationalEquivalent = userBudget / localIndex;
    
    const nationalBaseline = this.getNationalCategoryBaseline(category);
    const locationAdjustedBaseline = nationalBaseline * localIndex;
    const ratio = locationAdjustedBaseline > 0 ? userBudget / locationAdjustedBaseline : 1;

    const tightnessScore = Math.min(100, Math.max(0, Math.round(ratio * 50)));
    const tightnessLabel = this.getTightnessLabel(ratio);

    const percentDiff = Math.round((localIndex - 1) * 100);
    const direction = percentDiff > 0 ? 'above' : 'below';
    const insight = percentDiff === 0
      ? `Your $${userBudget} ${category} budget is at the national average.`
      : `${category} costs are ${Math.abs(percentDiff)}% ${direction} national average in ${this.city}. ` +
        `Your $${userBudget} budget equals $${Math.round(nationalEquivalent)} nationally — ${tightnessLabel.replace('_', ' ')}.`;

    return {
      category,
      userBudget,
      nationalEquivalent: Math.round(nationalEquivalent),
      localIndex,
      tightnessScore,
      tightnessLabel,
      insight,
    };
  }

  
  normalizeAll(budgets: { category: string; limit: number }[]): NormalizedBudget[] {
    return budgets.map(b => this.normalizeBudget(b.category, b.limit));
  }


  
  calculatePostTaxSpending(category: string, preTaxAmount: number): PostTaxSpending {
    const salesTaxRate = (this.cityTaxData?.totalSalesTax ?? this.stateTaxData?.salesTaxRate ?? 0) / 100;
    const rule = this.getCategoryTaxRule(category);

    if (rule.taxExempt) {
      return {
        category,
        preTaxAmount,
        applicableTaxRate: 0,
        taxAmount: 0,
        effectiveAmount: preTaxAmount,
        isTaxExempt: true,
        exemptionNote: rule.note,
      };
    }

    const effectiveTaxRate = salesTaxRate * (1 - rule.exemptionRate);
    const taxAmount = preTaxAmount * effectiveTaxRate;

    return {
      category,
      preTaxAmount,
      applicableTaxRate: effectiveTaxRate,
      taxAmount: Math.round(taxAmount * 100) / 100,
      effectiveAmount: Math.round((preTaxAmount + taxAmount) * 100) / 100,
      isTaxExempt: false,
      exemptionNote: rule.partialExemption ? rule.note : undefined,
    };
  }

  
  calculateAllPostTax(budgets: { category: string; spent: number }[]): PostTaxSpending[] {
    return budgets.map(b => this.calculatePostTaxSpending(b.category, b.spent));
  }


  
  evaluateAlerts(budgets: {
    id: string;
    category: string;
    limit: number;
    spent: number;
  }[]): BudgetAlertThreshold[] {
    return budgets.map(budget => {
      const percentage = budget.limit > 0 ? (budget.spent / budget.limit) * 100 : 0;
      let alertLevel: BudgetAlertThreshold['alertLevel'];
      let message: string;
      let shouldNotify = false;

      if (percentage >= 100) {
        alertLevel = 'exceeded';
        message = `🚨 You've exceeded your ${budget.category} budget by $${Math.round(budget.spent - budget.limit)}. ` +
          `Spent $${Math.round(budget.spent)} of $${Math.round(budget.limit)}.`;
        shouldNotify = true;
      } else if (percentage >= 90) {
        alertLevel = 'danger';
        message = `⚠️ ${budget.category} is at ${Math.round(percentage)}% — only $${Math.round(budget.limit - budget.spent)} remaining.`;
        shouldNotify = true;
      } else if (percentage >= 75) {
        alertLevel = 'warning';
        message = `📊 ${budget.category} is at ${Math.round(percentage)}%. $${Math.round(budget.limit - budget.spent)} left this month.`;
        shouldNotify = false; // Only notify at 90%+ by default
      } else {
        alertLevel = 'safe';
        message = `✅ ${budget.category} is on track at ${Math.round(percentage)}%.`;
        shouldNotify = false;
      }

      return {
        budgetId: budget.id,
        category: budget.category,
        limit: budget.limit,
        spent: budget.spent,
        percentage: Math.round(percentage * 10) / 10,
        alertLevel,
        message,
        shouldNotify,
      };
    });
  }


  private getCategoryIndex(category: string): number {
    if (!this.colData) return 1.0;

    const cat = category.toLowerCase();
    if (cat.includes('housing') || cat.includes('rent')) return this.colData.housingIndex / 100;
    if (cat.includes('grocer') || cat.includes('food')) return this.colData.groceriesIndex / 100;
    if (cat.includes('dining') || cat.includes('restaurant')) return this.colData.miscIndex / 100;
    if (cat.includes('transport') || cat.includes('gas') || cat.includes('car')) return this.colData.transportationIndex / 100;
    if (cat.includes('health') || cat.includes('medical')) return this.colData.healthcareIndex / 100;
    if (cat.includes('utilit') || cat.includes('electric') || cat.includes('water')) return this.colData.utilitiesIndex / 100;
    if (cat.includes('entertain') || cat.includes('shop') || cat.includes('travel')) return this.colData.miscIndex / 100;
    return this.colData.overallIndex / 100;
  }

  
  private getNationalCategoryBaseline(category: string): number {
    const baselines: Record<string, number> = {
      'housing': 1700,
      'rent': 1700,
      'groceries': 450,
      'food & dining': 650,
      'food': 650,
      'dining': 300,
      'transportation': 350,
      'gas': 150,
      'healthcare': 250,
      'utilities': 200,
      'entertainment': 200,
      'shopping': 300,
      'travel': 200,
    };

    const cat = category.toLowerCase();
    for (const [key, value] of Object.entries(baselines)) {
      if (cat.includes(key)) return value;
    }
    return 300; // default
  }

  private getTightnessLabel(ratio: number): NormalizedBudget['tightnessLabel'] {
    if (ratio < 0.6) return 'very_tight';
    if (ratio < 0.85) return 'tight';
    if (ratio < 1.15) return 'moderate';
    if (ratio < 1.5) return 'comfortable';
    return 'generous';
  }

  private getCategoryTaxRule(category: string): CategoryTaxRule {
    const stateRules = STATE_CATEGORY_TAX_RULES[this.stateCode];
    if (stateRules) {
      const stateRule = stateRules.find(r =>
        category.toLowerCase().includes(r.category.toLowerCase())
      );
      if (stateRule) return stateRule;
    }

    const defaultRules = STATE_CATEGORY_TAX_RULES.DEFAULT;
    const defaultRule = defaultRules.find(r =>
      category.toLowerCase().includes(r.category.toLowerCase())
    );

    return defaultRule || {
      category,
      taxExempt: false,
      partialExemption: false,
      exemptionRate: 0,
      note: 'Standard sales tax applies',
    };
  }

  private inferMetroClassification(): LocationEconomicProfile['metroClassification'] {
    if (!this.colData) return 'suburban';
    if (this.colData.overallIndex >= 140) return 'metro';
    if (this.colData.overallIndex >= 100) return 'suburban';
    return 'rural';
  }

  private estimateRentMedian(): number {
    const nationalMedian = 1700;
    const housingIndex = this.colData?.housingIndex ?? 100;
    return Math.round((nationalMedian * housingIndex) / 100);
  }

  private estimateUtilityAverage(): number {
    const nationalAvg = 200;
    const utilIndex = this.colData?.utilitiesIndex ?? 100;
    return Math.round((nationalAvg * utilIndex) / 100);
  }
}
