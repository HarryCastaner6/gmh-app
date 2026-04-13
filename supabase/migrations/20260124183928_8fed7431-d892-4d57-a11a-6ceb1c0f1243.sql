-- Drop all existing circle insert/create policies to rebuild them properly
DROP POLICY IF EXISTS "Admins can manage all circles" ON public.circles;
DROP POLICY IF EXISTS "Mentors and guides can create circles" ON public.circles;
DROP POLICY IF EXISTS "Guides can update their own circles" ON public.circles;

-- Recreate admin policy with higher priority (FOR ALL covers INSERT, UPDATE, DELETE, SELECT)
CREATE POLICY "Admins can manage all circles" 
ON public.circles 
FOR ALL 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND is_admin = true
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND is_admin = true
  )
);

-- Recreate mentor insert policy with proper check
CREATE POLICY "Mentors and guides can create circles" 
ON public.circles 
FOR INSERT 
TO authenticated 
WITH CHECK (
  auth.uid() = guide_id 
  AND (
    is_guide(auth.uid()) 
    OR EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() 
      AND (is_mentor = true OR account_type = 'mentor')
    )
    OR has_mentor_application(auth.uid())
  )
);

-- Recreate guide update policy
CREATE POLICY "Guides can update their own circles" 
ON public.circles 
FOR UPDATE 
TO authenticated 
USING (auth.uid() = guide_id)
WITH CHECK (auth.uid() = guide_id);