
export interface UserProfile {
  id: string;
  location: {
    state: string;
    city: string;
    zipCode: string;
  };
  income: {
    annual: number;
    frequency: 'weekly' | 'bi-weekly' | 'monthly' | 'annually';
    gross: number;
    net: number;
  };
  taxes: {
    federalRate: number;
    stateRate: number;
    localRate: number;
    totalRate: number;
  };
  family: {
    size: number;
    dependents: number;
    maritalStatus: 'single' | 'married' | 'head_of_household';
  };
  preferences: {
    riskTolerance: 'conservative' | 'moderate' | 'aggressive';
    savingsGoal: number;
    emergencyFundMonths: number;
  };
}

export interface PersonalizedBudget {
  category: string;
  recommended: number;
  minimum: number;
  maximum: number;
  reasoning: string;
  priority: 'essential' | 'important' | 'optional';
  taxOptimized: boolean;
}

export interface LocationData {
  state: string;
  costOfLivingIndex: number;
  housingCost: number;
  transportationCost: number;
  healthcareCost: number;
  groceriesCost: number;
  utilitiesCost: number;
}

const STATE_TAX_RATES: Record<string, { rate: number; brackets?: Array<{min: number, max: number, rate: number}> }> = {
  'CA': { rate: 0.13, brackets: [
    { min: 0, max: 9325, rate: 0.01 },
    { min: 9325, max: 22107, rate: 0.02 },
    { min: 22107, max: 34892, rate: 0.04 },
    { min: 34892, max: 48435, rate: 0.06 },
    { min: 48435, max: 61214, rate: 0.08 },
    { min: 61214, max: 312686, rate: 0.093 },
    { min: 312686, max: 375221, rate: 0.103 },
    { min: 375221, max: 625369, rate: 0.113 },
    { min: 625369, max: Infinity, rate: 0.123 }
  ]},
  'NY': { rate: 0.10, brackets: [
    { min: 0, max: 8500, rate: 0.04 },
    { min: 8500, max: 11700, rate: 0.045 },
    { min: 11700, max: 13900, rate: 0.0525 },
    { min: 13900, max: 21400, rate: 0.059 },
    { min: 21400, max: 80650, rate: 0.0625 },
    { min: 80650, max: 215400, rate: 0.0685 },
    { min: 215400, max: 1077550, rate: 0.0965 },
    { min: 1077550, max: Infinity, rate: 0.103 }
  ]},
  'TX': { rate: 0.00 }, // No state income tax
  'FL': { rate: 0.00 }, // No state income tax
  'WA': { rate: 0.00 }, // No state income tax
  'NV': { rate: 0.00 }, // No state income tax
  'SD': { rate: 0.00 }, // No state income tax
  'WY': { rate: 0.00 }, // No state income tax
  'TN': { rate: 0.00 }, // No state income tax
  'NH': { rate: 0.00 }, // No state income tax
  'IL': { rate: 0.0495 },
  'PA': { rate: 0.0307 },
  'OH': { rate: 0.0308 },
  'MI': { rate: 0.0425 },
  'NC': { rate: 0.0525 },
  'GA': { rate: 0.055 },
  'VA': { rate: 0.0575 },
  'MD': { rate: 0.0575 },
  'NJ': { rate: 0.0625 },
  'CT': { rate: 0.065 },
  'MA': { rate: 0.05 },
  'OR': { rate: 0.099 },
  'HI': { rate: 0.11 },
  'MN': { rate: 0.0985 },
  'VT': { rate: 0.0875 },
  'IA': { rate: 0.08 },
  'WI': { rate: 0.0765 },
  'AR': { rate: 0.069 },
  'ID': { rate: 0.069 },
  'UT': { rate: 0.0495 },
  'CO': { rate: 0.0455 },
  'AZ': { rate: 0.025 },
  'NM': { rate: 0.049 },
  'OK': { rate: 0.05 },
  'KS': { rate: 0.057 },
  'NE': { rate: 0.0684 },
  'ND': { rate: 0.029 },
  'MT': { rate: 0.069 }
};

