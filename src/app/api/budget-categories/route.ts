import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient, supabaseAdmin } from "@/lib/supabase";
import { rateLimit, getRateLimitIdentifier, RATE_LIMITS } from "@/lib/rate-limit";

const SYSTEM_CATEGORY_NAMES = new Set([
  'Food and Drink', 'Transportation', 'Shopping', 'Entertainment',
  'Healthcare', 'Travel', 'Bills and Utilities', 'Financial', 'Income', 'Other',
]);


const LEGACY_TO_CANONICAL: Record<string, string> = {
  Housing: 'Bills and Utilities',
  'Food & Dining': 'Food and Drink',
  Education: 'Other',
  Savings: 'Financial',
  'Debt Payment': 'Financial',
};
const LEGACY_CATEGORY_NAMES = new Set(Object.keys(LEGACY_TO_CANONICAL));


async function consolidateLegacyBudgetCategories(adminClient: any, userId: string) {
  const { data: allCats } = await adminClient
    .from('budget_categories')
    .select('id, name');

  if (!allCats?.length) return;

  const idByName = new Map<string, string>(allCats.map((c: { id: string; name: string }) => [c.name, c.id]));

  for (const [legacyName, canonicalName] of Object.entries(LEGACY_TO_CANONICAL)) {
    const legacyId = idByName.get(legacyName);
    const canonId = idByName.get(canonicalName);
    if (!legacyId || !canonId || legacyId === canonId) continue;

    const { data: legacyBudgets } = await adminClient
      .from('budgets')
      .select('*')
      .eq('user_id', userId)
      .eq('category_id', legacyId);

    for (const b of legacyBudgets || []) {
      const { data: conflictRows } = await adminClient
        .from('budgets')
        .select('*')
        .eq('user_id', userId)
        .eq('month', b.month)
        .eq('category_id', canonId)
        .limit(1);

      const conflict = conflictRows?.[0];
      const limL = Number(b.limit_amount);

      if (!conflict) {
        await adminClient
          .from('budgets')
          .update({
            category_id: canonId,
            spent_amount: 0,
            updated_at: new Date().toISOString(),
          })
          .eq('id', b.id);
      } else {
        const limC = Number(conflict.limit_amount);
        if (limL > limC) {
          await adminClient.from('budgets').delete().eq('id', conflict.id);
          await adminClient
            .from('budgets')
            .update({
              category_id: canonId,
              spent_amount: 0,
              updated_at: new Date().toISOString(),
            })
            .eq('id', b.id);
        } else {
          await adminClient.from('budgets').delete().eq('id', b.id);
        }
      }
    }
  }

  for (const legacyName of LEGACY_CATEGORY_NAMES) {
    const legacyId = idByName.get(legacyName);
    if (!legacyId) continue;
    const { count } = await adminClient
      .from('budgets')
      .select('*', { count: 'exact', head: true })
      .eq('category_id', legacyId);
    if ((count ?? 0) === 0) {
      await adminClient.from('budget_categories').delete().eq('id', legacyId);
      idByName.delete(legacyName);
    }
  }
}

