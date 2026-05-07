
CREATE TABLE IF NOT EXISTS budget_categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(50),
  color VARCHAR(7), -- Hex color code
  is_essential BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

INSERT INTO budget_categories (name, description, icon, color, is_essential) VALUES
('Bills and Utilities', 'Rent, mortgage, internet, phone, utilities', 'Home', '#06b6d4', true),
('Entertainment', 'Movies, music, games, hobbies', 'Gamepad2', '#f59e0b', false),
('Financial', 'Bank fees, investments, loans', 'DollarSign', '#22c55e', false),
('Food and Drink', 'Restaurants, groceries, coffee shops', 'Coffee', '#ff6b35', true),
('Healthcare', 'Medical, pharmacy, insurance, fitness', 'Heart', '#ef4444', true),
('Income', 'Salary, deposits, transfers', 'TrendingUp', '#22c55e', false),
('Other', 'Miscellaneous expenses', 'MoreHorizontal', '#6b7280', false),
('Shopping', 'Clothing, electronics, retail purchases', 'ShoppingBag', '#8b5cf6', false),
('Transportation', 'Gas, parking, public transit, ride share', 'Car', '#3b82f6', true),
('Travel', 'Hotels, flights, vacation expenses', 'Plane', '#10b981', false)
ON CONFLICT (name) DO NOTHING;

CREATE TABLE IF NOT EXISTS budgets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES budget_categories(id) ON DELETE CASCADE,
  month VARCHAR(7) NOT NULL, -- Format: YYYY-MM
  limit_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  spent_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, category_id, month)
);

CREATE INDEX IF NOT EXISTS idx_budgets_user_month ON budgets(user_id, month);
CREATE INDEX IF NOT EXISTS idx_budgets_category ON budgets(category_id);
CREATE INDEX IF NOT EXISTS idx_budgets_user_active ON budgets(user_id, is_active);

ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own budgets" ON budgets;
DROP POLICY IF EXISTS "Users can insert their own budgets" ON budgets;
DROP POLICY IF EXISTS "Users can update their own budgets" ON budgets;
DROP POLICY IF EXISTS "Users can delete their own budgets" ON budgets;


CREATE POLICY "Users can view their own budgets" 
ON budgets
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own budgets" 
ON budgets
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own budgets" 
ON budgets
FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own budgets" 
ON budgets
FOR DELETE 
USING (auth.uid() = user_id);


CREATE OR REPLACE FUNCTION update_budgets_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS budgets_updated_at_trigger ON budgets;
CREATE TRIGGER budgets_updated_at_trigger
BEFORE UPDATE ON budgets
FOR EACH ROW
EXECUTE FUNCTION update_budgets_updated_at();

DROP TRIGGER IF EXISTS budget_categories_updated_at_trigger ON budget_categories;
CREATE TRIGGER budget_categories_updated_at_trigger
BEFORE UPDATE ON budget_categories
FOR EACH ROW
EXECUTE FUNCTION update_budgets_updated_at();

GRANT SELECT ON budget_categories TO authenticated;
GRANT SELECT ON budget_categories TO anon;






