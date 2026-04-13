-- Fix search_path for the trigger function
CREATE OR REPLACE FUNCTION public.create_default_circle_brain()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.circle_brain_config (circle_id, created_by, key_topics)
  VALUES (NEW.id, NEW.guide_id, ARRAY[NEW.topic]);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;