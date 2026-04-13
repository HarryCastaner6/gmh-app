-- Create a simple admin function to reset user authentication
CREATE OR REPLACE FUNCTION reset_user_auth(user_email text, new_password text DEFAULT 'temp123!')
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    user_id uuid;
    result json;
BEGIN
    -- Get the user ID from profiles
    SELECT id INTO user_id FROM public.profiles WHERE email = user_email;
    
    IF user_id IS NULL THEN
        RETURN json_build_object('success', false, 'message', 'User not found');
    END IF;
    
    -- Update the user in auth.users to ensure they can log in
    -- Note: This is a simplified approach - in production you'd want more security
    UPDATE auth.users 
    SET 
        email_confirmed_at = now(),
        confirmed_at = now(),
        updated_at = now()
    WHERE id = user_id;
    
    RETURN json_build_object(
        'success', true, 
        'message', 'User authentication reset successfully',
        'user_id', user_id,
        'email', user_email
    );
END;
$$;