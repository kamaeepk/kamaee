-- Test script to manually verify user insertion works

-- Try to manually insert a test user to see if there are any table issues
INSERT INTO
    public.users (
        id,
        name,
        email,
        role,
        suspended,
        created_at
    )
VALUES (
        gen_random_uuid (),
        'Test User',
        'test@example.com',
        'buyer',
        false,
        NOW()
    );

-- Check if the insert worked
SELECT * FROM users WHERE email = 'test@example.com';

-- Clean up the test
DELETE FROM users WHERE email = 'test@example.com';