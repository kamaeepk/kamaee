-- Add INSERT policy for users table to allow new user creation
-- This ensures the trigger can insert new users properly

CREATE POLICY "Allow authenticated user creation" ON users FOR
INSERT
WITH
    CHECK (auth.uid () = id);

-- Ensure public read access is available (already exists but verifying)
DROP POLICY IF EXISTS "Public read access for basic user info" ON users;

CREATE POLICY "Public read access for basic user info" ON users FOR
SELECT USING (true);