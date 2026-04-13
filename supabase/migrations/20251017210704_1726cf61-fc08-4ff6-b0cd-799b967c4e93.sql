-- Add referral codes to existing founding members who don't have one
DO $$
DECLARE
  profile_record RECORD;
  new_referral_code TEXT;
  email_prefix TEXT;
  random_suffix TEXT;
BEGIN
  FOR profile_record IN 
    SELECT id, email 
    FROM profiles 
    WHERE is_founding_member = true 
      AND (referral_code IS NULL OR referral_code = '')
  LOOP
    -- Generate referral code from email
    email_prefix := regexp_replace(split_part(profile_record.email, '@', 1), '[^a-zA-Z0-9]', '', 'g');
    email_prefix := lower(email_prefix);
    random_suffix := substr(md5(random()::text), 1, 4);
    new_referral_code := email_prefix || random_suffix;
    
    -- Update profile with referral code and ensure affiliate status
    UPDATE profiles 
    SET 
      referral_code = new_referral_code,
      is_pap_affiliate = true,
      pap_affiliate_id = COALESCE(pap_affiliate_id, email),
      pap_refid = COALESCE(pap_refid, email)
    WHERE id = profile_record.id;
    
    RAISE NOTICE 'Updated profile % with referral code %', profile_record.email, new_referral_code;
  END LOOP;
END $$;