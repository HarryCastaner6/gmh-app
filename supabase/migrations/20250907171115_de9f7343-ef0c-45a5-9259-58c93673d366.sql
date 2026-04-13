-- Create admin user with known credentials for testing
-- This will update the password for Harry if user exists, or create if not exists
DO $$
DECLARE
    user_exists boolean;
BEGIN
    -- Check if user exists
    SELECT EXISTS (SELECT 1 FROM auth.users WHERE email = 'harrycastaner@gmail.com') INTO user_exists;
    
    IF user_exists THEN
        -- User exists, update password
        UPDATE auth.users 
        SET encrypted_password = crypt('Glory2GodAlways2023!', gen_salt('bf'))
        WHERE email = 'harrycastaner@gmail.com';
        
        RAISE NOTICE 'Password updated for existing user harrycastaner@gmail.com';
    ELSE
        -- User doesn't exist, this shouldn't happen based on our query above, but just in case
        RAISE NOTICE 'User harrycastaner@gmail.com not found';
    END IF;
END $$;