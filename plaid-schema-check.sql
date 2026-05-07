SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('plaid_items', 'accounts', 'transactions')
ORDER BY table_name;

