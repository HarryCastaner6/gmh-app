-- Grant admin access to all FYM team members
-- This function will add admin role when these users sign up or if they already exist

-- Create a function to handle admin assignment by email
CREATE OR REPLACE FUNCTION public.assign_admin_by_email()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  admin_emails TEXT[] := ARRAY[
    'sophia@findyourmentor.com',
    'abelprieto@me.com',
    'abelprieto78@gmail.com',
    'lori.falk@me.com',
    'travelpoland7@gmail.com',
    'harrycastaner@gmail.com',
    'harry@findyourmentor.com'
  ];
BEGIN
  -- Check if the new user's email is in the admin list (case-insensitive)
  IF LOWER(NEW.email) = ANY(admin_emails) THEN
    -- Insert admin role
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
    
    -- Update is_admin flag for backwards compatibility
    UPDATE public.profiles
    SET is_admin = true
    WHERE id = NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger to auto-assign admin on profile creation/update
DROP TRIGGER IF EXISTS assign_admin_on_profile_change ON public.profiles;
CREATE TRIGGER assign_admin_on_profile_change
AFTER INSERT OR UPDATE OF email ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.assign_admin_by_email();

-- Now assign admin roles to any existing users with these emails
DO $$
DECLARE
  admin_emails TEXT[] := ARRAY[
    'sophia@findyourmentor.com',
    'abelprieto@me.com', 
    'abelprieto78@gmail.com',
    'lori.falk@me.com',
    'travelpoland7@gmail.com',
    'harrycastaner@gmail.com',
    'harry@findyourmentor.com'
  ];
  profile_record RECORD;
BEGIN
  FOR profile_record IN 
    SELECT id, email FROM public.profiles 
    WHERE LOWER(email) = ANY(admin_emails)
  LOOP
    -- Add admin role
    INSERT INTO public.user_roles (user_id, role)
    VALUES (profile_record.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
    
    -- Update is_admin flag
    UPDATE public.profiles
    SET is_admin = true
    WHERE id = profile_record.id;
    
    RAISE NOTICE 'Granted admin to: %', profile_record.email;
  END LOOP;
END;
$$;

-- Create news-images storage bucket for article images
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('news-images', 'news-images', true, 5242880)
ON CONFLICT (id) DO UPDATE SET public = true, file_size_limit = 5242880;

-- Allow admins to upload to news-images bucket
CREATE POLICY "Admins can upload news images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'news-images' 
  AND public.is_admin()
);

-- Allow admins to update news images
CREATE POLICY "Admins can update news images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'news-images' 
  AND public.is_admin()
);

-- Allow admins to delete news images
CREATE POLICY "Admins can delete news images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'news-images' 
  AND public.is_admin()
);

-- Allow public read access to news images
CREATE POLICY "Public can view news images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'news-images');