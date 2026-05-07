import OpenAI from 'openai';

function getOpenAI(): OpenAI | null {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  return new OpenAI({ apiKey });
}

interface Transaction {
  id: string;
  amount: number;
  category: string[];
  date: string;
  name: string;
}

interface RealisticBudgetAnalysis {
  isDataRealistic: boolean;
  dataQuality: 'poor' | 'fair' | 'good' | 'excellent';
  issues: string[];
  correctedIncome?: number;
  correctedSpending?: number;
  recommendations: BudgetRecommendation[];
  insights: string[];
}

interface BudgetRecommendation {
  category: string;
  recommendedAmount: number;
  confidence: number;
  reasoning: string;
}


export async function analyzeWithOpenAI(
  transactions: Transaction[],
  rawIncome: number,
  rawSpending: number,
  location?: { city: string; state: string }
): Promise<RealisticBudgetAnalysis> {
  const openai = getOpenAI();
  if (!openai) {
    return {
      isDataRealistic: rawIncome > 500,
      dataQuality: rawIncome < 100 ? 'poor' : rawIncome < 1000 ? 'fair' : 'good',
      issues: rawIncome < 100 ? ['Income appears unrealistically low - may be missing salary deposits'] : [],
      recommendations: [],
      insights: rawIncome < 100 ? ['Connect all your bank accounts for complete income tracking'] : []
    };
  }
  try {
    const categoryTotals: Record<string, number> = {};
    transactions.forEach(t => {
      const cat = t.category[0] || 'Other';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + Math.abs(t.amount);
    });

    const prompt = `
You are a financial analyst reviewing bank transaction data. Analyze this data for realism and provide budget recommendations.

TRANSACTION DATA:
- Raw calculated monthly income: $${rawIncome.toFixed(2)}
- Raw calculated monthly spending: $${rawSpending.toFixed(2)}
- Number of transactions: ${transactions.length}
${location ? `- Location: ${location.city}, ${location.state}` : ''}

TOP SPENDING CATEGORIES:
${Object.entries(categoryTotals)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 8)
  .map(([cat, amount]) => `- ${cat}: $${amount.toFixed(2)}`)
  .join('\n')}

SAMPLE TRANSACTIONS:
${transactions.slice(0, 10).map(t => `- ${t.name}: $${Math.abs(t.amount).toFixed(2)} (${t.category[0] || 'Other'})`).join('\n')}

TASK:
1. Evaluate if this data looks realistic for a typical person
2. Identify any obvious issues (e.g., income too low, miscategorized transactions)
3. Provide corrected income/spending estimates if needed
4. Create realistic budget recommendations for major categories

Respond in JSON format:
{
  "isDataRealistic": boolean,
  "dataQuality": "poor" | "fair" | "good" | "excellent",
  "issues": ["issue 1", "issue 2"],
  "correctedIncome": number or null,
  "correctedSpending": number or null,
  "recommendations": [
    { "category": "Housing", "recommendedAmount": 1500, "confidence": 0.9, "reasoning": "typical for area" }
  ],
  "insights": ["insight 1", "insight 2"]
}

Notes:
- If income is under $500/month, it's likely incomplete (maybe only showing refunds, not salary)
- Typical spending categories should include: Housing, Food, Transportation, Utilities, Entertainment
- Use location context if provided for realistic cost-of-living adjustments
- Confidence should reflect data quality (0.5-0.95 range)`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a realistic financial analyst. Be honest about data quality issues and provide practical budget advice based on typical spending patterns.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 2000,
      response_format: { type: 'json_object' }
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from OpenAI');
    }

    const analysis: RealisticBudgetAnalysis = JSON.parse(content);
    
    if (analysis.correctedIncome && analysis.correctedIncome < 100 && rawIncome > 0) {
      analysis.correctedIncome = rawIncome; // Keep original if AI gives unrealistic correction
    }
    
    return analysis;
  } catch (error) {
    console.error('OpenAI analysis failed:', error);
    
    return {
      isDataRealistic: rawIncome > 500,
      dataQuality: rawIncome < 100 ? 'poor' : rawIncome < 1000 ? 'fair' : 'good',
      issues: rawIncome < 100 ? ['Income appears unrealistically low - may be missing salary deposits'] : [],
      recommendations: [],
      insights: rawIncome < 100 ? ['Connect all your bank accounts for complete income tracking'] : []
    };
  }
}


export async function generateInsightsWithOpenAI(
  transactions: Transaction[],
  monthlyIncome: number,
  monthlySpending: number,
  savingsRate: number
): Promise<string[]> {
  const openai = getOpenAI();
  if (!openai) return [];
  try {
    const prompt = `
Generate 3-5 actionable financial insights for a user with:
- Monthly income: $${monthlyIncome.toFixed(0)}
- Monthly spending: $${monthlySpending.toFixed(0)}
- Savings rate: ${savingsRate.toFixed(1)}%

Focus on practical, encouraging advice. Include a mix of positive reinforcement and constructive suggestions.
Respond with a JSON array of insight strings. Keep each insight under 100 characters.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a supportive financial coach. Provide encouraging, actionable insights.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.5,
      max_tokens: 500,
      response_format: { type: 'json_object' }
    });

    const content = response.choices[0]?.message?.content;
    if (!content) return [];
    
    const parsed = JSON.parse(content);
    return parsed.insights || [];
  } catch (error) {
    console.error('OpenAI insights generation failed:', error);
    return [];
  }
}
