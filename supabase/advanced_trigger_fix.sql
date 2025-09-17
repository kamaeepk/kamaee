-- Advanced diagnostic and fix for the trigger issue

-- First, let's check the exact trigger function code
SELECT routine_definition
FROM information_schema.routines
WHERE
    routine_name = 'handle_new_user'
    AND routine_schema = 'public';

-- Check if the user_role enum exists and its values
SELECT enumlabel
FROM pg_enum
WHERE
    enumtypid = (
        SELECT oid
        FROM pg_type
        WHERE
            typname = 'user_role'
    );

-- Let's create a simpler trigger function without complex error handling
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

DROP FUNCTION IF EXISTS public.handle_new_user () CASCADE;

-- Create a minimal trigger function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, name, email, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
        NEW.email,
        CASE 
            WHEN NEW.raw_user_meta_data->>'role' IN ('buyer', 'seller') 
            THEN (NEW.raw_user_meta_data->>'role')::user_role
            ELSE 'buyer'::user_role
        END
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create the trigger
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Test if we can manually insert into auth.users to see what happens
-- (This is just for testing - normally auth.users is managed by Supabase)
INSERT INTO auth.users (
    id, 
    email, 
    encrypted_password, 
    email_confirmed_at,
    created_at,
    updated_at,
    raw_user_meta_data
) VALUES (
    gen_random_uuid(),
    'test@test.com',
    '$2a$10$dummy.hash.for.testing',
    NOW(),
    NOW(),
    NOW(),
    '{"name": "Test User", "role": "buyer"}'::jsonb
);

-- Check if this created both auth user and profile user
SELECT 'auth.users' as table_name, count(*) as count
FROM auth.users
UNION ALL
SELECT 'public.users' as table_name, count(*) as count
FROM public.users;

-- Clean up test data
DELETE FROM auth.users WHERE email = 'test@test.com';