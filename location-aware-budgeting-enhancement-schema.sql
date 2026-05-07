
CREATE TABLE IF NOT EXISTS financial_health_scores (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
  grade VARCHAR(2) NOT NULL CHECK (grade IN ('A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D', 'F')),
  budget_adherence INTEGER NOT NULL CHECK (budget_adherence >= 0 AND budget_adherence <= 100),
  consistency INTEGER NOT NULL CHECK (consistency >= 0 AND consistency <= 100),
  savings_rate INTEGER NOT NULL CHECK (savings_rate >= 0 AND savings_rate <= 100),
  over_budget_frequency INTEGER NOT NULL CHECK (over_budget_frequency >= 0 AND over_budget_frequency <= 100),
  insights TEXT[],
  recommendations TEXT[],
  calculated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

CREATE INDEX IF NOT EXISTS idx_financial_health_scores_user ON financial_health_scores(user_id);
CREATE INDEX IF NOT EXISTS idx_financial_health_scores_calculated_at ON financial_health_scores(calculated_at DESC);

ALTER TABLE financial_health_scores ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own financial health scores" ON financial_health_scores;
CREATE POLICY "Users can view their own financial health scores" ON financial_health_scores
  FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own financial health scores" ON financial_health_scores;
CREATE POLICY "Users can insert their own financial health scores" ON financial_health_scores
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own financial health scores" ON financial_health_scores;
CREATE POLICY "Users can update their own financial health scores" ON financial_health_scores
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION update_financial_health_scores_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS financial_health_scores_updated_at_trigger ON financial_health_scores;
CREATE TRIGGER financial_health_scores_updated_at_trigger
  BEFORE UPDATE ON financial_health_scores
  FOR EACH ROW
  EXECUTE FUNCTION update_financial_health_scores_updated_at();
