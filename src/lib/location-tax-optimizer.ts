
import { 
  getStateTaxRate, 
  getCityTaxRate, 
  calculateFederalTax,
  getNoIncomeTaxStates,
  getMostTaxFriendlyStates,
  StateTaxRates
} from './tax-rates-db';
import { 
  getCostOfLiving, 
  adjustBudgetForCostOfLiving,
  CostOfLivingData,
  COST_OF_LIVING_DATA
} from './cost-of-living-db';

export interface UserLocation {
  country: string;
  state: string;
  city: string;
  zipCode: string;
}

export interface TaxProfile {
  annualIncome: number;
  filingStatus: 'single' | 'married' | 'head_of_household';
  numDependents: number;
  retirement401k: number;        // Annual contribution
  hsaContribution: number;       // Annual contribution
  otherDeductions: number;
}

export interface TaxOptimizationResult {
  currentSituation: {
    federalTax: number;
    stateTax: number;
    localTax: number;
    salesTax: number;
    propertyTax: number;
    totalTaxBurden: number;
    effectiveTaxRate: number;
  };
  recommendations: {
    category: string;
    action: string;
    potentialSavings: number;
    priority: 'high' | 'medium' | 'low';
    reasoning: string;
  }[];
  relocationAnalysis?: {
    suggestedStates: {
      state: string;
      annualSavings: number;
      tradeoffs: string[];
    }[];
  };
  insights: string[];
}

export interface LocationAwareBudget {
  category: string;
  nationalAverage: number;
  locationAdjusted: number;
  adjustmentFactor: number;
  reasoning: string;
}

export class LocationTaxOptimizer {
  private location: UserLocation;
  private taxProfile: TaxProfile;
  private stateTaxData?: StateTaxRates;
  private cityTaxData?: any;
  private colData?: CostOfLivingData;