const FEDERAL_TAX_BRACKETS = [
  { min: 0, max: 11000, rate: 0.10 },
  { min: 11000, max: 44725, rate: 0.12 },
  { min: 44725, max: 95375, rate: 0.22 },
  { min: 95375, max: 182050, rate: 0.24 },
  { min: 182050, max: 231250, rate: 0.32 },
  { min: 231250, max: 578125, rate: 0.35 },
  { min: 578125, max: Infinity, rate: 0.37 }
];

const COST_OF_LIVING_DATA: Record<string, LocationData> = {
  'CA': {
    state: 'California',
    costOfLivingIndex: 151.7,
    housingCost: 2500,
    transportationCost: 400,
    healthcareCost: 300,
    groceriesCost: 350,
    utilitiesCost: 200
  },
  'NY': {
    state: 'New York',
    costOfLivingIndex: 139.1,
    housingCost: 2200,
    transportationCost: 350,
    healthcareCost: 280,
    groceriesCost: 320,
    utilitiesCost: 180
  },
  'TX': {
    state: 'Texas',
    costOfLivingIndex: 93.9,
    housingCost: 1200,
    transportationCost: 250,
    healthcareCost: 200,
    groceriesCost: 250,
    utilitiesCost: 120
  },
  'FL': {
    state: 'Florida',
    costOfLivingIndex: 100.3,
    housingCost: 1400,
    transportationCost: 280,
    healthcareCost: 220,
    groceriesCost: 270,
    utilitiesCost: 140
  },
  'WA': {
    state: 'Washington',
    costOfLivingIndex: 118.7,
    housingCost: 1800,
    transportationCost: 320,
    healthcareCost: 250,
    groceriesCost: 300,
    utilitiesCost: 160
  },
  'IL': {
    state: 'Illinois',
    costOfLivingIndex: 96.4,
    housingCost: 1300,
    transportationCost: 260,
    healthcareCost: 210,
    groceriesCost: 260,
    utilitiesCost: 130
  },
  'PA': {
    state: 'Pennsylvania',
    costOfLivingIndex: 95.8,
    housingCost: 1200,
    transportationCost: 250,
    healthcareCost: 200,
    groceriesCost: 250,
    utilitiesCost: 125
  },
  'OH': {
    state: 'Ohio',
    costOfLivingIndex: 90.4,
    housingCost: 1000,
    transportationCost: 220,
    healthcareCost: 180,
    groceriesCost: 230,
    utilitiesCost: 110
  },
  'MI': {
    state: 'Michigan',
    costOfLivingIndex: 89.6,
    housingCost: 950,
    transportationCost: 210,
    healthcareCost: 175,
    groceriesCost: 225,
    utilitiesCost: 105
  },
  'NC': {
    state: 'North Carolina',
    costOfLivingIndex: 95.6,
    housingCost: 1150,
    transportationCost: 240,
    healthcareCost: 190,
    groceriesCost: 240,
    utilitiesCost: 120
  },
  'GA': {
    state: 'Georgia',
    costOfLivingIndex: 89.3,
    housingCost: 1100,
    transportationCost: 230,
    healthcareCost: 185,
    groceriesCost: 235,
    utilitiesCost: 115
  },
  'VA': {
    state: 'Virginia',
    costOfLivingIndex: 101.2,
    housingCost: 1500,
    transportationCost: 270,
    healthcareCost: 220,
    groceriesCost: 280,
    utilitiesCost: 140
  },
  'MD': {
    state: 'Maryland',
    costOfLivingIndex: 124.0,
    housingCost: 1900,
    transportationCost: 300,
    healthcareCost: 240,
    groceriesCost: 310,
    utilitiesCost: 155
  },
  'NJ': {
    state: 'New Jersey',
    costOfLivingIndex: 120.4,
    housingCost: 1800,
    transportationCost: 290,
    healthcareCost: 235,
    groceriesCost: 300,
    utilitiesCost: 150
  },
  'CT': {
    state: 'Connecticut',
    costOfLivingIndex: 120.2,
    housingCost: 1750,
    transportationCost: 285,
    healthcareCost: 230,
    groceriesCost: 295,
    utilitiesCost: 148
  },
  'MA': {
    state: 'Massachusetts',
    costOfLivingIndex: 131.6,
    housingCost: 2000,
    transportationCost: 320,
    healthcareCost: 260,
    groceriesCost: 330,
    utilitiesCost: 165
  },
  'OR': {
    state: 'Oregon',
    costOfLivingIndex: 113.2,
    housingCost: 1600,
    transportationCost: 280,
    healthcareCost: 225,
    groceriesCost: 285,
    utilitiesCost: 142
  },
  'HI': {
    state: 'Hawaii',
    costOfLivingIndex: 193.3,
    housingCost: 3000,
    transportationCost: 500,
    healthcareCost: 400,
    groceriesCost: 500,
    utilitiesCost: 250
  },
  'MN': {
    state: 'Minnesota',
    costOfLivingIndex: 101.4,
    housingCost: 1300,
    transportationCost: 260,
    healthcareCost: 210,
    groceriesCost: 260,
    utilitiesCost: 130
  },
  'VT': {
    state: 'Vermont',
    costOfLivingIndex: 118.4,
    housingCost: 1500,
    transportationCost: 280,
    healthcareCost: 225,
    groceriesCost: 285,
    utilitiesCost: 142
  },
  'IA': {
    state: 'Iowa',
    costOfLivingIndex: 89.9,
    housingCost: 900,
    transportationCost: 200,
    healthcareCost: 170,
    groceriesCost: 220,
    utilitiesCost: 100
  },
  'WI': {
    state: 'Wisconsin',
    costOfLivingIndex: 96.4,
    housingCost: 1100,
    transportationCost: 230,
    healthcareCost: 190,
    groceriesCost: 240,
    utilitiesCost: 120
  },
  'AR': {
    state: 'Arkansas',
    costOfLivingIndex: 89.0,
    housingCost: 800,
    transportationCost: 180,
    healthcareCost: 160,
    groceriesCost: 210,
    utilitiesCost: 95
  },
  'ID': {
    state: 'Idaho',
    costOfLivingIndex: 94.4,
    housingCost: 1000,
    transportationCost: 210,
    healthcareCost: 175,
    groceriesCost: 225,
    utilitiesCost: 110
  },
  'UT': {
    state: 'Utah',
    costOfLivingIndex: 98.3,
    housingCost: 1200,
    transportationCost: 240,
    healthcareCost: 195,
    groceriesCost: 245,
    utilitiesCost: 122
  },
  'CO': {
    state: 'Colorado',
    costOfLivingIndex: 105.1,
    housingCost: 1400,
    transportationCost: 260,
    healthcareCost: 210,
    groceriesCost: 265,
    utilitiesCost: 132
  },
  'AZ': {
    state: 'Arizona',
    costOfLivingIndex: 97.2,
    housingCost: 1100,
    transportationCost: 230,
    healthcareCost: 185,
    groceriesCost: 235,
    utilitiesCost: 117
  },
  'NM': {
    state: 'New Mexico',
    costOfLivingIndex: 91.8,
    housingCost: 900,
    transportationCost: 200,
    healthcareCost: 170,
    groceriesCost: 220,
    utilitiesCost: 100
  },
  'OK': {
    state: 'Oklahoma',
    costOfLivingIndex: 88.9,
    housingCost: 800,
    transportationCost: 180,
    healthcareCost: 160,
    groceriesCost: 210,
    utilitiesCost: 95
  },
  'KS': {
    state: 'Kansas',
    costOfLivingIndex: 87.5,
    housingCost: 800,
    transportationCost: 180,
    healthcareCost: 160,
    groceriesCost: 210,
    utilitiesCost: 95
  },
  'NE': {
    state: 'Nebraska',
    costOfLivingIndex: 89.8,
    housingCost: 900,
    transportationCost: 200,
    healthcareCost: 170,
    groceriesCost: 220,
    utilitiesCost: 100
  },
  'ND': {
    state: 'North Dakota',
    costOfLivingIndex: 94.4,
    housingCost: 1000,
    transportationCost: 210,
    healthcareCost: 175,
    groceriesCost: 225,
    utilitiesCost: 110
  },
  'SD': {
    state: 'South Dakota',
    costOfLivingIndex: 89.9,
    housingCost: 900,
    transportationCost: 200,
    healthcareCost: 170,
    groceriesCost: 220,
    utilitiesCost: 100
  },
  'MT': {
    state: 'Montana',
    costOfLivingIndex: 94.4,
    housingCost: 1000,
    transportationCost: 210,
    healthcareCost: 175,
    groceriesCost: 225,
    utilitiesCost: 110
  },
  'WY': {
    state: 'Wyoming',
    costOfLivingIndex: 94.4,
    housingCost: 1000,
    transportationCost: 210,
    healthcareCost: 175,
    groceriesCost: 225,
    utilitiesCost: 110
  },
  'TN': {
    state: 'Tennessee',
    costOfLivingIndex: 89.0,
    housingCost: 800,
    transportationCost: 180,
    healthcareCost: 160,
    groceriesCost: 210,
    utilitiesCost: 95
  },
  'NH': {
    state: 'New Hampshire',
    costOfLivingIndex: 105.1,
    housingCost: 1400,
    transportationCost: 260,
    healthcareCost: 210,
    groceriesCost: 265,
    utilitiesCost: 132
  },
  'AK': {
    state: 'Alaska',
    costOfLivingIndex: 131.6,
    housingCost: 2000,
    transportationCost: 320,
    healthcareCost: 260,
    groceriesCost: 330,
    utilitiesCost: 165
  }
};

