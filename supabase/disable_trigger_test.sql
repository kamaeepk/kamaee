-- Temporarily disable the trigger and test manual approach

-- Disable the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Keep the function but don't use it for now
-- DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;

-- Verify no trigger exists
SELECT *
FROM information_schema.triggers
WHERE
    trigger_name = 'on_auth_user_created';

-- This should return no results, confirming the trigger is disabled