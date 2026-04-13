-- Reset Stripe Connect for harryfrometernal@gmail.com to allow fresh testing
UPDATE profiles 
SET stripe_connect_account_id = NULL, 
    stripe_connect_charges_enabled = false, 
    stripe_connect_payouts_enabled = false, 
    stripe_connect_onboarding_complete = false 
WHERE email = 'harryfrometernal@gmail.com';