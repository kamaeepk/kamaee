-- Let's check what's actually happening during signup
-- and create a more robust trigger function

-- First, clean up any existing data
DELETE FROM auth.users
WHERE
    email LIKE '%test%'
    OR email LIKE '%example%';

DELETE FROM public.users
WHERE
    email LIKE '%test%'
    OR email LIKE '%example%';

-- Create a logging table to see what data the trigger receives
CREATE TABLE IF NOT EXISTS trigger_debug_log (
    id SERIAL PRIMARY KEY,
    user_id UUID,
    email TEXT,
    raw_meta_data JSONB,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Drop and recreate the trigger function with extensive logging
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

DROP FUNCTION IF EXISTS public.handle_new_user () CASCADE;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    user_name TEXT;
    user_role TEXT;
    debug_id INTEGER;
BEGIN
    -- Log the incoming data for debugging
    INSERT INTO trigger_debug_log (user_id, email, raw_meta_data)
    VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data)
    RETURNING id INTO debug_id;
    
    -- Extract name safely
    user_name := COALESCE(NEW.raw_user_meta_data->>'name', 'User');
    
    -- Extract role safely
    user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'buyer');
    
    -- Validate role
    IF user_role NOT IN ('buyer', 'seller', 'admin') THEN
        user_role := 'buyer';
    END IF;
    
    -- Try to insert the user
    INSERT INTO public.users (id, name, email, role, suspended, created_at)
    VALUES (
        NEW.id,
        user_name,
        NEW.email,
        user_role::user_role,
        false,
        NOW()
    );
    
    -- Update log with success
    UPDATE trigger_debug_log 
    SET error_message = 'SUCCESS' 
    WHERE id = debug_id;
    
    RETURN NEW;
    
EXCEPTION WHEN OTHERS THEN
    -- Log the error
    UPDATE trigger_debug_log 
    SET error_message = SQLERRM 
    WHERE id = debug_id;
    
    -- Re-raise the error to see it in Supabase
    RAISE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create the trigger
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Check that everything is set up
SELECT 'Trigger created successfully' as status;