-- Add council member support to circles
-- Council members are trusted members who can help manage the circle

-- Create circle_council_permissions table to define what council members can do
CREATE TABLE IF NOT EXISTS public.circle_council_permissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  circle_id UUID NOT NULL REFERENCES public.circles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  granted_by UUID NOT NULL,
  can_approve_members BOOLEAN DEFAULT false,
  can_remove_members BOOLEAN DEFAULT false,
  can_pin_posts BOOLEAN DEFAULT true,
  can_moderate_content BOOLEAN DEFAULT true,
  can_send_announcements BOOLEAN DEFAULT false,
  can_view_analytics BOOLEAN DEFAULT false,
  can_manage_events BOOLEAN DEFAULT true,
  granted_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(circle_id, user_id)
);

-- Enable RLS
ALTER TABLE public.circle_council_permissions ENABLE ROW LEVEL SECURITY;

-- Circle guides can manage council permissions
CREATE POLICY "Guides can manage council permissions"
ON public.circle_council_permissions
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.circles 
    WHERE circles.id = circle_council_permissions.circle_id 
    AND circles.guide_id = auth.uid()
  )
);

-- Council members can view their own permissions
CREATE POLICY "Council members can view own permissions"
ON public.circle_council_permissions
FOR SELECT
USING (user_id = auth.uid());

-- Create function to check if user is council member
CREATE OR REPLACE FUNCTION public.is_circle_council_member(p_circle_id UUID, p_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.circle_council_permissions
    WHERE circle_id = p_circle_id AND user_id = p_user_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check specific council permission
CREATE OR REPLACE FUNCTION public.has_council_permission(p_circle_id UUID, p_user_id UUID, p_permission TEXT)
RETURNS BOOLEAN AS $$
DECLARE
  v_result BOOLEAN;
BEGIN
  EXECUTE format(
    'SELECT %I FROM public.circle_council_permissions WHERE circle_id = $1 AND user_id = $2',
    p_permission
  ) INTO v_result USING p_circle_id, p_user_id;
  
  RETURN COALESCE(v_result, false);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update circle_members role to support 'council' role
-- First check existing roles and add council as valid option
COMMENT ON COLUMN public.circle_members.role IS 'Member role: member, council, or guide';

-- Create trigger to update updated_at
CREATE TRIGGER update_circle_council_permissions_updated_at
  BEFORE UPDATE ON public.circle_council_permissions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();