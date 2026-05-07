import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";

const DEFAULT_PREFS = { budget_alerts: { emailNotifications: true } };

type BudgetPrefsRow = {
  user_id: string;
  auto_budget_enabled?: boolean | null;
  auto_budget_method?: string | null;
  auto_budget_day?: number | null;
  rollover_unused?: boolean | null;
  adjust_based_on_spending?: boolean | null;
  months_to_analyze?: number | null;
  budget_alerts_enabled?: boolean | null;
};


type UserPreferencesBody = {
  budget_alerts?: { emailNotifications?: boolean };
  budgetAlerts?: { emailNotifications?: boolean };
};

function defaultsBudgetRow(userId: string): BudgetPrefsRow {
  return {
    user_id: userId,
    auto_budget_enabled: false,
    auto_budget_method: "ai_recommended",
    auto_budget_day: 1,
    rollover_unused: false,
    adjust_based_on_spending: true,
    months_to_analyze: 6,
    budget_alerts_enabled: true,
  };
}

function rowToApiShape(row: BudgetPrefsRow | null) {
  const on = row?.budget_alerts_enabled !== false;
  return { budget_alerts: { emailNotifications: on } };
}

function nextEmailFromBody(body: UserPreferencesBody): boolean | undefined {
  if (typeof body.budget_alerts?.emailNotifications === "boolean") {
    return body.budget_alerts.emailNotifications;
  }
  if (typeof body.budgetAlerts?.emailNotifications === "boolean") {
    return body.budgetAlerts.emailNotifications;
  }
  return undefined;
}

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get("Authorization");
    const supabase = createServerSupabaseClient(authHeader);
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("budget_preferences")
      .select("budget_alerts_enabled")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      if (error.code !== "PGRST205") {
        console.error("Error fetching user preferences:", error);
      }
      return NextResponse.json(DEFAULT_PREFS);
    }

    return NextResponse.json(rowToApiShape(data as BudgetPrefsRow | null));
  } catch (error) {
    console.error("User preferences GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("Authorization");
    const supabase = createServerSupabaseClient(authHeader);
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as UserPreferencesBody;

    const { data: existing, error: loadError } = await supabase
      .from("budget_preferences")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (loadError && loadError.code !== "PGRST116") {
      console.error("Error loading budget_preferences for user-preferences:", loadError);
      return NextResponse.json(
        { success: false, error: loadError.message },
        { status: 500 }
      );
    }

    const base: BudgetPrefsRow = {
      ...defaultsBudgetRow(user.id),
      ...(existing as BudgetPrefsRow | null),
      user_id: user.id,
    };

    const nextEmail = nextEmailFromBody(body);
    if (typeof nextEmail === "boolean") {
      base.budget_alerts_enabled = nextEmail;
    }

    const payload = {
      user_id: user.id,
      auto_budget_enabled: base.auto_budget_enabled ?? false,
      auto_budget_method: base.auto_budget_method ?? "ai_recommended",
      auto_budget_day: base.auto_budget_day ?? 1,
      rollover_unused: base.rollover_unused ?? false,
      adjust_based_on_spending: base.adjust_based_on_spending !== false,
      months_to_analyze: base.months_to_analyze ?? 6,
      budget_alerts_enabled: base.budget_alerts_enabled !== false,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("budget_preferences")
      .upsert(payload, { onConflict: "user_id" })
      .select()
      .single();

    if (error) {
      console.error("Error saving user preferences:", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json(rowToApiShape(data as BudgetPrefsRow));
  } catch (error) {
    console.error("User preferences POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
