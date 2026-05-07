CREATE TABLE IF NOT EXISTS budget_rollover_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES budget_categories(id) ON DELETE CASCADE,
  rollover_mode TEXT NOT NULL DEFAULT 'off' CHECK (rollover_mode IN ('off', 'on', 'recovery')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, category_id)
);

ALTER TABLE budgets ADD COLUMN IF NOT EXISTS rollover_amount NUMERIC DEFAULT 0;
ALTER TABLE budgets ADD COLUMN IF NOT EXISTS rollover_note TEXT DEFAULT '';

ALTER TABLE budget_rollover_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own rollover settings"
  ON budget_rollover_settings FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own rollover settings"
  ON budget_rollover_settings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own rollover settings"
  ON budget_rollover_settings FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own rollover settings"
  ON budget_rollover_settings FOR DELETE
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_budget_rollover_settings_user ON budget_rollover_settings(user_id);
