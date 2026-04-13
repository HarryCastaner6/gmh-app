-- =====================================================
-- FREEMIUM PRICING MODEL MIGRATION
-- Phase 1: Database Schema Foundation
-- =====================================================

-- Create enum for new account subscription plans
CREATE TYPE public.subscription_plan AS ENUM ('free', 'starter', 'pro', 'founding_member');

-- Add new columns to profiles table for freemium model
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS subscription_plan public.subscription_plan DEFAULT 'free',
ADD COLUMN IF NOT EXISTS transaction_fee_percentage DECIMAL(5,2) DEFAULT 9.00,
ADD COLUMN IF NOT EXISTS founding_member_number INTEGER,
ADD COLUMN IF NOT EXISTS founding_member_wave INTEGER,
ADD COLUMN IF NOT EXISTS storage_used_bytes BIGINT DEFAULT 0,
ADD COLUMN IF NOT EXISTS storage_limit_bytes BIGINT DEFAULT 5368709120, -- 5GB default in bytes
ADD COLUMN IF NOT EXISTS can_monetize_circles BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS subscription_started_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS subscription_stripe_id TEXT,
ADD COLUMN IF NOT EXISTS subscription_current_period_end TIMESTAMP WITH TIME ZONE;

-- Add comment explaining storage for founding members (unlimited)
COMMENT ON COLUMN public.profiles.storage_limit_bytes IS 'Storage limit in bytes. NULL means unlimited (founding members)';

-- Create table for tracking individual feature subscriptions (à la carte)
CREATE TABLE public.feature_subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  feature_name TEXT NOT NULL,
  feature_price_cents INTEGER NOT NULL,
  billing_cycle TEXT NOT NULL DEFAULT 'monthly' CHECK (billing_cycle IN ('monthly', 'yearly')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'past_due', 'trialing')),
  stripe_subscription_id TEXT,
  stripe_price_id TEXT,
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  current_period_end TIMESTAMP WITH TIME ZONE,
  cancelled_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, feature_name)
);

-- Enable RLS on feature_subscriptions
ALTER TABLE public.feature_subscriptions ENABLE ROW LEVEL SECURITY;

-- Users can view their own feature subscriptions
CREATE POLICY "Users can view their own feature subscriptions" 
ON public.feature_subscriptions FOR SELECT 
USING (auth.uid() = user_id);

-- Users can manage their own feature subscriptions
CREATE POLICY "Users can manage their own feature subscriptions" 
ON public.feature_subscriptions FOR ALL 
USING (auth.uid() = user_id);

