

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { FinancialHealthScoreService } from '@/lib/services/financial-health-score';

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const monthsToAnalyze = parseInt(searchParams.get('months') || '6', 10);

    const scoreService = new FinancialHealthScoreService(supabase, user.id);
    const healthScore = await scoreService.calculateHealthScore(monthsToAnalyze);

    await scoreService.saveHealthScore(healthScore);

    return NextResponse.json({
      success: true,
      score: healthScore
    });
  } catch (error) {
    console.error('Error calculating financial health score:', error);
    return NextResponse.json({
      error: 'Failed to calculate financial health score',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
