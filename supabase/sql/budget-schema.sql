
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
('Housing', 'Rent, mortgage, utilities, insurance', 'Home', '#3B82F6', true),
('Food & Dining', 'Groceries, restaurants, takeout', 'Utensils', '#10B981', true),
('Transportation', 'Gas, car payments, public transit', 'Car', '#F59E0B', true),
('Healthcare', 'Medical expenses, insurance, prescriptions', 'Heart', '#EF4444', true),
('Entertainment', 'Movies, games, hobbies, subscriptions', 'Gamepad2', '#8B5CF6', false),
('Shopping', 'Clothing, personal items, miscellaneous', 'ShoppingBag', '#EC4899', false),
('Education', 'Tuition, books, courses, training', 'GraduationCap', '#06B6D4', false),
('Savings', 'Emergency fund, retirement, investments', 'PiggyBank', '#84CC16', true),
('Debt Payment', 'Credit cards, loans, other debts', 'CreditCard', '#F97316', true),
('Other', 'Miscellaneous expenses', 'MoreHorizontal', '#6B7280', false)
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

CREATE TABLE IF NOT EXISTS budget_goals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  target_amount DECIMAL(10,2) NOT NULL,
  current_amount DECIMAL(10,2) DEFAULT 0,
  target_date DATE,
  category VARCHAR(50) DEFAULT 'savings', -- savings, debt_payoff, emergency, vacation, etc.
  priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high
  is_completed BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS budget_alerts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  budget_id UUID REFERENCES budgets(id) ON DELETE CASCADE,
  alert_type VARCHAR(50) NOT NULL, -- overspend, approaching_limit, goal_milestone, etc.
  message TEXT NOT NULL,
  threshold_percentage DECIMAL(5,2), -- e.g., 80 for 80% of budget
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_budgets_user_month ON budgets(user_id, month);
CREATE INDEX IF NOT EXISTS idx_budgets_category ON budgets(category_id);
CREATE INDEX IF NOT EXISTS idx_budget_goals_user ON budget_goals(user_id);
CREATE INDEX IF NOT EXISTS idx_budget_alerts_user ON budget_alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_budget_alerts_unread ON budget_alerts(user_id, is_read);

ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own budgets" ON budgets
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own budgets" ON budgets
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own budgets" ON budgets
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own budgets" ON budgets
  FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own budget goals" ON budget_goals
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own budget goals" ON budget_goals
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own budget goals" ON budget_goals
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own budget goals" ON budget_goals
  FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own budget alerts" ON budget_alerts
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own budget alerts" ON budget_alerts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own budget alerts" ON budget_alerts
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own budget alerts" ON budget_alerts
  FOR DELETE USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION calculate_budget_spent(
  p_user_id UUID,
  p_category_id UUID,
  p_month VARCHAR(7)
) RETURNS DECIMAL(10,2) AS $$
DECLARE
  spent_amount DECIMAL(10,2) := 0;
BEGIN
  RETURN spent_amount;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_budget_spent_amounts()
RETURNS TRIGGER AS $$
BEGIN
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
