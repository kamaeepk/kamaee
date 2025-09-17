-- Debug script to check if the trigger function is working properly

-- First, let's check if the trigger exists
SELECT *
FROM information_schema.triggers
WHERE
    trigger_name = 'on_auth_user_created';

-- Check if the function exists
SELECT *
FROM information_schema.routines
WHERE
    routine_name = 'handle_new_user';

-- Check existing users table structure
SELECT
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE
    table_name = 'users'
    AND table_schema = 'public';

-- Check current RLS policies on users table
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

-- Let's also check if there are any existing users
SELECT id, name, email, role, created_at FROM users LIMIT 5;