export class PersonalizedBudgetingEngine {
  private userProfile: UserProfile;

  constructor(userProfile: UserProfile) {
    this.userProfile = userProfile;
  }

  calculateTaxes(annualIncome: number, state: string): UserProfile['taxes'] {
    let federalTax = 0;
    let remainingIncome = annualIncome;
    
    for (const bracket of FEDERAL_TAX_BRACKETS) {
      if (remainingIncome <= 0) break;
      
      const taxableInBracket = Math.min(remainingIncome, bracket.max - bracket.min);
      federalTax += taxableInBracket * bracket.rate;
      remainingIncome -= taxableInBracket;
    }

    const federalRate = federalTax / annualIncome;

    const stateTaxData = STATE_TAX_RATES[state] || { rate: 0.05 };
    let stateTax = 0;
    
    if (stateTaxData.brackets) {
      remainingIncome = annualIncome;
      for (const bracket of stateTaxData.brackets) {
        if (remainingIncome <= 0) break;
        
        const taxableInBracket = Math.min(remainingIncome, bracket.max - bracket.min);
        stateTax += taxableInBracket * bracket.rate;
        remainingIncome -= taxableInBracket;
      }
    } else {
      stateTax = annualIncome * stateTaxData.rate;
    }

    const stateRate = stateTax / annualIncome;

    const localRate = 0.01; // 1% average local tax

    const totalRate = federalRate + stateRate + localRate;

    return {
      federalRate,
      stateRate,
      localRate,
      totalRate
    };
  }

