-- Drop the trigger first, then fix the function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

DROP FUNCTION IF EXISTS public.handle_new_user();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (
    id, 
    full_name, 
    email,
    phone,
    country,
    city,
    language,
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
    COALESCE(NEW.raw_user_meta_data ->> 'language', 'english'),
    COALESCE(NEW.raw_user_meta_data ->> 'account_type', 'finder'),
    COALESCE((NEW.raw_user_meta_data ->> 'is_mentor')::boolean, false),
    NEW.raw_user_meta_data ->> 'referral_code'
  );
  RETURN NEW;
END;
$$;

-- Recreate the trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();