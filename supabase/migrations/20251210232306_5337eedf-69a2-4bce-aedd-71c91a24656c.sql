-- Add circle_ai_level enum
CREATE TYPE circle_ai_level AS ENUM ('AI_BASIC', 'AI_ENHANCED', 'FULL_CIRCLEBRAIN');

-- Add circle_mode enum
CREATE TYPE circle_mode AS ENUM ('BROADCAST', 'COMMUNITY');

-- Add new columns to circles table
ALTER TABLE public.circles 
ADD COLUMN IF NOT EXISTS ai_level circle_ai_level DEFAULT 'AI_BASIC',
ADD COLUMN IF NOT EXISTS circle_mode circle_mode DEFAULT 'COMMUNITY',
ADD COLUMN IF NOT EXISTS max_ai_calls_per_day integer DEFAULT 10,
ADD COLUMN IF NOT EXISTS max_circles_per_mentor integer DEFAULT 3;

-- Create plan_limits table for centralized configuration
CREATE TABLE IF NOT EXISTS public.plan_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id text UNIQUE NOT NULL,
  plan_name text NOT NULL,
  price_cents integer NOT NULL DEFAULT 0,
  billing_period text NOT NULL DEFAULT 'monthly',
  max_members_per_circle integer NOT NULL DEFAULT 50,
  max_circles_per_mentor integer NOT NULL DEFAULT 1,
  circle_mode circle_mode NOT NULL DEFAULT 'BROADCAST',
  ai_level circle_ai_level NOT NULL DEFAULT 'AI_BASIC',
  max_ai_calls_per_day integer NOT NULL DEFAULT 5,
  max_ai_calls_per_user integer NOT NULL DEFAULT 3,
  message_rate_limit_per_minute integer NOT NULL DEFAULT 10,
  notification_policy text NOT NULL DEFAULT 'batched',
  max_image_size_mb integer NOT NULL DEFAULT 5,
  allow_member_posts boolean NOT NULL DEFAULT false,
  allow_member_images boolean NOT NULL DEFAULT false,
  allow_native_video boolean NOT NULL DEFAULT false,
  description text,
  features jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on plan_limits
ALTER TABLE public.plan_limits ENABLE ROW LEVEL SECURITY;

-- Everyone can view plan limits (public config)
CREATE POLICY "Anyone can view plan limits" ON public.plan_limits
  FOR SELECT USING (true);

-- Only admins can manage plan limits
CREATE POLICY "Admins can manage plan limits" ON public.plan_limits
  FOR ALL USING (is_admin());

-- Insert default plan configurations
INSERT INTO public.plan_limits (
  plan_id, plan_name, price_cents, max_members_per_circle, max_circles_per_mentor,
  circle_mode, ai_level, max_ai_calls_per_day, max_ai_calls_per_user,
  message_rate_limit_per_minute, notification_policy,
  allow_member_posts, allow_member_images, description, features
) VALUES 
(
  'broadcast', 'Broadcast Circle', 1700, 50, 1,
  'BROADCAST', 'AI_BASIC', 5, 2, 10, 'batched',
  false, false,
  'You post, members reply; simple, low-stress broadcast space to start your first group.',
  '{"summaries": "basic", "crossCircle": false, "patternTracking": "light", "proactiveRecommendations": false}'::jsonb
),
(
  'growth', 'Growth Circle', 4700, 150, 3,
  'COMMUNITY', 'AI_ENHANCED', 20, 10, 30, 'realtime',
  true, true,
  'Full community: members can post, richer AI support, built for active small-medium groups.',
  '{"summaries": "rich", "crossCircle": "limited", "patternTracking": "enhanced", "proactiveRecommendations": true, "contentShaping": true}'::jsonb
),
(
  'leadership', 'Leadership Circle', 9700, 500, 5,
  'COMMUNITY', 'FULL_CIRCLEBRAIN', 50, 25, 60, 'realtime',
  true, true,
  'Advanced community with full CircleBrain AI, cross-circle recommendations, and deep analytics.',
  '{"summaries": "unlimited", "crossCircle": "full", "patternTracking": "deep", "proactiveRecommendations": true, "contentShaping": true, "engagementClustering": true}'::jsonb
),
(
  'mastermind', 'Mastermind Circle', 29700, 2000, 10,
  'COMMUNITY', 'FULL_CIRCLEBRAIN', 100, 50, 120, 'realtime',
  true, true,
  'Enterprise-grade circle with unlimited AI, cross-product recommendations, and advanced growth tools.',
  '{"summaries": "unlimited", "crossCircle": "full", "patternTracking": "deep", "proactiveRecommendations": true, "contentShaping": true, "engagementClustering": true, "advancedAnalytics": true}'::jsonb
);

