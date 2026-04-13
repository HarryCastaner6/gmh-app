-- Update handle_new_user function to include gender
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (
    id, 
    full_name, 
    email,
    phone,
    country,
    city,
    state,
    language,
    gender,
    account_type,
    is_mentor,
    referral_code
  )
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.email,
    NEW.raw_user_meta_data ->> 'phone',
    NEW.raw_user_meta_data ->> 'country',
    NEW.raw_user_meta_data ->> 'city',
    NEW.raw_user_meta_data ->> 'state',
    COALESCE(NEW.raw_user_meta_data ->> 'language', 'english'),
    NEW.raw_user_meta_data ->> 'gender',
    COALESCE(NEW.raw_user_meta_data ->> 'account_type', 'finder'),
    COALESCE((NEW.raw_user_meta_data ->> 'is_mentor')::boolean, false),
    NEW.raw_user_meta_data ->> 'referral_code'
  );
  RETURN NEW;
END;
$function$;