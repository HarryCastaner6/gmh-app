-- Clear Stripe Connect account ID for harryfrometernal@gmail.com
UPDATE public.profiles 
SET 
  stripe_connect_account_id = NULL,
  stripe_connect_charges_enabled = FALSE,
  stripe_connect_payouts_enabled = FALSE,
  stripe_connect_onboarding_complete = FALSE,
  updated_at = now()
WHERE email = 'harryfrometernal@gmail.com';