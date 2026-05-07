
CREATE TABLE IF NOT EXISTS transaction_location_tags (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  city VARCHAR(100),
  region VARCHAR(100), -- State/province
  country VARCHAR(100) DEFAULT 'US',
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  confidence DECIMAL(3, 2) NOT NULL DEFAULT 0.5 CHECK (confidence >= 0 AND confidence <= 1),
  derived_from VARCHAR(50) NOT NULL DEFAULT 'HOME_FALLBACK' CHECK (derived_from IN ('MERCHANT_ADDRESS', 'MERCHANT_META', 'CLUSTERING', 'HOME_FALLBACK')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(transaction_id)
);

CREATE INDEX IF NOT EXISTS idx_transaction_location_tags_user ON transaction_location_tags(user_id);
CREATE INDEX IF NOT EXISTS idx_transaction_location_tags_transaction ON transaction_location_tags(transaction_id);
CREATE INDEX IF NOT EXISTS idx_transaction_location_tags_location ON transaction_location_tags(city, region, country);
CREATE INDEX IF NOT EXISTS idx_transaction_location_tags_coords ON transaction_location_tags(latitude, longitude) WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

CREATE TABLE IF NOT EXISTS home_profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  home_city VARCHAR(100),
  home_region VARCHAR(100), -- State/province
  home_country VARCHAR(100) DEFAULT 'US',
  home_latitude DECIMAL(10, 8),
  home_longitude DECIMAL(11, 8),
  home_radius_miles DECIMAL(5, 2) NOT NULL DEFAULT 30.0,
  last_computed_at TIMESTAMP WITH TIME ZONE,
  user_override BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_home_profiles_user ON home_profiles(user_id);

CREATE TABLE IF NOT EXISTS transaction_contexts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  transaction_id UUID NOT NULL UNIQUE REFERENCES transactions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  context VARCHAR(20) NOT NULL CHECK (context IN ('HOME', 'TRAVEL', 'SECONDARY')),
  distance_from_home_miles DECIMAL(8, 2),
  computed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transaction_contexts_user ON transaction_contexts(user_id);
CREATE INDEX IF NOT EXISTS idx_transaction_contexts_transaction ON transaction_contexts(transaction_id);
CREATE INDEX IF NOT EXISTS idx_transaction_contexts_context ON transaction_contexts(context);

ALTER TABLE budgets ADD COLUMN IF NOT EXISTS adjust_for_travel BOOLEAN DEFAULT true;
ALTER TABLE budgets ADD COLUMN IF NOT EXISTS base_amount DECIMAL(10,2);
ALTER TABLE budgets ADD COLUMN IF NOT EXISTS period_type VARCHAR(20) DEFAULT 'MONTHLY';

UPDATE budgets SET base_amount = limit_amount WHERE base_amount IS NULL;

CREATE TABLE IF NOT EXISTS budget_evaluations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  budget_id UUID NOT NULL REFERENCES budgets(id) ON DELETE CASCADE,
  month VARCHAR(7) NOT NULL, -- Format: YYYY-MM
  category_id UUID NOT NULL REFERENCES budget_categories(id) ON DELETE CASCADE,
  base_budget_amount DECIMAL(10,2) NOT NULL,
  effective_budget_amount DECIMAL(10,2) NOT NULL,
  spent_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  remaining_amount DECIMAL(10,2) NOT NULL,
  home_spent_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  travel_spent_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'OK' CHECK (status IN ('OK', 'WARNING', 'OVER')),
  percentage_used DECIMAL(5,2) NOT NULL DEFAULT 0,
  location_multiplier DECIMAL(4,2) DEFAULT 1.0,
  computed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, budget_id, month)
);

CREATE INDEX IF NOT EXISTS idx_budget_evaluations_user_month ON budget_evaluations(user_id, month);
CREATE INDEX IF NOT EXISTS idx_budget_evaluations_budget ON budget_evaluations(budget_id);
CREATE INDEX IF NOT EXISTS idx_budget_evaluations_category ON budget_evaluations(category_id);
CREATE INDEX IF NOT EXISTS idx_budget_evaluations_status ON budget_evaluations(status);

CREATE TABLE IF NOT EXISTS location_multipliers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES budget_categories(id) ON DELETE CASCADE,
  multiplier DECIMAL(4,2) NOT NULL DEFAULT 1.0 CHECK (multiplier >= 0.9 AND multiplier <= 1.5),
  home_avg_spend DECIMAL(10,2),
  away_avg_spend DECIMAL(10,2),
  sample_size INTEGER DEFAULT 0,
  computed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, category_id)
);

