-- Re-enable RLS with proper policies now that manual approach works

-- Re-enable RLS on users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Create clean, working policies
DROP POLICY IF EXISTS "public_users_select_policy" ON users;

DROP POLICY IF EXISTS "enable_users_insert_policy" ON users;

-- Allow public read access (needed for the app to function)
CREATE POLICY "users_select_policy" ON users FOR
SELECT USING (true);

-- Allow authenticated users to insert their own record
CREATE POLICY "users_insert_policy" ON users FOR
INSERT
WITH
    CHECK (auth.uid () = id);

-- Allow users to update their own profile
CREATE POLICY "users_update_policy" ON users FOR
UPDATE USING (auth.uid () = id);

-- Verify policies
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