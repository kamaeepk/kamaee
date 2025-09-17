-- Disable email confirmation to allow immediate signup
-- This needs to be run in your Supabase SQL Editor

-- Check current auth settings (read-only, just for information)
-- You'll need to change this in your Supabase Dashboard under Authentication > Settings

-- For now, let's clean up any test data
DELETE FROM auth.users WHERE email = 'test@test.com';

DELETE FROM public.users WHERE email = 'test@test.com';

-- Verify tables are clean
SELECT 'auth.users' as table_name, count(*) as count
FROM auth.users
UNION ALL
SELECT 'public.users' as table_name, count(*) as count
FROM public.users;

-- The trigger is working correctly as we saw from the test
-- The issue is likely email confirmation settings