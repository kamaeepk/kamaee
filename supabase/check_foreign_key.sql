-- Check and fix the foreign key constraint issue

-- First, let's see the current constraint
SELECT
    tc.constraint_name,
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM
    information_schema.table_constraints AS tc
    JOIN information_schema.key_column_usage AS kcu ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE
    tc.constraint_type = 'FOREIGN KEY'
    AND tc.table_name = 'users';

-- Check if there are any auth.users records
SELECT count(*) as auth_users_count FROM auth.users;

-- Let's test with a valid auth.users ID if any exist
SELECT id FROM auth.users LIMIT 1;

-- The issue might be that we need to disable RLS temporarily for the trigger
-- Or adjust the trigger function to handle the constraint properly

-- Let's also check what's in the auth.users table during signup
SELECT
    id,
    email,
    created_at,
    raw_user_meta_data
FROM auth.users
ORDER BY created_at DESC
LIMIT 5;