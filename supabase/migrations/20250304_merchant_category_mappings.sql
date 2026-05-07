
CREATE TABLE IF NOT EXISTS merchant_category_mappings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  merchant_name TEXT NOT NULL,
  normalized_name TEXT NOT NULL,
  category TEXT NOT NULL,
  confidence REAL DEFAULT 1.0,
  usage_count INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (user_id, normalized_name)
);

CREATE INDEX IF NOT EXISTS idx_merchant_mappings_user_normalized 
  ON merchant_category_mappings (user_id, normalized_name);

ALTER TABLE merchant_category_mappings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own merchant mappings"
  ON merchant_category_mappings
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
