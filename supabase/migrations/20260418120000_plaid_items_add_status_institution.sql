ALTER TABLE plaid_items ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active';
ALTER TABLE plaid_items ADD COLUMN IF NOT EXISTS institution_id TEXT;
ALTER TABLE plaid_items ADD COLUMN IF NOT EXISTS institution_name TEXT;

COMMENT ON COLUMN plaid_items.status IS 'Plaid connection health: active | needs_relink | error | revoked';
