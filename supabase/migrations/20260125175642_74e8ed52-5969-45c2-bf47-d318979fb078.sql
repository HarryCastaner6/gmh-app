-- Allow mentors to update their own approved verification request so Profile Editor can save ongoing changes
-- (previously restricted to draft/pending only)
DROP POLICY IF EXISTS "Users can update their own draft or pending requests" ON public.mentor_verification_requests;

CREATE POLICY "Users can update their own verification requests"
ON public.mentor_verification_requests
FOR UPDATE
USING (
  auth.uid() = user_id
  AND status = ANY (ARRAY['draft'::text, 'pending'::text, 'approved'::text])
);

-- Optional: ensure inserts remain restricted to the owner
-- (existing policy already covers this)