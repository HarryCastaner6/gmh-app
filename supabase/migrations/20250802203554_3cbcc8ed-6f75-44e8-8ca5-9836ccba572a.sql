-- Add is_admin column to profiles table if it doesn't exist
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT false;

-- Create table for mentor website link approvals
CREATE TABLE public.pending_links (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    website_url TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    admin_notes TEXT,
    submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    reviewed_by UUID REFERENCES auth.users(id)
);

-- Create table for image moderation
CREATE TABLE public.pending_images (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    image_path TEXT,
    upload_context TEXT, -- Where the image was uploaded (profile, mentor page, etc.)
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    admin_notes TEXT,
    submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    reviewed_by UUID REFERENCES auth.users(id)
);

-- Create table for user management actions
CREATE TABLE public.user_actions (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    target_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    admin_user_id UUID NOT NULL REFERENCES auth.users(id),
    action_type TEXT NOT NULL CHECK (action_type IN ('suspend', 'activate', 'warning', 'note')),
    reason TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.pending_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pending_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_actions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for pending_links
CREATE POLICY "Users can view their own pending links" 
ON public.pending_links 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own pending links" 
ON public.pending_links 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all pending links" 
ON public.pending_links 
FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND is_admin = true
    )
);

CREATE POLICY "Admins can update pending links" 
ON public.pending_links 
FOR UPDATE 
USING (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND is_admin = true
    )
);

-- Create RLS policies for pending_images
CREATE POLICY "Users can view their own pending images" 
ON public.pending_images 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own pending images" 
ON public.pending_images 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all pending images" 
ON public.pending_images 
FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND is_admin = true
    )
);

CREATE POLICY "Admins can update pending images" 
ON public.pending_images 
FOR UPDATE 
USING (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND is_admin = true
    )
);

-- Create RLS policies for user_actions
CREATE POLICY "Admins can view all user actions" 
ON public.user_actions 
FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND is_admin = true
    )
);

CREATE POLICY "Admins can insert user actions" 
ON public.user_actions 
FOR INSERT 
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND is_admin = true
    )
);

-- Add approved_website_url column to profiles for approved mentor websites
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS approved_website_url TEXT,
ADD COLUMN IF NOT EXISTS website_status TEXT DEFAULT 'none' CHECK (website_status IN ('none', 'pending', 'approved', 'rejected'));

-- Set the admin user
UPDATE public.profiles 
SET is_admin = true 
WHERE email = 'harrycastaner@gmail.com';

-- Create function to automatically approve admin's own submissions
CREATE OR REPLACE FUNCTION public.auto_approve_admin_content()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if the user is an admin
  IF EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = NEW.user_id AND is_admin = true
  ) THEN
    NEW.status = 'approved';
    NEW.reviewed_at = now();
    NEW.reviewed_by = NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers for auto-approval
CREATE TRIGGER auto_approve_admin_links
  BEFORE INSERT ON public.pending_links
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_approve_admin_content();

CREATE TRIGGER auto_approve_admin_images
  BEFORE INSERT ON public.pending_images
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_approve_admin_content();