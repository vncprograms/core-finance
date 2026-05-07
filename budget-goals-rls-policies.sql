
CREATE TABLE IF NOT EXISTS budget_goals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  target_amount DECIMAL(10,2) NOT NULL,
  current_amount DECIMAL(10,2) DEFAULT 0,
  target_date DATE,
  category VARCHAR(50) DEFAULT 'savings', -- savings, debt_payoff, emergency, vacation, investment, other
  priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high
  is_completed BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_budget_goals_user ON budget_goals(user_id);
CREATE INDEX IF NOT EXISTS idx_budget_goals_user_completed ON budget_goals(user_id, is_completed);
CREATE INDEX IF NOT EXISTS idx_budget_goals_priority ON budget_goals(priority);

ALTER TABLE budget_goals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own budget goals" ON budget_goals;
DROP POLICY IF EXISTS "Users can create their own budget goals" ON budget_goals;
DROP POLICY IF EXISTS "Users can update their own budget goals" ON budget_goals;
DROP POLICY IF EXISTS "Users can delete their own budget goals" ON budget_goals;

CREATE POLICY "Users can view their own budget goals"
ON budget_goals
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own budget goals"
ON budget_goals
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own budget goals"
ON budget_goals
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own budget goals"
ON budget_goals
FOR DELETE
USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION update_budget_goals_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS budget_goals_updated_at_trigger ON budget_goals;

CREATE TRIGGER budget_goals_updated_at_trigger
BEFORE UPDATE ON budget_goals
FOR EACH ROW
EXECUTE FUNCTION update_budget_goals_updated_at();




