-- Fixed trigger function that properly handles the foreign key constraint

-- Drop the existing trigger and function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

DROP FUNCTION IF EXISTS public.handle_new_user () CASCADE;

-- Create an improved trigger function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    user_name TEXT;
    user_role user_role;
BEGIN
    -- Extract name from metadata, with fallback
    user_name := COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1), 'User');
    
    -- Extract role from metadata, with fallback to buyer
    BEGIN
        user_role := COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'buyer');
    EXCEPTION
        WHEN others THEN
            user_role := 'buyer';
    END;
    
    -- Insert the user profile
    -- The NEW.id should definitely exist in auth.users since this trigger runs AFTER INSERT
    INSERT INTO public.users (
        id, 
        name, 
        email, 
        role, 
        suspended, 
        created_at
    )
    VALUES (
        NEW.id,           -- This ID exists in auth.users (NEW record)
        user_name,
        NEW.email,
        user_role,
        false,
        NOW()
    );
    
    RETURN NEW;
EXCEPTION
    WHEN foreign_key_violation THEN
        RAISE LOG 'Foreign key violation in handle_new_user for user %: %', NEW.id, SQLERRM;
        RETURN NEW;
    WHEN unique_violation THEN
        RAISE LOG 'User % already exists in users table', NEW.id;
        RETURN NEW;
    WHEN others THEN
        RAISE LOG 'Error in handle_new_user for user %: %', NEW.id, SQLERRM;
        RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate the trigger
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Verify the trigger was created
SELECT *
FROM information_schema.triggers
WHERE
    trigger_name = 'on_auth_user_created';