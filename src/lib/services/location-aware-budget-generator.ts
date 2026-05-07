

import { SupabaseClient } from '@supabase/supabase-js';

export interface LocationSpendingPattern {
  location: string; // City, State or merchant location
  city?: string;
  state?: string;
  category: string;
  transactionCount: number;
  totalAmount: number;
  averageAmount: number;
  lastTransactionDate: string;
  merchantNames: string[];
}

export interface LocationAwareBudgetRecommendation {
  category: string;
  categoryId: string;
  recommendedAmount: number;
  reasoning: string;
  locationFactors: {
    homeLocation: string;
    averageSpendingLocations: LocationSpendingPattern[];
    locationAdjustmentFactor: number;
  };
  spendingPattern: {
    averageMonthlySpending: number;
    transactionFrequency: number;
    topLocations: string[];
  };
  priority: 'high' | 'medium' | 'low';
  confidence: number; // 0-1
}

export class LocationAwareBudgetGenerator {
  constructor(
    private supabase: SupabaseClient,
    private userId: string,
    private openAIApiKey?: string
  ) {}

  
  async generateBudgetForCategory(
    categoryName: string,
    monthsToAnalyze: number = 6
  ): Promise<LocationAwareBudgetRecommendation | null> {
    try {
      const homeProfile = await this.getHomeProfile();
      if (!homeProfile) {
        throw new Error('User home location not found. Please set your location first.');
      }

      const transactions = await this.getCategoryTransactions(categoryName, monthsToAnalyze);
      if (!transactions || transactions.length === 0) {
        return null; // No transactions for this category
      }

      const locationPatterns = this.analyzeLocationSpending(transactions, categoryName);

      const monthlyAverage = this.calculateMonthlyAverage(transactions);
      const transactionFrequency = this.calculateTransactionFrequency(transactions, monthsToAnalyze);

      const categoryId = await this.getCategoryId(categoryName);
      if (!categoryId) {
        throw new Error(`Category "${categoryName}" not found`);
      }

      const aiRecommendation = await this.getAIRecommendation(
        categoryName,
        homeProfile,
        locationPatterns,
        monthlyAverage,
        transactionFrequency
      );

      return {
        category: categoryName,
        categoryId,
        recommendedAmount: aiRecommendation.amount,
        reasoning: aiRecommendation.reasoning,
        locationFactors: {
          homeLocation: `${homeProfile.homeCity}, ${homeProfile.homeRegion}`,
          averageSpendingLocations: locationPatterns.slice(0, 5), // Top 5 locations
          locationAdjustmentFactor: aiRecommendation.locationAdjustment
        },
        spendingPattern: {
          averageMonthlySpending: monthlyAverage,
          transactionFrequency,
          topLocations: locationPatterns.slice(0, 5).map(p => p.location)
        },
        priority: aiRecommendation.priority,
        confidence: aiRecommendation.confidence
      };
    } catch (error) {
      console.error(`Error generating budget for ${categoryName}:`, error);
      return null;
    }
  }

  
  async generateAllBudgets(monthsToAnalyze: number = 6): Promise<LocationAwareBudgetRecommendation[]> {
    try {
      const categories = await this.getCategoriesWithTransactions(monthsToAnalyze);
      
      const recommendations: LocationAwareBudgetRecommendation[] = [];

      for (const category of categories) {
        const recommendation = await this.generateBudgetForCategory(category, monthsToAnalyze);
        if (recommendation) {
          recommendations.push(recommendation);
        }
      }

      return recommendations;
    } catch (error) {
      console.error('Error generating all budgets:', error);
      return [];
    }
  }

  
  private async getHomeProfile(): Promise<{
    homeCity: string;
    homeRegion: string;
    homeCountry: string;
    homeLatitude?: number;
    homeLongitude?: number;
  } | null> {
    const { data: homeProfile } = await this.supabase
      .from('home_profiles')
      .select('home_city, home_region, home_country, home_latitude, home_longitude')
      .eq('user_id', this.userId)
      .single();

    if (homeProfile && homeProfile.home_city) {
      return {
        homeCity: homeProfile.home_city,
        homeRegion: homeProfile.home_region || '',
        homeCountry: homeProfile.home_country || 'US',
        homeLatitude: homeProfile.home_latitude,
        homeLongitude: homeProfile.home_longitude
      };
    }

    const { data: userProfile } = await this.supabase
      .from('user_profiles')
      .select('city, state, country')
      .eq('user_id', this.userId)
      .single();

    if (userProfile && userProfile.city && userProfile.state) {
      return {
        homeCity: userProfile.city,
        homeRegion: userProfile.state,
        homeCountry: userProfile.country || 'US'
      };
    }

    return null;
  }

  
  private async getCategoryTransactions(
    categoryName: string,
    monthsToAnalyze: number
  ): Promise<any[]> {
    const cutoffDate = new Date();
    cutoffDate.setMonth(cutoffDate.getMonth() - monthsToAnalyze);

    const categoryMapping: Record<string, string[]> = {
      'Food & Dining': ['Food and Drink', 'Restaurants', 'Fast Food', 'Coffee Shop', 'Groceries'],
      'Housing': ['Rent', 'Mortgage', 'Home Improvement', 'Utilities'],
      'Transportation': ['Transportation', 'Gas', 'Public Transportation', 'Taxi', 'Parking', 'Car Service'],
      'Healthcare': ['Healthcare', 'Medical', 'Pharmacy', 'Doctor'],
      'Entertainment': ['Entertainment', 'Recreation', 'Arts', 'Music', 'Movies & DVDs', 'Sporting Events'],
      'Shopping': ['Shops', 'Department Stores', 'Electronics', 'Clothing'],
      'Travel': ['Travel', 'Hotels', 'Airlines', 'Car Rental'],
      'Other': ['Other', 'General Merchandise', 'Miscellaneous']
    };

    const searchCategories = categoryMapping[categoryName] || [categoryName];

    const { data: transactions, error } = await this.supabase
      .from('transactions')
      .select(`
        id,
        amount,
        date,
        name,
        merchant_name,
        category,
        transaction_location_tags(
          city,
          region,
          latitude,
          longitude
        )
      `)
      .eq('user_id', this.userId)
      .gte('date', cutoffDate.toISOString().split('T')[0])
      .lt('amount', 0); // Only expenses

    if (error) {
      console.error('Error fetching transactions:', error);
      return [];
    }

    if (!transactions) return [];

    return transactions.filter((tx: any) => {
      const txCategories = Array.isArray(tx.category) ? tx.category : [tx.category || 'Other'];
      return searchCategories.some(searchCat => 
        txCategories.some((cat: string) => 
          cat.toLowerCase().includes(searchCat.toLowerCase())
        )
      );
    });
  }

  
  private analyzeLocationSpending(
    transactions: any[],
    categoryName: string
  ): LocationSpendingPattern[] {
    const locationMap = new Map<string, {
      transactions: any[];
      totalAmount: number;
      merchantNames: Set<string>;
    }>();

    for (const tx of transactions) {
      const locationTag = tx.transaction_location_tags?.[0];
      const locationKey = locationTag?.city && locationTag?.region
        ? `${locationTag.city}, ${locationTag.region}`
        : locationTag?.city || locationTag?.region || 'Unknown Location';

      if (!locationMap.has(locationKey)) {
        locationMap.set(locationKey, {
          transactions: [],
          totalAmount: 0,
          merchantNames: new Set()
        });
      }

      const locationData = locationMap.get(locationKey)!;
      locationData.transactions.push(tx);
      locationData.totalAmount += Math.abs(tx.amount);
      if (tx.merchant_name || tx.name) {
        locationData.merchantNames.add(tx.merchant_name || tx.name);
      }
    }

    const patterns: LocationSpendingPattern[] = Array.from(locationMap.entries()).map(([location, data]) => {
      const latestTx = data.transactions.sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      )[0];

      const locationTag = latestTx.transaction_location_tags?.[0];

      return {
        location,
        city: locationTag?.city,
        state: locationTag?.region,
        category: categoryName,
        transactionCount: data.transactions.length,
        totalAmount: data.totalAmount,
        averageAmount: data.totalAmount / data.transactions.length,
        lastTransactionDate: latestTx.date,
        merchantNames: Array.from(data.merchantNames)
      };
    });