  constructor(location: UserLocation, taxProfile: TaxProfile) {
    this.location = location;
    this.taxProfile = taxProfile;
    this.stateTaxData = getStateTaxRate(location.state);
    this.cityTaxData = getCityTaxRate(location.city, location.state);
    this.colData = getCostOfLiving(location.city, location.state);
  }

  
  public optimize(): TaxOptimizationResult {
    const currentSituation = this.calculateCurrentTaxes();
    const recommendations = this.generateTaxRecommendations();
    const relocationAnalysis = this.analyzeRelocationOpportunities();
    const insights = this.generateLocationInsights();

    return {
      currentSituation,
      recommendations,
      relocationAnalysis,
      insights
    };
  }

  
  private calculateCurrentTaxes() {
    const { annualIncome, retirement401k, hsaContribution, otherDeductions } = this.taxProfile;
    
    const taxableIncome = annualIncome - retirement401k - hsaContribution - otherDeductions;
    
    const federalTax = calculateFederalTax(taxableIncome, this.taxProfile.filingStatus);
    
    const stateTaxRate = this.stateTaxData?.incomeTaxRate || 0;
    const stateTax = (taxableIncome * stateTaxRate) / 100;
    
    const localTaxRate = this.cityTaxData?.localIncomeTax || 0;
    const localTax = (taxableIncome * localTaxRate) / 100;
    
    const salesTaxRate = this.cityTaxData?.totalSalesTax || this.stateTaxData?.salesTaxRate || 0;
    const estimatedTaxableSpending = annualIncome * 0.30;
    const salesTax = (estimatedTaxableSpending * salesTaxRate) / 100;
    
    const propertyTaxRate = this.stateTaxData?.propertyTaxRate || 0;
    const medianHomeValue = 350000; // National median
    const propertyTax = (medianHomeValue * propertyTaxRate) / 100;
    
    const totalTaxBurden = federalTax + stateTax + localTax + salesTax + propertyTax;
    const effectiveTaxRate = (totalTaxBurden / annualIncome) * 100;

    return {
      federalTax: Math.round(federalTax),
      stateTax: Math.round(stateTax),
      localTax: Math.round(localTax),
      salesTax: Math.round(salesTax),
      propertyTax: Math.round(propertyTax),
      totalTaxBurden: Math.round(totalTaxBurden),
      effectiveTaxRate: Math.round(effectiveTaxRate * 100) / 100
    };
  }

  
  private generateTaxRecommendations() {
    const recommendations: any[] = [];
    const { annualIncome, retirement401k, hsaContribution } = this.taxProfile;
    const stateTaxRate = this.stateTaxData?.incomeTaxRate || 0;
    const localTaxRate = this.cityTaxData?.localIncomeTax || 0;

    const marginalTaxRate = this.getMarginalTaxRate() + stateTaxRate + localTaxRate;

    const max401k = 23000; // 2025 limit
    if (retirement401k < max401k) {
      const additionalContribution = max401k - retirement401k;
      const taxSavings = (additionalContribution * marginalTaxRate) / 100;
      recommendations.push({
        category: 'Retirement',
        action: `Increase 401(k) contribution by $${additionalContribution.toLocaleString()}/year`,
        potentialSavings: Math.round(taxSavings),
        priority: 'high' as const,
        reasoning: `Save ${marginalTaxRate.toFixed(1)}% in taxes = $${Math.round(taxSavings)}/year`
      });
    }

    const maxHSA = 4150; // 2025 individual limit
    if (hsaContribution < maxHSA) {
      const additionalHSA = maxHSA - hsaContribution;
      const taxSavings = (additionalHSA * marginalTaxRate) / 100;
      recommendations.push({
        category: 'Healthcare',
        action: `Max out HSA contribution (+$${additionalHSA.toLocaleString()})`,
        potentialSavings: Math.round(taxSavings),
        priority: 'high' as const,
        reasoning: `Triple tax advantage: Save ${marginalTaxRate.toFixed(1)}% = $${Math.round(taxSavings)}/year`
      });
    }

    if (stateTaxRate > 8) {
      recommendations.push({
        category: 'Tax Planning',
        action: 'Maximize all pre-tax deductions',
        potentialSavings: Math.round(annualIncome * 0.02), // Estimate
        priority: 'high' as const,
        reasoning: `Your ${this.location.state} state tax is ${stateTaxRate}%. Every deduction counts!`
      });
    }

    const propertyTaxRate = this.stateTaxData?.propertyTaxRate || 0;
    if (propertyTaxRate > 1.5) {
      recommendations.push({
        category: 'Property',
        action: 'Consider property tax exemptions',
        potentialSavings: Math.round((350000 * propertyTaxRate * 0.10) / 100), // 10% reduction estimate
        priority: 'medium' as const,
        reasoning: `${this.location.state} has ${propertyTaxRate}% property tax. Check for homestead exemptions.`
      });
    }

    const salesTaxRate = this.stateTaxData?.salesTaxRate || 0;
    if (salesTaxRate > 9) {
      recommendations.push({
        category: 'Shopping',
        action: 'Buy big items in low-tax states or online',
        potentialSavings: Math.round(annualIncome * 0.01), // Estimate
        priority: 'low' as const,
        reasoning: `${this.location.state} has ${salesTaxRate.toFixed(1)}% sales tax. Strategic purchases can save money.`
      });
    }

    return recommendations.sort((a, b) => {
      const priorityOrder: Record<'high' | 'medium' | 'low', number> = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority as 'high' | 'medium' | 'low'] - priorityOrder[b.priority as 'high' | 'medium' | 'low'];
    });
  }

  
  private analyzeRelocationOpportunities() {
    const currentTaxBurden = this.calculateCurrentTaxes().totalTaxBurden;
    const noIncomeTaxStates = getNoIncomeTaxStates();
    const topStates = getMostTaxFriendlyStates(5);

    const suggestions = topStates
      .filter(s => s.state !== this.location.state)
      .map(targetState => {
        const newStateTax = 0; // Most tax-friendly states have 0 or low income tax
        const currentStateTax = this.calculateCurrentTaxes().stateTax;
        const annualSavings = currentStateTax - newStateTax;

        const tradeoffs = this.calculateRelocationTradeoffs(targetState.state);

        return {
          state: targetState.state,
          annualSavings: Math.round(annualSavings),
          tradeoffs
        };
      })
      .filter(s => s.annualSavings > 1000); // Only show if savings > $1k

    return suggestions.length > 0 ? { suggestedStates: suggestions } : undefined;
  }

  
  private calculateRelocationTradeoffs(targetState: string): string[] {
    const tradeoffs: string[] = [];
    const targetData = getStateTaxRate(targetState);
    
    if (!targetData) return tradeoffs;

    const currentPropertyTax = this.stateTaxData?.propertyTaxRate || 0;
    if (targetData.propertyTaxRate > currentPropertyTax * 1.2) {
      tradeoffs.push(`Higher property tax: ${targetData.propertyTaxRate}% vs ${currentPropertyTax}%`);
    }

    const currentSalesTax = this.stateTaxData?.salesTaxRate || 0;
    if (targetData.salesTaxRate > currentSalesTax * 1.15) {
      tradeoffs.push(`Higher sales tax: ${targetData.salesTaxRate.toFixed(1)}% vs ${currentSalesTax.toFixed(1)}%`);
    }

    const currentCOL = this.colData?.overallIndex || 100;
    const targetCOL = COST_OF_LIVING_DATA.find(c => c.state === targetState);
    if (targetCOL && targetCOL.overallIndex > currentCOL * 1.1) {
      tradeoffs.push(`Higher cost of living: ${targetCOL.overallIndex} vs ${currentCOL}`);
    } else if (targetCOL && targetCOL.overallIndex < currentCOL * 0.9) {
      tradeoffs.push(`✅ Lower cost of living: ${targetCOL.overallIndex} vs ${currentCOL}`);
    }

    return tradeoffs;
  }

  
  private generateLocationInsights(): string[] {
    const insights: string[] = [];
    const { state, city } = this.location;
    const stateTaxRate = this.stateTaxData?.incomeTaxRate || 0;
    const { annualIncome } = this.taxProfile;

    if (stateTaxRate === 0) {
      insights.push(`🎉 ${state} has no state income tax! You're saving ${(annualIncome * 0.05).toLocaleString()} vs average state.`);
    }

    if (stateTaxRate > 9) {
      const monthlyTax = Math.round((annualIncome * stateTaxRate / 100) / 12);
      insights.push(`💸 ${state}'s ${stateTaxRate}% state tax = $${monthlyTax}/month. Maximize pre-tax savings!`);
    }

    if (this.cityTaxData?.localIncomeTax > 0) {
      const localTaxRate = this.cityTaxData.localIncomeTax;
      const monthlyLocal = Math.round((annualIncome * localTaxRate / 100) / 12);
      insights.push(`🏙️ ${city} has ${localTaxRate}% local income tax = $${monthlyLocal}/month additional.`);
    }

    if (this.colData) {
      if (this.colData.overallIndex > 140) {
        insights.push(`📍 ${city} is ${this.colData.overallIndex - 100}% more expensive than average. Budget accordingly!`);
      } else if (this.colData.overallIndex < 85) {
        insights.push(`💰 ${city} is ${100 - this.colData.overallIndex}% cheaper than average. Great for savings!`);
      }

      if (this.colData.housingIndex > 200) {
        insights.push(`🏠 Housing in ${city} is ${Math.round((this.colData.housingIndex / 100 - 1) * 100)}% above average. Consider remote work or suburbs.`);
      }
    }

    if (this.stateTaxData && this.stateTaxData.taxFriendlinessScore < 5) {
      const friendlyStates = getMostTaxFriendlyStates(3).map(s => s.state).join(', ');
      insights.push(`💡 Tax tip: ${state} ranks low for tax friendliness. Consider ${friendlyStates} for better tax treatment.`);
    }

    return insights;
  }

  
  public adjustBudgetsForLocation(nationalBudgets: any[]): LocationAwareBudget[] {
    if (!this.colData) {
      return nationalBudgets.map(b => ({
        category: b.category,
        nationalAverage: b.recommendedAmount,
        locationAdjusted: b.recommendedAmount,
        adjustmentFactor: 1.0,
        reasoning: 'No location data available'
      }));
    }

    return nationalBudgets.map(budget => {
      let adjustmentFactor = 1.0;
      let categoryType: 'housing' | 'groceries' | 'transportation' | 'healthcare' | 'utilities' | 'misc' = 'misc';

      const categoryName = budget.category.toLowerCase();
      if (categoryName.includes('housing') || categoryName.includes('rent')) {
        categoryType = 'housing';
        adjustmentFactor = this.colData!.housingIndex / 100;
      } else if (categoryName.includes('food') || categoryName.includes('groceries') || categoryName.includes('dining')) {
        categoryType = 'groceries';
        adjustmentFactor = this.colData!.groceriesIndex / 100;
      } else if (categoryName.includes('transport') || categoryName.includes('car') || categoryName.includes('gas')) {
        categoryType = 'transportation';
        adjustmentFactor = this.colData!.transportationIndex / 100;
      } else if (categoryName.includes('health') || categoryName.includes('medical')) {
        categoryType = 'healthcare';
        adjustmentFactor = this.colData!.healthcareIndex / 100;
      } else if (categoryName.includes('utilities') || categoryName.includes('electric') || categoryName.includes('water')) {
        categoryType = 'utilities';
        adjustmentFactor = this.colData!.utilitiesIndex / 100;
      }

      const locationAdjusted = Math.round(budget.recommendedAmount * adjustmentFactor);
      const percentDiff = Math.round((adjustmentFactor - 1) * 100);
      
      let reasoning = '';
      if (percentDiff > 10) {
        reasoning = `${percentDiff}% higher in ${this.location.city}`;
      } else if (percentDiff < -10) {
        reasoning = `${Math.abs(percentDiff)}% lower in ${this.location.city}`;
      } else {
        reasoning = `Aligned with ${this.location.city} costs`;
      }

      return {
        category: budget.category,
        nationalAverage: budget.recommendedAmount,
        locationAdjusted,
        adjustmentFactor,
        reasoning
      };
    });
  }

  
  private getMarginalTaxRate(): number {
    const { annualIncome, filingStatus } = this.taxProfile;
    const brackets = this.getFederalBrackets(filingStatus);
    
    for (let i = brackets.length - 1; i >= 0; i--) {
      if (annualIncome >= brackets[i].min) {
        return brackets[i].rate;
      }
    }
    
    return 10; // Lowest bracket
  }

  
  private getFederalBrackets(filingStatus: string) {
    if (filingStatus === 'married') {
      return [
        { min: 0, max: 23200, rate: 10 },
        { min: 23200, max: 94300, rate: 12 },
        { min: 94300, max: 201050, rate: 22 },
        { min: 201050, max: 383900, rate: 24 },
        { min: 383900, max: 487450, rate: 32 },
        { min: 487450, max: 731200, rate: 35 },
        { min: 731200, max: Infinity, rate: 37 }
      ];
    }
    return [
      { min: 0, max: 11600, rate: 10 },
      { min: 11600, max: 47150, rate: 12 },
      { min: 47150, max: 100525, rate: 22 },
      { min: 100525, max: 191950, rate: 24 },
      { min: 191950, max: 243725, rate: 32 },
      { min: 243725, max: 609350, rate: 35 },
      { min: 609350, max: Infinity, rate: 37 }
    ];
  }

  
  public calculateTotalPotentialSavings(): number {
    const recommendations = this.generateTaxRecommendations();
    return recommendations.reduce((sum, rec) => sum + rec.potentialSavings, 0);
  }
}

export function getQuickTaxSummary(location: UserLocation, annualIncome: number): string {
  const stateTax = getStateTaxRate(location.state);
  const cityTax = getCityTaxRate(location.city, location.state);
  
  if (!stateTax) return 'Location data not found';
  
  const stateTaxAmount = (annualIncome * stateTax.incomeTaxRate) / 100;
  const localTaxAmount = cityTax ? (annualIncome * cityTax.localIncomeTax) / 100 : 0;
  const total = stateTaxAmount + localTaxAmount;
  
  if (stateTax.incomeTaxRate === 0) {
    return `🎉 No state income tax! Saving ~$${Math.round(annualIncome * 0.05)} vs average state.`;
  }
  
  return `State + local tax: ${(stateTax.incomeTaxRate + (cityTax?.localIncomeTax || 0)).toFixed(1)}% = $${Math.round(total)}/year`;
}

