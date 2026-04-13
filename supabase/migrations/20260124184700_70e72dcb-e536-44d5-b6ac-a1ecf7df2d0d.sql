-- Drop the overly restrictive mentor policy
DROP POLICY IF EXISTS "Mentors and guides can create circles" ON public.circles;

-- Create a simpler policy: any authenticated user can create a circle if they set themselves as guide
CREATE POLICY "Authenticated users can create circles" 
ON public.circles 
FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = guide_id);