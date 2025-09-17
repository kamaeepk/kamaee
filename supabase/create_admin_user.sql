-- Create Admin User Profile Script for Supabase
-- Run this in Supabase SQL Editor after creating the auth user

-- Step 1: First, check if the auth user exists and get their ID
SELECT id, email, created_at
FROM auth.users
WHERE
    email = 'admin@kamaee.pk';

-- Step 2: Insert the user profile record using the auth user ID
-- Replace 'AUTH_USER_ID_HERE' with the actual ID from Step 1
INSERT INTO
    users (
        id,
        name,
        email,
        role,
        suspended,
        created_at
    )
SELECT au.id, 'Admin User', 'admin@kamaee.pk', 'admin', false, NOW()
FROM auth.users au
WHERE
    au.email = 'admin@kamaee.pk'
    AND NOT EXISTS (
        SELECT 1
        FROM users u
        WHERE
            u.email = 'admin@kamaee.pk'
    );

-- Step 3: Verify the admin user was created correctly in your users table
SELECT
    id,
    name,
    email,
    role,
    created_at,
    suspended
FROM users
WHERE
    email = 'admin@kamaee.pk';

-- Step 4: Also verify in auth.users table
SELECT
    id,
    email,
    email_confirmed_at,
    created_at
FROM auth.users
WHERE
    email = 'admin@kamaee.pk';