-- Add communication preferences and Circle Pro fields to profiles
ALTER TABLE public.profiles 
  ADD COLUMN IF NOT EXISTS can_receive_marketing boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS can_receive_product_updates boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS can_receive_circle_notifications boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS circle_pro_until timestamptz DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS circle_emojis text[] DEFAULT NULL;

-- Create feature_flags table for phased launch control
CREATE TABLE IF NOT EXISTS public.feature_flags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  flag_key text NOT NULL UNIQUE,
  is_enabled boolean NOT NULL DEFAULT false,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;

-- Anyone can read feature flags, only admins can modify
CREATE POLICY "Anyone can read feature flags"
  ON public.feature_flags FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage feature flags"
  ON public.feature_flags FOR ALL
  TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- Insert default feature flags for phased launch
INSERT INTO public.feature_flags (flag_key, is_enabled, description) VALUES
  ('events_directory', false, 'Show public events directory page'),
  ('council_roles', false, 'Enable Council moderator role management'),
  ('circle_pro_purchase', true, 'Allow Circle Pro upgrade purchases'),
  ('founding_membership', true, 'Allow Founding Membership purchases'),
  ('circle_creation', true, 'Allow new circle creation'),
  ('ghl_webhooks', true, 'Fire GoHighLevel automation webhooks')
ON CONFLICT (flag_key) DO NOTHING;

-- Add emojis column to circles table for circle identity emojis
ALTER TABLE public.circles
  ADD COLUMN IF NOT EXISTS emojis text[] DEFAULT NULL;

-- Create trigger for feature_flags updated_at
CREATE TRIGGER update_feature_flags_updated_at
  BEFORE UPDATE ON public.feature_flags
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();