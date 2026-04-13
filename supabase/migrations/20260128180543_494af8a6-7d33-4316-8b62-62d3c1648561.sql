-- Backfill analytics_events with historical data from existing tables
-- Only insert for users that exist in auth.users

-- Backfill signup_completed events from existing profiles (only valid users)
INSERT INTO analytics_events (user_id, event_type, role, event_data, created_at)
SELECT 
  p.id,
  'signup_completed',
  CASE WHEN p.is_mentor = true THEN 'mentor' ELSE 'mentee' END,
  jsonb_build_object('full_name', p.full_name, 'is_founding_member', COALESCE(p.is_founding_member, false), 'backfilled', true),
  p.created_at
FROM profiles p
INNER JOIN auth.users u ON u.id = p.id
WHERE NOT EXISTS (
  SELECT 1 FROM analytics_events ae 
  WHERE ae.user_id = p.id AND ae.event_type = 'signup_completed'
);

-- Backfill profile_completed events (profiles with bio, only valid users)
INSERT INTO analytics_events (user_id, event_type, role, event_data, created_at)
SELECT 
  p.id,
  'profile_completed',
  CASE WHEN p.is_mentor = true THEN 'mentor' ELSE 'mentee' END,
  jsonb_build_object('has_bio', true, 'backfilled', true),
  COALESCE(p.updated_at, p.created_at)
FROM profiles p
INNER JOIN auth.users u ON u.id = p.id
WHERE p.bio IS NOT NULL AND p.bio != ''
AND NOT EXISTS (
  SELECT 1 FROM analytics_events ae 
  WHERE ae.user_id = p.id AND ae.event_type = 'profile_completed'
);

-- Backfill matched events from mentor_matches (mentees, only valid users)
INSERT INTO analytics_events (user_id, event_type, role, event_data, created_at)
SELECT 
  m.finder_id,
  'matched',
  'mentee',
  jsonb_build_object('match_id', m.id, 'mentor_id', m.mentor_id, 'backfilled', true),
  m.created_at
FROM mentor_matches m
INNER JOIN auth.users u ON u.id = m.finder_id
WHERE NOT EXISTS (
  SELECT 1 FROM analytics_events ae 
  WHERE ae.event_data->>'match_id' = m.id::text AND ae.event_type = 'matched' AND ae.user_id = m.finder_id
);

-- Backfill matched events for mentors (only valid users)
INSERT INTO analytics_events (user_id, event_type, role, event_data, created_at)
SELECT 
  m.mentor_id,
  'matched',
  'mentor',
  jsonb_build_object('match_id', m.id, 'mentee_id', m.finder_id, 'backfilled', true),
  m.created_at
FROM mentor_matches m
INNER JOIN auth.users u ON u.id = m.mentor_id
WHERE NOT EXISTS (
  SELECT 1 FROM analytics_events ae 
  WHERE ae.event_data->>'match_id' = m.id::text AND ae.event_type = 'matched' AND ae.user_id = m.mentor_id
);

-- Backfill session_booked events (only valid users)
INSERT INTO analytics_events (user_id, event_type, role, event_data, created_at)
SELECT 
  s.mentee_id,
  'session_booked',
  'mentee',
  jsonb_build_object('session_id', s.id, 'mentor_id', s.mentor_id, 'backfilled', true),
  s.created_at
FROM mentorship_sessions s
INNER JOIN auth.users u ON u.id = s.mentee_id
WHERE NOT EXISTS (
  SELECT 1 FROM analytics_events ae 
  WHERE ae.event_data->>'session_id' = s.id::text AND ae.event_type = 'session_booked' AND ae.user_id = s.mentee_id
);

-- Backfill session_completed events (only valid users)
INSERT INTO analytics_events (user_id, event_type, role, event_data, created_at)
SELECT 
  s.mentee_id,
  'session_completed',
  'mentee',
  jsonb_build_object('session_id', s.id, 'mentor_id', s.mentor_id, 'backfilled', true),
  COALESCE(s.updated_at, s.created_at)
FROM mentorship_sessions s
INNER JOIN auth.users u ON u.id = s.mentee_id
WHERE s.status = 'completed'
AND NOT EXISTS (
  SELECT 1 FROM analytics_events ae 
  WHERE ae.event_data->>'session_id' = s.id::text AND ae.event_type = 'session_completed' AND ae.user_id = s.mentee_id
);

-- Backfill purchase events from memberships (only valid users)
INSERT INTO analytics_events (user_id, event_type, role, event_data, created_at)
SELECT 
  mb.user_id,
  'purchase',
  'mentee',
  jsonb_build_object('membership_id', mb.id, 'membership_type', mb.membership_type, 'amount_cents', mb.purchase_price_cents, 'backfilled', true),
  mb.created_at
FROM memberships mb
INNER JOIN auth.users u ON u.id = mb.user_id
WHERE NOT EXISTS (
  SELECT 1 FROM analytics_events ae 
  WHERE ae.event_data->>'membership_id' = mb.id::text AND ae.event_type = 'purchase'
);

-- Backfill application_submitted events from mentor_verification_requests (only valid users)
INSERT INTO analytics_events (user_id, event_type, role, event_data, created_at)
SELECT 
  mvr.user_id,
  'application_submitted',
  'mentor',
  jsonb_build_object('application_id', mvr.id, 'status', mvr.status, 'backfilled', true),
  mvr.created_at
FROM mentor_verification_requests mvr
INNER JOIN auth.users u ON u.id = mvr.user_id
WHERE NOT EXISTS (
  SELECT 1 FROM analytics_events ae 
  WHERE ae.event_data->>'application_id' = mvr.id::text AND ae.event_type = 'application_submitted'
);