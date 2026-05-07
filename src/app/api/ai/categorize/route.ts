import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  let transactions: any[] = [];
  try {
    const body = await request.json();
    transactions = body.transactions || [];

    if (!transactions || !Array.isArray(transactions)) {
      return NextResponse.json({ error: 'Transactions array is required' }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json({ 
        error: 'OpenAI API key not configured',
        categorized: transactions.map(t => ({ ...t, category: t.category || ['Other'] }))
      }, { status: 200 });
    }

    const transactionList = transactions.map((t: any, idx: number) => 
      `${idx + 1}. ${t.name || t.merchant_name || 'Unknown'} - $${Math.abs(t.amount).toFixed(2)} - ${t.date || 'Unknown date'}`
    ).join('\n');

    const prompt = `Categorize these financial transactions into appropriate categories. Use standard financial categories like:
- Food and Drink (groceries, restaurants, cafes)
- Shopping (clothing, electronics, general merchandise)
- Transportation (gas, parking, public transit, car payments)
- Entertainment (movies, games, subscriptions, hobbies)
- Bills & Utilities (electricity, water, internet, phone)
- Healthcare (medical, pharmacy, insurance)
- Travel (hotels, flights, vacation expenses)
- Education (tuition, books, courses)
- Personal Care (salon, gym, personal items)
- Income (salary, refunds, transfers in)
- Transfer (bank transfers, payments between accounts)
- Other (miscellaneous)

Transactions:
${transactionList}

Respond with a JSON object containing a "categorized" array. Each item should have: id, category (array with primary category first), confidence (0-1).
Format: {"categorized": [{"id": "...", "category": ["Food and Drink"], "confidence": 0.95}, ...]}`;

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
            content: 'You are a financial transaction categorization expert. Analyze transaction names and amounts to assign the most appropriate category. Always respond with valid JSON objects.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 2000,
        temperature: 0.3, // Lower temperature for more consistent categorization
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    const aiResponse = data.choices[0]?.message?.content || '{}';
    const parsed = JSON.parse(aiResponse);

    const categorized = transactions.map((t: any) => {
      const aiCategory = parsed.categorized?.find((c: any) => c.id === t.id);
      if (aiCategory && aiCategory.category) {
        return {
          ...t,
          category: aiCategory.category,
          aiConfidence: aiCategory.confidence || 0.8
        };
      }
      return {
        ...t,
        category: t.category || ['Other'],
        aiConfidence: 0.5
      };
    });

    return NextResponse.json({ categorized });
  } catch (error) {
    console.error('AI Categorization Error:', error);
    return NextResponse.json({ 
      error: 'AI categorization failed',
      categorized: transactions.map((t: any) => ({ 
        ...t, 
        category: t.category || ['Other'],
        aiConfidence: 0.5
      }))
    }, { status: 200 });
  }
}

