-- Fix circle_questions RLS policies to include circle guides and be more robust

-- Drop existing INSERT policy
DROP POLICY IF EXISTS "Members can submit questions" ON public.circle_questions;

-- Create new INSERT policy that includes both members AND guides
CREATE POLICY "Members and guides can submit questions"
ON public.circle_questions FOR INSERT
TO authenticated
WITH CHECK (
    auth.uid() = user_id
    AND (
        -- Circle members with active payment
        EXISTS (
            SELECT 1 FROM public.circle_members
            WHERE circle_members.circle_id = circle_questions.circle_id
            AND circle_members.user_id = auth.uid()
            AND circle_members.payment_status IN ('active', 'pending')
        )
        OR
        -- Circle guide (mentor/owner)
        EXISTS (
            SELECT 1 FROM public.circles
            WHERE circles.id = circle_questions.circle_id
            AND circles.guide_id = auth.uid()
        )
    )
);

-- Drop existing UPDATE policy
DROP POLICY IF EXISTS "Guides and council can manage questions" ON public.circle_questions;

-- Create new UPDATE policy that includes guides via circles.guide_id
CREATE POLICY "Guides and council can manage questions"
ON public.circle_questions FOR UPDATE
TO authenticated
USING (
    -- Circle guide (owner) via circles table
    EXISTS (
        SELECT 1 FROM public.circles
        WHERE circles.id = circle_questions.circle_id
        AND circles.guide_id = auth.uid()
    )
    OR
    -- Council members in circle_members
    EXISTS (
        SELECT 1 FROM public.circle_members
        WHERE circle_members.circle_id = circle_questions.circle_id
        AND circle_members.user_id = auth.uid()
        AND circle_members.role IN ('guide', 'council')
    )
    OR
    -- Question author can update their own question
    user_id = auth.uid()
);