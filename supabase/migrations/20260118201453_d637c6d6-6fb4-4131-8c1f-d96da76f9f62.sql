-- Allow users to update their own mentor verification drafts as well as pending requests
-- (Lumina profile builder creates a draft row so the Mentor Profile editor can immediately reflect AI bio)

ALTER TABLE public.mentor_verification_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can update their own pending requests" ON public.mentor_verification_requests;

CREATE POLICY "Users can update their own draft or pending requests"
ON public.mentor_verification_requests
FOR UPDATE
USING (
  auth.uid() = user_id
  AND status IN ('draft','pending')
);
