-- Reset test account for onboarding testing
UPDATE profiles 
SET has_completed_onboarding = false, bio = null, phone = null, city = null, country = null 
WHERE email = 'harryfrometernal@gmail.com';