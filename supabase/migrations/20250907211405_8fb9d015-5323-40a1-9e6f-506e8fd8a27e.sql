-- Seed live data for admin analytics (no enums, compliant with constraints)

-- 1) Analytics events (200 rows across 6 users)
INSERT INTO analytics_events (user_id, event_type, event_data, session_id, page_url, created_at)
SELECT 
  (ARRAY['47aedf61-3536-4c9e-9445-d04672d998ef', '7a720644-3197-42a4-ae82-0afcff63762b', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622', 'd912bb4d-d416-47d2-bf79-e2df15f7261a', '308217aa-11dc-45b7-8071-5cbbf4b5f3c4'])[((i-1) % 6) + 1]::uuid,
  (ARRAY['page_view','user_action','mentor_match','swipe_action','session_booking'])[((i-1) % 5) + 1],
  jsonb_build_object('i', i),
  'session_' || i,
  '/page_' || (i % 10),
  NOW() - ((i % 30) ||| ' days')::interval - ((i % 24) ||| ' hours')::interval
FROM generate_series(1, 200) AS i;

-- 2) Mentorship sessions (25 rows) - session_type fixed to 'regular'
INSERT INTO mentorship_sessions (mentor_id, mentee_id, scheduled_at, duration_minutes, session_type, status, created_at)
SELECT 
  '47aedf61-3536-4c9e-9445-d04672d998ef'::uuid, -- mentor
  'db548962-80b9-4d96-be2f-670233c2f622'::uuid, -- mentee
  NOW() - make_interval(days := (i % 15)) + make_interval(hours := (i % 8)),
  60,
  'regular',
  (ARRAY['completed','scheduled','cancelled','in_progress'])[((i-1) % 4) + 1],
  NOW() - make_interval(days := (i % 20))
FROM generate_series(1, 25) AS i;

-- 3) Mentor matches (15 rows)
INSERT INTO mentor_matches (finder_id, mentor_id, match_date, status, created_at)
SELECT 
  'db548962-80b9-4d96-be2f-670233c2f622'::uuid,
  '47aedf61-3536-4c9e-9445-d04672d998ef'::uuid,
  NOW() - make_interval(days := (i % 10)),
  'active',
  NOW() - make_interval(days := (i % 10))
FROM generate_series(1, 15) AS i;

-- 4) Mentor swipes (50 rows)
INSERT INTO mentor_swipes (user_id, mentor_id, swipe_direction, created_at)
SELECT 
  'db548962-80b9-4d96-be2f-670233c2f622'::uuid,
  (ARRAY['47aedf61-3536-4c9e-9445-d04672d998ef','7a720644-3197-42a4-ae82-0afcff63762b','afdd6efd-4c21-408f-a781-1160e2c78bd5','d912bb4d-d416-47d2-bf79-e2df15f7261a','308217aa-11dc-45b7-8071-5cbbf4b5f3c4'])[((i-1) % 5) + 1]::uuid,
  CASE WHEN i % 3 = 0 THEN 'right' ELSE 'left' END,
  NOW() - make_interval(days := (i % 7))
FROM generate_series(1, 50) AS i;

-- 5) Membership stats and memberships
UPDATE membership_stats 
SET 
  total_memberships_sold = 25,
  golden_circle_sold = 8,
  current_tier = 1,
  total_revenue_cents = 125000,
  total_commissions_paid_cents = 5000,
  updated_at = NOW();

INSERT INTO memberships (user_id, membership_type, tier_id, purchase_price_cents, membership_number, purchased_at, created_at)
SELECT 
  (ARRAY['47aedf61-3536-4c9e-9445-d04672d998ef', '7a720644-3197-42a4-ae82-0afcff63762b', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622', 'd912bb4d-d416-47d2-bf79-e2df15f7261a', '308217aa-11dc-45b7-8071-5cbbf4b5f3c4'])[((i-1) % 6) + 1]::uuid,
  CASE WHEN i <= 8 THEN 'golden_circle' ELSE 'founding' END,
  1,
  CASE WHEN i <= 8 THEN 59700 ELSE 25000 END,
  i,
  NOW() - make_interval(days := (i % 300)),
  NOW() - make_interval(days := (i % 300))
FROM generate_series(1, 25) AS i;