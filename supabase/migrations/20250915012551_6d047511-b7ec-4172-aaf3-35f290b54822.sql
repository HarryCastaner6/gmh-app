-- Add Lisa Schermerhorn as the first founding member
INSERT INTO public.alpha_approvals (
  email,
  full_name,
  approval_type,
  status,
  approved_at,
  notes,
  created_at,
  updated_at
) VALUES (
  'lisa@lisaschermerhorncoaching.com',
  'Lisa Schermerhorn',
  'founding_member',
  'approved',
  now(),
  'First founding member - Transformational Leader, Author & Quantum Healing Expert. 20+ years experience in personal development, coaching, and energy medicine. Author of "In Every Belief is a Lie", certified hypnotherapist, NLP Master Practitioner, and Energy Medicine Practitioner.',
  now(),
  now()
) ON CONFLICT (email) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  approval_type = EXCLUDED.approval_type,
  status = EXCLUDED.status,
  approved_at = EXCLUDED.approved_at,
  notes = EXCLUDED.notes,
  updated_at = now();