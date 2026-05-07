import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { detectRecurringTransactions, generateUpcomingPayments } from '@/lib/recurring-transactions';
import { LocationTaxOptimizer, UserLocation, TaxProfile } from '@/lib/location-tax-optimizer';

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { transactions, monthlyIncome, month } = await request.json();

    if (!transactions || !Array.isArray(transactions)) {
      return NextResponse.json({ error: 'Transactions array is required' }, { status: 400 });
    }

    let location: UserLocation | null = null;
    let taxProfile: TaxProfile | null = null;
    let locationContext = '';
    
    try {
      const { data: profileData } = await supabase
        .from('user_profiles')
        .select('country, state, city, zip_code, annual_income, filing_status, num_dependents, retirement_401k, hsa_contribution, other_deductions')
        .eq('user_id', user.id)
        .single();

      if (profileData && profileData.state && profileData.city) {
        location = {
          country: profileData.country || 'USA',
          state: profileData.state,
          city: profileData.city,
          zipCode: profileData.zip_code || ''
        };

        taxProfile = {
          annualIncome: profileData.annual_income || 0,
          filingStatus: (profileData.filing_status || 'single') as 'single' | 'married' | 'head_of_household',
          numDependents: profileData.num_dependents || 0,
          retirement401k: profileData.retirement_401k || 0,
          hsaContribution: profileData.hsa_contribution || 0,
          otherDeductions: profileData.other_deductions || 0
        };

        locationContext = `\n\nUser Location: ${location.city}, ${location.state}`;
        console.log(`📍 Location-aware budget generation for ${location.city}, ${location.state}`);
      }
    } catch (error) {
      console.log('Could not fetch user location, proceeding without location adjustments');
    }

    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json({ 
        error: 'OpenAI API key not configured',
        budgets: []
      }, { status: 200 });
    }

    const mappedTransactions = transactions.map((t: any) => ({
      id: t.id || t.transaction_id || `temp-${Date.now()}-${Math.random()}`,
      amount: t.amount || 0,
      date: t.date || new Date().toISOString().split('T')[0],
      name: t.name || 'Unknown',
      category: Array.isArray(t.category) ? t.category : (t.category ? [t.category] : ['Other']),
      merchant_name: t.merchant_name || undefined,
      account_id: t.account_id || 'unknown'
    }));
    
    const recurringTransactions = detectRecurringTransactions(mappedTransactions);
    const upcomingPayments = generateUpcomingPayments(recurringTransactions, 90); // Next 90 days
    
    const categoryMapping: Record<string, string> = {
      'Food and Drink': 'Food & Dining',
      'Restaurants': 'Food & Dining',
      'Fast Food': 'Food & Dining',
      'Coffee Shop': 'Food & Dining',
      'Groceries': 'Food & Dining',
      'Rent': 'Housing',
      'Mortgage': 'Housing',
      'Home Improvement': 'Housing',
      'Utilities': 'Housing',
      'Transportation': 'Transportation',
      'Gas': 'Transportation',
      'Public Transportation': 'Transportation',
      'Taxi': 'Transportation',
      'Parking': 'Transportation',
      'Car Service': 'Transportation',
      'Healthcare': 'Healthcare',
      'Medical': 'Healthcare',
      'Pharmacy': 'Healthcare',
      'Doctor': 'Healthcare',
      'Entertainment': 'Entertainment',
      'Recreation': 'Entertainment',
      'Arts': 'Entertainment',
      'Music': 'Entertainment',
      'Movies & DVDs': 'Entertainment',
      'Sporting Events': 'Entertainment',
      'Amusement': 'Entertainment',
      'Gyms and Fitness Centers': 'Entertainment',
      'Shops': 'Shopping',
      'Shopping': 'Shopping',
      'Clothing': 'Shopping',
      'Electronics': 'Shopping',
      'Education': 'Education',
      'Tuition': 'Education',
      'Student Loan': 'Education',
      'Credit Card Payment': 'Debt Payment',
      'Loan Payment': 'Debt Payment',
      'Credit Card': 'Debt Payment',
    };

    const spendingByCategory: Record<string, number> = {};
    transactions
      .filter((t: any) => t.amount < 0)
      .forEach((t: any) => {
        const plaidCategory = Array.isArray(t.category) ? t.category[0] : (t.category || 'Other');
        const budgetCategory = categoryMapping[plaidCategory] || 'Other';
        spendingByCategory[budgetCategory] = (spendingByCategory[budgetCategory] || 0) + Math.abs(t.amount);
      });

    const monthlyRecurringBills = recurringTransactions
      .filter(rt => rt.isActive)
      .reduce((sum, rt) => {
        let monthlyAmount = rt.amount;
        switch (rt.frequency) {
          case 'weekly':
            monthlyAmount = rt.amount * 4.33;
            break;
          case 'bi-weekly':
            monthlyAmount = rt.amount * 2.17;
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

    const categorySpending = Object.entries(spendingByCategory)
      .map(([cat, amount]) => `- ${cat}: $${amount.toFixed(2)}`)
      .join('\n');

    const billsSummary = recurringTransactions.length > 0
      ? `\nDetected Recurring Bills (from spending patterns):\n${recurringTransactions.slice(0, 10).map(rt => {
          let monthlyAmount = rt.amount;
          switch (rt.frequency) {
            case 'weekly': monthlyAmount = rt.amount * 4.33; break;
            case 'bi-weekly': monthlyAmount = rt.amount * 2.17; break;
            case 'quarterly': monthlyAmount = rt.amount / 3; break;
            case 'yearly': monthlyAmount = rt.amount / 12; break;
          }
          return `- ${rt.name}: $${monthlyAmount.toFixed(2)}/month (${rt.frequency}, next due: ${rt.nextDueDate}, confidence: ${rt.confidence}%)`;
        }).join('\n')}\nTotal Monthly Recurring Bills: $${monthlyRecurringBills.toFixed(2)}`
      : '';

    let locationGuidance = '';
    if (location && taxProfile) {
      try {
        const optimizer = new LocationTaxOptimizer(location, taxProfile);
        const testBudgets = [{ category: 'Housing', recommendedAmount: 1000 }];
        const adjusted = optimizer.adjustBudgetsForLocation(testBudgets);
        
        if (adjusted && adjusted.length > 0 && adjusted[0].adjustmentFactor !== 1.0) {
          const housingFactor = adjusted[0].adjustmentFactor;
          locationGuidance = `\n\nIMPORTANT: User is located in ${location.city}, ${location.state}. 
Cost of Living Adjustment Factor: ${(housingFactor * 100).toFixed(0)}% (100% = national average)
- Housing costs are ${housingFactor > 1 ? 'higher' : 'lower'} than average (${Math.abs((housingFactor - 1) * 100).toFixed(0)}% ${housingFactor > 1 ? 'above' : 'below'} average)

Adjust budget recommendations to reflect the cost of living in ${location.city}, ${location.state}. 
For example, if housing costs are ${Math.abs((housingFactor - 1) * 100).toFixed(0)}% ${housingFactor > 1 ? 'above' : 'below'} average, adjust housing budget accordingly.
If food costs are higher in this area, increase Food & Dining budget to match local restaurant and grocery prices.
Restaurant prices vary significantly by location - adjust eating out budget based on local cost of living.`;
        } else {
          locationGuidance = `\n\nUser is located in ${location.city}, ${location.state}. Adjust budget recommendations to reflect local cost of living and restaurant prices.`;
        }
      } catch (error) {
        locationGuidance = `\n\nUser is located in ${location.city}, ${location.state}. Consider local cost of living when creating budgets.`;
      }
    }

    const prompt = `Generate personalized budget recommendations based on this financial data:${locationContext}

Monthly Income: $${monthlyIncome?.toFixed(2) || 'Unknown'}
Current Monthly Spending by Category:
${categorySpending}${billsSummary}${locationGuidance}

Available Budget Categories:
- Housing (rent, mortgage, utilities, insurance)
- Food & Dining (groceries, restaurants, takeout, coffee shops, fast food)
- Transportation (gas, car payments, public transit)
- Healthcare (medical expenses, insurance, prescriptions)
- Entertainment (movies, games, hobbies, subscriptions)
- Shopping (clothing, personal items, miscellaneous)
- Education (tuition, books, courses, training)
- Savings (emergency fund, retirement, investments)
- Debt Payment (credit cards, loans, other debts)
- Other (miscellaneous expenses)

Create realistic budget recommendations that:
1. Follow the 50/30/20 rule (50% needs, 30% wants, 20% savings)
2. Are based on actual spending patterns from transactions
3. Account for detected recurring bills and subscriptions
4. Allow for some flexibility
5. Prioritize essential categories (housing, utilities, bills)
6. Consider upcoming bill due dates when allocating funds
7. ${location ? 'Adjust amounts based on cost of living in the user\'s location' : 'Use national averages'}
8. For Food & Dining category, include all restaurant spending, eating out, coffee shops, and fast food based on transaction patterns

Pay special attention to:
- Food & Dining: Track ALL restaurant transactions, eating out, coffee shops, and fast food. If user frequently dines out, allocate appropriate budget.
- Location-based adjustments: ${location ? `Adjust for ${location.city}, ${location.state} cost of living` : 'Use standard national averages'}

Respond with a JSON object containing a "budgets" array. Each item should have: category (name), recommendedAmount (number), reasoning (string), priority (high|medium|low).
Format: {"budgets": [{"category": "Food & Dining", "recommendedAmount": 500, "reasoning": "...", "priority": "high"}, ...]}`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini-2024-07-18',
        messages: [
          {
            role: 'system',
            content: 'You are a financial planning expert. Create realistic, personalized budgets based on spending patterns and income. Always respond with valid JSON objects.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 2000,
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

    const { data: categories } = await supabase
      .from('budget_categories')
      .select('*');

    if (!categories || categories.length === 0) {
      return NextResponse.json({ error: 'No budget categories found' }, { status: 500 });
    }

    let finalRecommendations = parsed.budgets || [];
    if (location && taxProfile) {
      try {
        const optimizer = new LocationTaxOptimizer(location, taxProfile);
        const locationAdjustedBudgets = optimizer.adjustBudgetsForLocation(finalRecommendations);
        
        finalRecommendations = finalRecommendations.map((rec: any, index: number) => {
          const adjusted = locationAdjustedBudgets[index];
          if (adjusted) {
            return {
              ...rec,
              recommendedAmount: adjusted.locationAdjusted,
              reasoning: `${rec.reasoning || ''} Adjusted for ${location.city} cost of living (${adjusted.reasoning}).`.trim()
            };
          }
          return rec;
        });
        
        console.log(`📍 Applied location adjustments for ${location.city}, ${location.state}`);
      } catch (error) {
        console.error('Error applying location adjustments:', error);
      }
    }

    const budgetsToCreate = [];
    const selectedMonth = month || new Date().toISOString().slice(0, 7);

    for (const rec of finalRecommendations || []) {
      const category = categories.find((c: any) => {
        const catName = c.name.toLowerCase();
        const recCat = rec.category.toLowerCase();
        return catName === recCat ||
               catName.includes(recCat) ||
               recCat.includes(catName) ||
               (catName.includes('food') && recCat.includes('food')) ||
               (catName.includes('dining') && recCat.includes('dining')) ||
               (catName.includes('eating') && (catName.includes('food') || catName.includes('dining'))) ||
               (recCat.includes('eating') && (catName.includes('food') || catName.includes('dining'))) ||
               (catName.includes('transport') && recCat.includes('transport')) ||
               (catName.includes('health') && recCat.includes('health')) ||
               (catName.includes('entertain') && recCat.includes('entertain')) ||
               (catName.includes('shop') && recCat.includes('shop'));
      });

      if (category && rec.recommendedAmount > 0) {
        const currentSpending = spendingByCategory[rec.category] || spendingByCategory[category.name] || 0;
        
        budgetsToCreate.push({
          user_id: user.id,
          category_id: category.id,
          limit_amount: rec.recommendedAmount,
          spent_amount: currentSpending,
          month: selectedMonth,
          is_active: true,
        });
      }
    }

    if (budgetsToCreate.length > 0) {
      const { data: createdBudgets, error: insertError } = await supabase
        .from('budgets')
        .upsert(budgetsToCreate, {
          onConflict: 'user_id,category_id,month'
        })
        .select(`
          *,
          budget_categories(name, description, icon, color, is_essential)
        `);

      if (insertError) {
        console.error('Error creating budgets:', insertError);
        return NextResponse.json({ error: 'Failed to create budgets' }, { status: 500 });
      }

      return NextResponse.json({ 
        success: true,
        budgets: createdBudgets || [],
        count: budgetsToCreate.length,
        message: `Successfully created ${budgetsToCreate.length} budgets based on your spending patterns${recurringTransactions.length > 0 ? ` and ${recurringTransactions.length} detected recurring bills` : ''}`,
        detectedBills: recurringTransactions.length,
        monthlyRecurringBills: monthlyRecurringBills,
        upcomingPayments: upcomingPayments.slice(0, 5) // Next 5 upcoming payments
      });
    }

    return NextResponse.json({ 
      success: false,
      budgets: [],
      message: 'No budgets were created'
    });
  } catch (error) {
    console.error('AI Budget Generation Error:', error);
    return NextResponse.json({ 
      error: 'AI budget generation failed',
      budgets: []
    }, { status: 500 });
  }
}