  getLocationData(state: string): LocationData {
    return COST_OF_LIVING_DATA[state] || COST_OF_LIVING_DATA['TX']; // Default to Texas if state not found
  }

  generatePersonalizedBudget(): PersonalizedBudget[] {
    const locationData = this.getLocationData(this.userProfile.location.state);
    const monthlyIncome = this.userProfile.income.net / 12;
    const familySize = this.userProfile.family.size;
    const costOfLivingMultiplier = locationData.costOfLivingIndex / 100;

    const essentialCategories: PersonalizedBudget[] = [
      {
        category: 'Housing',
        recommended: Math.round(locationData.housingCost * costOfLivingMultiplier * (1 + familySize * 0.1)),
        minimum: Math.round(locationData.housingCost * costOfLivingMultiplier * 0.8),
        maximum: Math.round(monthlyIncome * 0.3),
        reasoning: `Based on ${locationData.state} cost of living and family size of ${familySize}`,
        priority: 'essential',
        taxOptimized: false
      },
      {
        category: 'Groceries',
        recommended: Math.round(locationData.groceriesCost * costOfLivingMultiplier * (1 + familySize * 0.3)),
        minimum: Math.round(locationData.groceriesCost * costOfLivingMultiplier * 0.7),
        maximum: Math.round(monthlyIncome * 0.15),
        reasoning: `Adjusted for ${locationData.state} food costs and family size`,
        priority: 'essential',
        taxOptimized: false
      },
      {
        category: 'Transportation',
        recommended: Math.round(locationData.transportationCost * costOfLivingMultiplier),
        minimum: Math.round(locationData.transportationCost * costOfLivingMultiplier * 0.6),
        maximum: Math.round(monthlyIncome * 0.15),
        reasoning: `Based on ${locationData.state} transportation costs`,
        priority: 'essential',
        taxOptimized: true
      },
      {
        category: 'Healthcare',
        recommended: Math.round(locationData.healthcareCost * costOfLivingMultiplier),
        minimum: Math.round(locationData.healthcareCost * costOfLivingMultiplier * 0.8),
        maximum: Math.round(monthlyIncome * 0.1),
        reasoning: `Healthcare costs for ${locationData.state}`,
        priority: 'essential',
        taxOptimized: true
      },
      {
        category: 'Utilities',
        recommended: Math.round(locationData.utilitiesCost * costOfLivingMultiplier),
        minimum: Math.round(locationData.utilitiesCost * costOfLivingMultiplier * 0.8),
        maximum: Math.round(monthlyIncome * 0.08),
        reasoning: `Utility costs for ${locationData.state}`,
        priority: 'essential',
        taxOptimized: false
      }
    ];

    const importantCategories: PersonalizedBudget[] = [
      {
        category: 'Emergency Fund',
        recommended: Math.round(monthlyIncome * 0.1),
        minimum: Math.round(monthlyIncome * 0.05),
        maximum: Math.round(monthlyIncome * 0.2),
        reasoning: `Building ${this.userProfile.preferences.emergencyFundMonths} months of emergency fund`,
        priority: 'important',
        taxOptimized: true
      },
      {
        category: 'Retirement Savings',
        recommended: Math.round(monthlyIncome * 0.15),
        minimum: Math.round(monthlyIncome * 0.1),
        maximum: Math.round(monthlyIncome * 0.25),
        reasoning: `Tax-advantaged retirement savings (401k, IRA)`,
        priority: 'important',
        taxOptimized: true
      },
      {
        category: 'Insurance',
        recommended: Math.round(monthlyIncome * 0.05),
        minimum: Math.round(monthlyIncome * 0.03),
        maximum: Math.round(monthlyIncome * 0.08),
        reasoning: `Health, auto, and life insurance coverage`,
        priority: 'important',
        taxOptimized: true
      }
    ];

    const optionalCategories: PersonalizedBudget[] = [
      {
        category: 'Entertainment',
        recommended: Math.round(monthlyIncome * 0.05),
        minimum: Math.round(monthlyIncome * 0.02),
        maximum: Math.round(monthlyIncome * 0.1),
        reasoning: `Leisure and entertainment based on income level`,
        priority: 'optional',
        taxOptimized: false
      },
      {
        category: 'Dining Out',
        recommended: Math.round(monthlyIncome * 0.04),
        minimum: Math.round(monthlyIncome * 0.02),
        maximum: Math.round(monthlyIncome * 0.08),
        reasoning: `Restaurant and takeout budget`,
        priority: 'optional',
        taxOptimized: false
      },
      {
        category: 'Shopping',
        recommended: Math.round(monthlyIncome * 0.03),
        minimum: Math.round(monthlyIncome * 0.01),
        maximum: Math.round(monthlyIncome * 0.06),
        reasoning: `Personal shopping and non-essential purchases`,
        priority: 'optional',
        taxOptimized: false
      },
      {
        category: 'Travel',
        recommended: Math.round(monthlyIncome * 0.05),
        minimum: Math.round(monthlyIncome * 0.02),
        maximum: Math.round(monthlyIncome * 0.1),
        reasoning: `Vacation and travel fund`,
        priority: 'optional',
        taxOptimized: false
      }
    ];

    return [...essentialCategories, ...importantCategories, ...optionalCategories];
  }

