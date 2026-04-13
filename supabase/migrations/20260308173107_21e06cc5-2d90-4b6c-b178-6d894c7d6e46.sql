-- Explicitly deny direct client access to mentor_profile_views.
-- Access should only happen via SECURITY DEFINER RPC functions.
CREATE POLICY "No direct access to mentor profile views"
ON public.mentor_profile_views
FOR ALL
TO anon, authenticated
USING (false)
WITH CHECK (false);