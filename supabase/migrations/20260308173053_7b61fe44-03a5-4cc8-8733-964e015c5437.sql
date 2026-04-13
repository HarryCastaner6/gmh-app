-- Track unique mentor profile views (deduplicated per mentor + viewer + day)
CREATE TABLE IF NOT EXISTS public.mentor_profile_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  viewer_profile_id UUID NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
  viewer_key TEXT NOT NULL,
  viewed_on DATE NOT NULL DEFAULT CURRENT_DATE,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.mentor_profile_views ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_mentor_profile_views_mentor_id
  ON public.mentor_profile_views (mentor_id);

CREATE INDEX IF NOT EXISTS idx_mentor_profile_views_viewed_on
  ON public.mentor_profile_views (viewed_on DESC);

CREATE UNIQUE INDEX IF NOT EXISTS ux_mentor_profile_views_daily
  ON public.mentor_profile_views (mentor_id, viewer_key, viewed_on);

-- Public-safe tracking function (no direct table access needed)
CREATE OR REPLACE FUNCTION public.track_public_mentor_view(
  p_mentor_id UUID,
  p_viewer_key TEXT DEFAULT NULL,
  p_viewer_profile_id UUID DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_key TEXT;
BEGIN
  IF p_mentor_id IS NULL THEN
    RETURN;
  END IF;

  -- Only track views for valid mentor profiles
  IF NOT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = p_mentor_id
      AND p.is_mentor = true
  ) THEN
    RETURN;
  END IF;

  -- Do not count self-views
  IF p_viewer_profile_id IS NOT NULL AND p_viewer_profile_id = p_mentor_id THEN
    RETURN;
  END IF;

  v_key := NULLIF(trim(p_viewer_key), '');

  IF v_key IS NULL THEN
    IF p_viewer_profile_id IS NOT NULL THEN
      v_key := 'user_' || p_viewer_profile_id::text;
    ELSE
      v_key := 'anon_' || substr(md5(gen_random_uuid()::text), 1, 24);
    END IF;
  END IF;

  INSERT INTO public.mentor_profile_views (
    mentor_id,
    viewer_profile_id,
    viewer_key,
    viewed_on
  )
  VALUES (
    p_mentor_id,
    p_viewer_profile_id,
    left(v_key, 120),
    CURRENT_DATE
  )
  ON CONFLICT (mentor_id, viewer_key, viewed_on)
  DO UPDATE SET
    viewed_at = now(),
    viewer_profile_id = COALESCE(EXCLUDED.viewer_profile_id, public.mentor_profile_views.viewer_profile_id);
END;
$$;

-- Aggregated public stats for mentor profile headers
CREATE OR REPLACE FUNCTION public.get_public_mentor_stats(p_mentor_id UUID)
RETURNS TABLE (
  rating NUMERIC,
  response_rate INTEGER,
  profile_views INTEGER,
  impact_score INTEGER
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rating NUMERIC := 0;
  v_inbound INTEGER := 0;
  v_responded INTEGER := 0;
  v_response_rate INTEGER := 100;
  v_profile_views INTEGER := 0;
  v_completed_sessions INTEGER := 0;
BEGIN
  IF p_mentor_id IS NULL THEN
    RETURN QUERY SELECT 0::NUMERIC, 0::INTEGER, 0::INTEGER, 0::INTEGER;
    RETURN;
  END IF;

  -- Rating from real feedback; fallback to profile rating
  SELECT round(avg(sf.rating)::numeric, 1)
  INTO v_rating
  FROM public.mentorship_sessions ms
  JOIN public.session_feedback sf ON sf.session_id = ms.id
  WHERE ms.mentor_id = p_mentor_id;

  IF v_rating IS NULL THEN
    SELECT COALESCE(round(p.mentor_rating::numeric, 1), 0)
    INTO v_rating
    FROM public.profiles p
    WHERE p.id = p_mentor_id;
  END IF;

  -- Root inbound mentor messages
  SELECT count(*)
  INTO v_inbound
  FROM public.mentor_contact_messages m
  WHERE m.mentor_id = p_mentor_id
    AND m.reply_to_id IS NULL
    AND m.sender_id <> p_mentor_id;

  -- Inbound messages that received at least one mentor reply
  SELECT count(*)
  INTO v_responded
  FROM public.mentor_contact_messages m
  WHERE m.mentor_id = p_mentor_id
    AND m.reply_to_id IS NULL
    AND m.sender_id <> p_mentor_id
    AND EXISTS (
      SELECT 1
      FROM public.mentor_contact_messages r
      WHERE r.reply_to_id = m.id
        AND r.sender_id = p_mentor_id
    );

  IF v_inbound = 0 THEN
    v_response_rate := 100;
  ELSE
    v_response_rate := round((v_responded::numeric / v_inbound::numeric) * 100)::INTEGER;
  END IF;

  -- Total tracked profile views
  SELECT count(*)
  INTO v_profile_views
  FROM public.mentor_profile_views pv
  WHERE pv.mentor_id = p_mentor_id;

  -- Completed sessions as impact input
  SELECT count(*)
  INTO v_completed_sessions
  FROM public.mentorship_sessions ms
  WHERE ms.mentor_id = p_mentor_id
    AND ms.status = 'completed';

  RETURN QUERY
  SELECT
    COALESCE(v_rating, 0),
    GREATEST(0, LEAST(100, COALESCE(v_response_rate, 0))),
    COALESCE(v_profile_views, 0),
    GREATEST(0, (COALESCE(v_completed_sessions, 0) * 12) + (COALESCE(v_profile_views, 0) * 2) + COALESCE(v_response_rate, 0));
END;
$$;

GRANT EXECUTE ON FUNCTION public.track_public_mentor_view(UUID, TEXT, UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_mentor_stats(UUID) TO anon, authenticated;