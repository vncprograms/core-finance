CREATE TABLE IF NOT EXISTS bills (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  due_date DATE NOT NULL,
  next_due_date DATE,
  category TEXT DEFAULT 'Other',
  is_recurring BOOLEAN DEFAULT false,
  frequency TEXT DEFAULT 'monthly', -- weekly, biweekly, monthly, quarterly, yearly
  merchant_name TEXT,
  is_paid BOOLEAN DEFAULT false,
  last_paid_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bills_user_id ON bills(user_id);
CREATE INDEX IF NOT EXISTS idx_bills_due_date ON bills(due_date);
CREATE INDEX IF NOT EXISTS idx_bills_user_due ON bills(user_id, due_date);





