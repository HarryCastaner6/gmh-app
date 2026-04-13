-- Fix the session completed trigger function to not reference non-existent rating column
CREATE OR REPLACE FUNCTION public.log_session_completed_event()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.status != 'completed' AND NEW.status = 'completed' THEN
    -- Log for mentee
    INSERT INTO analytics_events (user_id, event_type, role, event_data, created_at)
    VALUES (
      NEW.mentee_id, 
      'session_completed', 
      'mentee',
      jsonb_build_object('session_id', NEW.id, 'mentor_id', NEW.mentor_id, 'duration_minutes', NEW.duration_minutes), 
      NOW()
    );
    -- Log for mentor
    INSERT INTO analytics_events (user_id, event_type, role, event_data, created_at)
    VALUES (
      NEW.mentor_id, 
      'session_completed', 
      'mentor',
      jsonb_build_object('session_id', NEW.id, 'mentee_id', NEW.mentee_id, 'duration_minutes', NEW.duration_minutes), 
      NOW()
    );
  END IF;
  RETURN NEW;
END;
$$;