    return patterns.sort((a, b) => b.totalAmount - a.totalAmount);
  }

  
  private calculateMonthlyAverage(transactions: any[]): number {
    if (transactions.length === 0) return 0;

    const total = transactions.reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
    const dates = transactions.map(tx => new Date(tx.date));
    const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));
    const daysDiff = Math.max(1, Math.ceil((maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24)));
    const monthsDiff = daysDiff / 30;

    return monthsDiff > 0 ? total / monthsDiff : total;
  }

  
  private calculateTransactionFrequency(transactions: any[], monthsToAnalyze: number): number {
    if (transactions.length === 0) return 0;
    return transactions.length / monthsToAnalyze;
  }

  
  private async getCategoriesWithTransactions(monthsToAnalyze: number): Promise<string[]> {
    const cutoffDate = new Date();
    cutoffDate.setMonth(cutoffDate.getMonth() - monthsToAnalyze);

    const { data: transactions } = await this.supabase
      .from('transactions')
      .select('category')
      .eq('user_id', this.userId)
      .gte('date', cutoffDate.toISOString().split('T')[0])
      .lt('amount', 0);

    if (!transactions) return [];

    const categorySet = new Set<string>();
    transactions.forEach((tx: any) => {
      const categories = Array.isArray(tx.category) ? tx.category : [tx.category || 'Other'];
      categories.forEach((cat: string) => {
        if (cat.includes('Food') || cat.includes('Restaurant') || cat.includes('Dining')) {
          categorySet.add('Food & Dining');
        } else if (cat.includes('Housing') || cat.includes('Rent') || cat.includes('Mortgage')) {
          categorySet.add('Housing');
        } else if (cat.includes('Transport') || cat.includes('Gas') || cat.includes('Car')) {
          categorySet.add('Transportation');
        } else if (cat.includes('Health') || cat.includes('Medical')) {
          categorySet.add('Healthcare');
        } else if (cat.includes('Entertainment') || cat.includes('Recreation')) {
          categorySet.add('Entertainment');
        } else if (cat.includes('Shop') || cat.includes('Store')) {
          categorySet.add('Shopping');
        } else if (cat.includes('Travel') || cat.includes('Hotel') || cat.includes('Airline')) {
          categorySet.add('Travel');
        }
      });
    });

    return Array.from(categorySet);
  }

  
  private async getCategoryId(categoryName: string): Promise<string | null> {
    const { data } = await this.supabase
      .from('budget_categories')
      .select('id')
      .eq('name', categoryName)
      .single();

    return data?.id || null;
  }

  
  private async getAIRecommendation(
    categoryName: string,
    homeProfile: { homeCity: string; homeRegion: string },
    locationPatterns: LocationSpendingPattern[],
    monthlyAverage: number,
    transactionFrequency: number
  ): Promise<{
    amount: number;
    reasoning: string;
    locationAdjustment: number;
    priority: 'high' | 'medium' | 'low';
    confidence: number;
  }> {
    if (!this.openAIApiKey) {
      const baseAmount = monthlyAverage * 1.1; // Add 10% buffer
      return {
        amount: Math.round(baseAmount),
        reasoning: `Based on your average monthly spending of $${monthlyAverage.toFixed(2)} with a 10% buffer. Location data available but AI recommendations disabled.`,
        locationAdjustment: 1.0,
        priority: monthlyAverage > 500 ? 'high' : monthlyAverage > 200 ? 'medium' : 'low',
        confidence: 0.7
      };
    }

    const topLocations = locationPatterns.slice(0, 5).map(p => ({
      location: p.location,
      averageAmount: p.averageAmount,
      transactionCount: p.transactionCount
    }));

    const prompt = `You are a financial advisor expert. Analyze this spending data and recommend a realistic monthly budget.

Category: ${categoryName}
User Location: ${homeProfile.homeCity}, ${homeProfile.homeRegion}
Average Monthly Spending: $${monthlyAverage.toFixed(2)}
Transaction Frequency: ${transactionFrequency.toFixed(1)} transactions/month

Top Spending Locations:
${topLocations.map((loc, idx) => 
  `${idx + 1}. ${loc.location}: $${loc.averageAmount.toFixed(2)} per transaction (${loc.transactionCount} transactions)`
).join('\n')}

Consider:
1. User's actual spending patterns and locations where they spend
2. Cost of living in ${homeProfile.homeCity}, ${homeProfile.homeRegion}
3. Typical costs for ${categoryName} in this area
4. Realistic buffer (10-20%) for unexpected expenses
5. Whether spending is consistent or variable

Respond with a JSON object:
{
  "recommendedAmount": <number in dollars>,
  "reasoning": "<2-3 sentence explanation>",
  "locationAdjustment": <multiplier 0.8-1.5 based on location cost>,
  "priority": "high|medium|low",
  "confidence": <0-1>
}`;

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.openAIApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: 'You are a financial advisor expert. Always respond with valid JSON objects. Provide realistic, actionable budget recommendations based on actual spending patterns and location costs.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 500,
          temperature: 0.7,
          response_format: { type: 'json_object' },
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const data = await response.json();
      const aiResponse = data.choices[0]?.message?.content || '{}';
      const parsed = JSON.parse(aiResponse);

      return {
        amount: Math.round(parsed.recommendedAmount || monthlyAverage * 1.1),
        reasoning: parsed.reasoning || `Based on your average spending of $${monthlyAverage.toFixed(2)}/month`,
        locationAdjustment: parsed.locationAdjustment || 1.0,
        priority: parsed.priority || 'medium',
        confidence: parsed.confidence || 0.8
      };
    } catch (error) {
      console.error('OpenAI API error:', error);
      return {
        amount: Math.round(monthlyAverage * 1.1),
        reasoning: `Based on your average monthly spending of $${monthlyAverage.toFixed(2)} with a 10% buffer. AI recommendation unavailable.`,
        locationAdjustment: 1.0,
        priority: monthlyAverage > 500 ? 'high' : 'medium',
        confidence: 0.6
      };
    }
  }
}
