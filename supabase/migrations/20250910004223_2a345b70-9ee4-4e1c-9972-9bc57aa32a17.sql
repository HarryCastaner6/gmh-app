-- Add Dean Grey to the founders table
INSERT INTO public.founders (
  name,
  title,
  expertise,
  background,
  full_bio,
  quote,
  skills,
  achievements,
  display_order,
  is_active,
  image_url
) VALUES (
  'Dean Grey',
  'Strategic Advisor & Business Development',
  'Strategic Planning & Business Development',
  'Experienced business strategist and advisor with a track record of scaling companies and building partnerships.',
  'Dean Grey brings decades of experience in strategic planning and business development to Find Your Mentor. With a proven track record of scaling companies from startup to enterprise level, Dean specializes in partnership development, market expansion, and strategic growth initiatives. His expertise in building sustainable business models and fostering meaningful partnerships makes him an invaluable member of our founding team.',
  'Success is built on the foundation of meaningful connections and strategic partnerships. At Find Your Mentor, we are creating those connections that transform lives.',
  ARRAY['Strategic Planning', 'Business Development', 'Partnership Building', 'Market Expansion', 'Growth Strategy', 'Enterprise Scaling'],
  ARRAY['Business Scaling Expert', 'Strategic Partnership Builder', 'Market Expansion Leader', 'Growth Strategy Advisor'],
  5,
  true,
  '/lovable-uploads/80fd1380-c69f-4a5e-bbbc-1bf8d8eb688e.png'
);