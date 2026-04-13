-- Fix the reset function - confirmed_at is a generated column
CREATE OR REPLACE FUNCTION reset_user_auth(user_email text)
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
    
    -- Update the user in auth.users to confirm email (this should enable login)
    UPDATE auth.users 
    SET 
        email_confirmed_at = COALESCE(email_confirmed_at, now()),
        updated_at = now()
    WHERE id = user_id;
    
    RETURN json_build_object(
        'success', true, 
        'message', 'User authentication fixed - email confirmed',
        'user_id', user_id,
        'email', user_email
    );
END;
$$;