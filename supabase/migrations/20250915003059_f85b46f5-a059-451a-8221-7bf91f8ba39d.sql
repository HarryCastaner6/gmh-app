-- Update co-founder images with the correct photos in the specified order
-- Remove duplicate Lisa Schermerhorn entries first
DELETE FROM public.founders WHERE name = 'Lisa Schermerhorn' AND title = 'Founding Member';

-- Update existing co-founders with new images
UPDATE public.founders 
SET image_url = '/lovable-uploads/lori-cofounder.jpg'
WHERE name = 'Lori Daniel Falk';

UPDATE public.founders 
SET image_url = '/lovable-uploads/abel-cofounder.jpg'
WHERE name = 'Abel Prieto';

UPDATE public.founders 
SET image_url = '/lovable-uploads/harry-cofounder.jpg'
WHERE name = 'Harry Castaner';

UPDATE public.founders 
SET image_url = '/lovable-uploads/sophia-cofounder.jpg'
WHERE name = 'Sophia T. Erik';

UPDATE public.founders 
SET image_url = '/lovable-uploads/dean-cofounder.jpg'
WHERE name = 'Dean Grey';

-- Add Kyle as a co-founder (5th position)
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
  skills
) VALUES (
  'Kyle',
  'Co-Founder',
  'Building the future of mentorship through innovation and connection.',
  'Kyle is a passionate co-founder dedicated to revolutionizing the mentorship experience. With a focus on technology and human connection, Kyle brings fresh perspectives and innovative solutions to help build meaningful mentor-mentee relationships.',
  '/lovable-uploads/kyle-cofounder.jpg',
  'Technology-focused co-founder with expertise in innovation and digital transformation.',
  'Technology, Innovation, Digital Transformation, Product Development',
  4.5,
  true,
  ARRAY['Co-founded Find Your Mentor platform', 'Technology innovation leader', 'Expert in digital transformation'],
  ARRAY['Technology Leadership', 'Innovation', 'Product Development', 'Digital Strategy', 'Team Building']
) ON CONFLICT (name) DO UPDATE SET
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

-- Update display orders to ensure proper left-to-right ordering
UPDATE public.founders SET display_order = 3.1 WHERE name = 'Lori Daniel Falk';
UPDATE public.founders SET display_order = 3.2 WHERE name = 'Abel Prieto';
UPDATE public.founders SET display_order = 3.3 WHERE name = 'Harry Castaner';
UPDATE public.founders SET display_order = 3.4 WHERE name = 'Sophia T. Erik';
UPDATE public.founders SET display_order = 3.5 WHERE name = 'Kyle';
UPDATE public.founders SET display_order = 3.6 WHERE name = 'Dean Grey';