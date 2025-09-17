-- Fix RLS policy conflicts on users table

-- Drop conflicting policies
DROP POLICY IF EXISTS "Users can view their own profile" ON users;

DROP POLICY IF EXISTS "Public read access for basic user info" ON users;

DROP POLICY IF EXISTS "Allow authenticated user creation" ON users;

-- Create clean, non-conflicting policies

-- Allow public read access (needed for the app to function)
CREATE POLICY "public_users_select_policy" ON users FOR
SELECT USING (true);

-- Allow users to update their own profile
-- (Keep the existing update policy if it works)

-- Allow INSERT during signup process - make it less restrictive
-- This allows the trigger function to insert new users
CREATE POLICY "enable_users_insert_policy" ON users FOR
INSERT
WITH
    CHECK (true);

-- Alternative: Allow authenticated users to insert their own record
-- CREATE POLICY "authenticated_users_insert_policy" ON users
-- FOR INSERT
-- WITH CHECK (auth.uid() = id);