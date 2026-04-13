-- Create security definer function to check circle membership without triggering RLS
CREATE OR REPLACE FUNCTION public.is_circle_member(_user_id uuid, _circle_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.circle_members
    WHERE user_id = _user_id
      AND circle_id = _circle_id
      AND payment_status = 'active'
  )
$$;

-- Create function to check if user is circle guide
CREATE OR REPLACE FUNCTION public.is_circle_guide(_user_id uuid, _circle_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.circles
    WHERE id = _circle_id
      AND guide_id = _user_id
  )
$$;

-- Drop the problematic policy
DROP POLICY IF EXISTS "Members can view members in their circles" ON public.circle_members;

-- Create new policy using security definer function
CREATE POLICY "Members can view members in their circles"
ON public.circle_members
FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id
  OR public.is_circle_member(auth.uid(), circle_id)
  OR public.is_circle_guide(auth.uid(), circle_id)
  OR public.is_admin()
);