-- Check and fix the trigger function

-- First, let's see what the current trigger function looks like
SELECT routine_definition
FROM information_schema.routines
WHERE
    routine_name = 'handle_new_user';

-- Check if the trigger exists and is properly configured
SELECT
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement,
    action_timing
FROM information_schema.triggers
WHERE
    trigger_name = 'on_auth_user_created';

-- Let's recreate the trigger function with better error handling
DROP FUNCTION IF EXISTS public.handle_new_user () CASCADE;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    -- Insert with explicit error handling
    INSERT INTO public.users (id, name, email, role, suspended, created_at)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
        NEW.email,
        COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'buyer'),
        false,
        NOW()
    );
    
    RETURN NEW;
EXCEPTION
    WHEN others THEN
        -- Log the error (this will appear in Supabase logs)
        RAISE LOG 'Error in handle_new_user: %', SQLERRM;
        -- Don't prevent the auth user creation, just return
        RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Test the users table structure
SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE
    table_name = 'users'
    AND table_schema = 'public'
ORDER BY ordinal_position;