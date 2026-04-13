-- Insert sample analytics events to populate charts
INSERT INTO analytics_events (user_id, event_type, event_data, session_id, page_url, created_at)
SELECT 
  (SELECT id FROM profiles LIMIT 1 OFFSET (i % 6)),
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

-- Insert sample mentorship sessions
INSERT INTO mentorship_sessions (mentor_id, mentee_id, scheduled_at, duration_minutes, session_type, status, created_at)
SELECT 
  (SELECT id FROM profiles WHERE is_mentor = true LIMIT 1),
  (SELECT id FROM profiles WHERE is_mentor = false OR is_mentor IS NULL LIMIT 1 OFFSET (i % 3)),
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
FROM generate_series(1, 25) AS i
WHERE EXISTS (SELECT 1 FROM profiles WHERE is_mentor = true);

-- Insert sample mentor matches
INSERT INTO mentor_matches (finder_id, mentor_id, match_date, status, created_at)
SELECT 
  (SELECT id FROM profiles WHERE is_mentor = false OR is_mentor IS NULL LIMIT 1 OFFSET (i % 3)),
  (SELECT id FROM profiles WHERE is_mentor = true LIMIT 1),
  NOW() - INTERVAL '1 day' * (i % 10),
  'active',
  NOW() - INTERVAL '1 day' * (i % 10)
FROM generate_series(1, 15) AS i
WHERE EXISTS (SELECT 1 FROM profiles WHERE is_mentor = true);

-- Insert sample mentor swipes
INSERT INTO mentor_swipes (user_id, mentor_id, swipe_direction, created_at)
SELECT 
  (SELECT id FROM profiles WHERE is_mentor = false OR is_mentor IS NULL LIMIT 1 OFFSET (i % 3)),
  (SELECT id FROM profiles WHERE is_mentor = true LIMIT 1),
  CASE WHEN i % 3 = 0 THEN 'right' ELSE 'left' END,
  NOW() - INTERVAL '1 day' * (i % 7)
FROM generate_series(1, 50) AS i
WHERE EXISTS (SELECT 1 FROM profiles WHERE is_mentor = true);

-- Update membership stats with realistic sample data
UPDATE membership_stats 
SET 
  total_memberships_sold = 25,
  golden_circle_sold = 8,
  current_tier = 1,
  total_revenue_cents = 125000,
  total_commissions_paid_cents = 5000,
  updated_at = NOW()
WHERE id = (SELECT id FROM membership_stats LIMIT 1);

-- Insert sample membership records
INSERT INTO memberships (user_id, membership_type, tier_id, purchase_price_cents, membership_number, purchased_at, created_at)
SELECT 
  (SELECT id FROM profiles LIMIT 1 OFFSET (i % 6)),
  CASE WHEN i <= 8 THEN 'golden_circle' ELSE 'founding' END,
  1,
  CASE WHEN i <= 8 THEN 59700 ELSE 25000 END,
  i,
  NOW() - INTERVAL '1 day' * (i % 30),
  NOW() - INTERVAL '1 day' * (i % 30)
FROM generate_series(1, 25) AS i;