export async function GET(req: NextRequest) {
  try {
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
      console.error('🔍 Budget categories - Auth error:', authError);
      return NextResponse.json(
        { error: 'Unauthorized', code: (authError as any)?.code || 'unauthorized' },
        { status: 401 }
      );
    }

    console.log(`🔍 Fetching budget categories for user ${user.id}`);

    const readClient = supabaseAdmin || supabase;
    const { data: categories, error } = (await (readClient as any)
      .from('budget_categories')
      .select('*')
      .order('name', { ascending: true })) as { data: any[]; error: any };

    if (error) {
      console.error('🔍 Error fetching budget categories:', error);
      return NextResponse.json({ error: 'Failed to fetch budget categories' }, { status: 500 });
    }

    console.log(`🔍 Found ${categories?.length || 0} existing categories`);

    const adminClient = supabaseAdmin || supabase;
    let categoriesList: any[] = categories || [];

    if (!categoriesList.length) {
      console.log('🔍 No budget categories found, seeding default categories...');

      const defaultCategories = [
        { name: 'Bills and Utilities', description: 'Rent, mortgage, internet, phone, utilities', icon: 'Home', color: '#06b6d4', is_essential: true },
        { name: 'Entertainment', description: 'Movies, music, games, hobbies', icon: 'Gamepad2', color: '#f59e0b', is_essential: false },
        { name: 'Financial', description: 'Bank fees, investments, loans', icon: 'DollarSign', color: '#22c55e', is_essential: false },
        { name: 'Food and Drink', description: 'Restaurants, groceries, coffee shops', icon: 'Coffee', color: '#ff6b35', is_essential: true },
        { name: 'Healthcare', description: 'Medical, pharmacy, insurance, fitness', icon: 'Heart', color: '#ef4444', is_essential: true },
        { name: 'Income', description: 'Salary, deposits, transfers', icon: 'TrendingUp', color: '#22c55e', is_essential: false },
        { name: 'Other', description: 'Miscellaneous expenses', icon: 'MoreHorizontal', color: '#6b7280', is_essential: false },
        { name: 'Shopping', description: 'Clothing, electronics, retail purchases', icon: 'ShoppingBag', color: '#8b5cf6', is_essential: false },
        { name: 'Transportation', description: 'Gas, parking, public transit, ride share', icon: 'Car', color: '#3b82f6', is_essential: true },
        { name: 'Travel', description: 'Hotels, flights, vacation expenses', icon: 'Plane', color: '#10b981', is_essential: false },
      ];

      console.log('🔍 Inserting default categories:', defaultCategories.map(c => c.name));

      const { data: seededCategories, error: seedError } = await (adminClient as any)
        .from('budget_categories')
        .upsert(defaultCategories.map(cat => ({
          ...cat,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })), { onConflict: 'name', ignoreDuplicates: true })
        .select();

      if (seedError) {
        console.error('🔍 Error seeding default categories:', seedError);
        const { data: existingCategories } = await (adminClient as any)
          .from('budget_categories')
          .select('*')
          .order('name', { ascending: true });

        if (!existingCategories?.length) {
          return NextResponse.json({ error: 'Failed to seed budget categories' }, { status: 500 });
        }
        categoriesList = existingCategories;
      } else {
        console.log(`🔍 Successfully seeded ${seededCategories?.length || 0} default categories`);
        const { data: refetched } = await (adminClient as any)
          .from('budget_categories')
          .select('*')
          .order('name', { ascending: true });
        categoriesList = refetched?.length ? refetched : (seededCategories || []);
      }
    }

    await consolidateLegacyBudgetCategories(adminClient, user.id);

    const { data: categoriesAfterMerge } = await (adminClient as any)
      .from('budget_categories')
      .select('*')
      .order('name', { ascending: true });

    categoriesList = categoriesAfterMerge?.length ? categoriesAfterMerge : categoriesList;

    const seen = new Set<string>();
    const unique = categoriesList.filter((c: any) => {
      if (!c?.name) return false;
      if (LEGACY_CATEGORY_NAMES.has(c.name)) return false;
      if (seen.has(c.name)) return false;
      seen.add(c.name);
      return true;
    });

    const transformedCategories = unique.map((category: any) => ({
      id: category.id,
      name: category.name,
      description: category.description || '',
      icon: category.icon || 'DollarSign',
      color: category.color || '#6B7280',
      isEssential: category.is_essential || false,
      isCustom: !SYSTEM_CATEGORY_NAMES.has(category.name),
    }));

    console.log(`🔍 Returning ${transformedCategories.length} categories`);

    return NextResponse.json({ categories: transformedCategories });
  } catch (error) {
    console.error('🔍 Budget categories API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const identifier = getRateLimitIdentifier(req);
    const rl = await rateLimit(identifier, RATE_LIMITS.GENERAL);
    if (!rl.allowed) return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });

    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Category ID is required' }, { status: 400 });

    const adminClient = supabaseAdmin || supabase;
    const { data: category } = await (adminClient as any)
      .from('budget_categories')
      .select('id, name')
      .eq('id', id)
      .single();

    if (!category) return NextResponse.json({ error: 'Category not found' }, { status: 404 });

    if (SYSTEM_CATEGORY_NAMES.has(category.name)) {
      return NextResponse.json({ error: 'System categories cannot be deleted' }, { status: 403 });
    }

    const { error: deleteError } = await (adminClient as any)
      .from('budget_categories')
      .delete()
      .eq('id', id);

    if (deleteError) {
      console.error('Error deleting budget category:', deleteError);
      return NextResponse.json({ error: 'Failed to delete budget category' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Budget category deletion error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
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
    const { name, description, icon, color, isEssential = false } = body;

    if (!name || name.trim().length === 0) {
      return NextResponse.json({ error: 'Category name is required' }, { status: 400 });
    }

    if (name.length > 50) {
      return NextResponse.json({ error: 'Category name must be 50 characters or less' }, { status: 400 });
    }

    if (description && description.length > 200) {
      return NextResponse.json({ error: 'Description must be 200 characters or less' }, { status: 400 });
    }

    console.log(`Creating budget category "${name}" for user ${user.id}`);

    const adminClient = supabaseAdmin || supabase;
    const { data: existingCategory } = await (adminClient as any)
      .from('budget_categories')
      .select('id')
      .eq('name', name.trim())
      .single();

    if (existingCategory) {
      return NextResponse.json({ error: 'Category with this name already exists' }, { status: 409 });
    }

    const { data, error } = await (adminClient as any)
      .from('budget_categories')
      .insert({
        name: name.trim(),
        description: description?.trim() || '',
        icon: icon || 'DollarSign',
        color: color || '#6B7280',
        is_essential: isEssential,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating budget category:', error);
      return NextResponse.json({ error: 'Failed to create budget category' }, { status: 500 });
    }

    const transformedCategory = {
      id: data.id,
      name: data.name,
      description: data.description || '',
      icon: data.icon || 'DollarSign',
      color: data.color || '#6B7280',
      isEssential: data.is_essential || false
    };

    console.log(`Successfully created budget category: ${transformedCategory.name}`);

    return NextResponse.json(transformedCategory, { status: 201 });
  } catch (error) {
    console.error('Budget category creation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
