-- Make Harry Castaner an admin
UPDATE profiles 
SET is_admin = true 
WHERE email = 'harrycastaner@gmail.com';

-- Create a team_members table for admin team management
CREATE TABLE IF NOT EXISTS public.team_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'admin',
  permissions JSONB NOT NULL DEFAULT '{"view_dashboard": true, "manage_users": false, "manage_content": false}',
  is_hidden BOOLEAN NOT NULL DEFAULT false,
  added_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

-- Create policies for team_members
CREATE POLICY "Admins can view all team members" 
ON public.team_members 
FOR SELECT 
USING (is_admin());

CREATE POLICY "Main admin can manage team members" 
ON public.team_members 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND is_admin = true 
    AND email = 'harrycastaner@gmail.com'
  )
);

-- Add trigger for updated_at
CREATE TRIGGER update_team_members_updated_at
BEFORE UPDATE ON public.team_members
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add Harry as the main admin team member
INSERT INTO public.team_members (user_id, role, permissions, added_by)
VALUES (
  (SELECT id FROM profiles WHERE email = 'harrycastaner@gmail.com'),
  'main_admin',
  '{"view_dashboard": true, "manage_users": true, "manage_content": true, "manage_team": true}',
  (SELECT id FROM profiles WHERE email = 'harrycastaner@gmail.com')
) ON CONFLICT (user_id) DO UPDATE SET
  role = 'main_admin',
  permissions = '{"view_dashboard": true, "manage_users": true, "manage_content": true, "manage_team": true}';