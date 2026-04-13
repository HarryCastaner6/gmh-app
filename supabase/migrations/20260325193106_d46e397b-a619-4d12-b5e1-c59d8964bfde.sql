ALTER TABLE public.circle_members
DROP CONSTRAINT IF EXISTS circle_members_payment_status_check;

ALTER TABLE public.circle_members
ADD CONSTRAINT circle_members_payment_status_check
CHECK (
  payment_status = ANY (
    ARRAY['pending'::text, 'active'::text, 'past_due'::text, 'cancelled'::text, 'left'::text]
  )
);