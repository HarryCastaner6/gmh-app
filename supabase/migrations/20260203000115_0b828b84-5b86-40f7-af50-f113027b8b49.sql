-- Clean up data inconsistency: circles with pricing_model='free' should have price_cents=0
UPDATE public.circles 
SET price_cents = 0, updated_at = now()
WHERE pricing_model = 'free' AND price_cents > 0;

-- Also clean up circles with price_cents=0 that don't have pricing_model set
UPDATE public.circles 
SET pricing_model = 'free', updated_at = now()
WHERE price_cents = 0 AND (pricing_model IS NULL OR pricing_model = '');