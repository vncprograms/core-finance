import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient, supabaseAdmin } from "@/lib/supabase";
import { checkSubscription } from "@/lib/subscription-middleware";
import { rateLimit, getRateLimitIdentifier, RATE_LIMITS, detectBot } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  try {
    if (detectBot(req)) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const identifier = getRateLimitIdentifier(req);
    const rateLimitResult = await rateLimit(identifier, RATE_LIMITS.GENERAL);
    
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      );
    }
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const month = searchParams.get('month') || new Date().toISOString().slice(0, 7); // Current month in YYYY-MM format

    console.log(`Fetching budgets for user ${user.id}, month ${month}`);

    const { data: budgets, error } = (await (supabase as any)
      .from('budgets')
      .select('*')
      .eq('user_id', user.id)
      .eq('month', month)
      .eq('is_active', true)) as unknown as { data: any[]; error: any };

    if (error) {
      console.error('Error fetching budgets:', error);
      return NextResponse.json({ error: 'Failed to fetch budgets' }, { status: 500 });
    }

    const categoryIds = [...new Set((budgets || []).map((b: any) => b.category_id).filter(Boolean))];
    let categoryMap: Record<string, any> = {};
    if (categoryIds.length > 0) {
      const adminClient = supabaseAdmin || supabase;
      const { data: cats } = await (adminClient as any)
        .from('budget_categories')
        .select('id, name, description, icon, color, is_essential')
        .in('id', categoryIds);
      (cats || []).forEach((c: any) => { categoryMap[c.id] = c; });
    }

    const items = budgets?.map(budget => {
      const cat = categoryMap[budget.category_id];
      return {
        id: budget.id,
        categoryId: budget.category_id,
        name: cat?.name || 'Unknown',
        description: cat?.description || '',
        icon: cat?.icon || 'DollarSign',
        color: cat?.color || '#6B7280',
        isEssential: cat?.is_essential || false,
        limit: budget.limit_amount,
        spent: budget.spent_amount,
        remaining: budget.limit_amount - budget.spent_amount,
        percentage: budget.limit_amount > 0 ? (budget.spent_amount / budget.limit_amount) * 100 : 0,
        month: budget.month,
        isActive: budget.is_active
      };
    }) || [];

    console.log(`Found ${items.length} budgets for user ${user.id}`);

    return NextResponse.json({ items });
  } catch (error) {
    console.error('Budget API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    if (detectBot(req)) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const identifier = getRateLimitIdentifier(req);
    const rateLimitResult = await rateLimit(identifier, RATE_LIMITS.GENERAL);
    
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      );
    }
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { categoryId, limit, month, spentAmount = 0 } = body;

    if (!categoryId || !limit || !month) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    try {
      const subscriptionCheck = await checkSubscription(user.id, {
        action: 'create_budget'
      });

      if (!subscriptionCheck.allowed) {
        console.warn(`Budget creation blocked for user ${user.id}: ${subscriptionCheck.reason}`);
        return NextResponse.json(
          { error: subscriptionCheck.reason || 'Subscription limit reached' },
          { status: 403 }
        );
      }
    } catch (subError) {
      console.warn('Subscription check failed, allowing budget creation:', subError);
    }

    console.log(`Creating budget for user ${user.id}, category ${categoryId}, limit ${limit}, month ${month}`);

    const upsertPayload: Record<string, any> = {
      user_id: user.id,
      category_id: categoryId,
      limit_amount: limit,
      spent_amount: spentAmount,
      month: month,
      is_active: true,
      updated_at: new Date().toISOString()
    };

    const { data, error } = (await (supabase as any)
      .from('budgets')
      .upsert(upsertPayload)
      .select('*')) as unknown as { data: any[]; error: any };

    if (error) {
      console.error('Error creating budget:', error);
      return NextResponse.json({ error: 'Failed to create budget' }, { status: 500 });
    }

    const budget = data[0];

    const adminClient = supabaseAdmin || supabase;
    const { data: categoryData } = await (adminClient as any)
      .from('budget_categories')
      .select('name, description, icon, color, is_essential')
      .eq('id', budget.category_id)
      .single();

    const transformedBudget = {
      id: budget.id,
      categoryId: budget.category_id,
      name: categoryData?.name || 'Unknown',
      description: categoryData?.description || '',
      icon: categoryData?.icon || 'DollarSign',
      color: categoryData?.color || '#6B7280',
      isEssential: categoryData?.is_essential || false,
      limit: budget.limit_amount,
      spent: budget.spent_amount,
      remaining: budget.limit_amount - budget.spent_amount,
      percentage: budget.limit_amount > 0 ? (budget.spent_amount / budget.limit_amount) * 100 : 0,
      month: budget.month,
      isActive: budget.is_active
    };

    console.log(`Created budget:`, transformedBudget);

    return NextResponse.json(transformedBudget, { status: 201 });
  } catch (error) {
    console.error('Budget creation error:', error);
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

    const body = await req.json();
    const { id, limit, spentAmount } = body;

    if (!id || limit === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    console.log(`Updating budget ${id} for user ${user.id}, limit ${limit}`);

    const updateData: Record<string, any> = {
      limit_amount: limit,
      spent_amount: spentAmount || 0,
      updated_at: new Date().toISOString()
    };

    const { data, error } = (await (supabase as any)
      .from('budgets')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', user.id)
      .select('*')) as unknown as { data: any[]; error: any };

    if (error) {
      console.error('Error updating budget:', error);
      return NextResponse.json({ error: 'Failed to update budget' }, { status: 500 });
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ error: 'Budget not found' }, { status: 404 });
    }

    const budget = data[0];

    const adminClient = supabaseAdmin || supabase;
    const { data: categoryData } = await (adminClient as any)
      .from('budget_categories')
      .select('name, description, icon, color, is_essential')
      .eq('id', budget.category_id)
      .single();

    const transformedBudget = {
      id: budget.id,
      categoryId: budget.category_id,
      name: categoryData?.name || 'Unknown',
      description: categoryData?.description || '',
      icon: categoryData?.icon || 'DollarSign',
      color: categoryData?.color || '#6B7280',
      isEssential: categoryData?.is_essential || false,
      limit: budget.limit_amount,
      spent: budget.spent_amount,
      remaining: budget.limit_amount - budget.spent_amount,
      percentage: budget.limit_amount > 0 ? (budget.spent_amount / budget.limit_amount) * 100 : 0,
      month: budget.month,
      isActive: budget.is_active
    };

    console.log(`Updated budget:`, transformedBudget);

    return NextResponse.json(transformedBudget);
  } catch (error) {
    console.error('Budget update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Budget ID is required' }, { status: 400 });
    }

    console.log(`Deleting budget ${id} for user ${user.id}`);

    const { error } = await supabase
      .from('budgets')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      console.error('Error deleting budget:', error);
      return NextResponse.json({ error: 'Failed to delete budget' }, { status: 500 });
    }

    console.log(`Deleted budget ${id}`);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Budget deletion error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}