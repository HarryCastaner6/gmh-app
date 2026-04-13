-- Insert sample analytics events to populate charts
INSERT INTO analytics_events (user_id, event_type, event_data, session_id, page_url, created_at)
SELECT 
  (ARRAY['47aedf61-3536-4c9e-9445-d04672d998ef', '7a720644-3197-42a4-ae82-0afcff63762b', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622', 'd912bb4d-d416-47d2-bf79-e2df15f7261a', '308217aa-11dc-45b7-8071-5cbbf4b5f3c4'])[((i-1) % 6) + 1]::uuid,
  CASE (i % 5)
    WHEN 0 THEN 'page_view'
    WHEN 1 THEN 'user_action'
    WHEN 2 THEN 'mentor_match'
    WHEN 3 THEN 'swipe_action'
    ELSE 'session_booking'
  END,
  jsonb_build_object('action', 'sample_action_' || i),
  'session_' || i,
  '/page_' || (i % 10),
  NOW() - INTERVAL '1 day' * (i % 30) - INTERVAL '1 hour' * (i % 24)
FROM generate_series(1, 200) AS i;

-- Insert sample mentorship sessions with valid mentor and mentee IDs
INSERT INTO mentorship_sessions (mentor_id, mentee_id, scheduled_at, duration_minutes, session_type, status, created_at)
SELECT 
  '47aedf61-3536-4c9e-9445-d04672d998ef'::uuid, -- mentor
  'db548962-80b9-4d96-be2f-670233c2f622'::uuid, -- mentee
  NOW() - INTERVAL '1 day' * (i % 15) + INTERVAL '1 hour' * (i % 8),
  60,
  CASE (i % 3)
    WHEN 0 THEN 'regular'
    WHEN 1 THEN 'intro'
    ELSE 'followup'
  END,
  CASE (i % 4)
    WHEN 0 THEN 'completed'
    WHEN 1 THEN 'scheduled'
    WHEN 2 THEN 'cancelled'
    ELSE 'in_progress'
  END,
  NOW() - INTERVAL '1 day' * (i % 20)
FROM generate_series(1, 25) AS i;

-- Insert sample mentor matches
INSERT INTO mentor_matches (finder_id, mentor_id, match_date, status, created_at)
SELECT 
  'db548962-80b9-4d96-be2f-670233c2f622'::uuid, -- finder/mentee
  '47aedf61-3536-4c9e-9445-d04672d998ef'::uuid, -- mentor
  NOW() - INTERVAL '1 day' * (i % 10),
  'active',
  NOW() - INTERVAL '1 day' * (i % 10)
FROM generate_series(1, 15) AS i;

-- Insert sample mentor swipes
INSERT INTO mentor_swipes (user_id, mentor_id, swipe_direction, created_at)
SELECT 
  'db548962-80b9-4d96-be2f-670233c2f622'::uuid, -- user
  (ARRAY['47aedf61-3536-4c9e-9445-d04672d998ef', '7a720644-3197-42a4-ae82-0afcff63762b', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'd912bb4d-d416-47d2-bf79-e2df15f7261a', '308217aa-11dc-45b7-8071-5cbbf4b5f3c4'])[((i-1) % 5) + 1]::uuid, -- mentor
  CASE WHEN i % 3 = 0 THEN 'right' ELSE 'left' END,
  NOW() - INTERVAL '1 day' * (i % 7)
FROM generate_series(1, 50) AS i;

-- Update membership stats with realistic sample data
UPDATE membership_stats 
SET 
  total_memberships_sold = 25,
  golden_circle_sold = 8,
  current_tier = 1,
  total_revenue_cents = 125000,
  total_commissions_paid_cents = 5000,
  updated_at = NOW();