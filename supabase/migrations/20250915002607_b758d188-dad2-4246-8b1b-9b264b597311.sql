-- Insert Lisa Schermerhorn as the first founding member
INSERT INTO public.founders (
  name,
  title,
  quote,
  full_bio,
  image_url,
  background,
  expertise,
  display_order,
  is_active,
  achievements,
  skills,
  linkedin_url
) VALUES (
  'Lisa Schermerhorn',
  'Founding Member',
  'Empowering individuals to live with greater intention and purpose through transformational healing.',
  'Lisa Schermerhorn is a transformational leader, bestselling author of In Every Belief is a Lie, and expert in human behavior, the unconscious mind, and quantum healing. With over 20 years of experience, she integrates energy medicine, hypnotherapy, and NLP to help people release inherited beliefs and create profound healing. Lisa is a certified hypnotherapist, NLP Master Practitioner, Energy Medicine Practitioner, and trained "Why Coach," empowering individuals to live with greater intention and purpose. She is an award-winning speaker, featured at Harvard and Columbia, and is set to appear in Joe Vitale''s 2025 film Zero Limits.',
  '/lovable-uploads/lisa-schermerhorn-new.jpg',
  'Transformational Leader, Author & Quantum Healing Expert with 20+ years of experience in energy medicine, hypnotherapy, and NLP.',
  'Leadership Development, Career Growth, Entrepreneurship, Public Speaking, Innovation, Strategic Thinking, Personal Branding, Human Behavior, Energy Medicine, Problem Solving',
  1,
  true,
  ARRAY['Bestselling author of "In Every Belief is a Lie"', 'Certified hypnotherapist', 'NLP Master Practitioner', 'Energy Medicine Practitioner', 'Trained "Why Coach"', 'Award-winning speaker', 'Featured at Harvard and Columbia', 'Set to appear in Joe Vitale''s 2025 film Zero Limits'],
  ARRAY['Transformational Leadership', 'Quantum Healing', 'Energy Medicine', 'Hypnotherapy', 'NLP', 'Public Speaking', 'Human Behavior', 'Unconscious Mind Work', 'Personal Development', 'Coaching'],
  'https://www.linkedin.com/in/lisaschermerhorn'
);