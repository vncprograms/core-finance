import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  let budgets: any[] = [];
  try {
    const body = await request.json();
    budgets = body.budgets || [];
    const { transactions, monthlyIncome } = body;

    if (!budgets || !Array.isArray(budgets)) {
      return NextResponse.json({ error: 'Budgets array is required' }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json({ 
        score: 75,
        grade: 'B',
        feedback: 'AI scoring unavailable. Using default metrics.',
        breakdown: budgets.map((b: any) => ({
          category: b.name,
          score: 80,
          feedback: 'Default score'
        }))
      }, { status: 200 });
    }

    const totalBudgeted = budgets.reduce((sum: number, b: any) => sum + (b.limit || 0), 0);
    const totalSpent = budgets.reduce((sum: number, b: any) => sum + (b.spent || 0), 0);
    const overBudgetCount = budgets.filter((b: any) => (b.percentage || 0) > 100).length;
    const onTrackCount = budgets.filter((b: any) => (b.percentage || 0) <= 100 && (b.percentage || 0) >= 50).length;
    const underBudgetCount = budgets.filter((b: any) => (b.percentage || 0) < 50).length;
    const savingsRate = monthlyIncome ? ((monthlyIncome - totalSpent) / monthlyIncome * 100) : 0;

    const prompt = `Evaluate this budget performance and provide a comprehensive score:

Budget Summary:
- Total Budgeted: $${totalBudgeted.toFixed(2)}
- Total Spent: $${totalSpent.toFixed(2)}
- Monthly Income: $${monthlyIncome?.toFixed(2) || 'Unknown'}
- Savings Rate: ${savingsRate.toFixed(1)}%
- Over Budget Categories: ${overBudgetCount}
- On Track Categories: ${onTrackCount}
- Under Budget Categories: ${underBudgetCount}

Category Breakdown:
${budgets.map((b: any) => 
  `- ${b.name}: Budget $${(b.limit || 0).toFixed(2)}, Spent $${(b.spent || 0).toFixed(2)}, ${(b.percentage || 0).toFixed(1)}% used`
).join('\n')}

Provide a comprehensive budget health score (0-100) considering:
1. Adherence to budgets (staying within limits)
2. Savings rate (aim for 20%+)
3. Budget allocation (50/30/20 rule)
4. Category balance
5. Overall financial health

Respond with a JSON object containing: score (0-100), grade (A-F), feedback (detailed explanation), breakdown (array with score and feedback for each category).
Format: {"score": 85, "grade": "B+", "feedback": "...", "breakdown": [{"category": "...", "score": 80, "feedback": "..."}, ...]}`;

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
            content: 'You are a financial advisor expert at evaluating budget performance. Provide detailed, actionable feedback and accurate scores. Always respond with valid JSON objects.'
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

    return NextResponse.json({
      score: parsed.score || 75,
      grade: parsed.grade || 'C',
      feedback: parsed.feedback || 'Budget evaluation completed',
      breakdown: parsed.breakdown || []
    });
  } catch (error) {
    console.error('AI Budget Scoring Error:', error);
    const defaultBreakdown = Array.isArray(budgets) ? budgets.map((b: any) => ({
      category: b.name || 'Unknown',
      score: 75,
      feedback: 'Default score'
    })) : [];
    
    return NextResponse.json({ 
      score: 75,
      grade: 'C',
      feedback: 'Unable to generate AI score. Using default metrics.',
      breakdown: defaultBreakdown
    }, { status: 200 });
  }
}

