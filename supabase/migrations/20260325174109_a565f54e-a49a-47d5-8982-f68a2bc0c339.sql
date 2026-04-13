ALTER TABLE public.circle_members 
  ADD COLUMN IF NOT EXISTS paid_amount_cents integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS left_at timestamptz DEFAULT NULL;

COMMENT ON COLUMN public.circle_members.paid_amount_cents IS 'Amount the member originally paid in cents, used for rejoin credit calculations';
COMMENT ON COLUMN public.circle_members.left_at IS 'Timestamp when member voluntarily left the circle';