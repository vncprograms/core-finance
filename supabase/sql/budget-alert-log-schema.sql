
ALTER TABLE budget_preferences 
ADD COLUMN IF NOT EXISTS budget_alerts_enabled BOOLEAN DEFAULT true;

CREATE TABLE IF NOT EXISTS budget_alert_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  budget_id UUID NOT NULL,
  alert_date DATE NOT NULL DEFAULT CURRENT_DATE,
  alert_level TEXT NOT NULL CHECK (alert_level IN ('warning', 'danger', 'exceeded')),
  category TEXT,
  spent NUMERIC(12,2),
  limit_amount NUMERIC(12,2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, budget_id, alert_date)
);

CREATE INDEX IF NOT EXISTS idx_budget_alert_log_user_date 
ON budget_alert_log(user_id, alert_date);

CREATE INDEX IF NOT EXISTS idx_budget_alert_log_budget 
ON budget_alert_log(budget_id);

ALTER TABLE budget_alert_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own alert logs"
ON budget_alert_log FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own alert logs"
ON budget_alert_log FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own alert logs"
ON budget_alert_log FOR DELETE
USING (auth.uid() = user_id);
