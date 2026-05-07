
CREATE TABLE IF NOT EXISTS budget_preferences (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  auto_budget_enabled BOOLEAN DEFAULT false,
  auto_budget_method VARCHAR(50) DEFAULT 'ai_recommended', -- 'ai_recommended', 'previous_month', 'average', 'custom'
  auto_budget_day INTEGER DEFAULT 1, -- Day of month to create budgets (1-28)
  rollover_unused BOOLEAN DEFAULT false, -- Rollover unused budget amounts
  adjust_based_on_spending BOOLEAN DEFAULT true, -- Auto-adjust based on actual spending patterns
  months_to_analyze INTEGER DEFAULT 6, -- Months of history to analyze for AI recommendations
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS budget_rollover_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  from_month VARCHAR(7) NOT NULL, -- Source month (YYYY-MM)
  to_month VARCHAR(7) NOT NULL, -- Target month (YYYY-MM)
  method VARCHAR(50) NOT NULL, -- How budgets were created
  budgets_created INTEGER DEFAULT 0,
  total_budgeted DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, to_month)
);

CREATE INDEX IF NOT EXISTS idx_budget_preferences_user ON budget_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_budget_rollover_user_month ON budget_rollover_history(user_id, to_month);

ALTER TABLE budget_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_rollover_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own budget preferences" ON budget_preferences;
DROP POLICY IF EXISTS "Users can insert their own budget preferences" ON budget_preferences;
DROP POLICY IF EXISTS "Users can update their own budget preferences" ON budget_preferences;
DROP POLICY IF EXISTS "Users can delete their own budget preferences" ON budget_preferences;

DROP POLICY IF EXISTS "Users can view their own rollover history" ON budget_rollover_history;
DROP POLICY IF EXISTS "Users can insert their own rollover history" ON budget_rollover_history;

CREATE POLICY "Users can view their own budget preferences" 
ON budget_preferences
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own budget preferences" 
ON budget_preferences
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own budget preferences" 
ON budget_preferences
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own budget preferences" 
ON budget_preferences
FOR DELETE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own rollover history" 
ON budget_rollover_history
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own rollover history" 
ON budget_rollover_history
FOR INSERT 
WITH CHECK (auth.uid() = user_id);


