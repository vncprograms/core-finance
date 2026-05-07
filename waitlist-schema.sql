
CREATE TABLE IF NOT EXISTS waitlist (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  referral_source TEXT,
  position INTEGER DEFAULT 0, -- Position in waitlist (calculated)
  invited BOOLEAN DEFAULT FALSE, -- Whether they've been invited to sign up
  invited_at TIMESTAMP WITH TIME ZONE,
  signed_up BOOLEAN DEFAULT FALSE, -- Whether they've created an account
  signed_up_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_waitlist_email ON waitlist(email);
CREATE INDEX IF NOT EXISTS idx_waitlist_created_at ON waitlist(created_at);
CREATE INDEX IF NOT EXISTS idx_waitlist_invited ON waitlist(invited);

ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can join waitlist" ON waitlist
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view waitlist" ON waitlist
  FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE OR REPLACE FUNCTION get_waitlist_position(waitlist_email TEXT)
RETURNS INTEGER AS $$
DECLARE
  position_count INTEGER;
BEGIN
  SELECT COUNT(*) + 1 INTO position_count
  FROM waitlist
  WHERE created_at < (SELECT created_at FROM waitlist WHERE email = waitlist_email);
  
  RETURN position_count;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_waitlist_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_waitlist_updated_at
  BEFORE UPDATE ON waitlist
  FOR EACH ROW
  EXECUTE FUNCTION update_waitlist_updated_at();

CREATE OR REPLACE FUNCTION calculate_waitlist_position()
RETURNS TRIGGER AS $$
BEGIN
  NEW.position = (SELECT COUNT(*) + 1 FROM waitlist WHERE id != NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER calculate_waitlist_position_trigger
  BEFORE INSERT ON waitlist
  FOR EACH ROW
  EXECUTE FUNCTION calculate_waitlist_position();
