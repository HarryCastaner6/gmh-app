-- Create table to track AI-driven recommendations and attributions
CREATE TABLE public.lumina_recommendations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  circle_id UUID REFERENCES public.circles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  recommendation_type TEXT NOT NULL, -- 'circle', 'content', 'event', 'mentor'
  recommended_item_id UUID NOT NULL,
  recommended_item_type TEXT NOT NULL,
  source_mentor_id UUID, -- Mentor who originally invited the user (for commission)
  context TEXT, -- Why it was recommended
  was_clicked BOOLEAN DEFAULT false,
  was_converted BOOLEAN DEFAULT false,
  conversion_value_cents INTEGER DEFAULT 0,
  commission_earned_cents INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  clicked_at TIMESTAMP WITH TIME ZONE,
  converted_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS
ALTER TABLE public.lumina_recommendations ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their own recommendations"
  ON public.lumina_recommendations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Mentors can view recommendations in their circles"
  ON public.lumina_recommendations FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM circles WHERE circles.id = lumina_recommendations.circle_id 
    AND circles.guide_id = auth.uid()
  ));

CREATE POLICY "System can insert recommendations"
  ON public.lumina_recommendations FOR INSERT
  WITH CHECK (true);

CREATE POLICY "System can update recommendations"
  ON public.lumina_recommendations FOR UPDATE
  USING (true);

CREATE POLICY "Admins can manage all recommendations"
  ON public.lumina_recommendations FOR ALL
  USING (is_admin());

-- Create index for performance
CREATE INDEX idx_lumina_recommendations_user ON public.lumina_recommendations(user_id);
CREATE INDEX idx_lumina_recommendations_circle ON public.lumina_recommendations(circle_id);
CREATE INDEX idx_lumina_recommendations_source_mentor ON public.lumina_recommendations(source_mentor_id);

-- Function to calculate commission when a recommendation converts
CREATE OR REPLACE FUNCTION public.process_lumina_recommendation_commission()
RETURNS TRIGGER AS $$
DECLARE
  commission_rate DECIMAL(5,4) := 0.10; -- 10% default commission
  mentor_membership_type TEXT;
BEGIN
  -- Only process when conversion happens
  IF NEW.was_converted = true AND OLD.was_converted = false AND NEW.source_mentor_id IS NOT NULL THEN
    -- Check mentor's membership type for commission rate
    SELECT m.membership_type INTO mentor_membership_type
    FROM public.memberships m
    WHERE m.user_id = NEW.source_mentor_id
    ORDER BY m.purchased_at DESC
    LIMIT 1;
    
    -- Founding members get 20%, regular get 10%
    IF mentor_membership_type = 'founding' THEN
      commission_rate := 0.20;
    END IF;
    
    -- Calculate commission
    NEW.commission_earned_cents := (NEW.conversion_value_cents * commission_rate)::INTEGER;
    
    -- Create affiliate commission record
    INSERT INTO public.affiliate_commissions (
      affiliate_user_id,
      membership_id,
      commission_type,
      commission_rate,
      commission_amount_cents,
      status
    ) VALUES (
      NEW.source_mentor_id,
      NEW.id, -- Using recommendation ID as reference
      'lumina_referral',
      commission_rate,
      NEW.commission_earned_cents,
      'pending'
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger
CREATE TRIGGER process_lumina_commission_trigger
  BEFORE UPDATE ON public.lumina_recommendations
  FOR EACH ROW
  EXECUTE FUNCTION public.process_lumina_recommendation_commission();