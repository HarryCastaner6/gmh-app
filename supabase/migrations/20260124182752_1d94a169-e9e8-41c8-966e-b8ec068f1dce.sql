-- Drop the existing admin policy that's missing WITH CHECK
DROP POLICY IF EXISTS "Admins can manage all circles" ON public.circles;

-- Recreate with both USING and WITH CHECK clauses
CREATE POLICY "Admins can manage all circles" 
ON public.circles 
FOR ALL 
TO authenticated 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));