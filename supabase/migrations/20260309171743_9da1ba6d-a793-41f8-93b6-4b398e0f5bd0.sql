CREATE OR REPLACE FUNCTION public.update_transaction_fee_on_plan_change()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  IF NEW.subscription_plan = 'free' THEN
    NEW.transaction_fee_percentage := 7.00;
    NEW.can_monetize_circles := false;
  ELSIF NEW.subscription_plan = 'starter' THEN
    NEW.transaction_fee_percentage := 7.00;
    NEW.can_monetize_circles := true;
  ELSIF NEW.subscription_plan = 'pro' THEN
    NEW.transaction_fee_percentage := 2.70;
    NEW.can_monetize_circles := true;
  ELSIF NEW.subscription_plan = 'founding_member' THEN
    NEW.transaction_fee_percentage := 2.70;
    NEW.can_monetize_circles := true;
    NEW.storage_limit_bytes := NULL;
  END IF;
  
  NEW.updated_at := now();
  RETURN NEW;
END;
$function$;