  generateBudgetInsights(currentSpending: Record<string, number>): string[] {
    const insights: string[] = [];
    const budget = this.generatePersonalizedBudget();
    const locationData = this.getLocationData(this.userProfile.location.state);

    for (const category of budget) {
      const current = currentSpending[category.category] || 0;
      const recommended = category.recommended;
      const percentage = (current / recommended) * 100;

      if (percentage > 120) {
        insights.push(`You're spending ${percentage.toFixed(0)}% more than recommended on ${category.category}. Consider reducing by $${Math.round(current - recommended)}.`);
      } else if (percentage < 80 && category.priority === 'essential') {
        insights.push(`You're spending ${percentage.toFixed(0)}% less than recommended on ${category.category}. This might indicate under-spending on essentials.`);
      }
    }

    if (locationData.costOfLivingIndex > 120) {
      insights.push(`You're in a high cost-of-living area (${locationData.state}). Consider the 50/30/20 rule: 50% needs, 30% wants, 20% savings.`);
    } else if (locationData.costOfLivingIndex < 90) {
      insights.push(`You're in a lower cost-of-living area (${locationData.state}). You have more flexibility in your budget allocation.`);
    }

    const taxRate = this.userProfile.taxes.totalRate;
    if (taxRate > 0.25) {
      insights.push(`Your effective tax rate is ${(taxRate * 100).toFixed(1)}%. Consider maximizing tax-advantaged accounts like 401k and HSA.`);
    }

    const monthlyIncome = this.userProfile.income.net / 12;
    if (monthlyIncome > 10000) {
      insights.push(`With your income level, consider investing in tax-advantaged accounts and diversifying your portfolio.`);
    } else if (monthlyIncome < 3000) {
      insights.push(`Focus on building an emergency fund and reducing high-interest debt before investing.`);
    }

    return insights;
  }

