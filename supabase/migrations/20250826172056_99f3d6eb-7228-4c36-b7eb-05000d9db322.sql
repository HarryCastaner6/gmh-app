-- Drop the old functions and create a clean one
DROP FUNCTION IF EXISTS reset_user_auth(text, text);
DROP FUNCTION IF EXISTS reset_user_auth(text);

-- Create a simple function to confirm email for a user
CREATE OR REPLACE FUNCTION confirm_user_email(user_email text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    user_id uuid;
BEGIN
    -- Get the user ID from profiles
    SELECT id INTO user_id FROM public.profiles WHERE email = user_email;
    
    IF user_id IS NULL THEN
        RETURN json_build_object('success', false, 'message', 'User not found');
    END IF;
    
    -- Confirm the email if not already confirmed
    UPDATE auth.users 
    SET 
        email_confirmed_at = COALESCE(email_confirmed_at, now()),
        updated_at = now()
    WHERE id = user_id AND email_confirmed_at IS NULL;
    
    RETURN json_build_object(
        'success', true, 
        'message', 'Email confirmed - user should be able to login now',
        'user_id', user_id,
        'email', user_email
    );
END;
$$;