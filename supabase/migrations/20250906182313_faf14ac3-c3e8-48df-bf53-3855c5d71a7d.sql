-- Add foreign key constraint between mentor_verification_requests and profiles
ALTER TABLE public.mentor_verification_requests 
ADD CONSTRAINT mentor_verification_requests_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;