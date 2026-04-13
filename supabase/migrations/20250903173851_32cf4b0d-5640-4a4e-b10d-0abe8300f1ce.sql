-- Create table for coming soon email signups
CREATE TABLE public.coming_soon_signups (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.coming_soon_signups ENABLE ROW LEVEL SECURITY;

-- Create policy to allow anyone to insert (public signup)
CREATE POLICY "Anyone can sign up for coming soon updates" 
ON public.coming_soon_signups 
FOR INSERT 
WITH CHECK (true);

-- Create policy for admins to view all signups
CREATE POLICY "Admins can view all signups" 
ON public.coming_soon_signups 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.user_id = auth.uid() 
    AND profiles.role = 'admin'
  )
);

-- Create index for better email lookup performance
CREATE INDEX idx_coming_soon_signups_email ON public.coming_soon_signups(email);
CREATE INDEX idx_coming_soon_signups_created_at ON public.coming_soon_signups(created_at DESC);