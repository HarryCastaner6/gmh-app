-- Drop existing SELECT policy on circle_questions
DROP POLICY IF EXISTS "Members can view approved questions in their circles" ON public.circle_questions;

-- Create new public SELECT policy that allows anyone to view all questions
CREATE POLICY "Anyone can view questions"
ON public.circle_questions FOR SELECT
TO anon, authenticated
USING (true);

-- Keep the existing INSERT policy for authenticated members only
-- Keep the existing UPDATE policy for guides/council only