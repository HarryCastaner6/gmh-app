-- Create trigger functions for automatic CDP event logging

-- Function to log signup events when a profile is created
CREATE OR REPLACE FUNCTION public.log_signup_event()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO analytics_events (
    user_id,
    event_type,
    role,
    event_data,
    created_at
  ) VALUES (
    NEW.id,
    'signup_completed',
    CASE 
      WHEN NEW.is_mentor = true THEN 'mentor'
      ELSE 'mentee'
    END,
    jsonb_build_object(
      'full_name', NEW.full_name,
      'is_founding_member', COALESCE(NEW.is_founding_member, false),
      'signup_source', 'profile_created'
    ),
    NEW.created_at
  );
  RETURN NEW;
END;
$$;

-- Function to log profile completion events
CREATE OR REPLACE FUNCTION public.log_profile_completed_event()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (OLD.bio IS NULL OR OLD.bio = '') AND (NEW.bio IS NOT NULL AND NEW.bio != '') THEN
    INSERT INTO analytics_events (user_id, event_type, role, event_data, created_at)
    VALUES (NEW.id, 'profile_completed',
      CASE WHEN NEW.is_mentor = true THEN 'mentor' ELSE 'mentee' END,
      jsonb_build_object('has_bio', true, 'has_avatar', NEW.avatar_url IS NOT NULL), NOW());
  END IF;
  RETURN NEW;
END;
$$;

-- Function to log match events
CREATE OR REPLACE FUNCTION public.log_match_event()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO analytics_events (user_id, event_type, role, event_data, created_at)
  VALUES (NEW.finder_id, 'matched', 'mentee',
    jsonb_build_object('match_id', NEW.id, 'mentor_id', NEW.mentor_id), NEW.created_at);
  INSERT INTO analytics_events (user_id, event_type, role, event_data, created_at)
  VALUES (NEW.mentor_id, 'matched', 'mentor',
    jsonb_build_object('match_id', NEW.id, 'mentee_id', NEW.finder_id), NEW.created_at);
  RETURN NEW;
END;
$$;

-- Function to log session booked events
CREATE OR REPLACE FUNCTION public.log_session_booked_event()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO analytics_events (user_id, event_type, role, event_data, created_at)
  VALUES (NEW.mentee_id, 'session_booked', 'mentee',
    jsonb_build_object('session_id', NEW.id, 'mentor_id', NEW.mentor_id), NEW.created_at);
  INSERT INTO analytics_events (user_id, event_type, role, event_data, created_at)
  VALUES (NEW.mentor_id, 'session_booked', 'mentor',
    jsonb_build_object('session_id', NEW.id, 'mentee_id', NEW.mentee_id), NEW.created_at);
  RETURN NEW;
END;
$$;

-- Function to log session completed events
CREATE OR REPLACE FUNCTION public.log_session_completed_event()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.status != 'completed' AND NEW.status = 'completed' THEN
    INSERT INTO analytics_events (user_id, event_type, role, event_data, created_at)
    VALUES (NEW.mentee_id, 'session_completed', 'mentee',
      jsonb_build_object('session_id', NEW.id, 'mentor_id', NEW.mentor_id, 'rating', NEW.rating), NOW());
    INSERT INTO analytics_events (user_id, event_type, role, event_data, created_at)
    VALUES (NEW.mentor_id, 'session_completed', 'mentor',
      jsonb_build_object('session_id', NEW.id, 'mentee_id', NEW.mentee_id), NOW());
  END IF;
  RETURN NEW;
END;
$$;

-- Function to log membership purchase events
CREATE OR REPLACE FUNCTION public.log_membership_event()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO analytics_events (user_id, event_type, role, event_data, created_at)
  VALUES (NEW.user_id, 'purchase', 'mentee',
    jsonb_build_object('membership_id', NEW.id, 'membership_type', NEW.membership_type, 'amount_cents', NEW.purchase_price_cents), NEW.created_at);
  RETURN NEW;
END;
$$;

-- Function to log churn events
CREATE OR REPLACE FUNCTION public.log_churn_event()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.status = 'active' AND NEW.status IN ('cancelled', 'inactive') THEN
    INSERT INTO analytics_events (user_id, event_type, role, event_data, created_at)
    VALUES (NEW.user_id, 'churned', 'mentee',
      jsonb_build_object('membership_id', NEW.id, 'previous_status', OLD.status, 'new_status', NEW.status), NOW());
  END IF;
  RETURN NEW;
END;
$$;

-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS trg_log_signup_event ON profiles;
DROP TRIGGER IF EXISTS trg_log_profile_completed ON profiles;
DROP TRIGGER IF EXISTS trg_log_match_event ON mentor_matches;
DROP TRIGGER IF EXISTS trg_log_session_booked ON mentorship_sessions;
DROP TRIGGER IF EXISTS trg_log_session_completed ON mentorship_sessions;
DROP TRIGGER IF EXISTS trg_log_membership_event ON memberships;
DROP TRIGGER IF EXISTS trg_log_churn_event ON memberships;

-- Create triggers
CREATE TRIGGER trg_log_signup_event AFTER INSERT ON profiles FOR EACH ROW EXECUTE FUNCTION log_signup_event();
CREATE TRIGGER trg_log_profile_completed AFTER UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION log_profile_completed_event();
CREATE TRIGGER trg_log_match_event AFTER INSERT ON mentor_matches FOR EACH ROW EXECUTE FUNCTION log_match_event();
CREATE TRIGGER trg_log_session_booked AFTER INSERT ON mentorship_sessions FOR EACH ROW EXECUTE FUNCTION log_session_booked_event();
CREATE TRIGGER trg_log_session_completed AFTER UPDATE ON mentorship_sessions FOR EACH ROW EXECUTE FUNCTION log_session_completed_event();
CREATE TRIGGER trg_log_membership_event AFTER INSERT ON memberships FOR EACH ROW EXECUTE FUNCTION log_membership_event();
CREATE TRIGGER trg_log_churn_event AFTER UPDATE ON memberships FOR EACH ROW EXECUTE FUNCTION log_churn_event();