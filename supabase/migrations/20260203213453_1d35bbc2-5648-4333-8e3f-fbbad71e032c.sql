UPDATE profiles 
SET 
  stripe_connect_account_id = NULL,
  stripe_connect_charges_enabled = false,
  stripe_connect_payouts_enabled = false,
  stripe_connect_onboarding_complete = false,
  updated_at = now()
WHERE id = '330b52ac-884c-4e49-a4f1-7f186fcda65f';