CREATE INDEX IF NOT EXISTS idx_location_multipliers_user ON location_multipliers(user_id);
CREATE INDEX IF NOT EXISTS idx_location_multipliers_category ON location_multipliers(category_id);

ALTER TABLE transaction_location_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaction_contexts ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE location_multipliers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own transaction location tags" ON transaction_location_tags;
DROP POLICY IF EXISTS "Users can insert their own transaction location tags" ON transaction_location_tags;
DROP POLICY IF EXISTS "Users can update their own transaction location tags" ON transaction_location_tags;

CREATE POLICY "Users can view their own transaction location tags" 
ON transaction_location_tags FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own transaction location tags" 
ON transaction_location_tags FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own transaction location tags" 
ON transaction_location_tags FOR UPDATE 
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view their own home profile" ON home_profiles;
DROP POLICY IF EXISTS "Users can insert their own home profile" ON home_profiles;
DROP POLICY IF EXISTS "Users can update their own home profile" ON home_profiles;

CREATE POLICY "Users can view their own home profile" 
ON home_profiles FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own home profile" 
ON home_profiles FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own home profile" 
ON home_profiles FOR UPDATE 
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view their own transaction contexts" ON transaction_contexts;
DROP POLICY IF EXISTS "Users can insert their own transaction contexts" ON transaction_contexts;
DROP POLICY IF EXISTS "Users can update their own transaction contexts" ON transaction_contexts;

CREATE POLICY "Users can view their own transaction contexts" 
ON transaction_contexts FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own transaction contexts" 
ON transaction_contexts FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own transaction contexts" 
ON transaction_contexts FOR UPDATE 
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view their own budget evaluations" ON budget_evaluations;
DROP POLICY IF EXISTS "Users can insert their own budget evaluations" ON budget_evaluations;
DROP POLICY IF EXISTS "Users can update their own budget evaluations" ON budget_evaluations;

CREATE POLICY "Users can view their own budget evaluations" 
ON budget_evaluations FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own budget evaluations" 
ON budget_evaluations FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own budget evaluations" 
ON budget_evaluations FOR UPDATE 
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view their own location multipliers" ON location_multipliers;
DROP POLICY IF EXISTS "Users can insert their own location multipliers" ON location_multipliers;
DROP POLICY IF EXISTS "Users can update their own location multipliers" ON location_multipliers;

CREATE POLICY "Users can view their own location multipliers" 
ON location_multipliers FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own location multipliers" 
ON location_multipliers FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own location multipliers" 
ON location_multipliers FOR UPDATE 
USING (auth.uid() = user_id);


CREATE OR REPLACE FUNCTION calculate_distance_miles(
  lat1 DECIMAL,
  lon1 DECIMAL,
  lat2 DECIMAL,
  lon2 DECIMAL
) RETURNS DECIMAL AS $$
DECLARE
  earth_radius_miles DECIMAL := 3959.0;
  dlat DECIMAL;
  dlon DECIMAL;
  a DECIMAL;
  c DECIMAL;
BEGIN
  IF lat1 IS NULL OR lon1 IS NULL OR lat2 IS NULL OR lon2 IS NULL THEN
    RETURN NULL;
  END IF;
  
  dlat := radians(lat2 - lat1);
  dlon := radians(lon2 - lon1);
  
  a := sin(dlat/2) * sin(dlat/2) + 
       cos(radians(lat1)) * cos(radians(lat2)) * 
       sin(dlon/2) * sin(dlon/2);
  
  c := 2 * atan2(sqrt(a), sqrt(1-a));
  
  RETURN earth_radius_miles * c;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

CREATE OR REPLACE FUNCTION update_budget_evaluation_status()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.percentage_used >= 100 THEN
    NEW.status := 'OVER';
  ELSIF NEW.percentage_used >= 80 THEN
    NEW.status := 'WARNING';
  ELSE
    NEW.status := 'OK';
  END IF;
  
  NEW.remaining_amount := NEW.effective_budget_amount - NEW.spent_amount;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_budget_evaluation_status ON budget_evaluations;
CREATE TRIGGER trigger_update_budget_evaluation_status
  BEFORE INSERT OR UPDATE ON budget_evaluations
  FOR EACH ROW
  EXECUTE FUNCTION update_budget_evaluation_status();