-- Create support_tickets table for user feedback
CREATE TABLE IF NOT EXISTS public.support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  ticket_type text NOT NULL CHECK (ticket_type IN ('Bug', 'Frustration', 'Feature_Request', 'Other')),
  title text NOT NULL,
  description text NOT NULL,
  status text NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'In_Review', 'In_Progress', 'Resolved', 'Wont_Fix')),
  priority text DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent')),
  screenshot_urls text[],
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  resolved_at timestamptz
);

-- Enable RLS on support_tickets
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

-- Users can view their own tickets
CREATE POLICY "Users can view own tickets" ON public.support_tickets
  FOR SELECT USING (auth.uid() = user_id);

-- Users can create tickets
CREATE POLICY "Users can create tickets" ON public.support_tickets
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Admins can view all tickets
CREATE POLICY "Admins can view all tickets" ON public.support_tickets
  FOR SELECT USING (is_admin());

-- Admins can update tickets
CREATE POLICY "Admins can update tickets" ON public.support_tickets
  FOR UPDATE USING (is_admin());

-- Create support_responses table
CREATE TABLE IF NOT EXISTS public.support_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
  responder_id uuid REFERENCES auth.users(id),
  message text NOT NULL,
  is_staff_response boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on support_responses
ALTER TABLE public.support_responses ENABLE ROW LEVEL SECURITY;

-- Users can view responses on their tickets
CREATE POLICY "Users can view responses on own tickets" ON public.support_responses
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.support_tickets 
      WHERE id = support_responses.ticket_id AND user_id = auth.uid()
    )
  );

-- Users can create responses on their tickets
CREATE POLICY "Users can respond to own tickets" ON public.support_responses
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.support_tickets 
      WHERE id = ticket_id AND user_id = auth.uid()
    ) AND is_staff_response = false
  );

-- Admins can view all responses
CREATE POLICY "Admins can view all responses" ON public.support_responses
  FOR SELECT USING (is_admin());

-- Admins can create staff responses
CREATE POLICY "Admins can create staff responses" ON public.support_responses
  FOR INSERT WITH CHECK (is_admin());

-- Create AI usage tracking table
CREATE TABLE IF NOT EXISTS public.circle_ai_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  circle_id uuid NOT NULL REFERENCES public.circles(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id),
  usage_type text NOT NULL CHECK (usage_type IN ('summary', 'recommendation', 'chat', 'pattern_analysis')),
  tokens_used integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  date_bucket date DEFAULT CURRENT_DATE
);

-- Enable RLS
ALTER TABLE public.circle_ai_usage ENABLE ROW LEVEL SECURITY;

-- System can insert AI usage
CREATE POLICY "System can insert AI usage" ON public.circle_ai_usage
  FOR INSERT WITH CHECK (true);

-- Admins can view all AI usage
CREATE POLICY "Admins can view AI usage" ON public.circle_ai_usage
  FOR SELECT USING (is_admin());

-- Guide can view their circle's AI usage
CREATE POLICY "Guides can view circle AI usage" ON public.circle_ai_usage
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.circles
      WHERE id = circle_ai_usage.circle_id AND guide_id = auth.uid()
    )
  );

-- Add source attribution columns to lumina_recommendations
ALTER TABLE public.lumina_recommendations
ADD COLUMN IF NOT EXISTS source_type text DEFAULT 'LUMINA_RECOMMENDATION',
ADD COLUMN IF NOT EXISTS explanation text,
ADD COLUMN IF NOT EXISTS attributed_mentor_id uuid REFERENCES public.profiles(id);

-- Create mentor_referrals table for non-Lumina invites
CREATE TABLE IF NOT EXISTS public.mentor_referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  inviting_mentor_id uuid NOT NULL REFERENCES public.profiles(id),
  invited_user_id uuid REFERENCES auth.users(id),
  invited_via_circle_id uuid REFERENCES public.circles(id),
  invite_code text,
  invited_at timestamptz DEFAULT now(),
  converted_at timestamptz,
  conversion_type text,
  conversion_value_cents integer DEFAULT 0,
  attribution_window_days integer DEFAULT 90,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'converted', 'expired'))
);

-- Enable RLS
ALTER TABLE public.mentor_referrals ENABLE ROW LEVEL SECURITY;

-- Mentors can view their referrals
CREATE POLICY "Mentors can view own referrals" ON public.mentor_referrals
  FOR SELECT USING (inviting_mentor_id = auth.uid());

-- System can insert referrals
CREATE POLICY "System can insert referrals" ON public.mentor_referrals
  FOR INSERT WITH CHECK (true);

-- System can update referrals
CREATE POLICY "System can update referrals" ON public.mentor_referrals
  FOR UPDATE USING (true);

-- Admins can view all referrals
CREATE POLICY "Admins can view all referrals" ON public.mentor_referrals
  FOR SELECT USING (is_admin());