  calculateOptimalSavingsRate(): number {
    const locationData = this.getLocationData(this.userProfile.location.state);
    const monthlyIncome = this.userProfile.income.net / 12;
    
    let baseRate = 0.20; // 20% default
    
    if (locationData.costOfLivingIndex > 120) {
      baseRate = 0.15; // Lower in high COL areas
    } else if (locationData.costOfLivingIndex < 90) {
      baseRate = 0.25; // Higher in low COL areas
    }
    
    if (monthlyIncome > 15000) {
      baseRate = Math.min(baseRate + 0.05, 0.30); // Higher earners can save more
    } else if (monthlyIncome < 3000) {
      baseRate = Math.max(baseRate - 0.05, 0.10); // Lower earners focus on essentials
    }
    
    return baseRate;
  }

  updateSavingsGoal(): void {
    const optimalRate = this.calculateOptimalSavingsRate();
    this.userProfile.preferences.savingsGoal = this.userProfile.income.net * optimalRate;
  }
}

export function createUserProfile(
  id: string,
  location: { state: string; city: string; zipCode: string },
  annualIncome: number,
  familySize: number = 1,
  maritalStatus: 'single' | 'married' | 'head_of_household' = 'single'
): UserProfile {
  const engine = new PersonalizedBudgetingEngine({
    id,
    location,
    income: { annual: annualIncome, frequency: 'annually', gross: annualIncome, net: annualIncome },
    taxes: { federalRate: 0, stateRate: 0, localRate: 0, totalRate: 0 },
    family: { size: familySize, dependents: familySize - 1, maritalStatus },
    preferences: { riskTolerance: 'moderate', savingsGoal: 0, emergencyFundMonths: 6 }
  } as UserProfile);

  const taxes = engine.calculateTaxes(annualIncome, location.state);
  const netIncome = annualIncome * (1 - taxes.totalRate);

  const profile = {
    id,
    location,
    income: {
      annual: annualIncome,
      frequency: 'annually' as "annually",
      gross: annualIncome,
      net: netIncome
    },
    taxes,
    family: {
      size: familySize,
      dependents: familySize - 1,
      maritalStatus
    },
    preferences: {
      riskTolerance: 'moderate' as "moderate",
      savingsGoal: netIncome * 0.15, // Will be updated after profile creation
      emergencyFundMonths: 6
    }
  };

  const finalEngine = new PersonalizedBudgetingEngine(profile);
  const optimalSavings = finalEngine.calculateOptimalSavingsRate();
  
  profile.preferences.savingsGoal = netIncome * optimalSavings;

  return profile;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}
