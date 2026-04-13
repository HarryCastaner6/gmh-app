-- Create a security definer function to check if user is a council moderator
CREATE OR REPLACE FUNCTION public.is_circle_moderator(_user_id uuid, _circle_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    -- Check if user is the circle guide
    SELECT 1 FROM circles 
    WHERE id = _circle_id AND guide_id = _user_id
  ) OR EXISTS (
    -- Check if user is a council member with moderation permission
    SELECT 1 FROM circle_council_permissions
    WHERE circle_id = _circle_id 
    AND user_id = _user_id 
    AND can_moderate_content = true
  )
$$;

-- Add DELETE policy for circle messages
CREATE POLICY "Users can delete their own messages or moderators can delete any"
ON circle_messages
FOR DELETE
USING (
  -- Own message
  auth.uid() = user_id
  OR
  -- Circle moderator (guide or council with permission)
  public.is_circle_moderator(auth.uid(), circle_id)
);