-- Create commission_profiles table for configurable commission rules
CREATE TABLE IF NOT EXISTS public.commission_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id uuid REFERENCES public.profiles(id),
  product_id uuid,
  product_type text CHECK (product_type IN ('circle', 'micro_course', 'service', 'membership')),
  commission_rate numeric(5,4) NOT NULL DEFAULT 0.10,
  commission_type text DEFAULT 'percentage' CHECK (commission_type IN ('percentage', 'fixed')),
  applies_to_recurring boolean DEFAULT true,
  attribution_window_days integer DEFAULT 90,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.commission_profiles ENABLE ROW LEVEL SECURITY;

-- Everyone can view commission profiles
CREATE POLICY "Anyone can view commission profiles" ON public.commission_profiles
  FOR SELECT USING (true);

-- Admins can manage commission profiles
CREATE POLICY "Admins can manage commission profiles" ON public.commission_profiles
  FOR ALL USING (is_admin());

-- Update existing circles with AI level and mode based on tier
UPDATE public.circles SET
  ai_level = CASE 
    WHEN tier = 'broadcast' THEN 'AI_BASIC'::circle_ai_level
    WHEN tier = 'growth' THEN 'AI_ENHANCED'::circle_ai_level
    ELSE 'FULL_CIRCLEBRAIN'::circle_ai_level
  END,
  circle_mode = CASE 
    WHEN tier = 'broadcast' THEN 'BROADCAST'::circle_mode
    ELSE 'COMMUNITY'::circle_mode
  END;

-- Create function to sync circle settings from plan
CREATE OR REPLACE FUNCTION public.sync_circle_from_plan()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  plan_config RECORD;
BEGIN
  -- Get plan config based on tier
  SELECT * INTO plan_config FROM public.plan_limits WHERE plan_id = NEW.tier;
  
  IF FOUND THEN
    NEW.ai_level := plan_config.ai_level;
    NEW.circle_mode := plan_config.circle_mode;
    NEW.max_ai_calls_per_day := plan_config.max_ai_calls_per_day;
    NEW.max_members := plan_config.max_members_per_circle;
    NEW.upload_settings := jsonb_build_object(
      'maxImageSizeMB', plan_config.max_image_size_mb,
      'allowMemberPosts', plan_config.allow_member_posts,
      'allowMemberImages', plan_config.allow_member_images
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for syncing circle from plan
DROP TRIGGER IF EXISTS sync_circle_from_plan_trigger ON public.circles;
CREATE TRIGGER sync_circle_from_plan_trigger
  BEFORE INSERT OR UPDATE OF tier ON public.circles
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_circle_from_plan();

-- Create function to check AI usage limits
CREATE OR REPLACE FUNCTION public.check_ai_usage_limit(
  p_circle_id uuid,
  p_user_id uuid,
  p_usage_type text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_circle RECORD;
  v_plan RECORD;
  v_circle_usage_today integer;
  v_user_usage_today integer;
BEGIN
  -- Get circle details
  SELECT * INTO v_circle FROM public.circles WHERE id = p_circle_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('allowed', false, 'reason', 'Circle not found');
  END IF;
  
  -- Get plan limits
  SELECT * INTO v_plan FROM public.plan_limits WHERE plan_id = v_circle.tier;
  IF NOT FOUND THEN
    v_plan := NULL;
  END IF;
  
  -- Count today's usage for this circle
  SELECT COUNT(*) INTO v_circle_usage_today
  FROM public.circle_ai_usage
  WHERE circle_id = p_circle_id AND date_bucket = CURRENT_DATE;
  
  -- Count today's usage for this user in this circle
  SELECT COUNT(*) INTO v_user_usage_today
  FROM public.circle_ai_usage
  WHERE circle_id = p_circle_id AND user_id = p_user_id AND date_bucket = CURRENT_DATE;
  
  -- Check limits
  IF v_plan IS NOT NULL THEN
    IF v_circle_usage_today >= v_plan.max_ai_calls_per_day THEN
      RETURN jsonb_build_object(
        'allowed', false,
        'reason', 'Circle has reached daily AI limit',
        'limit', v_plan.max_ai_calls_per_day,
        'used', v_circle_usage_today
      );
    END IF;
    
    IF v_user_usage_today >= v_plan.max_ai_calls_per_user THEN
      RETURN jsonb_build_object(
        'allowed', false,
        'reason', 'You have reached your daily AI limit for this circle',
        'limit', v_plan.max_ai_calls_per_user,
        'used', v_user_usage_today
      );
    END IF;
  END IF;
  
  RETURN jsonb_build_object(
    'allowed', true,
    'circle_usage_today', v_circle_usage_today,
    'user_usage_today', v_user_usage_today,
    'circle_limit', COALESCE(v_plan.max_ai_calls_per_day, 10),
    'user_limit', COALESCE(v_plan.max_ai_calls_per_user, 5)
  );
END;
$$;