import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient, supabaseAdmin } from "@/lib/supabase";



export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const client = supabaseAdmin || supabase;

    const { data: settings, error } = await (client as any)
      .from('budget_rollover_settings')
      .select('*')
      .eq('user_id', user.id);

    if (error) {
      console.error('Rollover settings fetch error:', error);
      return NextResponse.json({ settings: [] });
    }

    return NextResponse.json({ settings: settings || [] });
  } catch (error) {
    console.error('Rollover GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { categoryId, rolloverMode } = await req.json();

    if (!categoryId || !['off', 'on', 'recovery'].includes(rolloverMode)) {
      return NextResponse.json({ error: 'Invalid categoryId or rolloverMode (off|on|recovery)' }, { status: 400 });
    }

    const client = supabaseAdmin || supabase;

    const { data, error } = await (client as any)
      .from('budget_rollover_settings')
      .upsert({
        user_id: user.id,
        category_id: categoryId,
        rollover_mode: rolloverMode,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id,category_id' })
      .select()
      .single();

    if (error) {
      console.error('Rollover update error:', error);
      return NextResponse.json({ error: 'Failed to update rollover setting' }, { status: 500 });
    }

    return NextResponse.json({ setting: data });
  } catch (error) {
    console.error('Rollover PUT error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { fromMonth, toMonth } = await req.json();

    if (!fromMonth || !toMonth) {
      return NextResponse.json({ error: 'fromMonth and toMonth required (YYYY-MM)' }, { status: 400 });
    }

    const client = supabaseAdmin || supabase;

    const { data: prevBudgets, error: prevErr } = await (client as any)
      .from('budgets')
      .select(`
        *,
        budget_categories(name)
      `)
      .eq('user_id', user.id)
      .eq('month', fromMonth)
      .eq('is_active', true);

    if (prevErr) {
      console.error('Error fetching previous budgets:', prevErr);
      return NextResponse.json({ error: 'Failed to fetch previous month budgets' }, { status: 500 });
    }

    if (!prevBudgets || prevBudgets.length === 0) {
      return NextResponse.json({ message: 'No budgets found for previous month', applied: [] });
    }

    const { data: rolloverSettings } = await (client as any)
      .from('budget_rollover_settings')
      .select('*')
      .eq('user_id', user.id);

    const settingsMap = new Map<string, string>();
    (rolloverSettings || []).forEach((s: any) => {
      settingsMap.set(s.category_id, s.rollover_mode);
    });

    const { data: existingBudgets } = await (client as any)
      .from('budgets')
      .select('category_id')
      .eq('user_id', user.id)
      .eq('month', toMonth);

    const existingCategoryIds = new Set((existingBudgets || []).map((b: any) => b.category_id));

    const applied: any[] = [];

    for (const budget of prevBudgets) {
      const categoryId = budget.category_id;
      const mode = settingsMap.get(categoryId) || 'off';
      const remaining = budget.limit_amount - budget.spent_amount;
      const baseLimit = budget.base_amount || budget.limit_amount;

      let newLimit = baseLimit;
      let rolloverAmount = 0;
      let rolloverNote = '';

      if (mode === 'on') {
        if (remaining > 0) {
          rolloverAmount = remaining;
          newLimit = baseLimit + remaining;
          rolloverNote = `+$${remaining.toFixed(0)} rolled over from ${fromMonth}`;
        }
      } else if (mode === 'recovery') {
        if (remaining < 0) {
          rolloverAmount = remaining; // negative
          newLimit = Math.max(0, baseLimit + remaining);
          rolloverNote = `Budget reduced by $${Math.abs(remaining).toFixed(0)} to recover overspend from ${fromMonth}`;
        }
      }

      if (existingCategoryIds.has(categoryId)) {
        applied.push({
          categoryId,
          category: budget.budget_categories?.name || 'Unknown',
          mode,
          skipped: true,
          reason: 'Budget already exists for target month',
        });
        continue;
      }

      const { error: insertErr } = await (client as any)
        .from('budgets')
        .insert({
          user_id: user.id,
          category_id: categoryId,
          limit_amount: newLimit,
          base_amount: baseLimit,
          spent_amount: 0,
          month: toMonth,
          is_active: true,
          adjust_for_travel: budget.adjust_for_travel || false,
          rollover_amount: rolloverAmount,
          rollover_note: rolloverNote,
          updated_at: new Date().toISOString(),
        });

      if (insertErr) {
        console.error(`Rollover insert error for category ${categoryId}:`, insertErr);
        applied.push({
          categoryId,
          category: budget.budget_categories?.name || 'Unknown',
          mode,
          error: insertErr.message,
        });
      } else {
        applied.push({
          categoryId,
          category: budget.budget_categories?.name || 'Unknown',
          mode,
          previousLimit: budget.limit_amount,
          previousSpent: budget.spent_amount,
          rolloverAmount,
          newLimit,
          rolloverNote,
        });
      }
    }

    console.log(`Rollover applied from ${fromMonth} to ${toMonth}: ${applied.length} budgets processed`);

    return NextResponse.json({
      success: true,
      fromMonth,
      toMonth,
      applied,
    });
  } catch (error) {
    console.error('Rollover POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
