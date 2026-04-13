-- Insert John Combs as advisor/board member into founders table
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
  'J. John Combs III, J.D.',
  'Advisor & Board Member',
  'Guiding Find Your Mentor in scaling, compliance, and long-term growth through strategic leadership.',
  'John Combs is a seasoned executive, attorney, and entrepreneur with 30+ years of experience in corporate governance, clean-tech, and business law. He currently serves as Chairman & CEO of Strategic Environmental & Energy Resources (SEER). A Duke Law graduate, John previously founded Combs & Associates law firm and Tactical Cleaning, and has held leadership roles in multiple public and private companies. His expertise in law, finance, and strategy makes him a valuable advisor, guiding Find Your Mentor in scaling, compliance, and long-term growth.',
  '/lovable-uploads/john-combs.jpg',
  'Seasoned executive, attorney, and entrepreneur with 30+ years of experience in corporate governance, clean-tech, and business law.',
  'Corporate governance, clean-tech, business law, strategic planning, compliance, finance',
  2,
  true,
  ARRAY['Chairman & CEO of Strategic Environmental & Energy Resources (SEER)', 'Duke Law graduate', 'Founded Combs & Associates law firm', 'Founded Tactical Cleaning', 'Leadership roles in multiple public and private companies'],
  ARRAY['Corporate Governance', 'Business Law', 'Clean Technology', 'Strategic Planning', 'Compliance', 'Finance', 'Entrepreneurship', 'Executive Leadership'],
  null
);