-- Create table for circle membership transactions (payment splits)
CREATE TABLE public.circle_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  mentor_id UUID NOT NULL REFERENCES auth.users(id),
  finder_id UUID NOT NULL REFERENCES auth.users(id),
  circle_id UUID NOT NULL REFERENCES public.circles(id) ON DELETE CASCADE,
  gross_amount_cents INTEGER NOT NULL,
  platform_fee_percentage DECIMAL(5,2) NOT NULL,
  platform_fee_cents INTEGER NOT NULL,
  mentor_payout_cents INTEGER NOT NULL,
  stripe_payment_intent_id TEXT,
  stripe_transfer_id TEXT,
  payout_status TEXT NOT NULL DEFAULT 'pending' CHECK (payout_status IN ('pending', 'processing', 'completed', 'failed')),
  transaction_type TEXT NOT NULL DEFAULT 'subscription' CHECK (transaction_type IN ('subscription', 'one_time')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on circle_transactions
ALTER TABLE public.circle_transactions ENABLE ROW LEVEL SECURITY;

-- Mentors can view their received transactions
CREATE POLICY "Mentors can view their transactions" 
ON public.circle_transactions FOR SELECT 
USING (auth.uid() = mentor_id);

-- Finders can view their sent transactions
CREATE POLICY "Finders can view their transactions" 
ON public.circle_transactions FOR SELECT 
USING (auth.uid() = finder_id);

-- Create table for digital products marketplace
CREATE TABLE public.digital_products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  mentor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price_cents INTEGER NOT NULL,
  product_type TEXT NOT NULL CHECK (product_type IN ('course', 'ebook', 'template', 'service', 'event', 'coaching', 'other')),
  file_url TEXT,
  thumbnail_url TEXT,
  is_active BOOLEAN DEFAULT true,
  download_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on digital_products
ALTER TABLE public.digital_products ENABLE ROW LEVEL SECURITY;

-- Anyone can view active products
CREATE POLICY "Anyone can view active products" 
ON public.digital_products FOR SELECT 
USING (is_active = true);

-- Mentors can manage their own products
CREATE POLICY "Mentors can manage their products" 
ON public.digital_products FOR ALL 
USING (auth.uid() = mentor_id);

-- Create table for digital product sales
CREATE TABLE public.product_sales (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES public.digital_products(id) ON DELETE CASCADE,
  buyer_id UUID NOT NULL REFERENCES auth.users(id),
  mentor_id UUID NOT NULL REFERENCES auth.users(id),
  sale_amount_cents INTEGER NOT NULL,
  platform_commission_cents INTEGER NOT NULL, -- 7% commission
  mentor_payout_cents INTEGER NOT NULL,
  stripe_payment_intent_id TEXT,
  stripe_transfer_id TEXT,
  payout_status TEXT NOT NULL DEFAULT 'pending' CHECK (payout_status IN ('pending', 'processing', 'completed', 'failed')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on product_sales
ALTER TABLE public.product_sales ENABLE ROW LEVEL SECURITY;

-- Buyers can view their purchases
CREATE POLICY "Buyers can view their purchases" 
ON public.product_sales FOR SELECT 
USING (auth.uid() = buyer_id);

-- Mentors can view their sales
CREATE POLICY "Mentors can view their sales" 
ON public.product_sales FOR SELECT 
USING (auth.uid() = mentor_id);

-- Create table for available à la carte features
CREATE TABLE public.available_features (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  feature_key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  monthly_price_cents INTEGER NOT NULL,
  yearly_price_cents INTEGER,
  stripe_monthly_price_id TEXT,
  stripe_yearly_price_id TEXT,
  category TEXT NOT NULL DEFAULT 'general',
  is_active BOOLEAN DEFAULT true,
  is_founding_member_included BOOLEAN DEFAULT true, -- Founding members get it free
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on available_features
ALTER TABLE public.available_features ENABLE ROW LEVEL SECURITY;

-- Anyone can view active features
CREATE POLICY "Anyone can view available features" 
ON public.available_features FOR SELECT 
USING (is_active = true);

-- Insert default à la carte features
INSERT INTO public.available_features (feature_key, name, description, monthly_price_cents, category, sort_order) VALUES
('vanity_url', 'Custom Vanity URL', 'Get your own custom URL like findyourmentor.com/yourname', 500, 'branding', 1),
('website_builder', 'Mentor Website Builder', 'Build a beautiful personal mentor website', 1500, 'branding', 2),
('advanced_analytics', 'Advanced Analytics Dashboard', 'Deep insights into your mentorship performance', 1000, 'analytics', 3),
('custom_branding', 'Custom Branding Options', 'White-label your circles with your own branding', 2000, 'branding', 4),
('email_marketing', 'Email Marketing Tools', 'Send newsletters and updates to your members', 1500, 'marketing', 5),
('scheduling_integration', 'Scheduling Integration', 'Connect with Calendly, Google Calendar, and more', 800, 'integrations', 6),
('video_hosting', 'Video Hosting & Storage', 'Host and stream videos directly on the platform', 2500, 'content', 7),
('priority_support', 'Priority Support', '24-hour response time and dedicated support', 1000, 'support', 8),
('white_label', 'White-Label Options', 'Remove all Find Your Mentor branding', 5000, 'branding', 9),
('advanced_seo', 'Advanced SEO Tools', 'Optimize your content for search engines', 1000, 'marketing', 10),
('ai_recommendations', 'AI-Powered Recommendations', 'Get highlighted in AI-powered mentor matching', 2000, 'visibility', 11);

-- Create storage tiers table
CREATE TABLE public.storage_tiers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  storage_bytes BIGINT NOT NULL,
  monthly_price_cents INTEGER NOT NULL,
  stripe_price_id TEXT,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on storage_tiers
ALTER TABLE public.storage_tiers ENABLE ROW LEVEL SECURITY;

-- Anyone can view storage tiers
CREATE POLICY "Anyone can view storage tiers" 
ON public.storage_tiers FOR SELECT 
USING (is_active = true);

-- Insert storage tier options
INSERT INTO public.storage_tiers (name, storage_bytes, monthly_price_cents, sort_order) VALUES
('Free', 5368709120, 0, 0), -- 5GB
('Basic', 10737418240, 500, 1), -- 10GB
('Standard', 53687091200, 1500, 2), -- 50GB
('Professional', 107374182400, 2500, 3), -- 100GB
('Enterprise', 536870912000, 5000, 4); -- 500GB

-- Add monetization columns to circles table
ALTER TABLE public.circles 
ADD COLUMN IF NOT EXISTS is_monetized BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS requires_stripe_connect BOOLEAN DEFAULT false;

-- Create index for efficient transaction queries
CREATE INDEX idx_circle_transactions_mentor_id ON public.circle_transactions(mentor_id);
CREATE INDEX idx_circle_transactions_finder_id ON public.circle_transactions(finder_id);
CREATE INDEX idx_circle_transactions_circle_id ON public.circle_transactions(circle_id);
CREATE INDEX idx_circle_transactions_created_at ON public.circle_transactions(created_at DESC);

CREATE INDEX idx_product_sales_mentor_id ON public.product_sales(mentor_id);
CREATE INDEX idx_product_sales_buyer_id ON public.product_sales(buyer_id);

CREATE INDEX idx_feature_subscriptions_user_id ON public.feature_subscriptions(user_id);

-- Create function to update transaction fee based on subscription plan
CREATE OR REPLACE FUNCTION public.update_transaction_fee_on_plan_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Set transaction fee based on plan
  IF NEW.subscription_plan = 'free' THEN
    NEW.transaction_fee_percentage := 9.00;
    NEW.can_monetize_circles := false;
  ELSIF NEW.subscription_plan = 'starter' THEN
    NEW.transaction_fee_percentage := 9.00;
    NEW.can_monetize_circles := true;
  ELSIF NEW.subscription_plan = 'pro' THEN
    NEW.transaction_fee_percentage := 2.70;
    NEW.can_monetize_circles := true;
  ELSIF NEW.subscription_plan = 'founding_member' THEN
    NEW.transaction_fee_percentage := 2.70;
    NEW.can_monetize_circles := true;
    NEW.storage_limit_bytes := NULL; -- Unlimited storage
  END IF;
  
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for automatic fee updates
DROP TRIGGER IF EXISTS trigger_update_transaction_fee ON public.profiles;
CREATE TRIGGER trigger_update_transaction_fee
  BEFORE UPDATE OF subscription_plan ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_transaction_fee_on_plan_change();

-- Create function to assign founding member number/wave
CREATE OR REPLACE FUNCTION public.assign_founding_member_badge()
RETURNS TRIGGER AS $$
DECLARE
  current_founding_count INTEGER;
BEGIN
  -- Only process if becoming a founding member
  IF NEW.subscription_plan = 'founding_member' AND 
     (OLD.subscription_plan IS NULL OR OLD.subscription_plan != 'founding_member') THEN
    
    -- Count existing founding members
    SELECT COUNT(*) INTO current_founding_count 
    FROM public.profiles 
    WHERE subscription_plan = 'founding_member';
    
    -- First 100 get numbered badges
    IF current_founding_count < 100 THEN
      NEW.founding_member_number := current_founding_count + 1;
      NEW.founding_member_wave := NULL;
    ELSE
      -- Assign wave based on count
      NEW.founding_member_number := NULL;
      NEW.founding_member_wave := CASE
        WHEN current_founding_count < 1000 THEN 1
        WHEN current_founding_count < 2000 THEN 2
        WHEN current_founding_count < 3000 THEN 3
        WHEN current_founding_count < 4000 THEN 4
        ELSE 5
      END;
    END IF;
    
    -- Also set legacy founding member flag for compatibility
    NEW.is_founding_member := true;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for founding member badge assignment
DROP TRIGGER IF EXISTS trigger_assign_founding_member_badge ON public.profiles;
CREATE TRIGGER trigger_assign_founding_member_badge
  BEFORE UPDATE OF subscription_plan ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.assign_founding_member_badge();