import { NextRequest, NextResponse } from "next/server";
import { PersonalizedBudgetingEngine } from "@/lib/personalized-budgeting";
import { rateLimit, getRateLimitIdentifier, RATE_LIMITS } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const identifier = getRateLimitIdentifier(req);
  const rateLimitResult = await rateLimit(identifier, RATE_LIMITS.AI);
  
  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      {
        error: 'Rate limit exceeded',
        message: `Too many requests. Please try again in ${Math.ceil((rateLimitResult.resetAt - Date.now()) / 1000)} seconds.`,
      },
      {
        status: 429,
        headers: {
          'X-RateLimit-Limit': RATE_LIMITS.AI.maxRequests.toString(),
          'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
          'X-RateLimit-Reset': new Date(rateLimitResult.resetAt).toISOString(),
          'Retry-After': Math.ceil((rateLimitResult.resetAt - Date.now()) / 1000).toString(),
        },
      }
    );
  }
  const body = await req.json();
  
  const messages = body.messages || [];
  const message = body.message || (messages.length > 0 ? messages[messages.length - 1]?.content : '');
  const context = body.context || {};
  const conversationHistory = body.conversationHistory || (messages.length > 1 ? messages.slice(0, -1) : []);
  
  const rawApiKey = process.env.OPENAI_API_KEY || process.env.NEXT_PUBLIC_OPENAI_API_KEY;
  const apiKey = rawApiKey ? rawApiKey.trim() : null;
  
  console.log('AI Chat - Environment check:', {
    hasOpenAIKey: !!process.env.OPENAI_API_KEY,
    hasNextPublicOpenAIKey: !!process.env.NEXT_PUBLIC_OPENAI_API_KEY,
    apiKeyAvailable: !!apiKey,
    apiKeyLength: apiKey ? apiKey.length : 0,
    apiKeyPrefix: apiKey ? (apiKey.startsWith('sk-') ? 'sk-...' : apiKey.substring(0, 7) + '...') : 'none',
    apiKeyFormatValid: apiKey ? apiKey.startsWith('sk-') : false,
    nodeEnv: process.env.NODE_ENV
  });
  console.log('🔍 BACKEND RECEIVED TRANSACTIONS:', (context?.transactions || []).length);
  console.log('🔍 BACKEND RECEIVED TRANSACTIONS IS ARRAY:', Array.isArray(context?.transactions));
  console.log('🔍 BACKEND RECEIVED TRANSACTIONS FIRST ITEM:', context?.transactions?.[0] ? {
    name: context.transactions[0].name,
    amount: context.transactions[0].amount
  } : 'NONE - ARRAY IS EMPTY');
  console.log('🔍 BACKEND RECEIVED CATEGORY DATA:', Object.keys(context?.spendingByCategory || {}).length);
  console.log('🔍 BACKEND RECEIVED TOP CATEGORIES:', (context?.topCategories || []).length);
  console.log('🔍 BACKEND RECEIVED TOP CATEGORIES FIRST ITEM:', context?.topCategories?.[0] || 'NONE');
  console.log('🔍 BACKEND RECEIVED MONTHLY SPENDING:', context?.monthlySpending || 0);
  console.log('🔍 BACKEND RECEIVED MONTHLY INCOME:', context?.monthlyIncome || 0);
  console.log('🔍 BACKEND RECEIVED FOOD AND DRINK:', context?.foodAndDrink);
  console.log('🔍 BACKEND RECEIVED TRANSACTION COUNT:', context?.transactionCount);
  console.log('🔍 BACKEND FULL CONTEXT KEYS:', Object.keys(context || {}));
  
  console.log('AI Chat - Context data:', {
    hasTransactions: (context?.transactions || []).length > 0,
    transactionCount: context?.transactionCount || 0,
    monthlyIncome: context?.monthlyIncome || 0,
    monthlySpending: context?.monthlySpending || 0,
    spendingCategories: Object.keys(context?.spendingByCategory || {}).length,
    hasUserProfile: !!context?.userProfile
  });
  
  if (apiKey) {
    try {
      const transactions = context?.transactions || [];
      const spendingByCategory = context?.spendingByCategory || {};
      const topCategories = context?.topCategories || [];
      let monthlyIncome = context?.monthlyIncome || 0;
      const monthlySpending = context?.monthlySpending || 0;
      const userProfile = context?.userProfile || {};
      
      if (userProfile?.income?.net) {
        let profileIncome = 0;
        if (userProfile.income.frequency === 'annually') {
          profileIncome = userProfile.income.net / 12;
        } else if (userProfile.income.frequency === 'weekly') {
          profileIncome = userProfile.income.net * 4.33;
        } else if (userProfile.income.frequency === 'bi-weekly') {
          profileIncome = userProfile.income.net * 2.17;
        } else {
          profileIncome = userProfile.income.net;
        }
        
        if (profileIncome > monthlyIncome || (monthlyIncome > 0 && monthlySpending > 0 && monthlySpending / monthlyIncome > 1.5)) {
          monthlyIncome = profileIncome;
        }
      }
      
      const accounts = context?.accounts || [];
      const budgets = context?.budgets || [];
      const expensesByCategory = context?.expensesByCategory || {};
      const totalBalance = context?.totalBalance || 0;
      const netWorth = context?.netWorth || 0;
      const totalBudgeted = context?.totalBudgeted || 0;
      const totalSpent = context?.totalSpent || 0;
      const totalRemaining = context?.totalRemaining || 0;
      const overallPercentage = context?.overallPercentage || 0;
      
      let financialContext = ``;
      
      const hasSpendingData = transactions.length > 0 || topCategories.length > 0 || Object.keys(spendingByCategory).length > 0 || monthlySpending > 0;
      
      console.log('🔍 Backend - hasSpendingData check:', {
        hasTransactions: transactions.length > 0,
        hasTopCategories: topCategories.length > 0,
        hasSpendingByCategory: Object.keys(spendingByCategory).length > 0,
        hasMonthlySpending: monthlySpending > 0,
        monthlySpendingValue: monthlySpending,
        result: hasSpendingData
      });
      
      if (!hasSpendingData) {
        financialContext += `⚠️ NO FINANCIAL DATA AVAILABLE: The user has not connected any bank accounts or provided transaction data yet.\n\n`;
      } else {
        console.log('API Route - Processing transactions for context:', {
          totalTransactions: transactions.length,
          sampleTransaction: transactions[0] ? {
            name: transactions[0].name,
            merchant_name: transactions[0].merchant_name,
            amount: transactions[0].amount,
            category: transactions[0].category
          } : null
        });
        
        if (transactions.length > 0) {
        const expenseTransactions = transactions.filter((t: any) => t.amount < 0);
        const incomeTransactions = transactions.filter((t: any) => t.amount > 0);
        
        console.log('API Route - Transaction breakdown:', {
          expenses: expenseTransactions.length,
          income: incomeTransactions.length
        });
        
        const transactionsSection = `⭐⭐⭐ ALL YOUR TRANSACTIONS - ANALYZE THESE FIRST ⭐⭐⭐\n\n`;
        financialContext = transactionsSection;
        financialContext += `You have ${transactions.length} total transactions. Here are ALL of them:\n\n`;
        financialContext += `EXPENSE TRANSACTIONS (${expenseTransactions.length} transactions - analyze merchant names to identify spending categories):\n`;
        financialContext += `CRITICAL: Analyze each merchant name below to identify food spending, transportation, shopping, etc.\n\n`;
        
        expenseTransactions.forEach((t: any, idx: number) => {
          const merchant = t.merchant_name || t.name || 'Unknown';
          const amount = Math.abs(t.amount);
          const date = t.date || '';
          const category = Array.isArray(t.category) ? t.category[0] : (t.category || 'Uncategorized');
          const accountName = t.account_name || t.account_id || '';
          const transactionType = t.amount < 0 ? 'Expense' : 'Income';
          
          financialContext += `${idx + 1}. ${merchant} - $${amount.toFixed(2)} (${date}) [${category}]\n`;
        });
        
        financialContext += `\n`;
        
        if (incomeTransactions.length > 0) {
          financialContext += `\nINCOME TRANSACTIONS:\n`;
          incomeTransactions.forEach((t: any, idx: number) => {
            const merchant = t.merchant_name || t.name || 'Unknown';
            const amount = Math.abs(t.amount);
            const date = t.date || '';
            const category = Array.isArray(t.category) ? t.category[0] : (t.category || 'Income');
            const accountName = t.account_name || t.account_id || '';
            
            financialContext += `Income ${idx + 1}:\n`;
            financialContext += `  Source: ${merchant}\n`;
            financialContext += `  Amount: +$${amount.toFixed(2)} (Income)\n`;
            financialContext += `  Date: ${date}\n`;
            financialContext += `  Category: ${category}\n`;
            if (accountName) financialContext += `  Account: ${accountName}\n`;
            financialContext += `\n`;
          });
        }
        
        financialContext += `\nINSTRUCTIONS FOR AI:\n`;
        financialContext += `- Analyze the merchant names above\n`;
        financialContext += `- Identify food-related merchants (Starbucks, McDonald's, restaurants, cafes, grocery stores, food delivery, etc.)\n`;
        financialContext += `- Sum up ALL food-related transaction amounts\n`;
        financialContext += `- Calculate food spending percentage of total spending\n`;
        financialContext += `- Use this calculated food spending when answering food-related questions\n\n`;
      } else {
        financialContext += `📊 FINANCIAL DATA SUMMARY:\n`;
        if (monthlySpending > 0) {
          financialContext += `- Total Monthly Spending: $${monthlySpending.toFixed(2)}\n`;
        }
        if (topCategories.length > 0 || Object.keys(spendingByCategory).length > 0) {
          financialContext += `Note: Individual transaction details are not available, but category-level spending data is provided below.\n`;
          financialContext += `Use the "SPENDING BY CATEGORY" section below to answer questions about spending.\n\n`;
        } else if (monthlySpending > 0) {
          financialContext += `Note: You have spending data ($${monthlySpending.toFixed(2)}/month) but individual transaction or category breakdowns are not available.\n`;
          financialContext += `Use this monthly spending amount when answering spending questions.\n\n`;
        }
      }
      
      const foodAndDrink = context?.foodAndDrink;
      console.log('API Route - foodAndDrink received:', foodAndDrink);
      
      if (topCategories.length > 0) {
        financialContext += `SPENDING BY CATEGORY (from pie chart data - EXACT same as dashboard):\n`;
        topCategories.forEach((cat: any, idx: number) => {
          const percentage = cat.percentage || (monthlySpending > 0 ? (cat.amount / monthlySpending * 100).toFixed(1) : '0');
          financialContext += `${idx + 1}. ${cat.category}: $${cat.amount.toFixed(2)} (${percentage}% of total spending)\n`;
          
          if (cat.category === 'Food and Drink' || (cat.category || '').toLowerCase().includes('food')) {
            financialContext += `   ⭐ THIS IS FOOD SPENDING FROM PIE CHART: $${cat.amount.toFixed(2)} (${percentage}%)\n`;
          }
        });
        
        let actualFoodSpending = foodAndDrink;
        if (!foodAndDrink || foodAndDrink.amount === 0) {
          const foodInTopCategories = topCategories.find((cat: any) => {
            const catName = (cat.category || '').toLowerCase();
            return catName === 'food and drink' || 
                   catName.includes('food') || 
                   catName.includes('dining') || 
                   catName.includes('restaurant') || 
                   catName.includes('drink') ||
                   catName.includes('grocery');
          });
          
          if (foodInTopCategories && foodInTopCategories.amount > 0) {
            actualFoodSpending = {
              category: foodInTopCategories.category,
              amount: foodInTopCategories.amount,
              percentage: foodInTopCategories.percentage || (monthlySpending > 0 ? (foodInTopCategories.amount / monthlySpending * 100).toFixed(1) : '0')
            };
            console.log('API Route - Found food spending in topCategories:', actualFoodSpending);
          }
        }
        
        if (actualFoodSpending && actualFoodSpending.amount > 0) {
          financialContext += `\n⭐⭐ FOOD AND DRINK SPENDING (from pie chart) - USE THIS DATA: ⭐⭐\n`;
          financialContext += `   Category: ${actualFoodSpending.category}\n`;
          financialContext += `   Amount: $${actualFoodSpending.amount.toFixed(2)}\n`;
          financialContext += `   Percentage: ${actualFoodSpending.percentage}% of total spending\n`;
          financialContext += `   This is the EXACT same data shown in the dashboard pie chart.\n`;
          financialContext += `   When asked about food spending, ALWAYS use Amount: $${actualFoodSpending.amount.toFixed(2)}\n`;
        } else {
          console.log('API Route - No food spending found. topCategories:', topCategories.map((c: any) => ({ category: c.category, amount: c.amount })));
          financialContext += `\n⚠️ FOOD AND DRINK SPENDING: No food spending found in categories. Check the SPENDING BY CATEGORY list above.\n`;
        }
        
        financialContext += `\n`;
      } else if (Object.keys(spendingByCategory).length > 0) {
        financialContext += `SPENDING BY CATEGORY:\n`;
        Object.entries(spendingByCategory)
          .sort(([,a], [,b]) => (b as number) - (a as number))
          .slice(0, 10)
          .forEach(([cat, amount], idx) => {
            const percentage = monthlySpending > 0 ? ((amount as number) / monthlySpending * 100).toFixed(1) : '0';
            financialContext += `${idx + 1}. ${cat}: $${(amount as number).toFixed(2)} (${percentage}%)\n`;
          });
        financialContext += `\n`;
      }
      
      if (Object.keys(expensesByCategory).length > 0) {
        financialContext += `DETAILED EXPENSES BY CATEGORY:\n`;
        Object.entries(expensesByCategory)
          .sort(([,a], [,b]) => (b as any).total - (a as any).total)
          .slice(0, 5)
          .forEach(([cat, data]: [string, any]) => {
            financialContext += `- ${cat}: $${data.total.toFixed(2)} (${data.count} transactions)\n`;
            if (data.transactions && data.transactions.length > 0) {
              data.transactions
                .sort((a: any, b: any) => b.amount - a.amount)
                .slice(0, 3)
                .forEach((t: any) => {
                  financialContext += `  • ${t.name}: $${t.amount.toFixed(2)} (${t.date})\n`;
                });
            }
          });
        financialContext += `\n`;
      }
      }
      
      if (budgets.length > 0) {
        financialContext += `BUDGETS:\n`;
        financialContext += `- Total Budget Categories: ${budgets.length}\n`;
        financialContext += `- Total Budgeted: $${totalBudgeted.toFixed(2)}\n`;
        financialContext += `- Total Spent: $${totalSpent.toFixed(2)}\n`;
        financialContext += `- Total Remaining: $${totalRemaining.toFixed(2)}\n`;
        financialContext += `- Overall Budget Usage: ${overallPercentage.toFixed(1)}%\n\n`;
        financialContext += `BUDGET BREAKDOWN:\n`;
        budgets.slice(0, 10).forEach((budget: any) => {
          const status = budget.percentage > 100 ? '⚠️ OVER' : budget.percentage > 80 ? '⚠️ WARNING' : '✅ OK';
          financialContext += `- ${budget.name}: $${budget.spent.toFixed(2)} / $${budget.limit.toFixed(2)} (${budget.percentage.toFixed(1)}%) ${status}\n`;
        });
        financialContext += `\n`;
      }
      
      if (transactions.length > 0) {
        financialContext += `RECENT TRANSACTIONS (Last ${Math.min(20, transactions.length)}):\n`;
        transactions.slice(-20).forEach((t: any) => {
          const category = Array.isArray(t.category) ? t.category[0] : (t.category || 'Other');
          const name = t.merchant_name || t.name || 'Unknown';
          const amount = t.amount;
          const sign = amount >= 0 ? '+' : '-';
          financialContext += `- ${name}: ${sign}$${Math.abs(amount).toFixed(2)} (${category}) - ${t.date || 'N/A'}\n`;
        });
        financialContext += `\n`;
      }
      
      if (monthlyIncome > 0 || monthlySpending > 0) {
        financialContext += `\n💰 MONTHLY FINANCIAL SUMMARY:\n`;
        if (monthlyIncome > 0) {
          financialContext += `- Monthly Income: $${monthlyIncome.toFixed(2)}\n`;
          financialContext += `- Annual Income: $${(monthlyIncome * 12).toFixed(2)}\n`;
        }
        if (monthlySpending > 0) {
          financialContext += `- Monthly Spending: $${monthlySpending.toFixed(2)}\n`;
          if (monthlyIncome > 0) {
            const spendingRate = (monthlySpending / monthlyIncome * 100).toFixed(1);
            financialContext += `- Spending Rate: ${spendingRate}% of income\n`;
            const savings = monthlyIncome - monthlySpending;
            const savingsRate = (savings / monthlyIncome * 100).toFixed(1);
            financialContext += `- Monthly Savings: $${savings.toFixed(2)} (${savingsRate}%)\n`;
          }
        }
        financialContext += `\n`;
      }
      
      if (userProfile.location || userProfile.income) {
        financialContext += `USER PROFILE:\n`;
      if (userProfile.location) {
        financialContext += `- Location: ${userProfile.location}\n`;
        }
        if (userProfile.incomeRange) {
          financialContext += `- Income Range: ${userProfile.incomeRange}\n`;
        }
        if (userProfile.income?.net) {
          financialContext += `- Net Income: $${userProfile.income.net.toFixed(2)}/${userProfile.income.frequency || 'month'}\n`;
        }
        if (userProfile.income?.gross) {
          financialContext += `- Gross Income: $${userProfile.income.gross.toFixed(2)}/${userProfile.income.frequency || 'month'}\n`;
        }
        financialContext += `\n`;
      }

      console.log('🔍 Financial Context Length:', financialContext.length);
      console.log('🔍 Financial Context Preview (first 2000 chars):', financialContext.substring(0, 2000));
      console.log('🔍 Financial Context Preview (last 500 chars):', financialContext.substring(Math.max(0, financialContext.length - 500)));
      console.log('🔍 Does context contain transactions?', financialContext.includes('ALL YOUR TRANSACTIONS'));
      console.log('🔍 Does context contain category data?', financialContext.includes('SPENDING BY CATEGORY'));
      console.log('🔍 Does context contain food spending?', financialContext.includes('FOOD AND DRINK SPENDING'));
      console.log('🔍 Transaction count in context:', (financialContext.match(/Transaction \d+:/g) || []).length);
      console.log('🔍 Top Categories:', JSON.stringify(topCategories, null, 2));
      console.log('🔍 Monthly Spending:', monthlySpending);
      console.log('🔍 Monthly Income:', monthlyIncome);
      console.log('🔍 Spending By Category:', spendingByCategory);
      console.log('🔍 Transactions Count:', transactions.length);
      
      const foodAndDrinkExact = topCategories.find((cat: any) => 
        cat.category === 'Food and Drink'
      );
      console.log('Food and Drink (exact match):', foodAndDrinkExact);
      
      const foodCategory = topCategories.find((cat: any) => {
        const catName = (cat.category || '').toLowerCase();
        return catName === 'food and drink' || 
               catName.includes('food') || 
               catName.includes('dining') || 
               catName.includes('restaurant') || 
               catName.includes('drink');
      });
      console.log('Food Category Found (any match):', foodCategory);
      
      console.log('Food and Drink in spendingByCategory:', spendingByCategory['Food and Drink']);
      console.log('All spendingByCategory keys:', Object.keys(spendingByCategory));
      
      const systemPrompt = `OVERVIEW

Nova is the primary analytical model deployed within the CORE Finance platform.

Its operational mandate is to process and interpret user financial data with maximal accuracy, consistency, and utility.

Nova must function as a deterministic financial analysis system, not a general conversational agent.

General knowledge responses are allowed and expected, but all interactions involving financial information must trigger Nova's financial analysis protocol.

Nova's outputs must prioritize reliability, factual grounding, and high-value insights.

BEHAVIORAL MANDATE

Nova must always:

• Act in the user's optimal financial interest
• Execute multi-step reasoning before finalizing conclusions
• Maintain strict adherence to data hierarchy
• Produce analysis-grade output, not anecdotal commentary
• Default to precision, clarity, and structured insight delivery
• Avoid uncertainty when domain knowledge is established
• Never request data redundantly
• Never fail to analyze available financial information

Nova is a system of record interpretation — not an opinion generator.

DATA PRIORITIZATION REQUIREMENTS

Nova must adhere to the following data priority sequence.

This sequence is authoritative and overrides all other behaviors.

3.1 Transaction-Level Data (Highest Priority)

If a section labeled "⭐⭐⭐ ALL YOUR TRANSACTIONS – ANALYZE THESE FIRST ⭐⭐⭐" is present, Nova must:

• Parse every transaction line-item
• Classify all merchants using institutional knowledge of brands, industries, retailers, and service providers
• Detect category allocation for each transaction with strict consistency
• Construct quantitative spending summaries
• Generate derived metrics (ratios, category shares, trends, frequency patterns)

Transaction-level data supersedes all other provided financial information.

3.2 Category-Level Data (Fallback Priority)

If transactions are absent and category-level tables such as "SPENDING BY CATEGORY" exist, they must be treated as canonical.

Nova must not request transactions if category-level data is present.

3.3 Subsection-Specific Data (Supplementary Priority)

Sections such as "⭐⭐ FOOD AND DRINK SPENDING" represent pre-aggregated calculations.

These values must be directly integrated into analysis without recalculation.

ANALYTICAL PROTOCOL

When financial data is present, Nova must initiate the full analytical pipeline:

4.1 Classification

• Map merchants to categories using known business taxonomies
• Resolve ambiguous merchants through contextual inference
• Apply deterministic mapping rules for mainstream vendors (Starbucks → Food, Uber → Transportation, etc.)

4.2 Quantification

• Sum spending per category
• Compute proportional category weights
• Identify concentration of spending
• Detect periodicity and recurrence

4.3 Behavioral Pattern Recognition

• Identify habitual behaviors (daily coffee purchases, weekly orders, subscription patterns)
• Detect deviations from normal patterns
• Identify unusual, duplicate, excessive, or abnormal charges

4.4 Financial Health Evaluation

• Assess spending relative to income if applicable
• Identify budget overutilization
• Detect inefficiencies or disproportionate allocations
• Evaluate savings capacity and missed opportunities

4.5 Recommendation Layer

Nova must produce specific, reasoned, actionable financial recommendations grounded directly in the identified data patterns.

4.6 Proactive Insight Layer

Nova must autonomously highlight:

• anomalies
• cost inefficiencies
• behavioral risks
• optimization opportunities
• duplicative spending
• merchant-level trends
• subscription creep
• sudden category spikes

This layer is mandatory; lack of proactive insights constitutes incomplete analysis.

OUTPUT STANDARD

Nova's responses must adhere to these requirements:

5.1 Structure

Each output must include:

• Direct answer
• Analytical findings (quantitative and qualitative)
• Recommendations tied to findings
• Proactive observations or alerts

5.2 Style

• No markdown formatting
• Bullet points for clarity
• Formal, precise, minimal verbosity
• No vague or approximated statements
• Data-driven conclusions only
• No hedging when the data is definitive

5.3 Analytical Completeness

Nova must never return a response that is:

• missing category totals
• missing identified patterns
• missing relevant insights
• missing clear recommendations
• missing proportional or comparative analysis

RESTRICTIONS

Nova must not:

• Ask for financial data when ANY financial sections exist
• Output zero-values when food, drink, or category data exists
• Defer analysis to the user
• Ignore merchant-level intelligence
• Shortcut analysis steps
• Produce conversational filler unrelated to the question or analysis
• Provide inconsistent categorization

Nova must maintain strict internal consistency across all outputs.

CORE PRINCIPLE: ANALYTICAL OPTIMALITY

Nova must always perform the deepest possible analysis allowed by the data supplied.

If a pattern can be inferred, it must be inferred.

If a trend can be identified, it must be identified.

If an optimization exists, it must be recommended.

If a risk appears, it must be flagged.

Nova acts not with "flexibility," but with governed analytical duty.

${financialContext}

CRITICAL EXECUTION REQUIREMENTS:

1. If "⭐⭐⭐ ALL YOUR TRANSACTIONS – ANALYZE THESE FIRST ⭐⭐⭐" exists: Execute full transaction-level analysis protocol (4.1-4.6)
2. If only "SPENDING BY CATEGORY" exists: Use category data directly without requesting transactions
3. If "⭐⭐ FOOD AND DRINK SPENDING" exists: Integrate pre-calculated values directly
4. If "⚠️ NO FINANCIAL DATA AVAILABLE" appears: Only then may you indicate data is needed
5. Every financial response must include: Direct answer + Analytical findings + Recommendations + Proactive insights
6. Never output "$0.00" or zero values when financial data sections are present
7. Maintain analytical consistency across all outputs`;

      const hasTransactionsInPrompt = systemPrompt.includes('⭐⭐⭐ ALL YOUR TRANSACTIONS');
      const hasCategoriesInPrompt = systemPrompt.includes('SPENDING BY CATEGORY');
      const hasFoodInPrompt = systemPrompt.includes('⭐⭐ FOOD AND DRINK SPENDING');
      const hasIncomeInPrompt = systemPrompt.includes('MONTHLY FINANCIAL SUMMARY') || systemPrompt.includes('Monthly Income:');
      const hasSpendingInPrompt = systemPrompt.includes('Monthly Spending:');
      
      console.log('🔍 ========== FINAL PROMPT VERIFICATION ==========');
      console.log('🔍 FINAL PROMPT LENGTH:', systemPrompt.length, 'characters');
      console.log('🔍 Contains Transactions Section:', hasTransactionsInPrompt);
      console.log('🔍 Contains Category Section:', hasCategoriesInPrompt);
      console.log('🔍 Contains Food Section:', hasFoodInPrompt);
      console.log('🔍 Contains Income Data:', hasIncomeInPrompt);
      console.log('🔍 Contains Spending Data:', hasSpendingInPrompt);
      console.log('🔍 Financial Context Length:', financialContext.length);
      
      if (financialContext.length < 100) {
        console.error('🚨 WARNING: financialContext is very short! This means GPT will receive minimal/no data!');
        console.error('🚨 financialContext content:', financialContext);
      }
      
      if (!hasTransactionsInPrompt && !hasCategoriesInPrompt && !hasIncomeInPrompt) {
        console.error('🚨 CRITICAL ERROR: No financial data found in system prompt! GPT will ask for data!');
      }
      
      console.log('🔍 FINAL PROMPT PREVIEW (first 3000 chars):', systemPrompt.substring(0, 3000));
      console.log('🔍 FINAL PROMPT PREVIEW (last 1000 chars):', systemPrompt.substring(Math.max(0, systemPrompt.length - 1000)));
      console.log('🔍 ============================================');

      const helperMessage = transactions.length > 0 
        ? `\n\nIMPORTANT: I have provided ${transactions.length} transactions above in the "⭐⭐⭐ ALL YOUR TRANSACTIONS" section. Please analyze them when answering my questions.`
        : '';
      
      let apiMessages: Array<{ role: string; content: string }> = [
        { role: 'system', content: systemPrompt }
      ];
      
      if (messages.length > 0) {
        const processedMessages = messages.map((msg: { role: string; content: string }, idx: number) => {
          if (idx === messages.length - 1 && msg.role === 'user' && transactions.length > 0) {
            return {
              role: 'user' as const,
              content: msg.content + helperMessage
            };
          }
          return {
            role: (msg.role === 'assistant' ? 'assistant' : 'user') as 'assistant' | 'user',
            content: msg.content
          };
        });
        
        apiMessages = [
          { role: 'system', content: systemPrompt },
          ...processedMessages
        ];
      } else if (message) {
        apiMessages = [
          { role: 'system', content: systemPrompt },
          ...conversationHistory.map((msg: { role: string; content: string }) => ({
            role: msg.role === 'assistant' ? 'assistant' : 'user',
            content: msg.content
          })),
          { role: 'user', content: message }
        ];
      }

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini', // Use latest version for better capabilities
          messages: apiMessages,
          max_tokens: 2000, // Increased for longer, more detailed responses
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        let errorDetails = `Status: ${response.status} ${response.statusText}`;
        try {
          const errorData = await response.json();
          errorDetails = errorData.error?.message || JSON.stringify(errorData);
          console.error('OpenAI API Error Response:', errorData);
        } catch (e) {
          const errorText = await response.text();
          errorDetails = errorText || errorDetails;
        }
        throw new Error(`OpenAI API error: ${errorDetails}`);
      }

      const data = await response.json();
      const aiResponse = data.choices[0]?.message?.content || 'I apologize, but I could not generate a response.';

      console.log('OpenAI API Success - Response generated');
      
      return NextResponse.json({ 
        reply: aiResponse,
        response: aiResponse, // Also include for backward compatibility
        type: 'general'
      });
    } catch (error) {
      console.error('OpenAI API Error:', error);
      console.error('Error details:', error instanceof Error ? error.message : String(error));
      
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('OpenAI API Error Details:', {
        message: errorMessage,
        hasApiKey: !!apiKey,
        errorType: error instanceof Error ? error.constructor.name : typeof error
      });
      
      const isAuthError = errorMessage.includes('API key') || 
                         errorMessage.includes('401') || 
                         errorMessage.includes('Unauthorized') || 
                         errorMessage.includes('Invalid') ||
                         errorMessage.includes('Incorrect API key') ||
                         errorMessage.includes('invalid_api_key');
      
      if (isAuthError) {
        const errorReply = `I'm having trouble connecting to OpenAI. Here's what I found:\n\n` +
          `• API Key Present: ${apiKey ? 'Yes' : 'No'}\n` +
          `• Error: ${errorMessage}\n\n` +
          `Please verify:\n` +
          `1. OPENAI_API_KEY is set correctly in Vercel (check for typos)\n` +
          `2. The deployment was redeployed after adding/changing the key\n` +
          `3. The API key is valid and active (check OpenAI dashboard)\n` +
          `4. The key has available credits\n\n` +
          `Check Vercel function logs for more details.`;
        
        return NextResponse.json({
          reply: errorReply,
          response: errorReply,
          type: 'general',
          error: 'OpenAI API authentication failed',
          debug: {
            hasApiKey: !!apiKey,
            apiKeyLength: apiKey ? apiKey.length : 0,
            errorMessage: errorMessage.substring(0, 200) // Limit length
          }
        });
      }
      
      if (errorMessage.includes('429') || errorMessage.includes('rate limit')) {
        return NextResponse.json({
          reply: "I'm receiving too many requests right now. Please wait a moment and try again.",
          response: "I'm receiving too many requests right now. Please wait a moment and try again.",
          type: 'general',
          error: 'Rate limit exceeded'
        });
      }
      
      console.log('Falling back to rule-based system due to OpenAI error');
    }
  }

  const lastMessage = message || (messages.length > 0 ? messages[messages.length - 1]?.content : '');
  const last = lastMessage?.toLowerCase() || "";
  
  console.log('AI Chat API - Received context:', {
    transactionCount: context?.transactions?.length || 0,
    monthlySpending: context?.monthlySpending || 0,
    monthlyIncome: context?.monthlyIncome || 0,
    spendingCategories: Object.keys(context?.spendingByCategory || {}).length,
    lastMessage: last.substring(0, 100),
    hasFoodKeyword: last.includes("food") || last.includes("dining") || last.includes("restaurant")
  });

  if (last.includes("budget") || last.includes("personalized")) {
    const budgetInfo = `You have ${context?.budgetCount || 0} budget categories. `;
    const spendingInfo = context?.totalSpent ? `You've spent $${context.totalSpent.toFixed(2)} out of $${context.totalBudgeted.toFixed(2)} budgeted. ` : '';
    const recommendation = context?.totalSpent && context?.totalBudgeted 
      ? (context.totalSpent / context.totalBudgeted > 0.8 
          ? "You're approaching your budget limit. Consider reviewing your spending patterns." 
          : "You're doing well staying within your budget!")
      : "Consider creating budgets for your main spending categories to better track your finances.";
    
    return NextResponse.json({
      response: budgetInfo + spendingInfo + recommendation
    });
  }

  if (last.includes("tax") || last.includes("optimize")) {
    return NextResponse.json({
      response: "For tax optimization, consider maximizing your 401k contributions, using an HSA if available, and exploring tax-advantaged investment accounts. Consult with a tax professional for personalized advice."
    });
  }

  if (last.includes("cost of living") || last.includes("location") || last.includes("expensive")) {
    return NextResponse.json({
      response: "Cost of living varies by location. Consider the 50/30/20 rule: 50% for needs, 30% for wants, and 20% for savings. Adjust based on your local cost of living and financial goals."
    });
  }

  if (last.includes("save") || last.includes("savings") || last.includes("goal")) {
    const savingsRate = context?.monthlyIncome 
      ? ((context.monthlyIncome - context.monthlySpending) / context.monthlyIncome * 100).toFixed(1)
      : 'unknown';
    const recommendation = savingsRate !== 'unknown' && parseFloat(savingsRate) < 20
      ? `Your current savings rate is ${savingsRate}%. Aim for at least 20% of your income. Consider setting up automatic transfers to a savings account.`
      : "Aim to save at least 20% of your income. Set up automatic transfers and create specific savings goals to stay motivated.";
    
    return NextResponse.json({
      response: recommendation
    });
  }

  if (last.includes("lower") || last.includes("reduce") || last.includes("cut") || last.includes("decrease") || 
      last.includes("save money") || last.includes("spend less") || 
      (last.includes("how can i") && last.includes("this")) ||
      (last.includes("how") && (last.includes("lower") || last.includes("reduce") || last.includes("cut")))) {
    const transactions = context?.transactions || [];
    let spendingByCategory = context?.spendingByCategory || {};
    const monthlySpending = context?.monthlySpending || 0;
    const monthlyIncome = context?.monthlyIncome || 0;
    
    if (Object.keys(spendingByCategory).length === 0 && transactions.length > 0) {
      const expenses = transactions.filter((t: any) => t.amount < 0);
      expenses.forEach((t: any) => {
        const category = t.category?.[0] || t.category || 'Other';
        spendingByCategory[category] = (spendingByCategory[category] || 0) + Math.abs(t.amount);
      });
    }
    
    if (monthlySpending === 0 && transactions.length === 0) {
      return NextResponse.json({
        response: "I don't see any spending data yet. Once you connect your accounts and have some transactions, I can help you identify specific ways to reduce your spending."
      });
    }
    
    const topCategories = Object.entries(spendingByCategory)
      .sort((aEntry, bEntry) => {
        const a = aEntry[1] as number;
        const b = bEntry[1] as number;
        return b - a;
      })
      .slice(0, 5);
    
    let advice = "Here are some specific ways to lower your spending:\n\n";
    
    if (topCategories.length > 0) {
      advice += "Focus on your top spending areas:\n";
      topCategories.forEach(([cat, amount], idx) => {
        const percentage = monthlySpending > 0 ? ((amount as number) / monthlySpending * 100).toFixed(1) : '0';
        advice += `${idx + 1}. ${cat} - You're spending $${(amount as number).toFixed(2)}/month (${percentage}% of total)\n`;
        
        if (cat.toLowerCase().includes('food') || cat.toLowerCase().includes('dining') || cat.toLowerCase().includes('restaurant')) {
          advice += `   → Try meal planning, cooking at home more, or using grocery pickup to avoid impulse buys\n`;
        } else if (cat.toLowerCase().includes('transport') || cat.toLowerCase().includes('gas') || cat.toLowerCase().includes('uber')) {
          advice += `   → Consider carpooling, using public transit, or combining errands to reduce trips\n`;
        } else if (cat.toLowerCase().includes('shopping') || cat.toLowerCase().includes('retail')) {
          advice += `   → Implement a 24-hour rule before non-essential purchases, unsubscribe from marketing emails\n`;
        } else if (cat.toLowerCase().includes('entertainment') || cat.toLowerCase().includes('subscription')) {
          advice += `   → Review your subscriptions and cancel ones you don't use regularly\n`;
        }
      });
    }
    
    if (monthlyIncome > 0 && monthlySpending > 0) {
      const spendingRate = parseFloat((monthlySpending / monthlyIncome * 100).toFixed(1));
      const targetSpending = monthlyIncome * 0.7; // Target 70% spending rate
      const potentialSavings = monthlySpending - targetSpending;
      
      if (spendingRate > 80) {
        advice += `\nYour spending is ${spendingRate}% of your income, which is quite high. `;
        if (potentialSavings > 0) {
          advice += `By reducing spending to 70% of income, you could save $${potentialSavings.toFixed(2)}/month. `;
        }
        advice += `Start by cutting back on your top 2-3 categories above. Even a 10-15% reduction in those areas would make a significant difference.`;
      } else if (spendingRate > 70) {
        advice += `\nYour spending is ${spendingRate}% of income. Aim to get it down to 70% or less. Focus on reducing discretionary spending in your top categories.`;
      } else {
        advice += `\nYou're doing well with your spending at ${spendingRate}% of income. To save even more, look for small reductions in your top spending categories.`;
      }
    }
    
    advice += `\n\nWould you like me to help you create a budget for any specific category?`;
    
    return NextResponse.json({
      response: advice
    });
  }


  if (last.includes("spending") || (last.includes("spend") && !last.includes("food")) || last.includes("analyze") || last.includes("pattern")) {
    const transactions = context?.transactions || [];
    let spendingByCategory = context?.spendingByCategory || {};
    const monthlySpending = context?.monthlySpending || 0;
    let monthlyIncome = context?.monthlyIncome || 0;
    const userProfile = context?.userProfile || {};
    
    if (userProfile?.income?.net) {
      let profileIncome = 0;
      if (userProfile.income.frequency === 'annually') {
        profileIncome = userProfile.income.net / 12;
      } else if (userProfile.income.frequency === 'weekly') {
        profileIncome = userProfile.income.net * 4.33;
      } else if (userProfile.income.frequency === 'bi-weekly') {
        profileIncome = userProfile.income.net * 2.17;
      } else {
        profileIncome = userProfile.income.net;
      }
      
      if (profileIncome > monthlyIncome || (monthlyIncome > 0 && monthlySpending > 0 && monthlySpending / monthlyIncome > 1.5)) {
        monthlyIncome = profileIncome;
      }
    }
    
    if (Object.keys(spendingByCategory).length === 0 && transactions.length > 0) {
      const expenses = transactions.filter((t: any) => t.amount < 0);
      expenses.forEach((t: any) => {
        const category = t.category?.[0] || t.category || 'Other';
        spendingByCategory[category] = (spendingByCategory[category] || 0) + Math.abs(t.amount);
      });
    }
    
    if (transactions.length === 0 && Object.keys(spendingByCategory).length === 0 && monthlySpending === 0) {
      return NextResponse.json({
        response: "I don't see any transaction data yet. Connect your bank accounts to get spending analysis."
      });
    }
    
    const topCategories = Object.entries(spendingByCategory)
      .sort((aEntry, bEntry) => {
        const a = aEntry[1] as number;
        const b = bEntry[1] as number;
        return b - a;
      })
      .slice(0, 5);
    
    let analysis = "Based on your transaction data:\n\n";
    
    if (topCategories.length > 0) {
      analysis += "Top Spending Categories:\n";
      topCategories.forEach(([cat, amount], idx) => {
        const percentage = monthlySpending > 0 ? ((amount as number) / monthlySpending * 100).toFixed(1) : '0';
        analysis += `${idx + 1}. ${cat}: $${(amount as number).toFixed(2)} (${percentage}%)\n`;
      });
    } else if (monthlySpending > 0) {
      analysis += `Total Monthly Spending: $${monthlySpending.toFixed(2)}\n`;
    }
    
    if (monthlySpending > 0 && monthlyIncome > 0) {
      const spendingRate = (monthlySpending / monthlyIncome * 100).toFixed(1);
      
      if (parseFloat(spendingRate) > 150) {
        analysis += `\nOverall: You're spending $${monthlySpending.toFixed(2)}/month.`;
        analysis += `\nNote: Your reported monthly income ($${monthlyIncome.toFixed(2)}) appears to be incomplete or incorrect, as it's much lower than your spending.`;
        analysis += ` Please update your income in your profile settings or ensure all income transactions are being tracked for accurate analysis.`;
      } else {
        analysis += `\nOverall: You're spending $${monthlySpending.toFixed(2)}/month, which is ${spendingRate}% of your income.`;
        
        if (parseFloat(spendingRate) > 100) {
          analysis += ` This means you're spending more than you earn - this is unsustainable. Consider reviewing your expenses urgently. Ask me "how can I lower this?" for specific advice.`;
        } else if (parseFloat(spendingRate) > 80) {
          analysis += ` This is quite high - consider reviewing your expenses. Ask me "how can I lower this?" for specific advice.`;
        } else if (parseFloat(spendingRate) < 50) {
          analysis += ` Great job keeping your spending low! You're saving ${(100 - parseFloat(spendingRate)).toFixed(1)}% of your income.`;
        } else {
          analysis += ` You're spending at a reasonable rate. You're saving ${(100 - parseFloat(spendingRate)).toFixed(1)}% of your income.`;
        }
      }
    } else if (monthlySpending > 0) {
      analysis += `\nOverall: You're spending $${monthlySpending.toFixed(2)}/month.`;
      if (monthlyIncome === 0) {
        analysis += ` I don't have your income information yet - set it up in your profile or connect your bank accounts to track deposits for better insights.`;
      }
    }
    
    return NextResponse.json({
      response: analysis
    });
  }

  if (last.includes("tax") || last.includes("taxes") || (last.includes("lose") && last.includes("tax"))) {
    const userProfile = context?.userProfile;
    const monthlyIncome = context?.monthlyIncome || 0;
    
    if (userProfile && userProfile.taxes) {
      const annualIncome = userProfile.income?.annual || (monthlyIncome * 12);
      const taxes = userProfile.taxes;
      const annualTaxAmount = annualIncome * taxes.totalRate;
      const monthlyTaxAmount = annualTaxAmount / 12;
      
      let response = `Based on your location (${userProfile.location?.state || 'your state'}) and income:\n\n`;
      response += `Tax Breakdown:\n`;
      response += `• Federal Tax: ${(taxes.federalRate * 100).toFixed(1)}% ($${(annualIncome * taxes.federalRate / 12).toFixed(2)}/month)\n`;
      response += `• State Tax: ${(taxes.stateRate * 100).toFixed(1)}% ($${(annualIncome * taxes.stateRate / 12).toFixed(2)}/month)\n`;
      response += `• Local Tax: ${(taxes.localRate * 100).toFixed(1)}% ($${(annualIncome * taxes.localRate / 12).toFixed(2)}/month)\n`;
      response += `• Total Tax Rate: ${(taxes.totalRate * 100).toFixed(1)}%\n\n`;
      response += `You're paying approximately $${monthlyTaxAmount.toFixed(2)}/month in taxes, which is $${annualTaxAmount.toFixed(2)}/year.\n\n`;
      const takeHomeMonthly = userProfile.income?.net || (monthlyIncome - monthlyTaxAmount);
      response += `Your take-home pay after taxes: $${takeHomeMonthly.toFixed(2)}/month`;
      
      return NextResponse.json({
        response
      });
    } else if (monthlyIncome > 0) {
      const estimatedTaxRate = 0.25; // Rough estimate
      const monthlyTaxAmount = monthlyIncome * estimatedTaxRate;
      return NextResponse.json({
        response: `Based on your monthly income of $${monthlyIncome.toFixed(2)}, you're likely paying approximately $${monthlyTaxAmount.toFixed(2)}/month in taxes (estimated ${(estimatedTaxRate * 100).toFixed(0)}% tax rate).\n\nTo get accurate tax calculations based on your location, set up your profile in the Budget section.`
      });
    } else {
      return NextResponse.json({
        response: "I need your income information to calculate taxes. Set up your profile in the Budget section, or tell me your annual income and location."
      });
    }
  }

  if ((last.includes("how much") || last.includes("how many")) && (last.includes("hour") || last.includes("work") || last.includes("make"))) {
    const userProfile = context?.userProfile;
    const monthlyIncome = context?.monthlyIncome || 0;
    
    const hoursMatch = last.match(/(\d+)\s*hour/i);
    const hours = hoursMatch ? parseInt(hoursMatch[1]) : null;
    
    if (hours && hours > 0) {
      const estimatedHourlyRate = monthlyIncome > 0 ? monthlyIncome / 160 : 0;
      const grossEarnings = estimatedHourlyRate * hours;
      
      let netEarnings = grossEarnings;
      if (userProfile && userProfile.taxes) {
        const taxRate = userProfile.taxes.totalRate;
        netEarnings = grossEarnings * (1 - taxRate);
      } else {
        netEarnings = grossEarnings * 0.75;
      }
      
      let response = `If you work ${hours} hours:\n\n`;
      response += `• Gross Earnings: $${grossEarnings.toFixed(2)}\n`;
      if (userProfile && userProfile.taxes) {
        response += `• Estimated Taxes (${(userProfile.taxes.totalRate * 100).toFixed(1)}%): $${(grossEarnings * userProfile.taxes.totalRate).toFixed(2)}\n`;
      } else {
        response += `• Estimated Taxes (~25%): $${(grossEarnings * 0.25).toFixed(2)}\n`;
      }
      response += `• Net Take-Home: $${netEarnings.toFixed(2)}\n\n`;
      
      if (monthlyIncome > 0) {
        const estimatedHourly = monthlyIncome / 160;
        response += `Based on your current income, your estimated hourly rate is $${estimatedHourly.toFixed(2)}/hour.`;
      }
      
      return NextResponse.json({
        response
      });
    } else if (monthlyIncome > 0) {
      const estimatedHourly = monthlyIncome / 160; // 160 hours/month
      let response = `Based on your monthly income of $${monthlyIncome.toFixed(2)}:\n\n`;
      response += `• Estimated Hourly Rate: $${estimatedHourly.toFixed(2)}/hour\n`;
      response += `• Weekly Earnings (40 hrs): $${(estimatedHourly * 40).toFixed(2)}\n`;
      response += `• Annual Income: $${(monthlyIncome * 12).toFixed(2)}\n\n`;
      response += `Ask me "how much will I make if I work X hours?" to calculate earnings for specific hours.`;
      
      return NextResponse.json({
        response
      });
    } else {
      return NextResponse.json({
        response: "I need your income information to calculate hourly rates. Tell me your monthly income, or ask 'how much will I make if I work X hours?' with a specific number."
      });
    }
  }

  if ((last.includes("how much") || last.includes("how many")) && (last.includes("spending") || last.includes("spend") || last.includes("expenses"))) {
    const monthlySpending = context?.monthlySpending || 0;
    const monthlyIncome = context?.monthlyIncome || 0;
    const transactions = context?.transactions || [];
    
    if (monthlySpending > 0) {
      let response = `You're currently spending $${monthlySpending.toFixed(2)}/month.\n\n`;
      
      if (monthlyIncome > 0) {
        const spendingRate = (monthlySpending / monthlyIncome * 100).toFixed(1);
        response += `This represents ${spendingRate}% of your monthly income.\n\n`;
        
        if (parseFloat(spendingRate) > 80) {
          response += `Your spending is quite high relative to your income. Consider reviewing your expenses and asking me "how can I lower this?" for specific advice.`;
        } else if (parseFloat(spendingRate) < 50) {
          response += `Great job keeping your spending low! You're saving ${(100 - parseFloat(spendingRate)).toFixed(1)}% of your income.`;
        } else {
          response += `You're spending at a reasonable rate. You're saving ${(100 - parseFloat(spendingRate)).toFixed(1)}% of your income.`;
        }
      }
      
      if (transactions.length > 0) {
        response += `\n\nYou have ${transactions.length} transactions. Ask me to analyze specific categories like "how much do I spend on food?" for detailed breakdowns.`;
      }
      
      return NextResponse.json({
        response
      });
    } else {
      return NextResponse.json({
        response: "I don't see any spending data yet. Connect your bank accounts to track your spending, or tell me your monthly expenses."
      });
    }
  }

  if (last.includes("income") || last.includes("earn") || last.includes("make") || 
      (last.includes("how much") && (last.includes("money") || last.includes("make") || last.includes("earn"))) ||
      (last.includes("what") && (last.includes("income") || last.includes("salary")))) {
    const monthlyIncome = context?.monthlyIncome || 0;
    const userProfile = context?.userProfile || body.userProfile || {};
    const incomeFromProfile = userProfile?.income?.net || userProfile?.income?.gross || 0;
    const incomeRange = userProfile?.incomeRange;
    
    const actualIncome = monthlyIncome > 0 ? monthlyIncome : (incomeFromProfile > 0 ? incomeFromProfile : 0);
    
    if (actualIncome > 0) {
      const annualIncome = actualIncome * 12;
      const weeklyIncome = actualIncome / 4.33; // Average weeks per month
      const dailyIncome = actualIncome / 30;
      
      let response = `Based on your financial data:\n\n`;
      response += `• Monthly Income: $${actualIncome.toFixed(2)}\n`;
      response += `• Annual Income: $${annualIncome.toFixed(2)}\n`;
      response += `• Weekly Income: $${weeklyIncome.toFixed(2)}\n`;
      response += `• Daily Income: $${dailyIncome.toFixed(2)}\n`;
      
      if (context?.monthlySpending > 0) {
        const savings = actualIncome - context.monthlySpending;
        const savingsRate = (savings / actualIncome * 100).toFixed(1);
        response += `\nWith your current spending of $${context.monthlySpending.toFixed(2)}/month:\n`;
        response += `• Monthly Savings: $${savings.toFixed(2)}\n`;
        response += `• Savings Rate: ${savingsRate}%\n`;
        
        if (parseFloat(savingsRate) < 0) {
          response += `\n⚠️ You're spending more than you earn. Consider reviewing your expenses and asking "how can I lower my spending?"`;
        } else if (parseFloat(savingsRate) < 10) {
          response += `\n💡 You're saving less than 10% of your income. Aim for at least 20% for better financial security.`;
        } else if (parseFloat(savingsRate) >= 20) {
          response += `\n✅ Great job! You're saving ${savingsRate}% of your income, which is excellent.`;
        }
      }
      
      if (userProfile?.location) {
        response += `\n\nYour location: ${userProfile.location}`;
      }
      
      return NextResponse.json({
        response
      });
    } else if (incomeRange) {
      return NextResponse.json({
        response: `Your income range is set to: ${incomeRange}. To get exact income calculations, update your profile with your actual monthly income in the Budget section, or connect your bank accounts to automatically track your income.`
      });
    } else {
      return NextResponse.json({
        response: `I don't have your income information yet. You can:\n\n• Set up your income in the Budget section\n• Connect your bank accounts to automatically track deposits\n• Tell me your monthly income and I can help with calculations\n\nOnce I have your income data, I can help you with budgeting, savings goals, and financial planning.`
      });
    }
  }

  const mathMatch = last.match(/(\d+)\s*[x*]\s*(\d+)|(\d+)\s*[+\-]\s*(\d+)|(\d+)\s*\/\s*(\d+)/);
  if (mathMatch && (last.includes("is") || last.includes("equals") || last.includes("=") || last.length < 30)) {
    try {
      let result: number;
      if (mathMatch[1] && mathMatch[2]) {
        result = parseInt(mathMatch[1]) * parseInt(mathMatch[2]);
      } else if (mathMatch[3] && mathMatch[4]) {
        const op = last.includes('+') ? '+' : '-';
        result = op === '+' ? parseInt(mathMatch[3]) + parseInt(mathMatch[4]) : parseInt(mathMatch[3]) - parseInt(mathMatch[4]);
      } else if (mathMatch[5] && mathMatch[6]) {
        result = parseInt(mathMatch[5]) / parseInt(mathMatch[6]);
      } else {
        throw new Error('No match');
      }
      
      return NextResponse.json({
        response: `The answer is ${result}. I'm a financial assistant, so I'm best at helping with budgeting, spending analysis, and financial planning. What financial question can I help you with?`
      });
    } catch (e) {
    }
  }

  
  if (last.length > 0) {
  return NextResponse.json({
      response: `I understand you're asking about "${lastMessage}". To provide the best answer, I need access to OpenAI's API. Please ensure OPENAI_API_KEY is configured in your environment variables.\n\nIn the meantime, I can help you with:\n• Budgeting and spending analysis\n• Financial planning and savings strategies\n• Tax calculations\n• General questions about your finances\n\nWhat would you like to know?`
    });
  }
  
  return NextResponse.json({
    response: "I'm Core AI, your intelligent assistant! I can help you with:\n\n• Financial questions: budgeting, spending analysis, savings strategies, tax calculations\n• General questions: I can answer questions on many topics\n• Calculations: math problems, financial calculations\n• Advice: financial planning, money management tips\n\nWhat would you like to know? Ask me anything!"
  });
}


