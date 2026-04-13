
-- Table to track daily active minutes per user
CREATE TABLE IF NOT EXISTS public.user_active_time (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  active_date DATE NOT NULL DEFAULT CURRENT_DATE,
  active_minutes INTEGER NOT NULL DEFAULT 0,
  points_awarded INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, active_date)
);

ALTER TABLE public.user_active_time ENABLE ROW LEVEL SECURITY;

-- Users can read their own active time
CREATE POLICY "Users can read own active time"
  ON public.user_active_time FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- RPC to record active minutes and award WIP (1 hour = 1 point)
CREATE OR REPLACE FUNCTION public.record_active_time(p_minutes INTEGER)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_row RECORD;
  v_old_points INTEGER;
  v_new_points INTEGER;
  v_points_delta INTEGER;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('error', 'not_authenticated');
  END IF;

  IF p_minutes <= 0 OR p_minutes > 60 THEN
    RETURN jsonb_build_object('error', 'invalid_minutes');
  END IF;

  -- Upsert active minutes for today
  INSERT INTO public.user_active_time (user_id, active_date, active_minutes, points_awarded)
  VALUES (v_user_id, CURRENT_DATE, p_minutes, 0)
  ON CONFLICT (user_id, active_date)
  DO UPDATE SET
    active_minutes = LEAST(user_active_time.active_minutes + p_minutes, 1440),
    updated_at = now()
  RETURNING * INTO v_row;

  -- Calculate how many total points should have been awarded (1 per 60 min)
  v_new_points := FLOOR(v_row.active_minutes / 60.0)::INTEGER;
  v_old_points := v_row.points_awarded;
  v_points_delta := v_new_points - v_old_points;

  -- Award new points if threshold crossed
  IF v_points_delta > 0 THEN
    UPDATE public.user_active_time
    SET points_awarded = v_new_points
    WHERE id = v_row.id;

    -- Award WIP via existing function
    PERFORM public.award_world_improvement_points(
      v_user_id,
      v_points_delta,
      'active_time',
      v_points_delta || ' WIP earned for ' || v_row.active_minutes || ' min active today'
    );
  END IF;

  RETURN jsonb_build_object(
    'active_minutes_today', v_row.active_minutes + p_minutes,
    'points_today', v_new_points,
    'points_awarded_now', GREATEST(v_points_delta, 0)
  );
END;
$$;
