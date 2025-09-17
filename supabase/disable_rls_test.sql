-- Final comprehensive fix for the signup issue

-- First, let's temporarily disable RLS on the users table to test
ALTER TABLE users DISABLE ROW LEVEL SECURITY;

-- Test the signup process without RLS interference
-- You can try creating an account now

-- After testing, we'll re-enable RLS with proper policies
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Check current policies (should be empty after disabling RLS)
SELECT
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies
WHERE
    tablename = 'users';

-- Also let's make sure the trigger function has the right permissions
-- Grant necessary permissions to the trigger function
GRANT USAGE ON SCHEMA public TO postgres;

GRANT ALL ON public.users TO postgres;

-- Check if there are any other constraints that might be causing issues
SELECT tc.constraint_name, tc.constraint_type, tc.table_name, kcu.column_name
FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
WHERE
    tc.table_name = 'users'
    AND tc.table_schema = 'public';